import React, { useRef } from 'react'
import { Link } from 'react-router-dom'
import { all_routes } from '../../../router/all_routes'
import { useScrollParallax } from '../hooks/useScrollParallax'

const CinematicCTA: React.FC = () => {
  const route = all_routes
  const _scrollY = useScrollParallax()
  const sectionRef = useRef<HTMLElement>(null)

  const getParallaxOffset = (): number => {
    if (!sectionRef.current) return 0
    const rect = sectionRef.current.getBoundingClientRect()
    return (rect.top + rect.height / 2) * 0.12
  }

  const TRUST = [
    { icon: 'isax isax-shield-tick',  text: 'Certification Stellantis' },
    { icon: 'isax isax-timer-1',      text: '180h de Formation' },
    { icon: 'isax isax-briefcase',    text: 'Insertion Professionnelle' },
  ]

  return (
    <>
      <style>{`
        @media (max-width: 576px) {
          .sl-cinematic-cta { padding: 72px 0 !important; }
          .sl-cinematic-cta__title { font-size: clamp(1.8rem, 9vw, 3rem) !important; line-height: 1.2 !important; }
          .sl-cinematic-cta__script { font-size: clamp(1.2rem, 5vw, 2rem) !important; }
          .sl-cinematic-cta__sub { font-size: 0.88rem !important; padding: 0 0.5rem !important; }
          .sl-cinematic-cta__actions { flex-direction: column !important; align-items: stretch !important; gap: 12px !important; }
          .sl-cinematic-cta__actions a { justify-content: center !important; text-align: center !important; }
        }
        @media (max-width: 380px) {
          .sl-cinematic-cta__title { font-size: clamp(1.5rem, 11vw, 2rem) !important; }
        }
      `}</style>

      <section ref={sectionRef} className="sl-cinematic-cta sl-section-reveal">
        {/* Parallax background — youth digital skills, dark atmosphere */}
        <div
          className="sl-cinematic-cta__bg"
          style={{
            backgroundImage: `url(https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1920&q=80&auto=format&fit=crop)`,
            transform: `translateY(${getParallaxOffset()}px) scale(1.12)`,
          }}
        />

        {/* Gradient overlay */}
        <div className="sl-cinematic-cta__overlay" />

        {/* Atmospheric spotlight */}
        <div className="sl-cinematic-cta__spotlight" />

        {/* Decorative corner frame */}
        <div className="sl-cinematic-cta__frame" aria-hidden="true"><span /></div>

        {/* Content */}
        <div className="container sl-cinematic-cta__content">
          <div className="row justify-content-center">
            <div className="col-lg-9 col-xl-8">

              {/* Eyebrow */}
              <div className="sl-cinematic-cta__eyebrow" data-aos="fade-down" data-aos-duration="700">
                Commencez votre parcours
              </div>

              {/* Script accent */}
              <div className="sl-text-reveal" data-aos="fade-up" data-aos-delay="80" data-aos-duration="1000">
                <span className="sl-cinematic-cta__script" data-aos="fade-up" data-aos-delay="80">
                  du potentiel à l'insertion
                </span>
              </div>

              {/* Main title */}
              <div data-aos="fade-up" data-aos-delay="160" data-aos-duration="1000">
                <h2 className="sl-cinematic-cta__title">
                  Développez vos compétences.<br />
                  <span className="sl-shimmer-text">Transformez votre avenir.</span>
                </h2>
              </div>

              {/* Subtitle */}
              <p
                className="sl-cinematic-cta__sub"
                data-aos="fade-up"
                data-aos-delay="240"
                data-aos-duration="800"
              >
                Rejoignez les bénéficiaires E-Leaders qui ont acquis des compétences digitales et décroché un stage ou un emploi grâce au programme Digital Skills For Future porté par JLM Alumni et Stellantis.
              </p>

              {/* Actions */}
              <div
                className="sl-cinematic-cta__actions"
                data-aos="fade-up"
                data-aos-delay="320"
                data-aos-duration="700"
              >
                <Link to={route.register} className="sl-btn-gold sl-btn-magnetic">
                  <i className="isax isax-user-add" />
                  Rejoindre E-Leaders
                </Link>
                <Link to={route.courseList} className="sl-btn-outline">
                  Découvrir les formations
                  <i className="isax isax-arrow-right-1" />
                </Link>
              </div>

              {/* Trust signals */}
              <div
                style={{
                  marginTop: '2.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '1.5rem',
                  flexWrap: 'wrap',
                }}
                data-aos="fade-up"
                data-aos-delay="400"
                data-aos-duration="600"
              >
                {TRUST.map((item, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '0.5rem',
                      fontFamily: 'var(--sl-font-body)',
                      fontSize: '0.65rem',
                      letterSpacing: '0.1em',
                      color: 'rgba(245,218,223,0.5)',
                      textTransform: 'uppercase',
                    }}
                  >
                    <i className={item.icon} style={{ color: 'var(--sl-gold)', fontSize: '0.85rem' }} />
                    {item.text}
                  </div>
                ))}
              </div>

            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default CinematicCTA
