import React from 'react'
import { useTranslation } from 'react-i18next'

const GEO_PATTERN_SVG = `
<svg xmlns='http://www.w3.org/2000/svg' width='320' height='320'>
  <g fill='none' stroke='rgba(124,179,66,0.12)' stroke-width='1'>
    <circle cx='160' cy='160' r='140'/><circle cx='160' cy='160' r='100'/><circle cx='160' cy='160' r='60'/>
    <line x1='20' y1='160' x2='300' y2='160'/><line x1='160' y1='20' x2='160' y2='300'/>
    <line x1='60' y1='60' x2='260' y2='260'/><line x1='260' y1='60' x2='60' y2='260'/>
    <polygon points='160,20 300,140 240,300 80,300 20,140'/>
  </g>
</svg>`

const PATTERN_URL = `url("data:image/svg+xml,${encodeURIComponent(GEO_PATTERN_SVG)}")`

const Featureinstructor = () => {
  const { t } = useTranslation()
  const logoSrc = `${process.env.PUBLIC_URL}/assets/img/Logos/JLM-ALUMNI-WHITE.png`

  const STATS = [
    { icon: 'isax isax-profile-2user', value: '120',   label: 'Jeunes\npar an'           },
    { icon: 'isax isax-briefcase',     value: '10+',   label: 'Partenaires\nentreprises'  },
    { icon: 'isax isax-medal-star',    value: '90%+',  label: 'Taux de\nrétention'        },
    { icon: 'isax isax-buildings',     value: '3',     label: 'Centres à\nCasablanca'     },
  ]

  return (
    <>
      <style>{`
        /* ── Instructor section responsive ─────────────────────── */
        .sl-instr-section {
          background: #181818;
          background-image: ${PATTERN_URL};
          background-repeat: repeat;
          background-size: 340px 340px;
          position: relative;
          overflow: hidden;
          padding: 100px 0 90px;
        }
        .sl-instr-grid {
          display: grid;
          grid-template-columns: 1fr 1.35fr;
          gap: 64px;
          align-items: center;
        }
        .sl-instr-logo-wrap {
          width: 340px;
          max-width: 100%;
        }
        .sl-instr-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          margin-bottom: 32px;
        }
        .sl-instr-stat-val {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 22px;
          font-weight: 800;
          color: #7CB342;
          line-height: 1;
          margin-bottom: 6px;
        }

        /* ── Tablet (≤ 900px): stack, shrink circle ────────────── */
        @media (max-width: 900px) {
          .sl-instr-section { padding: 72px 0 64px; }
          .sl-instr-grid {
            grid-template-columns: 1fr;
            gap: 40px;
          }
          .sl-instr-logo-wrap {
            width: 260px;
          }
          .sl-instr-stats {
            grid-template-columns: repeat(2, 1fr);
          }
          .sl-instr-stat-val { font-size: 20px; }
        }

        /* ── Mobile (≤ 480px): tighter ─────────────────────────── */
        @media (max-width: 480px) {
          .sl-instr-section { padding: 56px 0 52px; }
          .sl-instr-logo-wrap { width: 220px; }
          .sl-instr-stat-val { font-size: 18px; }
          .sl-instr-name {
            font-size: clamp(32px, 9vw, 52px) !important;
          }
          .sl-instr-bio { font-size: 14px !important; }
        }

        /* ── RTL overrides ───────────────────────────────────────── */
        [dir="rtl"] .sl-instr-quote {
          border-left: 1px solid rgba(124,179,66,0.28) !important;
          border-right: 4px solid #7CB342 !important;
          border-radius: 12px 0 0 12px !important;
        }
      `}</style>

      <section className="sl-instr-section">
        {/* Vignette overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse at center, rgba(18,18,18,0) 30%, rgba(10,14,6,0.65) 100%)',
          pointerEvents: 'none',
        }} />

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="sl-instr-grid">

            {/* ── Logo panel ───────────────────────────────────────── */}
            <div
              data-aos="fade-right"
              data-aos-duration="900"
              style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}
            >
              <div style={{ position: 'relative' }}>
                {/* Decorative concentric rings behind the card */}
                <div aria-hidden="true" style={{
                  position: 'absolute', inset: -40,
                  borderRadius: '50%',
                  border: '1px solid rgba(124,179,66,0.12)',
                  pointerEvents: 'none',
                }} />
                <div aria-hidden="true" style={{
                  position: 'absolute', inset: -20,
                  borderRadius: '50%',
                  border: '1px solid rgba(124,179,66,0.2)',
                  pointerEvents: 'none',
                }} />

                {/* Logo card */}
                <div
                  className="sl-instr-logo-wrap"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1.5px solid rgba(124,179,66,0.35)',
                    borderRadius: 24,
                    backdropFilter: 'blur(12px)',
                    boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
                    padding: '40px 32px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 20,
                  }}
                >
                  <img
                    src={logoSrc}
                    alt="JLM Alumni — E-Leaders"
                    style={{ width: '100%', maxWidth: 240, height: 'auto', display: 'block', objectFit: 'contain' }}
                  />
                  {/* Badge */}
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    background: 'linear-gradient(135deg, #7CB342 0%, #A5D26B 100%)',
                    borderRadius: 30, padding: '7px 18px',
                  }}>
                    <i className="isax isax-medal-star" style={{ fontSize: 15, color: '#181818' }} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#181818', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                      Partenaire Stellantis
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Content ──────────────────────────────────────────── */}
            <div data-aos="fade-left" data-aos-duration="900">
              <p style={{
                fontFamily: "'Cinzel','Trajan Pro',Georgia,serif",
                fontSize: 12, letterSpacing: '0.3em',
                color: '#7CB342', marginBottom: 10,
                fontWeight: 600, textTransform: 'uppercase',
              }}>
                {t('home.instructor.meetTheAuthor', 'Notre Équipe')}
              </p>

              <h2
                className="sl-instr-name"
                style={{
                  fontFamily: "'Playfair Display',Georgia,serif",
                  fontSize: 'clamp(36px, 5vw, 58px)',
                  fontWeight: 800, margin: '0 0 8px', lineHeight: 1.1,
                }}
              >
                <span style={{ color: '#fff' }}>JLM </span>
                <span style={{ color: '#7CB342' }}>Alumni</span>
              </h2>

              <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 13, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 24 }}>
                Jeunes Leaders Marocains Alumni
              </p>

              <div
                className="sl-instr-bio"
                style={{
                  color: 'rgba(245,246,248,0.88)',
                  fontSize: 15, lineHeight: 1.8, marginBottom: 32,
                }}
              >
                <p style={{ margin: '0 0 14px' }}>
                  {t('home.instructor.bio1', "JLM Alumni est l'association des anciens lauréats du mouvement Jeunes Leaders Marocains. Fondée sur la solidarité et l'engagement citoyen, elle œuvre à l'insertion des jeunes à travers des programmes structurés.")}
                </p>
                <p style={{ margin: 0 }}>
                  {t('home.instructor.bio2', "Le programme E-Leaders — Digital Skills For Future — est notre initiative phare : 120 jeunes par an, 180 h de formation aux compétences digitales, en partenariat avec Stellantis et des entreprises partenaires à Casablanca.")}
                </p>
              </div>

              {/* Stats grid */}
              <div className="sl-instr-stats">
                {STATS.map((s, i) => (
                  <div
                    key={i}
                    style={{
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(124,179,66,0.22)',
                      borderRadius: 14,
                      padding: '16px 8px',
                      textAlign: 'center',
                      backdropFilter: 'blur(6px)',
                    }}
                  >
                    <i className={s.icon} style={{ fontSize: 20, color: '#7CB342', display: 'block', marginBottom: 8 }} />
                    <div className="sl-instr-stat-val">{s.value}</div>
                    <div style={{
                      color: 'rgba(255,235,240,0.7)',
                      fontSize: 11, lineHeight: 1.4,
                      whiteSpace: 'pre-line', letterSpacing: '0.03em',
                    }}>
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quote */}
              <div className="sl-instr-quote" style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(124,179,66,0.28)',
                borderLeft: '4px solid #7CB342',
                borderRadius: '0 12px 12px 0',
                padding: '20px 24px',
                backdropFilter: 'blur(8px)',
              }}>
                <p style={{
                  fontFamily: "'Playfair Display',Georgia,serif",
                  fontStyle: 'italic',
                  color: 'rgba(255,235,240,0.9)',
                  fontSize: 14.5, lineHeight: 1.75, margin: '0 0 10px',
                }}>
                  {t('home.instructor.quote', '"Alchemy is not magic… it\'s the science of natural ingredients, carefully balanced to create stability and beauty in cakes."')}
                </p>
                <p style={{
                  color: '#7CB342', fontSize: 13,
                  fontWeight: 600, margin: 0, letterSpacing: '0.04em',
                }}>
                  {t('home.instructor.quoteAuthor', '— E-leaders')}
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>
    </>
  )
}

export default Featureinstructor
