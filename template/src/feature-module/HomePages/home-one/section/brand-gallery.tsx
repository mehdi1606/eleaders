import React from 'react'
import { Link } from 'react-router-dom'
import { all_routes } from '../../../router/all_routes'

const GALLERY = [
  {
    src: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=900&q=80&auto=format&fit=crop',
    alt: 'Session de formation E-Leaders — atelier Digital Skills For Future',
    caption: 'Session de Formation',
    span: 'col-12 col-md-6',
    aspectRatio: '4/3',
  },
  {
    src: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&q=80&auto=format&fit=crop',
    alt: 'Accompagnement personnalisé — formateur E-Leaders',
    caption: 'Accompagnement',
    span: 'col-6 col-md-3',
    aspectRatio: '3/4',
  },
  {
    src: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&q=80&auto=format&fit=crop',
    alt: 'Bootcamp E-Leaders — mini-projets et employabilité',
    caption: 'Bootcamp',
    span: 'col-6 col-md-3',
    aspectRatio: '3/4',
  },
  {
    src: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80&auto=format&fit=crop',
    alt: 'Filière Automatisation & IA — compétences digitales',
    caption: 'Filière Digitale',
    span: 'col-12 col-sm-6 col-md-4',
    aspectRatio: '3/2',
  },
  {
    src: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800&q=80&auto=format&fit=crop',
    alt: 'Job Day E-Leaders — insertion professionnelle à Casablanca',
    caption: 'Job Day',
    span: 'col-6 col-sm-6 col-md-4',
    aspectRatio: '3/2',
  },
  {
    src: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&q=80&auto=format&fit=crop',
    alt: 'Cérémonie de certification Stellantis × E-Leaders',
    caption: 'Certification Stellantis',
    span: 'col-6 col-sm-6 col-md-4',
    aspectRatio: '3/2',
  },
]

const BrandGallery = () => {
  return (
    <section className="sl-section sl-section--burg" style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Geometric decoration top-right */}
      <div aria-hidden="true" style={{ position: 'absolute', top: 0, right: 0, width: '38%', opacity: 0.05, pointerEvents: 'none' }}>
        <svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#7CB342" strokeWidth="0.8">
          <circle cx="400" cy="0" r="300"/><circle cx="400" cy="0" r="200"/><circle cx="400" cy="0" r="100"/>
        </svg>
      </div>
      {/* Geometric decoration bottom-left */}
      <div aria-hidden="true" style={{ position: 'absolute', bottom: 0, left: 0, width: '32%', opacity: 0.05, pointerEvents: 'none' }}>
        <svg viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#F2A626" strokeWidth="0.8">
          <polygon points="0,320 320,320 0,0"/><polygon points="0,320 200,320 0,120"/>
        </svg>
      </div>

      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div className="sl-section__header center" data-aos="fade-up" data-aos-duration="800">
          <div className="sl-ornament justify-content-center">
            <span className="sl-script" style={{ fontSize: '1.8rem', color: 'var(--sl-gold)' }}>
              Impact & Formation
            </span>
          </div>
          <h2 className="light" style={{ marginTop: '0.5rem' }}>Le programme en action</h2>
          <p className="light" style={{ maxWidth: 560, margin: '0 auto' }}>
            Découvrez les moments clés du parcours E-Leaders : sessions de formation, bootcamps, certifications et insertion professionnelle à Casablanca.
          </p>
        </div>

        {/* Gallery grid */}
        <div className="row g-3">
          {GALLERY.map((item, i) => (
            <div
              key={i}
              className={item.span}
              data-aos="fade-up"
              data-aos-delay={i * 80}
              data-aos-duration="800"
            >
              <div
                style={{
                  position: 'relative',
                  overflow: 'hidden',
                  aspectRatio: item.aspectRatio,
                  cursor: 'pointer',
                }}
                className="sl-gallery-item"
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  style={{
                    width: '100%', height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                    transition: 'transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                  }}
                />
                <div className="sl-gallery-item__overlay">
                  <span className="sl-gallery-item__caption">{item.caption}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-5" data-aos="fade-up" data-aos-delay="200" data-aos-duration="700">
          <Link to={all_routes.register} className="sl-btn-gold">
            Rejoindre la cohorte <i className="isax isax-arrow-right-1" />
          </Link>
        </div>
      </div>
    </section>
  )
}

export default BrandGallery
