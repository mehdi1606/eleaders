/**
 * HomeOne — E-leaders Academy
 * ─────────────────────────────────────────────────────────────────────────────
 * Cinematic page assembly. Section order follows a storytelling arc:
 *
 *  1. Hero (cinematic intro — first impression)
 *  2. Marquee (brand disciplines — context building)
 *  3. Featured Courses (3D tilt cards — product showcase)
 *  4. Why Choose Us (animated stats + visual story — social proof)
 *  5. Benefits (certificate mockup + 3 pillars — trust building)
 *  6. How It Works (split layout — conversion path)
 *  7. Brand Gallery (identity showcase — emotional depth)
 *  8. Featured Instructors (faces — human connection)
 *  9. Testimonials (social proof — peer validation)
 * 10. Cinematic CTA (full-bleed emotional closer — conversion)
 * 11. FAQ (objection handling — support)
 * 12. Footer
 */
import React, { useEffect } from 'react'
import AOS from 'aos'
import 'aos/dist/aos.css'
import { useTranslation } from 'react-i18next'

import BannerSection from './section/banner'
import Benefits from './section/benefits'
import WhyChooseUs from './section/why-choose-us'
import ApprocheSec from './section/community'
import Howitworks from './section/how-it-works'
import BrandGallery from './section/brand-gallery'
import Featureinstructor from './section/feature-instructor'
import Partners from './section/partners'
import Testimonials from './section/testimonials'
import CinematicCTA from './section/cinematic-cta'
import Faq from './section/faq'

// ── Gold marquee strip ────────────────────────────────────────────────────────
const SlMarquee: React.FC = () => {
    const items = [
        { script: 'Automatisation & IA',         mono: 'Filière'        },
        { script: 'Vente & Gestion des Stocks',  mono: 'Filière'        },
        { script: 'Soft Skills',                 mono: 'Tronc Commun'   },
        { script: 'Bureautique & Digital',       mono: 'Tronc Commun'   },
        { script: 'Branding',                    mono: 'Spécialisation' },
        { script: 'Mini-Projets',                mono: 'Bootcamp'       },
        { script: 'Employabilité',               mono: 'Atelier'        },
        { script: 'Sécurité au Travail',         mono: 'Module'         },
    ]
    const track = [...items, ...items]

    return (
        <div className="sl-marquee">
            <div className="sl-marquee__track">
                {track.map((item, i) => (
                    <div key={i} className="sl-marquee__item">
                        <span className="sl-marquee__text">{item.script}</span>
                        <span className="sl-marquee__dot">✦</span>
                        <span className="sl-marquee__text-mono">{item.mono}</span>
                        <span className="sl-marquee__dot">✦</span>
                    </div>
                ))}
            </div>
        </div>
    )
}

// ── Page ──────────────────────────────────────────────────────────────────────
const HomeOne: React.FC = () => {
    const { t } = useTranslation();
    useEffect(() => {
        AOS.init({
            once: true,
            easing: 'ease-out-cubic',
            duration: 800,
            offset: 55,
        })
        AOS.refresh()
    }, [])

    return (
        <div>
            {/* 1 — Cinematic hero */}
            <BannerSection />

            {/* 2 — Marquee discipline strip */}
            <SlMarquee />

            {/* 3 — Featured Courses (hidden until courses are published) */}
            {/* <Featuredcourse /> */}

            {/* 4 — Why Choose Us (programme stats) */}
            <WhyChooseUs />

            {/* 5 — Notre approche intégrée (4 cards) */}
            <ApprocheSec />

            {/* 6 — How It Works / Parcours 180h */}
            <Howitworks />

            {/* 7 — Benefits */}
            <Benefits />

            {/* 8 — Brand Identity Gallery */}
            <BrandGallery />

            {/* 9 — Featured Instructors */}
            <Featureinstructor />

            {/* 10 — Founders & Partners */}
            <Partners />

            {/* 11 — Testimonials bénéficiaires */}
            <Testimonials />

            {/* 12 — Cinematic CTA (full-bleed) */}
            <CinematicCTA />

            {/* 13 — FAQ */}
            <Faq />
        </div>
    )
}

export default HomeOne
