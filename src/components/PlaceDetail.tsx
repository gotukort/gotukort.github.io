import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ExternalLink, Share2 } from 'lucide-react';
import { placeDescKey, placeTitleKey, type Place } from '../data/places';
import { shareLink } from '../lib/share';
import './PlaceDetail.css';

interface Props {
  place: Place;
  onBack: () => void;
}

// Mount with key={place.id} so each place starts fresh.
export default function PlaceDetail({ place, onBack }: Props) {
  const { t } = useTranslation();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [status, setStatus] = useState<'copied' | 'failed' | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const title = t(placeTitleKey(place.id));

  useEffect(() => titleRef.current?.focus(), []);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function share() {
    const result = await shareLink(`${location.origin}${location.pathname}#${place.id}`, title);
    if (result !== 'copied' && result !== 'failed') return;
    setStatus(result);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(null), 2000);
  }

  return (
    <article className="PlaceDetail">
      <button type="button" className="PlaceDetail__back" onClick={onBack}>
        <ArrowLeft size={18} aria-hidden="true" />
        {t('back')}
      </button>
      <img className="PlaceDetail__image" src={place.image} alt={title} loading="lazy" width={500} height={400} />
      <h2 className="PlaceDetail__title" ref={titleRef} tabIndex={-1}>
        {title}
      </h2>
      <p className="PlaceDetail__desc">{t(placeDescKey(place.id))}</p>
      <div className="PlaceDetail__actions">
        {place.moreUrl && (
          <a className="Button Button--primary" href={place.moreUrl} target="_blank" rel="noopener noreferrer">
            {t('learn_more')}
            <ExternalLink size={16} aria-hidden="true" />
          </a>
        )}
        <button type="button" className="Button" onClick={share}>
          <Share2 size={16} aria-hidden="true" />
          {t('share')}
        </button>
        <p className="PlaceDetail__status" role="status">
          {status === 'copied' && t('link_copied')}
          {status === 'failed' && t('share_failed')}
        </p>
      </div>
    </article>
  );
}
