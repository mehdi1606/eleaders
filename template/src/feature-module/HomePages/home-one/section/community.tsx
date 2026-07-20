import React from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { all_routes } from '../../../router/all_routes'

const GOLD  = '#C9A84C'
const GREEN = '#4E7D2C'
const GREEN2 = '#7CB342'

const items = [
  { icon: 'isax isax-search-normal', badgeKey: 'approche.badgeFormer', badgeColor: GREEN2,     titleKey: 'approche.card1Title', descKey: 'approche.card1Desc' },
  { icon: 'isax isax-book-1',        badgeKey: 'approche.badgeFormer', badgeColor: GREEN2,     titleKey: 'approche.card2Title', descKey: 'approche.card2Desc' },
  { icon: 'isax isax-chart-2',       badgeKey: 'approche.badgeRetain', badgeColor: GOLD,       titleKey: 'approche.card3Title', descKey: 'approche.card3Desc' },
  { icon: 'isax isax-briefcase',     badgeKey: 'approche.badgeInsert', badgeColor: '#E94F58',  titleKey: 'approche.card4Title', descKey: 'approche.card4Desc' },
]

const ApprocheSec = () => {
  const { t } = useTranslation()
  const route = all_routes

  return (
    <>
      <style>{`
        .approche-section {
          background: #0C1A0E;
          padding: 96px 0 88px;
          position: relative;
          overflow: hidden;
        }
        .approche-section::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(124,179,66,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(124,179,66,0.04) 1px, transparent 1px);
          background-size: 60px 60px;
          pointer-events: none;
        }
        .approche-glow-l {
          position: absolute;
          top: -80px; left: -80px;
          width: 420px; height: 420px;
          background: radial-gradient(circle, rgba(78,125,44,0.18) 0%, transparent 70%);
          pointer-events: none;
        }
        .approche-glow-r {
          position: absolute;
          bottom: -80px; right: -80px;
          width: 360px; height: 360px;
          background: radial-gradient(circle, rgba(201,168,76,0.10) 0%, transparent 70%);
          pointer-events: none;
        }

        /* ── Left copy ── */
        .approche-eyebrow {
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: ${GREEN2};
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 18px;
        }
        .approche-eyebrow::before {
          content: '';
          display: block;
          width: 28px; height: 1px;
          background: ${GREEN2};
          opacity: 0.6;
        }
        .approche-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(1.8rem, 3.5vw, 2.6rem);
          font-weight: 700;
          color: #F5F6F8;
          line-height: 1.2;
          margin-bottom: 18px;
        }
        .approche-title span {
          background: linear-gradient(90deg, ${GREEN2}, ${GOLD});
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .approche-desc {
          font-size: 0.92rem;
          color: rgba(245,246,248,0.50);
          line-height: 1.75;
          margin-bottom: 32px;
        }

        /* ── Cards ── */
        .approche-card {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(124,179,66,0.14);
          border-radius: 16px;
          padding: 26px 22px 24px;
          height: 100%;
          position: relative;
          overflow: hidden;
          transition: transform 0.28s ease, border-color 0.28s ease, background 0.28s ease;
        }
        .approche-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 2px;
          background: linear-gradient(90deg, ${GREEN2}, ${GOLD});
          border-radius: 16px 16px 0 0;
          opacity: 0;
          transition: opacity 0.28s ease;
        }
        .approche-card:hover {
          transform: translateY(-5px);
          border-color: rgba(201,168,76,0.35);
          background: rgba(255,255,255,0.07);
        }
        .approche-card:hover::before { opacity: 1; }

        .approche-card__icon {
          width: 46px; height: 46px;
          border-radius: 12px;
          background: rgba(124,179,66,0.12);
          border: 1px solid rgba(124,179,66,0.22);
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 14px;
          color: ${GREEN2};
          font-size: 20px;
        }
        .approche-card__badge {
          display: inline-block;
          font-size: 0.58rem;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          padding: 3px 10px;
          border-radius: 20px;
          margin-bottom: 12px;
        }
        .approche-card__title {
          font-size: 1rem;
          font-weight: 700;
          color: #F5F6F8;
          margin: 0 0 10px;
          line-height: 1.35;
        }
        .approche-card__desc {
          font-size: 0.82rem;
          color: rgba(245,246,248,0.45);
          line-height: 1.68;
          margin: 0;
        }

        /* Buttons */
        .approche-btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          background: linear-gradient(135deg, ${GREEN} 0%, ${GREEN2} 100%);
          color: #fff;
          font-size: 0.82rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          border-radius: 50px;
          text-decoration: none;
          transition: opacity 0.2s, transform 0.2s;
          border: none;
        }
        .approche-btn-primary:hover { opacity: 0.88; transform: translateY(-2px); color: #fff; }

        .approche-btn-outline {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 11px 22px;
          border: 1px solid rgba(245,246,248,0.25);
          color: rgba(245,246,248,0.75);
          font-size: 0.82rem;
          font-weight: 600;
          border-radius: 50px;
          text-decoration: none;
          transition: border-color 0.2s, color 0.2s, transform 0.2s;
        }
        .approche-btn-outline:hover {
          border-color: ${GOLD};
          color: ${GOLD};
          transform: translateY(-2px);
        }

        /* RTL */
        [dir="rtl"] .approche-eyebrow::before { transform: scaleX(-1); }
      `}</style>

      <section className="approche-section">
        <div className="approche-glow-l" />
        <div className="approche-glow-r" />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="row align-items-center g-5">

            {/* ── Left: copy ── */}
            <div className="col-lg-5" data-aos="fade-right" data-aos-duration="800">
              <div className="approche-eyebrow">{t('approche.eyebrow')}</div>
              <h2 className="approche-title">
                {t('approche.title')} <span>{t('approche.titleHighlight')}</span>
              </h2>
              <p className="approche-desc">
                {t('approche.desc')}
              </p>
              <div className="d-flex align-items-center gap-3 flex-wrap">
                <Link to={route.register} className="approche-btn-primary">
                  {t('approche.joinCohort')} <i className="isax isax-arrow-right-1" />
                </Link>
                <Link to={route.about_us} className="approche-btn-outline">
                  {t('approche.discoverProgram')}
                </Link>
              </div>
            </div>

            {/* ── Right: cards grid ── */}
            <div className="col-lg-7">
              <div className="row g-3">
                {items.map((item, i) => (
                  <div
                    className="col-sm-6"
                    key={i}
                    data-aos="fade-up"
                    data-aos-delay={i * 80}
                    data-aos-duration="700"
                  >
                    <div className="approche-card">
                      <div className="approche-card__icon">
                        <i className={item.icon} />
                      </div>
                      <span
                        className="approche-card__badge"
                        style={{
                          color: item.badgeColor,
                          background: `${item.badgeColor}18`,
                          border: `1px solid ${item.badgeColor}30`,
                        }}
                      >
                        {t(item.badgeKey)}
                      </span>
                      <h5 className="approche-card__title">{t(item.titleKey)}</h5>
                      <p className="approche-card__desc">{t(item.descKey)}</p>
                    </div>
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

export default ApprocheSec
