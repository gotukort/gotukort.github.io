import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import { getPlace, placeTitleKey } from '../data/places';
import type { Route } from '../data/routes';
import './PlaceList.css';

interface Props {
  route: Route;
  onSelectPlace: (id: string) => void;
}

export default function PlaceList({ route, onSelectPlace }: Props) {
  const { t } = useTranslation();
  if (route.placeIds.length === 0) return null;
  return (
    <section className="PlaceList">
      <h3 className="PlaceList__heading">
        {t('places_on_route')} ({route.placeIds.length})
      </h3>
      <ul className="PlaceList__items">
        {route.placeIds.map((id) => (
          <li key={id}>
            <button type="button" className="PlaceList__item" data-place-id={id} onClick={() => onSelectPlace(id)}>
              <img className="PlaceList__thumb" src={getPlace(id)!.image} alt="" loading="lazy" width={56} height={56} />
              <span className="PlaceList__title">{t(placeTitleKey(id))}</span>
              <ChevronRight className="PlaceList__chevron" size={20} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
