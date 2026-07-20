import React from 'react';

const BASE = process.env.PUBLIC_URL || '';

/* ─── Data ─────────────────────────────────────────────────────────────────── */
const FOUNDERS = [
  {
    id: 'jlm',
    logo: `${BASE}/assets/img/Logos/JLM-ALUMNI-COLORFUL.png`,
    roleLabel: 'Porteur du Programme',
    roleColor: '#7CB342',
    roleBg: 'rgba(124,179,66,0.12)',
    roleBorder: 'rgba(124,179,66,0.35)',
    title: 'JLM Alumni',
    desc: "Association alumni de l'École Hassania des Travaux Publics — initiatrice, coordinatrice et opératrice du programme Digital Skills For Future depuis Casablanca.",
    kpiNum: '120',
    kpiUnit: 'jeunes formés / an',
    kpiIcon: 'isax-people',
    cardBorder: 'rgba(124,179,66,0.35)',
    cardGlow: 'rgba(124,179,66,0.10)',
    accent: '#7CB342',
  },
  {
    id: 'stellantis',
    logo: `${BASE}/assets/img/Logos/partner/STELLANTIS-LOGO.webp`,
    roleLabel: 'Partenaire Fondateur & Financier',
    roleColor: '#F2A626',
    roleBg: 'rgba(242,166,38,0.12)',
    roleBorder: 'rgba(242,166,38,0.35)',
    title: 'Stellantis',
    desc: "Leader mondial de la mobilité — finance et soutient stratégiquement le programme dans le cadre de sa politique RSE au Maroc, et délivre des certifications officielles.",
    kpiNum: '180h',
    kpiUnit: 'de formation certifiées',
    kpiIcon: 'isax-medal-star',
    cardBorder: 'rgba(242,166,38,0.35)',
    cardGlow: 'rgba(242,166,38,0.09)',
    accent: '#F2A626',
  },
];

const PARTNERS = [
  { name: 'Manpower',        src: `${BASE}/assets/img/Logos/partner/Manpower_Inc._Logo.webp`,  imgH: 44,  maxW: 150 },
  { name: 'ANAPEC',          src: `${BASE}/assets/img/Logos/partner/Logo-ANAPEC.webp`,          imgH: 44,  maxW: 150 },
  { name: 'IMVL',            src: `${BASE}/assets/img/Logos/partner/logo-imvl.webp`,            imgH: 44,  maxW: 150 },
  { name: 'Hélylios',        src: `${BASE}/assets/img/Logos/partner/HELYLIOS-LOGO.webp`,        imgH: 44,  maxW: 150 },
  { name: 'Artus',           src: `${BASE}/assets/img/Logos/partner/Artus-Logos-.webp`,         imgH: 44,  maxW: 150 },
  { name: 'DAM',             src: `${BASE}/assets/img/Logos/partner/dam-logo.webp`,             imgH: 44,  maxW: 150 },
  { name: 'ANIR',            src: `${BASE}/assets/img/Logos/partner/anir-logo.webp`,            imgH: 72,  maxW: 190 },
  { name: 'Crédit du Maroc', src: `${BASE}/assets/img/Logos/partner/credit-du-maroc-logo.webp`, imgH: 72, maxW: 190 },
  { name: 'MIKA',            src: `${BASE}/assets/img/Logos/partner/mika-LOGO.webp`,            imgH: 44,  maxW: 150 },
  { name: 'Soudal',          src: `${BASE}/assets/img/Logos/partner/soudal-logo.webp`,          imgH: 72,  maxW: 190 },
];

/* ─── Partner pill (marquee item) ───────────────────────────────────────────── */
const PartnerPill: React.FC<{ name: string; src: string; imgH: number; maxW: number }> = ({ name, src, imgH, maxW }) => (
  <div style={{
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: '#ffffff',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: 16,
    padding: '18px 40px',
    minWidth: 220,
    height: 110,
    flexShrink: 0,
  }}>
    <img
      src={src}
      alt={name}
      style={{ height: imgH, maxWidth: maxW, objectFit: 'contain' }}
      onError={(e) => {
        const el = e.target as HTMLImageElement;
        el.style.display = 'none';
        const parent = el.parentElement;
        if (parent) {
          const span = document.createElement('span');
          span.textContent = name;
          span.style.cssText = 'font-size:13px;font-weight:600;color:#33373D;letter-spacing:0.02em;';
          parent.appendChild(span);
        }
      }}
    />
  </div>
);

/* ─── Main section ───────────────────────────────────────────────────────────── */
const Partners: React.FC = () => {
  const track = [...PARTNERS, ...PARTNERS];

  return (
    <section
      style={{
        background: '#0C1809',
        padding: '96px 0 72px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Dot grid pattern */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'radial-gradient(circle, rgba(124,179,66,0.07) 1px, transparent 1px)',
        backgroundSize: '38px 38px',
        pointerEvents: 'none',
      }} />

      {/* Top radial glow */}
      <div style={{
        position: 'absolute', top: -80, left: '50%', transform: 'translateX(-50%)',
        width: 700, height: 400,
        background: 'radial-gradient(ellipse at center, rgba(124,179,66,0.10) 0%, transparent 68%)',
        pointerEvents: 'none',
      }} />

      <div className="container" style={{ position: 'relative', zIndex: 1 }}>

        {/* ── Section header ─────────────────────────────────────────────────── */}
        <div style={{ textAlign: 'center', marginBottom: 72 }} data-aos="fade-up">
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'rgba(124,179,66,0.12)',
            border: '1px solid rgba(124,179,66,0.3)',
            borderRadius: 30, padding: '6px 20px',
            fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.12em',
            textTransform: 'uppercase', color: '#7CB342',
            marginBottom: 22,
          }}>
            <i className="isax isax-star" style={{ fontSize: 13 }} />
            Fondateurs & Partenaires
          </span>

          <h2 style={{
            fontFamily: '"Playfair Display", serif',
            fontSize: 'clamp(1.9rem, 4vw, 2.9rem)',
            fontWeight: 700,
            color: '#F5F6F8',
            lineHeight: 1.2,
            marginBottom: 18,
          }}>
            Le duo qui rend{' '}
            <em style={{
              color: '#7CB342',
              fontStyle: 'italic',
            }}>E-Leaders</em>{' '}
            possible
          </h2>

          <p style={{
            fontSize: '0.95rem', color: 'rgba(245,246,248,0.55)',
            maxWidth: 520, margin: '0 auto', lineHeight: 1.8,
          }}>
            Fondé sur la vision commune de JLM Alumni et Stellantis — un programme
            100&nbsp;% gratuit, ancré dans la réalité du marché de l'emploi marocain.
          </p>
        </div>

        {/* ── Founder cards ──────────────────────────────────────────────────── */}
        <div style={{
          display: 'flex',
          gap: 28,
          alignItems: 'stretch',
          justifyContent: 'center',
          flexWrap: 'wrap',
          marginBottom: 80,
        }}>
          {FOUNDERS.map((f, idx) => (
            <React.Fragment key={f.id}>
              {/* ── Card ── */}
              <div
                data-aos="fade-up"
                data-aos-delay={idx * 140}
                style={{
                  flex: '1 1 340px',
                  maxWidth: 430,
                  background: 'rgba(255,255,255,0.03)',
                  border: `1.5px solid ${f.cardBorder}`,
                  borderRadius: 24,
                  padding: '40px 36px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 22,
                  boxShadow: `0 0 80px ${f.cardGlow}, 0 20px 48px rgba(0,0,0,0.35)`,
                  backdropFilter: 'blur(16px)',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {/* Corner accent radial */}
                <div style={{
                  position: 'absolute', top: 0, right: 0,
                  width: 120, height: 120,
                  background: `radial-gradient(circle at top right, ${f.cardGlow.replace('0.09', '0.22').replace('0.10', '0.22')} 0%, transparent 70%)`,
                  pointerEvents: 'none',
                }} />

                {/* Logo on white card */}
                <div style={{
                  background: '#fff',
                  borderRadius: 16,
                  padding: '24px 36px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  minHeight: 100,
                  boxShadow: '0 4px 24px rgba(0,0,0,0.15)',
                }}>
                  <img
                    src={f.logo}
                    alt={f.title}
                    style={{ height: 52, maxWidth: 200, objectFit: 'contain' }}
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                </div>

                {/* Role badge */}
                <span style={{
                  display: 'inline-block',
                  background: f.roleBg,
                  border: `1px solid ${f.roleBorder}`,
                  color: f.roleColor,
                  fontSize: '0.7rem', fontWeight: 700,
                  letterSpacing: '0.09em', textTransform: 'uppercase',
                  padding: '5px 14px', borderRadius: 20,
                  alignSelf: 'flex-start',
                }}>
                  {f.roleLabel}
                </span>

                {/* Title */}
                <h3 style={{
                  fontFamily: '"Playfair Display", serif',
                  fontSize: '1.55rem', fontWeight: 700,
                  color: '#F5F6F8', margin: 0, lineHeight: 1.25,
                }}>
                  {f.title}
                </h3>

                {/* Description */}
                <p style={{
                  fontSize: '0.875rem', color: 'rgba(245,246,248,0.6)',
                  lineHeight: 1.8, margin: 0, flexGrow: 1,
                }}>
                  {f.desc}
                </p>

                {/* KPI footer strip */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '14px 18px',
                  background: f.roleBg,
                  borderRadius: 12,
                  border: `1px solid ${f.roleBorder}`,
                }}>
                  <i className={`isax ${f.kpiIcon}`} style={{ fontSize: 20, color: f.accent, flexShrink: 0 }} />
                  <div style={{ lineHeight: 1.2 }}>
                    <span style={{
                      fontFamily: '"Playfair Display", serif',
                      fontSize: '1.15rem', fontWeight: 700, color: f.accent,
                    }}>
                      {f.kpiNum}
                    </span>
                    <span style={{
                      fontSize: '0.8rem', color: 'rgba(245,246,248,0.5)', marginLeft: 8,
                    }}>
                      {f.kpiUnit}
                    </span>
                  </div>
                </div>
              </div>

              {/* ── Center "E" connector (desktop only) ── */}
              {idx === 0 && (
                <div
                  className="d-none d-xl-flex"
                  style={{
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 10,
                    flexShrink: 0,
                    padding: '0 4px',
                  }}
                >
                  <div style={{
                    width: 1, height: 72,
                    background: 'linear-gradient(to bottom, transparent, rgba(124,179,66,0.45))',
                  }} />
                  <div style={{
                    width: 58, height: 58, borderRadius: 15,
                    background: 'linear-gradient(135deg, #7CB342 0%, #3a6b1c 100%)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 0 28px rgba(124,179,66,0.4)',
                    fontFamily: '"Montserrat", sans-serif',
                    fontWeight: 800, fontSize: 26, color: '#fff',
                    letterSpacing: '-1px',
                    flexShrink: 0,
                  }}>
                    E
                  </div>
                  <div style={{
                    width: 1, height: 72,
                    background: 'linear-gradient(to bottom, rgba(124,179,66,0.45), transparent)',
                  }} />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* ── Partners divider ───────────────────────────────────────────────── */}
        <div
          style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 40 }}
          data-aos="fade-up"
        >
          <div style={{ flex: 1, height: 1, background: 'rgba(124,179,66,0.18)' }} />
          <span style={{
            fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.14em',
            textTransform: 'uppercase', color: 'rgba(245,246,248,0.38)',
            whiteSpace: 'nowrap',
          }}>
            Ils soutiennent notre mission
          </span>
          <div style={{ flex: 1, height: 1, background: 'rgba(124,179,66,0.18)' }} />
        </div>
      </div>

      {/* ── Partner marquee (full-width, outside container) ─────────────────── */}
      <div style={{ overflow: 'hidden' }} data-aos="fade-up">
        <div style={{
          display: 'flex',
          gap: 20,
          animation: 'sl-partners-scroll 38s linear infinite',
          width: 'max-content',
          paddingLeft: 20,
        }}>
          {track.map((p, i) => (
            <PartnerPill key={`${p.name}-${i}`} name={p.name} src={p.src} imgH={p.imgH} maxW={p.maxW} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Partners;
