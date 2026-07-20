import React from 'react'
import { Link } from 'react-router-dom'
import { all_routes } from '../../router/all_routes'
import { useCountUp } from '../../HomePages/home-one/hooks/useCountUp'
import { useInView } from '../../HomePages/home-one/hooks/useInView'

const G1 = '#4E7D2C'   // deep green
const G2 = '#7CB342'   // bright green
const GOLD = '#C9A84C'
const GOLD2 = '#F2A626'
const BURG = '#8B2335'
const INK = '#111820'

/* ───────────────── Scoped CSS ───────────────── */
const CSS = `
/* ── Shared typography tokens ── */
.au2-eyebrow {
  display: inline-flex; align-items: center; gap: 10px;
  font-size: .66rem; font-weight: 700; letter-spacing: .22em; text-transform: uppercase;
  margin-bottom: 14px;
}
.au2-eyebrow::before, .au2-eyebrow::after {
  content: ''; display: block; width: 30px; height: 1px; opacity: .55;
}

/* dark eyebrow */
.au2-eyebrow--gold   { color: ${GOLD}; }
.au2-eyebrow--gold::before, .au2-eyebrow--gold::after { background: ${GOLD}; }
.au2-eyebrow--green  { color: ${G2}; }
.au2-eyebrow--green::before, .au2-eyebrow--green::after { background: ${G2}; }
.au2-eyebrow--burg   { color: ${BURG}; }
.au2-eyebrow--burg::before, .au2-eyebrow--burg::after  { background: ${BURG}; }

.au2-title-d {
  font-family: 'Playfair Display', serif;
  font-size: clamp(1.9rem,3.8vw,2.8rem); font-weight: 700;
  color: #F5F6F8; line-height: 1.18; margin: 0 0 14px;
}
.au2-title-d .hl {
  background: linear-gradient(90deg,${G2},${GOLD});
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
}
.au2-title-l {
  font-family: 'Playfair Display', serif;
  font-size: clamp(1.9rem,3.8vw,2.8rem); font-weight: 700;
  color: ${INK}; line-height: 1.18; margin: 0 0 14px;
}
.au2-title-l .hl { color: ${G1}; }
.au2-title-l .hl2 { color: ${GOLD}; }

/* ── Glass card (dark bg) ── */
.au2-glass {
  background: rgba(255,255,255,.04); border: 1px solid rgba(124,179,66,.15);
  border-radius: 16px; padding: 26px 22px; height: 100%;
  position: relative; overflow: hidden;
  transition: transform .28s, border-color .28s, background .28s;
}
.au2-glass::before {
  content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
  background: linear-gradient(90deg, ${G2}, ${GOLD});
  border-radius: 16px 16px 0 0; opacity: 0; transition: opacity .28s;
}
.au2-glass:hover { transform: translateY(-5px); border-color: rgba(201,168,76,.35); background: rgba(255,255,255,.07); }
.au2-glass:hover::before { opacity: 1; }
.au2-glass__icon {
  width: 46px; height: 46px; border-radius: 12px; margin-bottom: 16px;
  background: rgba(124,179,66,.12); border: 1px solid rgba(124,179,66,.22);
  display: flex; align-items: center; justify-content: center; font-size: 20px; color: ${G2};
}
.au2-glass__title { font-size: .98rem; font-weight: 700; color: #F5F6F8; margin: 0 0 8px; }
.au2-glass__text  { font-size: .82rem; color: rgba(245,246,248,.44); line-height: 1.68; margin: 0; }

/* ── Light card (white bg) ── */
.au2-card {
  background: #fff; border: 1px solid rgba(78,125,44,.12);
  border-radius: 16px; padding: 26px 22px; height: 100%;
  box-shadow: 0 2px 20px rgba(24,24,24,.06);
  position: relative; overflow: hidden;
  transition: transform .28s, box-shadow .28s, border-color .28s;
}
.au2-card::before {
  content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px;
  background: linear-gradient(90deg, ${G2}, ${GOLD});
  border-radius: 16px 16px 0 0; opacity: 0; transition: opacity .28s;
}
.au2-card:hover { transform: translateY(-5px); box-shadow: 0 12px 36px rgba(78,125,44,.12); border-color: rgba(78,125,44,.25); }
.au2-card:hover::before { opacity: 1; }
.au2-card__icon {
  width: 46px; height: 46px; border-radius: 12px; margin-bottom: 16px;
  display: flex; align-items: center; justify-content: center; font-size: 20px;
}
.au2-card__title { font-size: .98rem; font-weight: 700; color: ${INK}; margin: 0 0 8px; }
.au2-card__text  { font-size: .82rem; color: #6C727F; line-height: 1.68; margin: 0; }

/* ── Gold-tint card (cream bg) ── */
.au2-warm-card {
  background: #fff; border: 1px solid rgba(201,168,76,.18);
  border-radius: 16px; padding: 26px 22px; height: 100%;
  box-shadow: 0 2px 18px rgba(201,168,76,.08);
  transition: transform .28s, box-shadow .28s;
}
.au2-warm-card:hover { transform: translateY(-5px); box-shadow: 0 12px 32px rgba(201,168,76,.16); }
.au2-warm-card__icon {
  width: 46px; height: 46px; border-radius: 12px; margin-bottom: 14px;
  display: flex; align-items: center; justify-content: center; font-size: 20px;
}
.au2-warm-card__title { font-size: .98rem; font-weight: 700; color: ${INK}; margin: 0 0 8px; }
.au2-warm-card__text  { font-size: .82rem; color: #7A6A58; line-height: 1.68; margin: 0; }

/* ── Burgundy accent card ── */
.au2-burg-card {
  background: rgba(139,35,53,.06); border: 1px solid rgba(139,35,53,.14);
  border-radius: 16px; padding: 24px 20px; height: 100%;
  transition: transform .25s, border-color .25s;
}
.au2-burg-card:hover { transform: translateY(-4px); border-color: rgba(139,35,53,.30); }

/* ── Partner tile ── */
.au2-partner {
  background: rgba(255,255,255,.05); border: 1px solid rgba(124,179,66,.13);
  border-radius: 14px; padding: 22px 16px; text-align: center;
  transition: transform .25s, border-color .25s;
}
.au2-partner:hover { transform: translateY(-4px); border-color: ${GOLD}55; }
.au2-partner__icon {
  width: 48px; height: 48px; border-radius: 12px; margin: 0 auto 12px;
  display: flex; align-items: center; justify-content: center; font-size: 22px; color: ${G2};
  background: rgba(124,179,66,.12);
}
.au2-partner__name { font-weight: 700; font-size: .88rem; color: #F5F6F8; margin-bottom: 5px; }
.au2-partner__role { font-size: .74rem; color: rgba(245,246,248,.38); line-height: 1.5; }

/* ── Stat pill ── */
.au2-stat-d {
  background: rgba(255,255,255,.04); border: 1px solid rgba(124,179,66,.15);
  border-radius: 14px; padding: 22px 16px; text-align: center;
  transition: transform .25s, border-color .25s;
}
.au2-stat-d:hover { transform: translateY(-4px); border-color: ${GOLD}55; }
.au2-stat-d__val {
  font-family: 'Playfair Display', serif;
  font-size: clamp(1.6rem,3vw,2.2rem); font-weight: 800; line-height: 1; margin-bottom: 8px;
  background: linear-gradient(90deg,${G2},${GOLD});
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
}
.au2-stat-d__lbl { font-size: .73rem; color: rgba(245,246,248,.42); line-height: 1.5; }

.au2-stat-l {
  background: #fff; border: 1.5px solid rgba(78,125,44,.13);
  border-radius: 14px; padding: 22px 16px; text-align: center;
  box-shadow: 0 2px 16px rgba(24,24,24,.06);
  transition: transform .25s, box-shadow .25s;
}
.au2-stat-l:hover { transform: translateY(-4px); box-shadow: 0 10px 28px rgba(78,125,44,.12); }
.au2-stat-l__val {
  font-family: 'Playfair Display', serif;
  font-size: clamp(1.6rem,3vw,2.2rem); font-weight: 800; color: ${G1}; line-height: 1; margin-bottom: 8px;
}
.au2-stat-l__lbl { font-size: .73rem; color: #8A909C; line-height: 1.5; }

/* ── Programme bloc ── */
.au2-bloc {
  border-radius: 16px; padding: 28px 24px;
  transition: transform .28s, box-shadow .28s;
}
.au2-bloc:hover { transform: translateY(-4px); }
.au2-bloc__badge {
  display: inline-block; font-size: .58rem; font-weight: 700;
  letter-spacing: .16em; text-transform: uppercase;
  padding: 3px 12px; border-radius: 20px; margin-bottom: 14px;
}
.au2-bloc__hours {
  font-family: 'Playfair Display', serif; font-size: 2.3rem; font-weight: 900; line-height: 1; margin-bottom: 18px;
}

/* ── Value row ── */
.au2-value { display: flex; gap: 14px; align-items: flex-start; }
.au2-value__icon {
  width: 40px; height: 40px; border-radius: 10px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center; font-size: 18px;
}
.au2-value__title { font-size: .92rem; font-weight: 700; margin: 0 0 4px; }
.au2-value__text  { font-size: .82rem; line-height: 1.65; margin: 0; }

/* ── Jalon ── */
.au2-jalon {
  background: rgba(124,179,66,.10); border: 1px solid rgba(124,179,66,.24);
  border-radius: 20px; padding: 8px 18px; text-align: center;
}
.au2-jalon__lbl  { font-size: .57rem; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: ${G2}; }
.au2-jalon__date { font-size: .82rem; color: #F5F6F8; font-weight: 600; }

/* ── Social btn ── */
.au2-social {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 10px 20px; border-radius: 50px; text-decoration: none;
  background: rgba(255,255,255,.05); border: 1px solid rgba(124,179,66,.22);
  color: rgba(245,246,248,.70); font-size: .82rem; font-weight: 600;
  transition: border-color .2s, color .2s, background .2s;
}
.au2-social:hover { border-color: ${GOLD}; color: ${GOLD}; background: rgba(201,168,76,.08); }

.au2-social-l {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 10px 20px; border-radius: 50px; text-decoration: none;
  background: #fff; border: 1.5px solid rgba(78,125,44,.18);
  color: ${INK}; font-size: .82rem; font-weight: 600;
  box-shadow: 0 2px 10px rgba(24,24,24,.07);
  transition: border-color .2s, color .2s, transform .2s;
}
.au2-social-l:hover { border-color: ${G2}; color: ${G1}; transform: translateY(-2px); }

/* ── Dark bg grid overlay ── */
.au2-dark {
  background: #0C1A0E; position: relative; overflow: hidden; padding: 96px 0;
}
.au2-dark::before {
  content: ''; position: absolute; inset: 0;
  background-image:
    linear-gradient(rgba(124,179,66,.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(124,179,66,.04) 1px, transparent 1px);
  background-size: 60px 60px; pointer-events: none;
}
.au2-dark2 {
  background: ${INK}; position: relative; overflow: hidden; padding: 96px 0;
}
.au2-dark2::before {
  content: ''; position: absolute; inset: 0;
  background-image:
    linear-gradient(rgba(201,168,76,.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(201,168,76,.03) 1px, transparent 1px);
  background-size: 60px 60px; pointer-events: none;
}
.au2-white  { background: #ffffff; padding: 96px 0; position: relative; overflow: hidden; }
.au2-cream  { background: #FAF6EE; padding: 96px 0; position: relative; overflow: hidden; }
.au2-light  { background: #F4F7F2; padding: 96px 0; position: relative; overflow: hidden; }

.au2-inner  { position: relative; z-index: 1; }

/* ── Section separator line ── */
.au2-sep {
  position: absolute; left: 8%; right: 8%; height: 1px;
}
.au2-sep--gold  { background: linear-gradient(90deg, transparent, ${GOLD}44, transparent); }
.au2-sep--green { background: linear-gradient(90deg, transparent, ${G2}44, transparent); }
.au2-sep--top { top: 0; }
.au2-sep--bot { bottom: 0; }

/* ── Glow orbs ── */
.au2-glow { position: absolute; border-radius: 50%; pointer-events: none; }

/* ── Side info card ── */
.au2-info-card {
  background: rgba(255,255,255,.04); border: 1px solid rgba(124,179,66,.18);
  border-radius: 20px; padding: 40px 32px; position: relative; overflow: hidden;
}
.au2-info-card::after {
  content: ''; position: absolute; top: -80px; right: -80px;
  width: 240px; height: 240px;
  background: radial-gradient(circle, rgba(78,125,44,.22) 0%, transparent 70%);
  pointer-events: none;
}

/* CTA buttons */
.au2-btn-gold {
  display: inline-flex; align-items: center; gap: 10px;
  background: linear-gradient(135deg, ${G1}, ${G2});
  color: #fff; font-size: .88rem; font-weight: 700; letter-spacing: .05em;
  padding: 13px 30px; border-radius: 50px; text-decoration: none;
  box-shadow: 0 6px 20px rgba(78,125,44,.35);
  transition: opacity .2s, transform .2s;
}
.au2-btn-gold:hover { opacity: .88; transform: translateY(-2px); color: #fff; }
.au2-btn-outline-d {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 12px 24px; border: 1px solid rgba(245,246,248,.22);
  color: rgba(245,246,248,.72); font-size: .88rem; font-weight: 600;
  border-radius: 50px; text-decoration: none;
  transition: border-color .2s, color .2s, transform .2s;
}
.au2-btn-outline-d:hover { border-color: ${GOLD}; color: ${GOLD}; transform: translateY(-2px); }
.au2-btn-outline-l {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 12px 24px; border: 1.5px solid rgba(78,125,44,.35);
  color: ${G1}; font-size: .88rem; font-weight: 700;
  border-radius: 50px; text-decoration: none;
  transition: border-color .2s, color .2s, background .2s, transform .2s;
}
.au2-btn-outline-l:hover { background: ${G1}; color: #fff; transform: translateY(-2px); }

[dir="rtl"] .au2-eyebrow::before, [dir="rtl"] .au2-eyebrow::after { transform: scaleX(-1); }
`

/* ── Animated stat ── */
interface StatDef {
  icon: string
  value: number
  prefix: string
  suffix: string
  label: string
  sub: string
  color: string
  bg: string
}

const StatBlock: React.FC<StatDef & { inView: boolean }> = ({
  icon, value, prefix, suffix, label, sub, color, bg, inView,
}) => {
  const count = useCountUp(value, 1800, 0, inView)
  return (
    <div style={{
      background: '#fff',
      border: `1.5px solid ${color}22`,
      borderRadius: 18,
      padding: '28px 22px',
      height: '100%',
      boxShadow: `0 4px 24px ${color}0E`,
      position: 'relative',
      overflow: 'hidden',
      transition: 'transform .28s, box-shadow .28s, border-color .28s',
    }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLElement
        el.style.transform = 'translateY(-6px)'
        el.style.boxShadow = `0 14px 40px ${color}20`
        el.style.borderColor = `${color}55`
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement
        el.style.transform = 'translateY(0)'
        el.style.boxShadow = `0 4px 24px ${color}0E`
        el.style.borderColor = `${color}22`
      }}
    >
      {/* Top accent bar */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${color}, ${color}88)`, borderRadius: '18px 18px 0 0' }} />
      {/* Icon */}
      <div style={{ width: 44, height: 44, borderRadius: 12, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
        <i className={`isax ${icon}`} style={{ fontSize: 20, color }} />
      </div>
      {/* Number */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 2, marginBottom: 6, lineHeight: 1 }}>
        {prefix && <span style={{ fontFamily: "'Playfair Display',serif", fontSize: '1.1rem', fontWeight: 700, color }}>{prefix}</span>}
        <span style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(2rem,3.5vw,2.6rem)', fontWeight: 800, color, letterSpacing: '-0.02em' }}>{count}</span>
        {suffix && <span style={{ fontFamily: "'Playfair Display',serif", fontSize: '1.1rem', fontWeight: 700, color }}>{suffix}</span>}
      </div>
      {/* Label */}
      <div style={{ fontSize: '.85rem', fontWeight: 700, color: INK, marginBottom: 4 }}>{label}</div>
      {/* Sub */}
      <div style={{ fontSize: '.74rem', color: '#9AA0AD', lineHeight: 1.55 }}>{sub}</div>
    </div>
  )
}

const StatsSection: React.FC = () => {
  const { ref, inView } = useInView<HTMLDivElement>(0.2)

  const stats: StatDef[] = [
    { icon: 'isax-people',     value: 41,  prefix: '',  suffix: '',   label: 'Bénéficiaires identifiés',      sub: 'Première cohorte en cours de constitution',  color: G2,    bg: '#EAF3E0' },
    { icon: 'isax-buildings',  value: 3,   prefix: '',  suffix: '',   label: 'Centres partenaires',           sub: 'Casablanca — Aïn Chok, Oasis, Nouaceur',     color: G1,    bg: '#E8F2E2' },
    { icon: 'isax-calendar',   value: 10,  prefix: '',  suffix: ' m', label: 'Mois de programme',             sub: 'Mai 2026 → Mars 2027',                       color: GOLD,  bg: '#FFF3E0' },
    { icon: 'isax-medal-star', value: 5,   prefix: '',  suffix: '/an',label: 'Bootcamps annuels',             sub: 'Projets, employabilité & sécurité au travail', color: GOLD2, bg: '#FFF4E0' },
    { icon: 'isax-shield-tick',value: 90,  prefix: '≥', suffix: ' %', label: 'Objectif de rétention',        sub: '≤ 6 décrochages par semestre visés',          color: G2,    bg: '#EAF3E0' },
    { icon: 'isax-briefcase',  value: 50,  prefix: '≥', suffix: ' %', label: "Objectif d'insertion",         sub: 'En stage ou emploi en fin de programme',      color: BURG,  bg: '#FCE4E6' },
  ]

  return (
    <section className="au2-light">
      <div className="container au2-inner">
        <div className="text-center mb-5" data-aos="fade-up" data-aos-duration="700">
          <div className="au2-eyebrow au2-eyebrow--green justify-content-center">Chiffres clés</div>
          <h2 className="au2-title-l" style={{ textAlign: 'center' }}>Le programme <span className="hl">en données</span></h2>
        </div>
        <div ref={ref} className="row g-4">
          {stats.map((s, i) => (
            <div className="col-6 col-md-4 col-lg-4" key={i}
              data-aos="fade-up" data-aos-delay={i * 80} data-aos-duration="700">
              <StatBlock {...s} inView={inView} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ── reusable glow set ── */
const DarkGlows: React.FC<{ color?: string }> = ({ color = 'rgba(78,125,44,.18)' }) => (
  <>
    <div className="au2-glow" style={{ top: -120, left: -120, width: 440, height: 440, background: `radial-gradient(circle, ${color} 0%, transparent 70%)`, zIndex: 0 }} />
    <div className="au2-glow" style={{ bottom: -80, right: -80, width: 360, height: 360, background: 'radial-gradient(circle, rgba(201,168,76,.10) 0%, transparent 70%)', zIndex: 0 }} />
  </>
)

const AboutUs: React.FC = () => {
  const route = all_routes

  return (
    <div style={{ fontFamily: "'Inter','Montserrat',sans-serif" }}>
      <style>{CSS}</style>

      {/* ══════════ 1. HERO — dark green ══════════ */}
      <section className="au2-dark" style={{ paddingTop: 120, paddingBottom: 100, textAlign: 'center' }}>
        <DarkGlows />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)`, zIndex: 2 }} />
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 1 }}>
          {[...Array(6)].map((_, i) => (
            <div key={i} className="sl-particle" style={{ left: `${12 + i * 14}%`, bottom: '18%', animationDelay: `${i * 0.9}s` }} />
          ))}
        </div>
        <div className="container au2-inner">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="au2-eyebrow au2-eyebrow--gold justify-content-center" data-aos="fade-down" data-aos-duration="700">Notre histoire</div>
              <h1 className="au2-title-d" style={{ fontSize: 'clamp(2.4rem,6vw,3.8rem)', textAlign: 'center' }}
                data-aos="fade-up" data-aos-delay="80" data-aos-duration="900">
                E-Leaders <span className="hl">par JLM Alumni</span>
              </h1>
              <p style={{ fontSize: '1.05rem', color: 'rgba(245,246,248,.58)', lineHeight: 1.75, maxWidth: 600, margin: '0 auto 36px' }}
                data-aos="fade-up" data-aos-delay="160" data-aos-duration="800">
                Former, accompagner et insérer 120 jeunes par an aux compétences digitales de demain — programme social gratuit porté par JLM Alumni × Stellantis.
              </p>
              <div className="d-flex gap-3 flex-wrap justify-content-center" data-aos="fade-up" data-aos-delay="240" data-aos-duration="700">
                {[
                  { label: 'Lancement',           date: 'Juin 2026' },
                  { label: 'Bootcamps',            date: 'Sept. 2026' },
                  { label: 'Fin spécialisation',   date: 'Déc. 2026' },
                  { label: 'Cérémonie Stellantis', date: 'Janv. 2027' },
                  { label: 'Bilan insertion',      date: 'Mars 2027' },
                ].map((j, i) => (
                  <div key={i} className="au2-jalon">
                    <div className="au2-jalon__lbl">{j.label}</div>
                    <div className="au2-jalon__date">{j.date}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════ 2. JLM — white clean ══════════ */}
      <section className="au2-white">
        <div className="au2-sep au2-sep--green au2-sep--top" />
        <div className="container au2-inner">
          <div className="row align-items-center g-5">
            {/* Visual card */}
            <div className="col-lg-5" data-aos="fade-right" data-aos-duration="800">
              <div style={{ background: `linear-gradient(145deg, ${INK} 0%, #1a2e12 100%)`, borderRadius: 20, padding: '40px 32px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at 80% 20%, ${G2}18 0%, transparent 55%)`, pointerEvents: 'none' }} />
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <div className="d-flex align-items-center gap-3 mb-4">
                    <div style={{ width: 52, height: 52, borderRadius: 14, background: `linear-gradient(135deg,${G2},${G1})`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 24, fontFamily: "'Playfair Display',serif" }}>J</div>
                    <div>
                      <div style={{ color: '#F5F6F8', fontWeight: 700, fontSize: 15 }}>Jeunes Leaders Marocains</div>
                      <div style={{ color: G2, fontSize: 12, fontWeight: 600 }}>Organisation mère</div>
                    </div>
                  </div>
                  {[
                    { icon: 'isax-people',    label: '~15 000 abonnés Facebook' },
                    { icon: 'isax-trophy-1',  label: 'Compétition Nationale JLM annuelle' },
                    { icon: 'isax-global',    label: 'Présence nationale & internationale' },
                    { icon: 'isax-buildings', label: 'ISCAE, EST Casablanca…' },
                  ].map((item, i) => (
                    <div key={i} className="d-flex align-items-center gap-3 mb-3">
                      <div style={{ width: 36, height: 36, borderRadius: 9, background: 'rgba(124,179,66,.15)', border: '1px solid rgba(124,179,66,.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <i className={`isax ${item.icon}`} style={{ fontSize: 16, color: G2 }} />
                      </div>
                      <span style={{ color: 'rgba(245,246,248,.65)', fontSize: 13.5 }}>{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {/* Text */}
            <div className="col-lg-7" data-aos="fade-left" data-aos-duration="800" data-aos-delay="100">
              <div className="au2-eyebrow au2-eyebrow--green">L'organisation mère</div>
              <h2 className="au2-title-l">Jeunes Leaders <span className="hl">Marocains</span></h2>
              <p style={{ fontSize: '1rem', color: '#6C727F', lineHeight: 1.8, marginBottom: 18 }}>Initiative d'entrepreneuriat social et d'engagement citoyen des jeunes, 100 % marocaine, à but non lucratif, avec une dimension internationale.</p>
              <p style={{ fontSize: '.95rem', color: '#6C727F', lineHeight: 1.78, marginBottom: 18 }}><strong style={{ color: INK }}>Mission :</strong> encadrer et former les étudiants marocains dans la création de projets générateurs de revenus avec et au profit des populations en situation de précarité.</p>
              <p style={{ fontSize: '.95rem', color: '#6C727F', lineHeight: 1.78 }}>Chaque fin d'année, la <strong style={{ color: G1 }}>Compétition Nationale JLM</strong> réunit les équipes devant un jury de représentants du gouvernement, de leaders économiques et de dirigeants de grandes entreprises.</p>
            </div>
          </div>
        </div>
        <div className="au2-sep au2-sep--green au2-sep--bot" />
      </section>

      {/* ══════════ 3. JLM ALUMNI — warm cream ══════════ */}
      <section className="au2-cream">
        <div className="container au2-inner">
          <div className="text-center mb-5" data-aos="fade-up" data-aos-duration="700">
            <div className="au2-eyebrow au2-eyebrow--burg justify-content-center">Le porteur du programme</div>
            <h2 className="au2-title-l" style={{ textAlign: 'center' }}>JLM <span className="hl2">Alumni</span></h2>
            <p style={{ color: '#7A6A58', fontSize: '.95rem', maxWidth: 540, margin: '0 auto', lineHeight: 1.7 }}>Association des anciens lauréats JLM, poursuivant l'engagement au service de la jeunesse marocaine.</p>
          </div>
          <div className="row g-3 mb-4">
            {[
              { icon: 'isax-location',   title: 'Siège',                             text: "Complexe Social INDH — Sidi Maarouf, Aïn Chok, Casablanca.", bg: '#FFF3E0', ic: GOLD2 },
              { icon: 'isax-heart',      title: 'Devise',                            text: '"All we do is for our nation" — ~13 000 abonnés Instagram (@jlm.alumni).', bg: '#FCE4E6', ic: BURG },
              { icon: 'isax-medal-star', title: 'Actions de solidarité',             text: "Caravane d'aide aux victimes du séisme d'Al Haouz. Actions sociales continues.", bg: '#FFF3E0', ic: GOLD2 },
              { icon: 'isax-cpu',        title: 'Programme Digital Skills For Future', text: 'Formation, rétention et insertion de 120 jeunes/an aux compétences digitales.', bg: '#EAF3E0', ic: G1 },
            ].map((item, i) => (
              <div className="col-sm-6 col-lg-3" key={i} data-aos="fade-up" data-aos-delay={i * 80} data-aos-duration="700">
                <div className="au2-warm-card">
                  <div className="au2-warm-card__icon" style={{ background: item.bg }}>
                    <i className={`isax ${item.icon}`} style={{ color: item.ic }} />
                  </div>
                  <h5 className="au2-warm-card__title">{item.title}</h5>
                  <p className="au2-warm-card__text">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
          {/* Social */}
          <div className="d-flex gap-3 flex-wrap justify-content-center" data-aos="fade-up" data-aos-delay="200" data-aos-duration="700">
            {[
              { label: '@jlm.alumni',         href: 'https://instagram.com/jlm.alumni',                                        icon: 'isax-instagram' },
              { label: 'JLM Alumni LinkedIn', href: 'https://linkedin.com/company/jeunes-leaders-marocains-alumni-jlm-alumni', icon: 'isax-linkedin-1' },
              { label: 'Association JLM',     href: 'https://facebook.com/AssociationJLM',                                     icon: 'isax-facebook' },
            ].map((s, i) => (
              <a key={i} href={s.href} target="_blank" rel="noopener noreferrer" className="au2-social-l">
                <i className={`isax ${s.icon}`} style={{ fontSize: 17, color: G2 }} />{s.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ 4. VISION & VALEURS — deep ink ══════════ */}
      <section className="au2-dark2">
        <div className="au2-sep au2-sep--gold au2-sep--top" />
        <div className="au2-glow" style={{ top: -100, right: -100, width: 400, height: 400, background: 'radial-gradient(circle,rgba(201,168,76,.12) 0%,transparent 70%)', zIndex: 0 }} />
        <div className="au2-glow" style={{ bottom: -80, left: -80, width: 340, height: 340, background: 'radial-gradient(circle,rgba(139,35,53,.10) 0%,transparent 70%)', zIndex: 0 }} />
        <div className="container au2-inner">
          <div className="row g-5 align-items-start">
            <div className="col-lg-5" data-aos="fade-right" data-aos-duration="800">
              <div className="au2-eyebrow au2-eyebrow--gold">Notre vision</div>
              <h2 className="au2-title-d" style={{ fontSize: 'clamp(1.7rem,3.2vw,2.3rem)' }}>
                Faire des compétences digitales un levier <span className="hl">d'insertion</span> durable.
              </h2>
              <p style={{ fontSize: '.95rem', color: 'rgba(245,246,248,.50)', lineHeight: 1.82 }}>
                Dans un marché du travail en mutation rapide, E-Leaders dote chaque jeune des compétences numériques et comportementales nécessaires pour s'insérer durablement dans la vie professionnelle.
              </p>
            </div>
            <div className="col-lg-7" data-aos="fade-left" data-aos-duration="800" data-aos-delay="100">
              <div className="au2-eyebrow au2-eyebrow--gold">Nos valeurs</div>
              <div className="d-flex flex-column gap-3">
                {[
                  { icon: 'isax-heart-tick', bg: 'rgba(124,179,66,.12)', ic: G2,   title: 'Engagement citoyen',  text: "Chaque action portée par un sens profond du service à la nation et à la communauté." },
                  { icon: 'isax-medal',      bg: 'rgba(201,168,76,.12)', ic: GOLD,  title: 'Excellence',          text: "Des objectifs chiffrés et publics : 90 % de rétention, 50 % insérés en stage." },
                  { icon: 'isax-people',     bg: 'rgba(139,35,53,.12)',  ic: BURG,  title: 'Inclusion',           text: "Au moins 30 % de femmes dans chaque cohorte — un engagement non négociable." },
                  { icon: 'isax-chart-2',    bg: 'rgba(124,179,66,.12)', ic: G2,   title: 'Redevabilité',        text: "Bilans trimestriels, fiches de présence, KPIs publiés et évaluation d'impact." },
                ].map((v, i) => (
                  <div key={i} className="au2-value" data-aos="fade-up" data-aos-delay={i * 70} data-aos-duration="600">
                    <div className="au2-value__icon" style={{ background: v.bg, border: `1px solid ${v.ic}30` }}>
                      <i className={`isax ${v.icon}`} style={{ color: v.ic }} />
                    </div>
                    <div>
                      <p className="au2-value__title" style={{ color: '#F5F6F8' }}>{v.title}</p>
                      <p className="au2-value__text" style={{ color: 'rgba(245,246,248,.44)' }}>{v.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="au2-sep au2-sep--gold au2-sep--bot" />
      </section>

      {/* ══════════ 5. PARCOURS 180H — white ══════════ */}
      <section className="au2-white">
        <div className="container au2-inner">
          <div className="text-center mb-5" data-aos="fade-up" data-aos-duration="700">
            <div className="au2-eyebrow au2-eyebrow--green justify-content-center">Le parcours de formation</div>
            <h2 className="au2-title-l" style={{ textAlign: 'center' }}>180 heures pour <span className="hl">transformer une trajectoire</span></h2>
          </div>
          <div className="row g-4">
            {[
              {
                hours: '90 h', badge: 'Tronc commun', color: G2, bg: '#EAF3E0', bgCard: '#F4FAF0',
                modules: [
                  { t: 'Écoute & orientation', sub: false },
                  { t: 'Soft skills & communication', sub: false },
                  { t: 'Accompagnement psychologique', sub: false },
                  { t: 'Bureautique & digital', sub: false },
                  { t: 'Branding & identité', sub: false },
                ],
              },
              {
                hours: '60 h', badge: 'Spécialisation', color: GOLD2, bg: '#FFF3E0', bgCard: '#FFFBF3',
                modules: [
                  { t: 'Filière 1 : Automatisation & IA', sub: false },
                  { t: 'Intelligence artificielle', sub: true },
                  { t: 'Automatisation', sub: true },
                  { t: 'Filière 2 : Vente & Stocks', sub: false },
                  { t: 'Techniques de vente & logistique', sub: true },
                ],
              },
              {
                hours: '30 h', badge: 'Bootcamps & Ateliers', color: BURG, bg: '#FCE4E6', bgCard: '#FDF5F6',
                modules: [
                  { t: 'Mini-projets pratiques', sub: false },
                  { t: 'Employabilité', sub: false },
                  { t: 'Sécurité au travail', sub: false },
                  { t: '5 bootcamps par an', sub: false },
                  { t: 'Préparation aux entretiens', sub: false },
                ],
              },
            ].map((bloc, i) => (
              <div className="col-md-4" key={i} data-aos="fade-up" data-aos-delay={i * 100} data-aos-duration="700">
                <div className="au2-bloc" style={{ background: bloc.bgCard, border: `1.5px solid ${bloc.color}22`, boxShadow: `0 4px 20px ${bloc.color}10` }}>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span className="au2-bloc__badge" style={{ color: bloc.color, background: bloc.bg, border: `1px solid ${bloc.color}30` }}>{bloc.badge}</span>
                    <span className="au2-bloc__hours" style={{ color: bloc.color }}>{bloc.hours}</span>
                  </div>
                  {bloc.modules.map((m, j) => (
                    <div key={j} style={{
                      display: 'flex', alignItems: 'flex-start', gap: 10,
                      padding: '7px 0', borderBottom: j < bloc.modules.length - 1 ? `1px solid ${bloc.color}18` : 'none',
                      fontSize: m.sub ? '0.79rem' : '0.84rem',
                      color: m.sub ? '#9AA0AD' : INK,
                      fontWeight: m.sub ? 400 : 600,
                      paddingLeft: m.sub ? 22 : 0,
                    }}>
                      {!m.sub && <i className="isax isax-tick-circle" style={{ fontSize: 14, color: bloc.color, marginTop: 2, flexShrink: 0 }} />}
                      {m.t}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ 6. PARTENAIRES — dark green ══════════ */}
      <section className="au2-dark">
        <div className="au2-sep au2-sep--gold au2-sep--top" />
        <DarkGlows color="rgba(139,35,53,.14)" />
        <div className="container au2-inner">
          <div className="text-center mb-5" data-aos="fade-up" data-aos-duration="700">
            <div className="au2-eyebrow au2-eyebrow--gold justify-content-center">Le partenariat</div>
            <h2 className="au2-title-d" style={{ textAlign: 'center' }}>Ensemble pour <span className="hl">l'insertion des jeunes</span></h2>
            <p style={{ color: 'rgba(245,246,248,.48)', fontSize: '.93rem', maxWidth: 520, margin: '0 auto', lineHeight: 1.72 }}>Stellantis accompagne le programme comme partenaire principal — certification officielle et cérémonie de clôture.</p>
          </div>
          <div className="row g-3 justify-content-center">
            {[
              { name: 'Stellantis',      role: 'Partenaire principal — certification & clôture', icon: 'isax-car' },
              { name: 'Mikafric',        role: 'Partenaire entreprise',                          icon: 'isax-building-3' },
              { name: 'ManpowerGroup',   role: 'Insertion & emploi',                             icon: 'isax-people' },
              { name: 'Centre American', role: 'Partenaire pédagogique',                         icon: 'isax-book' },
              { name: 'INDH / Centres',  role: 'Centres sociaux partenaires',                    icon: 'isax-buildings' },
            ].map((p, i) => (
              <div className="col-6 col-sm-4 col-lg-2" key={i} data-aos="fade-up" data-aos-delay={i * 70} data-aos-duration="700">
                <div className="au2-partner">
                  <div className="au2-partner__icon"><i className={`isax ${p.icon}`} /></div>
                  <div className="au2-partner__name">{p.name}</div>
                  <div className="au2-partner__role">{p.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="au2-sep au2-sep--gold au2-sep--bot" />
      </section>

      {/* ══════════ 7. STATS — light green tint ══════════ */}
      <StatsSection />

      {/* ══════════ 8. CTA — deep ink ══════════ */}
      <section className="au2-dark2" style={{ textAlign: 'center' }}>
        <div className="au2-sep au2-sep--gold au2-sep--top" />
        <div className="au2-glow" style={{ top: -80, left: '50%', transform: 'translateX(-50%)', width: 500, height: 300, background: `radial-gradient(ellipse, ${G2}14 0%, transparent 70%)`, zIndex: 0 }} />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)`, zIndex: 2 }} />
        <div className="container au2-inner">
          <div className="row justify-content-center">
            <div className="col-lg-7">
              <div className="au2-eyebrow au2-eyebrow--gold justify-content-center" data-aos="fade-down" data-aos-duration="700">Rejoignez-nous</div>
              <h2 className="au2-title-d" style={{ textAlign: 'center', fontSize: 'clamp(2rem,5vw,3rem)' }}
                data-aos="fade-up" data-aos-delay="80" data-aos-duration="900">
                Rejoignez la <span className="hl">prochaine cohorte</span>
              </h2>
              <p style={{ fontSize: '1rem', color: 'rgba(245,246,248,.52)', lineHeight: 1.78, marginBottom: 36 }}
                data-aos="fade-up" data-aos-delay="160" data-aos-duration="800">
                La cohorte 2026-2027 est en cours de constitution. Inscrivez-vous dès maintenant pour faire partie des 120 jeunes formés, accompagnés et insérés cette année.
              </p>
              <div className="d-flex gap-3 justify-content-center flex-wrap" data-aos="fade-up" data-aos-delay="240" data-aos-duration="700">
                <Link to={route.register} className="au2-btn-gold">
                  Déposer ma candidature <i className="isax isax-arrow-right-1" />
                </Link>
                <Link to={route.contactUs} className="au2-btn-outline-d">Nous contacter</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  )
}

export default AboutUs
