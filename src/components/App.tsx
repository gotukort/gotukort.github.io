import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { getRoute, type RouteId } from '../data/routes';
import { writePlaceHash } from '../lib/hash';
import { selectionFromHash, withPlace, type Selection } from '../lib/selection';
import { sheetHeight, type SheetPosition } from '../lib/sheet';
import { useMediaQuery } from '../lib/useMediaQuery';
import BottomSheet from './BottomSheet';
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
  // with the move: a padding change on its own would interrupt the move. A chip for a category with
  // several routes keeps the sheet open, so that its route list stays in view.
  const selectRoute = useCallback((id: RouteId, keepOpen = false) => {
    setSelection({ routeId: id });
    if (!keepOpen) setSheet('collapsed');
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
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [selectPlace]);

  useEffect(() => writePlaceHash(placeId), [placeId]);

  // Phone sizes in px, so the padding below follows the sheet without measuring it. They're read on
  // resize, and when the header changes height, such as when a language switch rewraps it.
  const appRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const [sizes, setSizes] = useState({ height: innerHeight, header: 0, safeBottom: 0 });
  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return; // desktop
    const measure = () =>
      setSizes({
        height: innerHeight,
        header: header.offsetHeight,
        safeBottom: parseFloat(getComputedStyle(appRef.current!).paddingBottom) || 0, // App.css
      });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [isDesktop]);

  // A full sheet covers the map, so the map keeps the half sheet's padding.
  const phonePadding = {
    top: sizes.header + 16,
    right: 24,
    bottom: sheetHeight(sheet === 'full' ? 'half' : sheet, sizes.height, sizes.safeBottom) + 16,
    left: 24,
  };

  const panel = <Panel route={route} placeId={placeId} onSelectRoute={selectRoute} onSelectPlace={selectPlace} />;
  // The map comes last, so that Tab and screen readers reach the header and the panel first.
  return (
    <div className="App" ref={appRef} style={{ '--header-height': `${sizes.header}px` } as CSSProperties}>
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
      <div className="App__map">
        <MapView
          route={route}
          placeId={placeId}
          onSelectPlace={selectPlace}
          padding={isDesktop ? DESKTOP_PADDING : phonePadding}
          phone={!isDesktop}
        />
      </div>
      <WelcomeCard />
    </div>
  );
}
