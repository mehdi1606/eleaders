import React, { useCallback, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { all_routes } from '../../../router/all_routes'
import { useScrollParallax } from '../hooks/useScrollParallax'
import { useCountUp } from '../hooks/useCountUp'
import { useInView } from '../hooks/useInView'

// ── Fixed programme statistics (labels resolved via i18n) ──────────────────────
const PROGRAMME_STATS = [
  { value: 120, prefix: '',  suffix: '/an', labelKey: 'banner.stat1' },
  { value: 180, prefix: '',  suffix: 'h',   labelKey: 'banner.stat2' },
  { value: 30,  prefix: '+', suffix: '%',   labelKey: 'banner.stat3' },
  { value: 50,  prefix: '+', suffix: '%',   labelKey: 'banner.stat4' },
]

const StatItem: React.FC<{
  value: number; prefix?: string; suffix: string; label: string; delay?: number; inView: boolean
}> = ({ value, prefix = '', suffix, label, delay = 0, inView }) => {
  const count = useCountUp(value, 2000, 0, inView)
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      minWidth: 90, padding: '10px 16px',
      background: 'rgba(124,179,66,0.07)',
      border: '1px solid rgba(124,179,66,0.18)',
      borderRadius: 12,
      backdropFilter: 'blur(8px)',
    }}>
      <div style={{
        fontFamily: 'var(--sl-font-display)',
        fontSize: '2.2rem', fontWeight: 800,
        color: 'var(--sl-gold)', lineHeight: 1,
        letterSpacing: '-0.02em',
        display: 'flex', alignItems: 'baseline', gap: 1,
      }}>
        {prefix && <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--sl-gold-lt)' }}>{prefix}</span>}
        <span>{count}</span>
        <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--sl-gold-lt)' }}>{suffix}</span>
      </div>
      <div style={{
        fontFamily: 'var(--sl-font-body)',
        fontSize: '0.6rem', letterSpacing: '0.18em',
        textTransform: 'uppercase',
        color: 'rgba(245,246,248,0.55)',
        marginTop: '0.4rem',
        whiteSpace: 'nowrap',
      }}>
        {label}
      </div>
    </div>
  )
}

// ── Main Banner ───────────────────────────────────────────────────────────────
const BannerSection: React.FC = () => {
  const { t } = useTranslation()
  const route = all_routes
  const navigate = useNavigate()
  const scrollY = useScrollParallax()
  const { ref: statsRef, inView: statsVisible } = useInView<HTMLDivElement>(0.3)

  // Mouse-tracking for 3D mockup tilt
  const mockupRef = useRef<HTMLDivElement>(null)
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const el = mockupRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    el.style.transition = 'transform 0.1s linear'
    el.style.transform = `perspective(900px) rotateX(${-y * 10}deg) rotateY(${x * 14}deg) scale(1.02)`
  }, [])
  const handleMouseLeave = useCallback(() => {
    if (!mockupRef.current) return
    mockupRef.current.style.transition = 'transform 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
    mockupRef.current.style.transform = 'perspective(900px) rotateX(0) rotateY(0) scale(1)'
  }, [])

  const graphicParallax = scrollY * 0.15
  const contentParallax = scrollY * 0.08

  return (
    <>
    <section
      className="sl-banner"
      style={{
        cursor: 'default',
        backgroundImage: `url(https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1920&q=80&auto=format&fit=crop)`,
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* ── Geometric decorations (E-Leaders palette) ── */}
      <div aria-hidden="true" style={{
        position: 'absolute', top: '-80px', right: '-100px',
        width: '480px', opacity: 0.07, pointerEvents: 'none', zIndex: 3,
        transform: `translateY(${graphicParallax * 0.5}px)`,
        transition: 'transform 0.1s linear',
      }}>
        <svg viewBox="0 0 480 480" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#7CB342" strokeWidth="1">
          <circle cx="240" cy="240" r="220"/><circle cx="240" cy="240" r="160"/><circle cx="240" cy="240" r="100"/>
          <line x1="20" y1="240" x2="460" y2="240"/><line x1="240" y1="20" x2="240" y2="460"/>
          <line x1="84" y1="84" x2="396" y2="396"/><line x1="396" y1="84" x2="84" y2="396"/>
        </svg>
      </div>
      <div aria-hidden="true" style={{
        position: 'absolute', bottom: '-40px', left: '-60px',
        width: '340px', opacity: 0.05, pointerEvents: 'none', zIndex: 3,
        transform: `translateY(${-graphicParallax * 0.3}px)`,
        transition: 'transform 0.1s linear',
      }}>
        <svg viewBox="0 0 340 340" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#F2A626" strokeWidth="1">
          <polygon points="170,10 330,90 330,250 170,330 10,250 10,90"/>
          <polygon points="170,50 290,110 290,230 170,290 50,230 50,110"/>
          <circle cx="170" cy="170" r="60"/>
        </svg>
      </div>

      {/* ── Particle floaters ── */}
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: 3, pointerEvents: 'none', overflow: 'hidden' }}>
        {[...Array(6)].map((_, i) => (
          <div key={i} className="sl-particle" style={{ left: `${12 + i * 15}%`, bottom: `${10 + (i % 3) * 8}%`, animationDelay: `${i * 0.8}s` }} />
        ))}
      </div>

      <div
        className="container"
        style={{
          position: 'relative', zIndex: 3,
          transform: `translateY(${contentParallax}px)`,
          transition: 'transform 0.1s linear',
        }}
      >
        <div className="row align-items-center g-5 g-lg-4">

          {/* ── Left — Copy ── */}
          <div className="col-lg-6">
            <div className="sl-banner__content">

              {/* Eyebrow badge */}
              <div className="sl-banner__badge" data-aos="fade-down" data-aos-duration="700">
                <span>{t('banner.badge')}</span>
              </div>

              {/* Title block */}
              <div className="sl-text-reveal" style={{ overflow: 'hidden', marginBottom: '0.25rem' }}
                data-aos="fade-up" data-aos-delay="60" data-aos-duration="1000">
                <span className="sl-banner__tagline" style={{ display: 'block' }}>
                  {t('banner.tagline')}
                </span>
              </div>

              <div className="sl-text-reveal" data-aos="fade-up" data-aos-delay="140" data-aos-duration="1000">
                <h1 className="sl-banner__title sl-shimmer-text" style={{ marginBottom: '0.2rem' }}>
                  {t('banner.title')}
                </h1>
              </div>

              <p className="sl-banner__sub" data-aos="fade-up" data-aos-delay="220" data-aos-duration="700">
                {t('banner.sub')}
              </p>

              <p className="sl-banner__description" data-aos="fade-up" data-aos-delay="300" data-aos-duration="800">
                {t('banner.description')}
              </p>

              {/* CTAs */}
              <div
                className="d-flex align-items-center gap-3 flex-wrap mb-5"
                data-aos="fade-up" data-aos-delay="380" data-aos-duration="700"
              >
                <Link to={route.register} className="sl-btn-gold sl-btn-magnetic">
                  {t('banner.joinCohort')} <i className="isax isax-arrow-right-1" />
                </Link>
                <Link to={route.about_us} className="sl-btn-outline">
                  {t('banner.discoverProgram')}
                </Link>
              </div>

              {/* Programme stats */}
              <div
                ref={statsRef}
                className="d-flex align-items-center gap-3 flex-wrap"
                data-aos="fade-up" data-aos-delay="460" data-aos-duration="700"
              >
                {PROGRAMME_STATS.map((stat, i) => (
                  <StatItem key={stat.labelKey} value={stat.value} prefix={stat.prefix} suffix={stat.suffix} label={t(stat.labelKey)} delay={i * 150} inView={statsVisible} />
                ))}
              </div>
            </div>
          </div>

          {/* ── Right — 3D Mockup ── */}
          <div
            className="col-lg-6 d-none d-lg-flex justify-content-center align-items-center"
            data-aos="fade-left" data-aos-delay="180" data-aos-duration="1100"
          >
            <div
              ref={mockupRef}
              className="sl-tilt-wrap"
              style={{ position: 'relative', maxWidth: 480, width: '100%', transformStyle: 'preserve-3d' }}
            >
              {/* Outer frame */}
              <div style={{
                position: 'absolute', top: -14, left: -14, right: -14, bottom: -14,
                border: '1px solid rgba(124,179,66,0.16)',
                pointerEvents: 'none', zIndex: 0,
              }} />
              {/* Corner marks */}
              {[
                { top: -5, left: -5, borderTop: '2px solid var(--sl-gold)', borderLeft: '2px solid var(--sl-gold)' },
                { top: -5, right: -5, borderTop: '2px solid var(--sl-gold)', borderRight: '2px solid var(--sl-gold)' },
                { bottom: -5, left: -5, borderBottom: '2px solid var(--sl-gold)', borderLeft: '2px solid var(--sl-gold)' },
                { bottom: -5, right: -5, borderBottom: '2px solid var(--sl-gold)', borderRight: '2px solid var(--sl-gold)' },
              ].map((s, i) => (
                <div key={i} style={{ position: 'absolute', width: 22, height: 22, pointerEvents: 'none', zIndex: 2, ...s }} />
              ))}

              {/* Hero image */}
              <img
                src="https://images.unsplash.com/photo-1531482615713-2afd69097998?w=900&q=80&auto=format&fit=crop"
                alt="Session de formation E-Leaders — Digital Skills For Future"
                style={{ width: '100%', display: 'block', position: 'relative', zIndex: 1, filter: 'brightness(1.0) contrast(1.05) saturate(1.08)' }}
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
              />

              {/* Floating programme card */}
              <div
                data-aos="fade-right" data-aos-delay="650" data-aos-duration="700"
                style={{
                  position: 'absolute', bottom: -28, left: -28,
                  background: 'rgba(29,60,52,0.96)',
                  border: '1px solid rgba(124,179,66,0.32)',
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                  padding: '1rem 1.4rem',
                  display: 'flex', alignItems: 'center', gap: '0.75rem',
                  zIndex: 4,
                  transform: 'translateZ(20px)',
                  boxShadow: '0 16px 48px rgba(0,0,0,0.3)',
                }}
              >
                <div style={{
                  width: 36, height: 36,
                  background: 'linear-gradient(135deg, #7CB342 0%, #4E7D2C 100%)',
                  borderRadius: 8,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontWeight: 800, fontSize: 18,
                }}>E</div>
                <div>
                  <div style={{
                    fontFamily: 'var(--sl-font-body)', fontSize: '0.56rem',
                    letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--sl-gold)',
                  }}>
                    {t('banner.certifiedBy')}
                  </div>
                  <div style={{
                    fontFamily: 'var(--sl-font-display)', fontSize: '0.8rem', color: 'var(--sl-blush)',
                  }}>
                    {t('banner.jlmCasa')}
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
    </>
  )
}

export default BannerSection
