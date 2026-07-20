import React from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { all_routes } from '../../router/all_routes'

const FORMATION_LINKS = [
  { label: 'Toutes les formations', to: 'courseList' },
  { label: 'Programme Digital Skills', to: 'courseList' },
  { label: 'Certification Stellantis', to: 'courseList' },
  { label: 'Mon espace apprenant', to: 'studentDashboard' },
]

const APROPOS_LINKS = [
  { label: 'JLM Alumni', to: 'about_us' },
  { label: 'Nos partenaires', to: 'about_us' },
  { label: 'Actualités', to: 'blogGrid' },
  { label: 'Contact', to: 'contactUs' },
]

const LEGAL_LINKS = [
  { label: "Conditions d'utilisation", to: 'termsConditions' },
  { label: 'Politique de confidentialité', to: 'privacyPolicy' },
]

const Footer = () => {
    const { t } = useTranslation()
    const route = all_routes

    return (
        <footer className="sl-footer" style={{ position: 'relative', overflow: 'hidden' }}>
            {/* Geometric pattern overlay */}
            <div aria-hidden="true" style={{
                position: 'absolute', inset: 0,
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Ccircle cx='100' cy='100' r='90' fill='none' stroke='rgba(124,179,66,0.06)' stroke-width='1'/%3E%3Ccircle cx='100' cy='100' r='50' fill='none' stroke='rgba(124,179,66,0.04)' stroke-width='1'/%3E%3C/svg%3E")`,
                backgroundRepeat: 'repeat',
                backgroundSize: '200px 200px',
                pointerEvents: 'none',
                zIndex: 0,
            }} />

            <div className="container" style={{ position: 'relative', zIndex: 1 }}>
                <div className="row row-gap-5">

                    {/* ── Brand column ── */}
                    <div className="col-lg-4">
                        <div style={{ marginBottom: '0.5rem' }}>
                            <img
                                src={`${process.env.PUBLIC_URL}/assets/img/Logos/ledrs-blanc.webp`}
                                alt="E-Leaders by JLM Alumni"
                                style={{ height: 44, width: 'auto', objectFit: 'contain' }}
                                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                            />
                        </div>

                        <div className="sl-footer__divider" />

                        <p className="sl-footer__description">
                            {t('footer.descriptionLong', "Programme gratuit de formation aux compétences digitales pour les jeunes marocains — 120 bénéficiaires par an, en partenariat avec Stellantis et JLM Alumni.")}
                        </p>
                        <div className="sl-footer__tagline">former les leaders de demain</div>

                        <div className="sl-footer__social">
                            <a href="#" aria-label="Instagram"><i className="fa-brands fa-instagram" /></a>
                            <a href="#" aria-label="LinkedIn"><i className="fa-brands fa-linkedin-in" /></a>
                            <a href="#" aria-label="Facebook"><i className="fa-brands fa-facebook-f" /></a>
                        </div>
                    </div>

                    {/* ── Links columns ── */}
                    <div className="col-lg-8">
                        <div className="row row-gap-4">
                            <div className="col-6 col-md-4">
                                <div className="sl-footer__heading">Formation</div>
                                <ul className="sl-footer__links">
                                    {FORMATION_LINKS.map(l => (
                                        <li key={l.label}>
                                            <Link to={(route as Record<string, string>)[l.to] || '#'}>{l.label}</Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="col-6 col-md-4">
                                <div className="sl-footer__heading">À propos</div>
                                <ul className="sl-footer__links">
                                    {APROPOS_LINKS.map(l => (
                                        <li key={l.label}>
                                            <Link to={(route as Record<string, string>)[l.to] || '#'}>{l.label}</Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="col-6 col-md-4">
                                <div className="sl-footer__heading">Légal</div>
                                <ul className="sl-footer__links">
                                    {LEGAL_LINKS.map(l => (
                                        <li key={l.label}>
                                            <Link to={(route as Record<string, string>)[l.to] || '#'}>{l.label}</Link>
                                        </li>
                                    ))}
                                </ul>
                                <div style={{ marginTop: '1.5rem' }}>
                                    <div className="sl-footer__heading" style={{ marginBottom: '0.75rem' }}>Partenaires</div>
                                    <div style={{ color: 'rgba(245,246,248,0.5)', fontSize: 12, lineHeight: 1.9, letterSpacing: '0.02em' }}>
                                        Stellantis<br />
                                        JLM Alumni<br />
                                        Mikafric<br />
                                        INDH
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                {/* ── Bottom bar ── */}
                <div className="sl-footer__border" />
                <div className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-3 w-100 pb-4">
                    <p className="sl-footer__copy mb-0">
                        © {new Date().getFullYear()} E-leaders by JLM Alumni. Tous droits réservés.
                    </p>
                    <div className="sl-footer__bottom-links">
                        <Link to={route.termsConditions}>Conditions</Link>
                        <Link to={route.privacyPolicy}>Confidentialité</Link>
                    </div>
                </div>
            </div>
        </footer>
    )
}

export default Footer
