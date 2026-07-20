import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { all_routes } from '../router/all_routes';

interface Props {
  type?: 'masterclass' | 'course';
  ghostCount?: number;
  isAuthenticated?: boolean;
}

const GhostCard: React.FC = () => (
  <div className="sl-gate__ghost-card">
    <div className="sl-gate__ghost-thumb" />
    <div className="sl-gate__ghost-body">
      <div className="sl-gate__ghost-line" style={{ width: '40%', height: 10 }} />
      <div className="sl-gate__ghost-line" style={{ width: '85%', height: 16, marginTop: 8 }} />
      <div className="sl-gate__ghost-line" style={{ width: '60%', height: 11, marginTop: 6 }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}>
        <div className="sl-gate__ghost-line" style={{ width: 52, height: 18 }} />
        <div className="sl-gate__ghost-line" style={{ width: 96, height: 34, borderRadius: 6 }} />
      </div>
    </div>
  </div>
);

const SubscriptionGate: React.FC<Props> = ({ ghostCount = 6 }) => {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language?.startsWith('ar');
  const route = all_routes;

  return (
    <div className="sl-gate" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="sl-gate__ghost-grid">
        {Array.from({ length: ghostCount }).map((_, i) => (
          <GhostCard key={i} />
        ))}
      </div>

      <div className="sl-gate__overlay">
        <div className="sl-gate__panel">
          <div className="sl-gate__icon-wrap">
            <i className="isax isax-lock sl-gate__icon" />
          </div>

          <div className="sl-gate__script">
            {t('sharedComponents.subscriptionGate.membersOnly', 'accès réservé aux membres')}
          </div>

          <h3 className="sl-gate__title">
            {t('sharedComponents.subscriptionGate.subscriptionRequired', 'Connectez-vous pour accéder aux formations')}
          </h3>

          <p className="sl-gate__desc">
            {t('sharedComponents.subscriptionGate.descDefault', "Le programme E-Leaders est gratuit. Créez un compte ou connectez-vous pour accéder à tous les cours.")}
          </p>

          <div className="sl-gate__actions">
            <Link to={route.login} className="sl-gate__btn sl-gate__btn--ghost">
              {t('sharedComponents.subscriptionGate.signIn', 'Se connecter')}
            </Link>
            <Link to={route.register} className="sl-gate__btn sl-gate__btn--gold">
              {isAr
                ? <><i className="isax isax-arrow-left-3 me-2" />{t('sharedComponents.subscriptionGate.viewPlans', "S'inscrire")}</>
                : <>{t('sharedComponents.subscriptionGate.viewPlans', "S'inscrire")} <i className="isax isax-arrow-right-3 ms-2" /></>
              }
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionGate;
