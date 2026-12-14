import { useTranslation } from 'react-i18next';
import { Bike, Footprints, MapPin, Palette, Waves, type LucideIcon } from 'lucide-react';
import { CATEGORIES, getRoute, type CategoryId, type Route, type RouteId } from '../data/routes';
import './RoutePicker.css';

const ICONS: Record<CategoryId, LucideIcon> = { places: MapPin, art: Palette, running: Footprints, beach: Waves, bike: Bike };

interface Props {
  route: Route;
  onSelectRoute: (id: RouteId, keepOpen?: boolean) => void; // keepOpen: the route list should stay in view
}

export default function RoutePicker({ route, onSelectRoute }: Props) {
  const { t } = useTranslation();
  const category = CATEGORIES.find((c) => c.id === route.category)!;
  return (
    <section className="RoutePicker">
      <h2 className="SectionHeading">{t('choose_route')}</h2>
      <div className="RoutePicker__chips">
        {CATEGORIES.map((c) => {
          const Icon = ICONS[c.id];
          const selected = c.id === category.id;
          return (
            <button
              key={c.id}
              type="button"
              className="RoutePicker__chip"
              aria-pressed={selected}
              onClick={() => !selected && onSelectRoute(c.routeIds[0], c.routeIds.length > 1)}
            >
              <Icon size={16} aria-hidden="true" />
              {t(c.labelKey)}
            </button>
          );
        })}
      </div>
      {category.routeIds.length > 1 && (
        <>
          <h3 className="RoutePicker__category SectionHeading">{t(category.titleKey)}</h3>
          <ul className="CardList">
            {category.routeIds.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  className="RoutePicker__route"
                  aria-current={id === route.id ? 'true' : undefined}
                  onClick={() => onSelectRoute(id)}
                >
                  {t(getRoute(id)!.titleKey)}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
