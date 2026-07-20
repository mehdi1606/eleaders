import React from 'react'
import { useTranslation } from 'react-i18next'
import Slider from 'react-slick'
import 'slick-carousel/slick/slick.css'
import 'slick-carousel/slick/slick-theme.css'

const Stars = () => (
    <div className="sl-testimonial-card__stars">
        {[1, 2, 3, 4, 5].map(i => (
            <i key={i} className="fa-solid fa-star" style={{ marginRight: '2px' }} />
        ))}
    </div>
)

const Testimonials = () => {
    const { t } = useTranslation();

    const testimonials = [
        {
            text: "Le programme m'a donné les bases que je n'avais jamais eues. Les modules sur la bureautique et le branding m'ont ouvert des portes que je ne pensais pas accessibles. Aujourd'hui j'ai décroché un stage dans une entreprise partenaire.",
            name: 'Youssef El M.',
            role: 'Filière Automatisation & IA · Centre Oasis, Casablanca',
            avatar: null,
            initials: 'YE',
            dark: false,
        },
        {
            text: "Ce qui m'a le plus marqué, c'est l'accompagnement humain. On n'était pas juste des numéros — les formateurs connaissaient notre situation, nos difficultés. Le suivi trimestriel m'a aidé à rester motivé jusqu'au bout.",
            name: 'Fatima Z.',
            role: 'Filière Vente & Gestion des Stocks · École 2ème Chance, Aïn Chok',
            avatar: null,
            initials: 'FZ',
            dark: true,
        },
        {
            text: "La cérémonie de clôture avec Stellantis était un moment fort. Recevoir une certification reconnue par une grande entreprise internationale, ça change la façon dont on se présente sur le marché du travail.",
            name: 'Karim B.',
            role: 'Filière Automatisation & IA · École 2ème Chance, Nouaceur',
            avatar: null,
            initials: 'KB',
            dark: false,
        },
    ]
    const sliderSettings = {
        infinite: true,
        slidesToShow: 3,
        slidesToScroll: 1,
        dots: true,
        autoplay: true,
        autoplaySpeed: 5500,
        pauseOnHover: true,
        responsive: [
            { breakpoint: 1100, settings: { slidesToShow: 2, slidesToScroll: 1 } },
            { breakpoint: 640, settings: { slidesToShow: 1, slidesToScroll: 1 } },
        ],
    }

    return (
        <section
            className="sl-section"
            style={{
                position: 'relative',
                overflow: 'hidden',
                backgroundColor: 'var(--sl-blush)',
            }}
        >
            {/* ── Atmospheric background image — luxury satin ribbon ── */}
            <div
                style={{
                    position: 'absolute', inset: 0,
                    backgroundImage: `url(https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1400&q=80&auto=format&fit=crop)`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    opacity: 0.06,
                    pointerEvents: 'none',
                    zIndex: 0,
                }}
            />

            {/* ── Decorative geometric overlay ── */}
            <div aria-hidden="true" style={{ position: 'absolute', bottom: 0, right: '5%', width: '260px', opacity: 0.05, pointerEvents: 'none', zIndex: 0 }}>
                <svg viewBox="0 0 260 260" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#7CB342" strokeWidth="1">
                    <circle cx="130" cy="130" r="120"/><circle cx="130" cy="130" r="80"/><circle cx="130" cy="130" r="40"/>
                    <line x1="10" y1="130" x2="250" y2="130"/><line x1="130" y1="10" x2="130" y2="250"/>
                </svg>
            </div>

            <div className="container" style={{ position: 'relative', zIndex: 1 }}>
                {/* Header */}
                <div
                    className="sl-section__header center"
                    data-aos="fade-up"
                    data-aos-duration="800"
                >
                    <div className="sl-ornament justify-content-center">
                        <span className="sl-script" style={{ fontSize: '1.8rem' }}>Témoignages</span>
                    </div>
                    <h2 style={{ marginTop: '0.5rem' }}>Ce que disent nos bénéficiaires</h2>
                    <p>
                        Des témoignages réels de jeunes qui ont suivi le programme Digital Skills For Future avec JLM Alumni et Stellantis.
                    </p>
                </div>

                {/* Slider */}
                <div className="sl-slider-wrap" data-aos="fade-up" data-aos-delay="100" data-aos-duration="900">
                    <Slider {...sliderSettings}>
                        {testimonials.map((testimonial, i) => (
                            <div key={i} className="px-2">
                                <div className={`sl-testimonial-card${testimonial.dark ? ' sl-testimonial-card--dark' : ''}`}>
                                    <div className="sl-testimonial-card__quote">"</div>
                                    <p className="sl-testimonial-card__text">{testimonial.text}</p>
                                    <div className="sl-testimonial-card__footer">
                                        {/* Avatar initials circle */}
                                        <div className="sl-testimonial-card__avatar" style={{
                                            background: testimonial.dark ? 'rgba(124,179,66,0.2)' : 'rgba(24,24,24,0.12)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        }}>
                                            <span style={{
                                                fontFamily: 'var(--sl-font-display)',
                                                fontSize: '0.85rem',
                                                fontWeight: 700,
                                                color: testimonial.dark ? 'var(--sl-gold)' : 'var(--sl-burgundy)',
                                            }}>
                                                {testimonial.initials}
                                            </span>
                                        </div>
                                        <div>
                                            <div className="sl-testimonial-card__name">{testimonial.name}</div>
                                            <div className="sl-testimonial-card__role">{testimonial.role}</div>
                                        </div>
                                        <Stars />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </Slider>
                </div>

                {/* Trust stats below testimonials */}
                <div
                    className="row g-4 mt-5 justify-content-center"
                    data-aos="fade-up"
                    data-aos-delay="200"
                    data-aos-duration="800"
                >
                    {[
                        { value: '41',   label: 'bénéficiaires identifiés' },
                        { value: '3',    label: 'centres à Casablanca' },
                        { value: '180h', label: 'de formation par participant' },
                    ].map((stat, i) => (
                        <div key={i} className="col-auto text-center">
                            <div style={{
                                fontFamily: 'var(--sl-font-display)',
                                fontSize: '2.4rem',
                                fontWeight: 700,
                                color: 'var(--sl-burgundy)',
                                lineHeight: 1,
                            }}>
                                {stat.value}
                            </div>
                            <div style={{
                                fontFamily: 'var(--sl-font-body)',
                                fontSize: '0.62rem',
                                letterSpacing: '0.18em',
                                textTransform: 'uppercase',
                                color: 'rgba(24,24,24,0.5)',
                                marginTop: '0.4rem',
                            }}>
                                {stat.label}
                            </div>
                        </div>
                    ))}
                </div>

            </div>
        </section>
    )
}

export default Testimonials
