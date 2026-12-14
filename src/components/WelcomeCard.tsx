import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { readStorage, writeStorage } from '../lib/storage';
import logo from '../assets/logo.svg';
import './WelcomeCard.css';

const STORAGE_KEY = 'welcomeDismissed';

export default function WelcomeCard() {
  const { t } = useTranslation();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open && readStorage(STORAGE_KEY) !== '1') dialog.showModal();
  }, []);

  // close fires for the button and for Escape. The button closes the dialog itself, not with a
  // method="dialog" form, which leaves the CSP's form-action 'none' out of it.
  return (
    <dialog className="WelcomeCard" ref={ref} aria-labelledby="welcome-title" onClose={() => writeStorage(STORAGE_KEY, '1')}>
      <img className="WelcomeCard__logo" src={logo} alt="" width={36} height={48} />
      <h2 className="WelcomeCard__title" id="welcome-title">
        {t('title')}
      </h2>
      <p className="WelcomeCard__text">{t('intoscreen_0')}</p>
      <button type="button" className="Button Button--primary WelcomeCard__button" onClick={() => ref.current?.close()}>
        {t('get_started')}
      </button>
    </dialog>
  );
}
