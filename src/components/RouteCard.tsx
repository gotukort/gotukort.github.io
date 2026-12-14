import { useTranslation } from 'react-i18next';
import type { Route } from '../data/routes';
import './RouteCard.css';

export default function RouteCard({ route }: { route: Route }) {
  const { t } = useTranslation();
  const title = t(route.titleKey);
  return (
    <article className="RouteCard">
      <img className="RouteCard__image" src={route.image} alt={title} width={500} height={400} />
      <div className="RouteCard__body">
        <h2 className="RouteCard__title">{title}</h2>
        <p className="RouteCard__desc">{t(route.descKey)}</p>
      </div>
    </article>
  );
}
