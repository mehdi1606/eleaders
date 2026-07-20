import React from 'react'
import { Link } from 'react-router-dom'
import { all_routes } from '../../../router/all_routes'

const BENEFITS = [
  {
    icon: 'isax isax-book-1',
    accent: 'burgundy',
    title: 'Formation 100% pratique',
    text: '90h de tronc commun (soft skills, bureautique, digital, branding) suivies de 60h de spécialisation en Automatisation & IA ou Vente & Gestion des Stocks.',
    link: 'Voir le programme',
    delay: 0,
  },
  {
    icon: 'isax isax-medal-star',
    accent: 'gold',
    title: 'Certification Stellantis',
    text: 'Obtenez une certification reconnue par une grande entreprise internationale. Un badge numérique à partager sur votre profil LinkedIn et auprès des recruteurs.',
    link: 'En savoir plus',
    delay: 150,
  },
  {
    icon: 'isax isax-profile-2user',
    accent: 'forest',
    title: 'Accompagnement personnalisé',
    text: 'Bilans trimestriels, suivi de présence et accompagnement psychologique. Nos formateurs vous connaissent et vous accompagnent jusqu\'à l\'insertion professionnelle.',
    link: 'Rencontrer l\'équipe',
    delay: 300,
  },
]

const Benefits = () => {
  return (
    <>
      <style>{`
        @media (max-width: 576px) {
          .sl-benefit-card { padding: 1.4rem 1.2rem !important; }
          .sl-benefit-card__title { font-size: 1rem !important; }
          .sl-benefit-card__text  { font-size: 0.83rem !important; }
        }
        .sl-benefits-img-wrap { padding-bottom: 26px; padding-inline-end: 26px; }
        .sl-benefits-badge { position: absolute; bottom: -18px; inset-inline-end: -18px; }
      `}</style>

      <section className="sl-section sl-section--ivory">
        <div className="container">

          {/* ── Split layout: copy + visual ── */}
          <div className="row align-items-center mb-5 g-5">

            {/* Left — copy */}
            <div className="col-lg-6" data-aos="fade-right" data-aos-duration="900">
              <div className="sl-section__header">
                <div className="sl-ornament sl-ornament--left">
                  <span className="sl-script" style={{ fontSize: '1.8rem' }}>Nos atouts</span>
                </div>
                <h2 style={{ marginTop: '0.5rem' }}>Ce que le programme vous apporte</h2>
                <p>
                  180 heures de formation pratique, un suivi personnalisé et une certification reconnue pour vous donner les clés d'une carrière digitale à Casablanca.
                </p>
                <Link to={all_routes.about_us} className="sl-btn-dark" style={{ marginTop: '1.5rem', display: 'inline-flex' }}>
                  Découvrir le programme <i className="isax isax-arrow-right-1" />
                </Link>
              </div>
            </div>

            {/* Right — programme visual */}
            <div
              className="col-lg-6 d-flex justify-content-center"
              data-aos="fade-left"
              data-aos-duration="900"
              data-aos-delay="100"
            >
              <div className="sl-benefits-img-wrap" style={{ position: 'relative', maxWidth: 420, width: '100%' }}>
                {/* Frame */}
                <div style={{
                  position: 'absolute', inset: '-10px',
                  border: '1px solid rgba(124,179,66,0.22)',
                  pointerEvents: 'none',
                }} />

                <img
                  src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=840&q=80&auto=format&fit=crop"
                  alt="Session de formation E-Leaders — Digital Skills For Future"
                  style={{
                    width: '100%',
                    display: 'block',
                    boxShadow: '0 24px 64px rgba(24,24,24,0.18)',
                  }}
                />

                {/* Badge */}
                <div className="sl-benefits-badge" style={{
                  background: 'var(--sl-burgundy)',
                  color: 'var(--sl-blush)',
                  fontFamily: 'var(--sl-font-body)',
                  fontSize: '0.58rem',
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  padding: '0.65rem 1.1rem',
                  zIndex: 2,
                  boxShadow: '0 8px 24px rgba(24,24,24,0.3)',
                }}>
                  Certifié Stellantis ✦
                </div>
              </div>
            </div>
          </div>

          {/* ── Three benefit cards ── */}
          <div className="row g-4">
            {BENEFITS.map((b, i) => (
              <div key={i} className="col-12 col-md-6 col-lg-4">
                <div
                  className={`sl-benefit-card sl-benefit-card--${b.accent}`}
                  data-aos="fade-up"
                  data-aos-delay={b.delay}
                  data-aos-duration="800"
                >
                  <div className={`sl-benefit-card__icon sl-benefit-card__icon--${b.accent}`}>
                    <i className={b.icon} />
                  </div>
                  <div className="sl-benefit-card__title">{b.title}</div>
                  <div className="sl-benefit-card__divider" />
                  <p className="sl-benefit-card__text">{b.text}</p>
                  <Link to={all_routes.about_us} className="sl-benefit-card__link">
                    {b.link} <i className="isax isax-arrow-right-1" style={{ fontSize: '0.65rem' }} />
                  </Link>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>
    </>
  )
}

export default Benefits
