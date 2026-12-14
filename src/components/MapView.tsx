import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  GeolocateControl,
  MapLibreMap,
  NavigationControl,
  setWorkerUrl,
  type AddLayerObject,
  type ErrorEvent,
  type GeoJSONSource,
  type MapMouseEvent,
  type Point,
} from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { getPlace, placeLabelKey } from '../data/places';
import type { Route } from '../data/routes';
import { boundsOf, toLngLat } from '../lib/geo';
import { pickPlace } from '../lib/pickPlace';
import { loadRoundImage } from '../lib/roundImage';
import './MapView.css';

// MapLibre looks for its worker next to its own module, which bundling moves.
setWorkerUrl(workerUrl);

const STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';
// MapLibre's zoom 12 shows the same area as the old site's Google Maps zoom 13 (512 px tiles, not 256).
const START = { center: toLngLat({ lat: 64.3152673, lng: -22.0618914 }), zoom: 12 };
const BLUE = '#005a9c';
const PLACE_LAYERS = ['place-dots', 'place-photos', 'place-selected'];
const EMPTY = { type: 'FeatureCollection' as const, features: [] };
const ROUND = { 'line-join': 'round', 'line-cap': 'round' } as const;
const PHOTO_LAYOUT: Extract<AddLayerObject, { type: 'symbol' }>['layout'] = {
  'icon-image': ['get', 'icon'],
  'text-field': ['get', 'label'],
  'text-font': ['Noto Sans Regular'],
  'text-anchor': 'top',
  'text-offset': [0, 1.9], // just below the 40 px photo
  'text-optional': true,
};
const LABEL_PAINT = { 'text-color': '#1b2430', 'text-halo-color': '#fff', 'text-halo-width': 1.5 };

interface Props {
  route: Route;
  placeId: string | undefined;
  onSelectPlace: (id: string) => void;
  padding: { top: number; right: number; bottom: number; left: number };
  phone: boolean; // the phone layout
}

// Reduced motion needs no code here: MapLibre turns flyTo, fitBounds, and easeTo into instant moves
// when prefers-reduced-motion matches.
export default function MapView({ route, placeId, onSelectPlace, padding, phone }: Props) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MapLibreMap>(); // set once the style has loaded
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let m: MapLibreMap;
    try {
      // The default attribution control is already compact, and there is no logo by default.
      m = new MapLibreMap({
        container: containerRef.current!,
        style: STYLE_URL,
        ...START,
        // Positron's road-shield filters compare ref_length, which most roads lack, and MapLibre warns
        // about each. Counting a missing ref_length as too long gives the same result without warnings.
        transformStyle: (_, style) =>
          JSON.parse(JSON.stringify(style).replaceAll('["get","ref_length"]', '["coalesce",["get","ref_length"],99]')),
      });
    } catch {
      setFailed(true); // no WebGL 2
      return;
    }
    m.setPadding(padding); // so the starting center sits right of the sidebar
    m.addControl(new NavigationControl({ showCompass: false }));
    m.addControl(new GeolocateControl({ positionOptions: { enableHighAccuracy: true }, trackUserLocation: true }));

    m.setMissingStyleImageResolver(async (id) => {
      const place = id.startsWith('photo-') && getPlace(id.slice('photo-'.length));
      if (!place) return;
      const data = await loadRoundImage(place.photo, 40, 2);
      if (!m.hasImage(id)) m.addImage(id, data, { pixelRatio: 2 });
    });

    // Only a style failure stops the map. A failed tile or source has a sourceId and leaves the rest of
    // the map working. After load, MapLibre logs errors itself.
    const onError = (e: ErrorEvent & { sourceId?: string }) => {
      if (!e.sourceId) setFailed(true);
    };
    m.on('error', onError);
    m.once('load', () => {
      m.off('error', onError);
      const firstLabel = m.getStyle().layers.find((l) => l.type === 'symbol')?.id;
      m.addSource('route', { type: 'geojson', data: EMPTY });
      m.addLayer({ id: 'route-casing', type: 'line', source: 'route', layout: ROUND, paint: { 'line-color': '#fff', 'line-width': 7 } }, firstLabel);
      m.addLayer({ id: 'route-line', type: 'line', source: 'route', layout: ROUND, paint: { 'line-color': BLUE, 'line-width': 4 } }, firstLabel);

      m.addSource('places', { type: 'geojson', data: EMPTY });
      // Under the dots, so that the ring doesn't hide a neighbour's dot. The selected photo covers its middle.
      m.addLayer({
        id: 'place-selected-ring',
        type: 'circle',
        source: 'places',
        filter: ['==', ['get', 'id'], ''],
        paint: { 'circle-radius': 31, 'circle-color': BLUE },
      });
      m.addLayer({
        id: 'place-dots',
        type: 'circle',
        source: 'places',
        paint: { 'circle-radius': 5, 'circle-color': BLUE, 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.5 },
      });
      m.addLayer({
        id: 'place-photos',
        type: 'symbol',
        source: 'places',
        layout: {
          ...PHOTO_LAYOUT,
          'icon-allow-overlap': false,
          'text-allow-overlap': false,
          'text-size': ['step', ['zoom'], 0, 15, 12], // labels from zoom 15; size 0 takes no room
        },
        paint: LABEL_PAINT,
      });
      m.addLayer({
        id: 'place-selected',
        type: 'symbol',
        source: 'places',
        filter: ['==', ['get', 'id'], ''],
        layout: {
          ...PHOTO_LAYOUT,
          'icon-size': 1.4,
          'icon-allow-overlap': true,
          'text-allow-overlap': true,
          'text-size': 12,
          'text-offset': [0, 2.8], // below the ring
        },
        paint: LABEL_PAINT,
      });
      setMap(m);
    });

    return () => m.remove();
  }, []);

  // Declared before the route and place effects, so that their moves, which carry the padding, win.
  useEffect(() => {
    map?.easeTo({ padding });
  }, [map, padding.top, padding.right, padding.bottom, padding.left]);

  useEffect(() => {
    if (!map) return;
    map.getSource<GeoJSONSource>('route')!.setData(
      route.line ? { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: route.line.map(toLngLat) } } : EMPTY,
    );
    // Some places sit off the line, so fit them too. On a phone, START at zoom 12 is wider than the
    // screen, so the Staðir view fits the town's places instead, without Akrafjall, 4 km east of town.
    const positions = (ids: string[]) => ids.map((id) => getPlace(id)!.position);
    const points = route.line
      ? [...route.line, ...positions(route.placeIds)]
      : phone && positions(route.placeIds.filter((id) => id !== 'akrafjall'));
    if (points) map.fitBounds(boundsOf(points), { padding, absolutePadding: true });
    else map.easeTo({ ...START, padding });
  }, [map, route]);

  useEffect(() => {
    if (!map) return;
    map.getSource<GeoJSONSource>('places')!.setData({
      type: 'FeatureCollection',
      features: route.placeIds.map((id) => ({
        type: 'Feature',
        properties: { id, label: t(placeLabelKey(id)), icon: `photo-${id}` },
        geometry: { type: 'Point', coordinates: toLngLat(getPlace(id)!.position) },
      })),
    });
  }, [map, route, t]);

  useEffect(() => {
    if (!map) return;
    for (const layer of ['place-selected-ring', 'place-selected']) map.setFilter(layer, ['==', ['get', 'id'], placeId ?? '']);
    const place = placeId && getPlace(placeId);
    if (place) map.flyTo({ center: toLngLat(place.position), zoom: Math.max(map.getZoom(), 15), padding });
  }, [map, placeId]);

  // MapLibre names its canvas, the focusable map region, "Map" in English.
  useEffect(() => map?.getCanvas().setAttribute('aria-label', t('map_label')), [map, t]);

  useEffect(() => {
    if (!map) return;
    // The box holds every hit at the point itself, and pickPlace counts those only inside what is drawn,
    // so one query covers both the direct hit and the near miss.
    const placeAt = (p: Point): string | undefined =>
      pickPlace(
        map.queryRenderedFeatures([[p.x - 12, p.y - 12], [p.x + 12, p.y + 12]], { layers: PLACE_LAYERS }).map((f) => ({
          id: f.properties.id,
          layer: f.layer.id,
          distance: map.project(toLngLat(getPlace(f.properties.id)!.position)).dist(p),
        })),
      );
    const onClick = (e: MapMouseEvent) => {
      const id = placeAt(e.point);
      if (id) onSelectPlace(id);
    };
    const onMove = (e: MapMouseEvent) => {
      map.getCanvas().style.cursor = placeAt(e.point) ? 'pointer' : '';
    };
    map.on('click', onClick);
    map.on('mousemove', onMove);
    return () => {
      map.off('click', onClick);
      map.off('mousemove', onMove);
    };
  }, [map, onSelectPlace]);

  // An overlay, not a hidden map: a hidden container has no size, and fitBounds then fails. Once the map
  // loads, an earlier error didn't stop it.
  const showError = failed && !map;
  const { top, right, bottom, left } = padding;
  return (
    <div className="MapView">
      <div className="MapView__map" ref={containerRef} />
      {showError && (
        <p className="MapView__error" style={{ padding: `${top}px ${right}px ${bottom}px ${left}px` }}>
          {t('map_error')}
        </p>
      )}
    </div>
  );
}
