import React from 'react'
import { Link } from 'react-router-dom'
import { all_routes } from '../../../router/all_routes'

const PHASES = [
  {
    img: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=900&q=80&auto=format&fit=crop',
    badge: 'FORMER',
    accent: '#7CB342',
    num: '01',
    title: 'Tronc Commun · 90h',
    text: 'Soft skills, bureautique, digital et branding — une base solide pour tous les bénéficiaires.',
  },
  {
    img: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900&q=80&auto=format&fit=crop',
    badge: 'SPÉCIALISER',
    accent: '#F2A626',
    num: '02',
    title: 'Filière Digitale · 60h',
    text: 'Automatisation & IA ou Vente & Gestion des Stocks — choisissez votre expertise.',
  },
  {
    img: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=900&q=80&auto=format&fit=crop',
    badge: 'INSÉRER',
    accent: '#E94F58',
    num: '03',
    title: 'Bootcamps & Job Days · 30h',
    text: 'Mini-projets, certification Stellantis et insertion auprès de 10 partenaires entreprises.',
  },
]

const Howitworks = () => {
  return (
    <>
      <style>{`
        .sl-phases {
          background: #181818;
          padding: 100px 0 0;
          overflow: hidden;
        }
        .sl-phases__grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          margin-top: 60px;
        }
        .sl-phase-card {
          position: relative;
          height: 540px;
          overflow: hidden;
        }
        .sl-phase-card:hover .sl-phase-card__img {
          transform: scale(1.06);
        }
        .sl-phase-card__img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.9s cubic-bezier(0.4,0,0.2,1);
        }
        .sl-phase-card__overlay {
          position: absolute;
          inset: 0;
          z-index: 1;
          transition: opacity 0.4s;
        }
        .sl-phase-card__num {
          position: absolute;
          top: 24px;
          right: 24px;
          z-index: 2;
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 5rem;
          font-weight: 900;
          color: rgba(255,255,255,0.07);
          line-height: 1;
          pointer-events: none;
          user-select: none;
        }
        .sl-phase-card__content {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          padding: 36px 30px;
          z-index: 2;
        }
        .sl-phase-card__badge {
          display: inline-block;
          padding: 4px 14px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          margin-bottom: 14px;
        }
        .sl-phase-card__title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.35rem;
          font-weight: 700;
          color: #fff;
          margin: 0 0 10px;
          line-height: 1.25;
        }
        .sl-phase-card__text {
          font-size: 0.82rem;
          color: rgba(255,255,255,0.68);
          line-height: 1.75;
          margin: 0;
        }
        .sl-phase-card__divider {
          position: absolute;
          top: 0;
          right: 0;
          width: 1px;
          height: 100%;
          background: rgba(255,255,255,0.06);
          z-index: 3;
        }
        .sl-phases__cta {
          padding: 64px 0;
          text-align: center;
        }
        @media (max-width: 900px) {
          .sl-phases__grid { grid-template-columns: 1fr; }
          .sl-phase-card { height: 400px; }
          .sl-phase-card__num { font-size: 3.5rem; }
        }
      `}</style>

      <section className="sl-phases">
        {/* Header */}
        <div className="container">
          <div
            className="sl-section__header center"
            data-aos="fade-up"
            data-aos-duration="800"
          >
            <div className="sl-ornament justify-content-center">
              <span className="sl-script" style={{ fontSize: '1.8rem', color: 'var(--sl-gold)' }}>
                Le parcours 180h
              </span>
            </div>
            <h2 className="light" style={{ marginTop: '0.5rem' }}>
              De la candidature à l'insertion
            </h2>
            <p className="light">
              Un programme structuré en 3 phases pour former, spécialiser et insérer chaque bénéficiaire.
            </p>
          </div>
        </div>

        {/* Phase image grid */}
        <div className="sl-phases__grid" data-aos="fade-up" data-aos-delay="150" data-aos-duration="900">
          {PHASES.map((p, i) => (
            <div key={i} className="sl-phase-card">
              <img
                className="sl-phase-card__img"
                src={p.img}
                alt={p.title}
                loading="lazy"
              />
              {/* Gradient overlay — tinted toward phase accent */}
              <div
                className="sl-phase-card__overlay"
                style={{
                  background: `linear-gradient(160deg, ${p.accent}18 0%, rgba(0,0,0,0.0) 40%, rgba(0,0,0,0.88) 100%)`,
                }}
              />
              {/* Large ghost number */}
              <span className="sl-phase-card__num">{p.num}</span>
              {/* Column divider */}
              {i < PHASES.length - 1 && <div className="sl-phase-card__divider" />}
              {/* Content */}
              <div className="sl-phase-card__content">
                <span
                  className="sl-phase-card__badge"
                  style={{
                    background: `${p.accent}22`,
                    color: p.accent,
                    border: `1px solid ${p.accent}66`,
                  }}
                >
                  {p.badge}
                </span>
                <h3 className="sl-phase-card__title">{p.title}</h3>
                <p className="sl-phase-card__text">{p.text}</p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="container">
          <div className="sl-phases__cta" data-aos="fade-up" data-aos-duration="700">
            <Link to={all_routes.register} className="sl-btn-gold">
              Rejoindre la prochaine cohorte <i className="isax isax-arrow-right-1" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}

export default Howitworks
