import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { getRoute, type RouteId } from '../data/routes';
import { writePlaceHash } from '../lib/hash';
import { selectionFromHash, withPlace, type Selection } from '../lib/selection';
import { useMediaQuery } from '../lib/useMediaQuery';
import BottomSheet, { sheetHeight, type SheetPosition } from './BottomSheet';
import Header from './Header';
import MapView from './MapView';
import Panel from './Panel';
import WelcomeCard from './WelcomeCard';
import './App.css';

// The 380 px sidebar covers the map's left edge; keep the camera clear of it.
const DESKTOP_PADDING = { top: 48, right: 48, bottom: 48, left: 380 + 48 };

export default function App() {
  const { t } = useTranslation();
  const isDesktop = useMediaQuery('(min-width: 900px)');
  const [{ routeId, placeId }, setSelection] = useState<Selection>(() => selectionFromHash(location.hash) ?? { routeId: 'all' });
  const [sheet, setSheet] = useState<SheetPosition>(placeId ? 'half' : 'collapsed');
  const route = getRoute(routeId)!;

  // Each callback sets the selection and the sheet in one render, so the map gets the new padding
  // with the move: a padding change on its own would interrupt the move.
  const selectRoute = useCallback((id: RouteId) => {
    setSelection({ routeId: id });
    setSheet('collapsed');
  }, []);

  const selectPlace = useCallback((id: string | undefined) => {
    setSelection((s) => withPlace(s, id));
    if (id) setSheet('half');
  }, []);

  useEffect(() => {
    // A known place opens; an emptied hash closes the place; anything else is ignored.
    const onHashChange = () => {
      const selection = selectionFromHash(location.hash);
      if (selection) {
        setSelection(selection);
        setSheet('half');
      } else if (!location.hash) selectPlace(undefined);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) selectPlace(undefined);
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectPlace]);

  useEffect(() => writePlaceHash(placeId), [placeId]);

  // Phone sizes in px, read on resize, so the padding below follows the sheet without measuring it.
  const headerRef = useRef<HTMLDivElement>(null);
  const [sizes, setSizes] = useState({ height: innerHeight, header: 0, safeBottom: 0 });
  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return; // desktop
    const measure = () =>
      setSizes({
        height: innerHeight,
        header: header.offsetHeight,
        safeBottom: parseFloat(getComputedStyle(header).getPropertyValue('--safe-bottom')) || 0,
      });
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [isDesktop]);

  // A full sheet covers the map, so the map keeps the half sheet's padding.
  const phonePadding = {
    top: sizes.header + 16,
    right: 24,
    bottom: sheetHeight(sheet === 'full' ? 'half' : sheet, sizes.height, sizes.safeBottom) + 16,
    left: 24,
  };

  const panel = <Panel route={route} placeId={placeId} onSelectRoute={selectRoute} onSelectPlace={selectPlace} />;
  return (
    <div className="App" style={{ '--header-height': `${sizes.header}px` } as CSSProperties}>
      <div className="App__map">
        <MapView route={route} placeId={placeId} onSelectPlace={selectPlace} padding={isDesktop ? DESKTOP_PADDING : phonePadding} />
      </div>
      {isDesktop ? (
        <aside className="App__sidebar">
          <Header />
          <div className="App__panel">{panel}</div>
        </aside>
      ) : (
        <>
          <div className="App__header" ref={headerRef}>
            <Header />
          </div>
          <BottomSheet
            position={sheet}
            onPositionChange={setSheet}
            summary={
              <div className="App__summary">
                <div className="App__summaryText">
                  <p className="App__summaryTitle">{t(route.titleKey)}</p>
                  {route.placeIds.length > 0 && (
                    <p className="App__summaryCount">{t('places_count', { count: route.placeIds.length })}</p>
                  )}
                </div>
                <button
                  type="button"
                  className="Button"
                  onClick={() => {
                    selectPlace(undefined);
                    setSheet('full');
                  }}
                >
                  {t('change_route')}
                </button>
              </div>
            }
          >
            {panel}
          </BottomSheet>
        </>
      )}
      <WelcomeCard />
    </div>
  );
}
