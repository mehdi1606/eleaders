import React from 'react'
import { Link } from 'react-router-dom'
import { all_routes } from '../../../router/all_routes'
import { useTranslation } from 'react-i18next'
import { useCountUp } from '../hooks/useCountUp'
import { useInView } from '../hooks/useInView'

const GOLD   = '#C9A84C'
const GREEN  = '#4E7D2C'
const GREEN2 = '#7CB342'

/* ── Icons ── */
const IconPeople = () => (
  <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ width: 22, height: 22 }}>
    <circle cx="20" cy="11" r="5" />
    <path d="M10 34c0-5.5 4.5-10 10-10s10 4.5 10 10" />
    <circle cx="8" cy="14" r="3.5" /><path d="M2 32c0-4 3.2-7 6.5-7" />
    <circle cx="32" cy="14" r="3.5" /><path d="M38 32c0-4-3.2-7-6.5-7" />
  </svg>
)
const IconCode = () => (
  <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ width: 22, height: 22 }}>
    <rect x="4" y="7" width="32" height="22" rx="3" />
    <line x1="10" y1="16" x2="18" y2="16" /><line x1="10" y1="20" x2="22" y2="20" /><line x1="10" y1="24" x2="16" y2="24" />
    <polyline points="22,14 27,18 22,22" />
    <path d="M14 29l-3 7h18l-3-7" />
  </svg>
)
const IconShield = () => (
  <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ width: 22, height: 22 }}>
    <path d="M20 4l14 5v12c0 8-6 15-14 17C6 36 6 21 6 21V9z" />
    <polyline points="13,20 18,26 27,15" />
  </svg>
)
const IconBriefcase = () => (
  <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ width: 22, height: 22 }}>
    <rect x="4" y="16" width="32" height="20" rx="3" />
    <path d="M14 16v-4a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v4" />
    <line x1="4" y1="26" x2="36" y2="26" />
  </svg>
)
const IconRocket = () => (
  <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ width: 22, height: 22 }}>
    <path d="M20 5c0 0 9 4 9 16v2H11v-2C11 9 20 5 20 5z" />
    <circle cx="20" cy="18" r="2.5" />
    <path d="M11 23l-4 7 8-2" /><path d="M29 23l4 7-8-2" />
    <path d="M17 31c0 3 1.5 5 3 6 1.5-1 3-3 3-6" />
  </svg>
)

interface Stat {
  icon: React.ReactNode
  value: number
  prefix: string
  suffix: string
  label: string
  desc: string
  delay: number
}

const StatCard: React.FC<Stat & { inView: boolean; index: number }> = ({
  icon, value, prefix, suffix, label, desc, delay, inView, index,
}) => {
  const count = useCountUp(value, 1800, 0, inView)
  return (
    <div
      className="wcu-card"
      data-aos="fade-up"
      data-aos-delay={delay}
      data-aos-duration="700"
    >
      <div className="wcu-card__top-bar" />
      <div className="wcu-card__icon-wrap">
        {icon}
      </div>
      <div className="wcu-card__number">
        {prefix && <span className="wcu-card__affix">{prefix}</span>}
        <span className="wcu-card__count">{count}</span>
        <span className="wcu-card__affix">{suffix}</span>
      </div>
      <div className="wcu-card__label">{label}</div>
      <div className="wcu-card__rule" />
      <p className="wcu-card__desc">{desc}</p>
    </div>
  )
}

const WhyChooseUs: React.FC = () => {
  const { t } = useTranslation()
  const route = all_routes
  const { ref, inView } = useInView<HTMLDivElement>(0.15)

  const stats: Stat[] = [
    {
      icon: <IconPeople />,
      value: 120, prefix: '', suffix: '/an',
      label: t('whyChooseUs.stat1Label', 'Jeunes formés'),
      desc: t('whyChooseUs.stat1Desc', '120 jeunes formés par an dans 3 centres partenaires à Casablanca.'),
      delay: 0,
    },
    {
      icon: <IconCode />,
      value: 180, prefix: '', suffix: 'h',
      label: t('whyChooseUs.stat2Label', 'De formation'),
      desc: t('whyChooseUs.stat2Desc', 'Tronc commun 90h + Spécialisation 60h + Bootcamps & ateliers 30h.'),
      delay: 80,
    },
    {
      icon: <IconShield />,
      value: 90, prefix: '', suffix: '%+',
      label: t('whyChooseUs.stat3Label', 'De rétention'),
      desc: t('whyChooseUs.stat3Desc', 'Suivi pédagogique, bilans trimestriels et dispositifs anti-décrochage.'),
      delay: 160,
    },
    {
      icon: <IconBriefcase />,
      value: 50, prefix: '', suffix: '%+',
      label: t('whyChooseUs.stat4Label', 'Insérés en stage'),
      desc: t('whyChooseUs.stat4Desc', '10 partenariats entreprises, 60 stages & immersions par an.'),
      delay: 240,
    },
    {
      icon: <IconRocket />,
      value: 5, prefix: '', suffix: '/an',
      label: t('whyChooseUs.stat5Label', 'Bootcamps'),
      desc: t('whyChooseUs.stat5Desc', 'Mini-projets, employabilité et sécurité au travail en contexte réel.'),
      delay: 320,
    },
  ]

  return (
    <>
      <style>{`
        /* ── Section wrapper ── */
        .wcu-section {
          background: #0C1A0E;
          padding: 96px 0 80px;
          position: relative;
          overflow: hidden;
        }

        /* Background grid pattern */
        .wcu-section::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(124,179,66,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(124,179,66,0.04) 1px, transparent 1px);
          background-size: 60px 60px;
          pointer-events: none;
        }

        /* Glow orbs */
        .wcu-section::after {
          content: '';
          position: absolute;
          top: -120px; left: -120px;
          width: 480px; height: 480px;
          background: radial-gradient(circle, rgba(78,125,44,0.18) 0%, transparent 70%);
          pointer-events: none;
        }
        .wcu-glow-right {
          position: absolute;
          bottom: -100px; right: -100px;
          width: 400px; height: 400px;
          background: radial-gradient(circle, rgba(201,168,76,0.10) 0%, transparent 70%);
          pointer-events: none;
          z-index: 0;
        }

        /* ── Header ── */
        .wcu-header {
          text-align: center;
          margin-bottom: 64px;
          position: relative;
          z-index: 1;
        }
        .wcu-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: ${GOLD};
          margin-bottom: 18px;
        }
        .wcu-eyebrow::before,
        .wcu-eyebrow::after {
          content: '';
          display: block;
          width: 40px;
          height: 1px;
          background: ${GOLD};
          opacity: 0.5;
        }
        .wcu-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(1.9rem, 3.8vw, 2.8rem);
          font-weight: 700;
          color: #F5F6F8;
          margin: 0 0 16px;
          line-height: 1.18;
        }
        .wcu-title span {
          background: linear-gradient(90deg, ${GREEN2}, ${GOLD});
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .wcu-subtitle {
          color: rgba(245,246,248,0.50);
          font-size: 0.95rem;
          max-width: 520px;
          margin: 0 auto;
          line-height: 1.7;
        }

        /* ── Cards grid ── */
        .wcu-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 16px;
          position: relative;
          z-index: 1;
        }
        @media (max-width: 1100px) { .wcu-grid { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 700px)  { .wcu-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; } }
        @media (max-width: 420px)  { .wcu-grid { grid-template-columns: 1fr; } }

        /* ── Single card ── */
        .wcu-card {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(124,179,66,0.15);
          border-radius: 16px;
          padding: 28px 20px 26px;
          text-align: center;
          position: relative;
          overflow: hidden;
          transition: transform 0.28s ease, border-color 0.28s ease, background 0.28s ease;
          cursor: default;
        }
        .wcu-card:hover {
          transform: translateY(-6px);
          border-color: rgba(201,168,76,0.40);
          background: rgba(255,255,255,0.07);
        }

        /* Gold top bar */
        .wcu-card__top-bar {
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 3px;
          background: linear-gradient(90deg, ${GREEN2}, ${GOLD});
          border-radius: 16px 16px 0 0;
        }

        /* Icon */
        .wcu-card__icon-wrap {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 48px; height: 48px;
          border-radius: 12px;
          background: rgba(124,179,66,0.12);
          border: 1px solid rgba(124,179,66,0.22);
          color: ${GREEN2};
          margin-bottom: 20px;
        }

        /* Number */
        .wcu-card__number {
          display: flex;
          align-items: baseline;
          justify-content: center;
          gap: 2px;
          margin-bottom: 10px;
          line-height: 1;
        }
        .wcu-card__count {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(2rem, 4vw, 2.8rem);
          font-weight: 800;
          color: #F5F6F8;
          letter-spacing: -0.02em;
        }
        .wcu-card__affix {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.1rem;
          font-weight: 700;
          color: ${GOLD};
        }

        /* Label */
        .wcu-card__label {
          font-size: 0.62rem;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: ${GREEN2};
          margin-bottom: 12px;
        }

        /* Rule */
        .wcu-card__rule {
          width: 24px;
          height: 2px;
          background: linear-gradient(90deg, ${GREEN2}, ${GOLD});
          border-radius: 2px;
          margin: 0 auto 14px;
        }

        /* Description */
        .wcu-card__desc {
          font-size: 0.81rem;
          color: rgba(245,246,248,0.45);
          line-height: 1.65;
          margin: 0;
        }

        /* ── CTA ── */
        .wcu-cta {
          text-align: center;
          margin-top: 56px;
          position: relative;
          z-index: 1;
        }

        /* ── RTL ── */
        [dir="rtl"] .wcu-eyebrow::before,
        [dir="rtl"] .wcu-eyebrow::after { transform: scaleX(-1); }
      `}</style>

      <section className="wcu-section">
        <div className="wcu-glow-right" />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>

          {/* Header */}
          <div className="wcu-header" data-aos="fade-up" data-aos-duration="700">
            <div className="wcu-eyebrow">
              {t('whyChooseUs.ornament', 'Le programme en chiffres')}
            </div>
            <h2 className="wcu-title">
              {t('whyChooseUs.title', "L'impact")}{' '}
              <span>Digital Skills For Future</span>
            </h2>
            <p className="wcu-subtitle">
              {t('whyChooseUs.description', "Des objectifs mesurables et publics pour garantir l'impact du programme sur chaque jeune bénéficiaire.")}
            </p>
          </div>

          {/* Cards */}
          <div ref={ref} className="wcu-grid">
            {stats.map((s, i) => (
              <StatCard key={s.label} {...s} inView={inView} index={i} />
            ))}
          </div>

          {/* CTA */}
          <div className="wcu-cta" data-aos="fade-up" data-aos-delay="200" data-aos-duration="700">
            <Link to={route.register} className="sl-btn-gold sl-btn-magnetic">
              {t('whyChooseUs.discoverOurWorld', 'Rejoindre la prochaine cohorte')}{' '}
              <i className="isax isax-arrow-right-1" />
            </Link>
          </div>

        </div>
      </section>
    </>
  )
}

export default WhyChooseUs
