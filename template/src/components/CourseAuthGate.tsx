import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { all_routes } from '../feature-module/router/all_routes';

const STATS = [
  { num: '120', lbl: 'Jeunes / an', icon: 'fa-users' },
  { num: '180h', lbl: 'De formation', icon: 'fa-clock' },
  { num: '100%', lbl: 'Gratuit', icon: 'fa-gift' },
  { num: '8', lbl: 'Préfectures', icon: 'fa-location-dot' },
];

const CourseAuthGate: React.FC = () => {
  const { t } = useTranslation();
  const route = all_routes;

  return (
    <section style={{
      minHeight: '65vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '60px 24px',
      textAlign: 'center',
    }}>

      {/* Lock icon circle */}
      <div style={{
        width: 90, height: 90, borderRadius: '50%',
        background: 'linear-gradient(135deg, rgba(78,125,44,0.1), rgba(139,35,53,0.08))',
        border: '2px solid rgba(78,125,44,0.2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: 24,
        boxShadow: '0 8px 32px rgba(78,125,44,0.12)',
      }}>
        <i className="fa-solid fa-lock" style={{ fontSize: 36, color: '#4E7D2C' }} />
      </div>

      {/* Ornament */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, justifyContent: 'center' }}>
        <div style={{ width: 48, height: 1, background: 'linear-gradient(90deg, transparent, #C5912C)' }} />
        <span style={{
          fontFamily: "'Quintessential', cursive, 'Playfair Display', serif",
          fontSize: '1.3rem', color: '#C5912C', lineHeight: 1,
        }}>Accès réservé</span>
        <div style={{ width: 48, height: 1, background: 'linear-gradient(90deg, #C5912C, transparent)' }} />
      </div>

      {/* Title */}
      <h2 style={{
        fontFamily: "'Playfair Display', serif",
        fontSize: 'clamp(1.6rem, 4vw, 2.4rem)',
        fontWeight: 800, color: '#181818',
        margin: '0 0 14px', lineHeight: 1.2,
      }}>
        {t('courseGate.title', 'Connectez-vous pour accéder aux formations')}
      </h2>

      {/* Subtitle */}
      <p style={{
        fontSize: 16, color: '#6C727F', lineHeight: 1.75,
        maxWidth: 520, margin: '0 auto 32px',
      }}>
        {t('courseGate.subtitle', 'Les formations E-leaders sont réservées aux bénéficiaires inscrits dans les préfectures de Casablanca. Créez votre compte gratuitement pour accéder au catalogue.')}
      </p>

      {/* CTA buttons */}
      <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 40 }}>
        <Link
          to={route.login}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 9,
            padding: '13px 32px', borderRadius: 12, textDecoration: 'none',
            background: 'linear-gradient(135deg, #4E7D2C, #8B2335)', color: '#fff',
            fontWeight: 700, fontSize: 15,
            boxShadow: '0 6px 20px rgba(78,125,44,0.3)',
            transition: 'transform 0.2s, box-shadow 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 28px rgba(78,125,44,0.4)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(78,125,44,0.3)'; }}
        >
          <i className="fa-solid fa-right-to-bracket" />
          {t('courseGate.login', 'Se connecter')}
        </Link>
        <Link
          to={route.register}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 9,
            padding: '13px 32px', borderRadius: 12, textDecoration: 'none',
            background: '#fff', color: '#4E7D2C',
            fontWeight: 700, fontSize: 15,
            border: '2px solid rgba(78,125,44,0.3)',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = '#4E7D2C'; e.currentTarget.style.background = 'rgba(78,125,44,0.05)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(78,125,44,0.3)'; e.currentTarget.style.background = '#fff'; }}
        >
          <i className="fa-solid fa-user-plus" />
          {t('courseGate.register', "S'inscrire gratuitement")}
        </Link>
      </div>

      {/* Stats strip */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(135deg, #181818, #1A3A10)',
        borderRadius: 50, padding: '14px 32px',
        boxShadow: '0 4px 20px rgba(24,24,24,0.15)',
        flexWrap: 'wrap',
      }}>
        {STATS.map((s, i) => (
          <React.Fragment key={s.lbl}>
            <div style={{ textAlign: 'center', padding: '0 20px' }}>
              <div style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: '1.3rem', fontWeight: 800, color: '#7CB342', lineHeight: 1,
              }}>{s.num}</div>
              <div style={{
                fontSize: 11, color: 'rgba(255,255,255,0.65)',
                textTransform: 'uppercase', letterSpacing: '0.08em',
                fontWeight: 600, marginTop: 3,
              }}>{s.lbl}</div>
            </div>
            {i < STATS.length - 1 && (
              <div style={{ width: 1, height: 36, background: 'rgba(124,179,66,0.25)' }} />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Trust note */}
      <p style={{ fontSize: 12.5, color: '#9A8080', marginTop: 20, display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
        <i className="fa-solid fa-shield-halved" style={{ color: '#7CB342', fontSize: 13 }} />
        {t('courseGate.trust', 'Programme 100% gratuit — financé par Stellantis × JLM Alumni')}
      </p>
    </section>
  );
};

export default CourseAuthGate;
