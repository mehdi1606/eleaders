import React from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { all_routes } from '../../router/all_routes'

const Footer = () => {
    const { t } = useTranslation()
    const route = all_routes

    return (
        <footer className="sl-footer" style={{ position: 'relative', overflow: 'hidden' }}>
            {/* Decorative toile cover as ultra-faint footer bg */}
            <div
                style={{
                    position: 'absolute', inset: 0,
                    backgroundImage: `url(${process.env.PUBLIC_URL}/assets/img/cover/A5 cover.jpg)`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center top',
                    opacity: 0.03,
                    pointerEvents: 'none',
                    zIndex: 0,
                }}
            />

            <div className="container" style={{ position: 'relative', zIndex: 1 }}>
                <div className="row row-gap-5">

                    {/* ── Brand column ── */}
                    <div className="col-lg-4">
                        {/* E-leaders wordmark */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', marginBottom: '0.5rem' }}>
                            <div style={{
                                width: 52, height: 52, borderRadius: 12, flexShrink: 0,
                                background: 'linear-gradient(135deg, #7CB342 0%, #4E7D2C 100%)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: '#fff', fontWeight: 800, fontSize: 26, fontFamily: '"Montserrat", sans-serif',
                            }}>E</div>
                            <div>
                                <div className="sl-footer__brand-name">E-leaders</div>
                                <div className="sl-footer__brand-sub">by jlmalumni</div>
                            </div>
                        </div>

                        <div className="sl-footer__divider" />

                        <p className="sl-footer__description">
                            {t('footer.descriptionLong', "Plateforme de formation gratuite pour les étudiants : des cours encadrés, un suivi de progression et un accompagnement de proximité par les coordinateurs.")}
                        </p>
                        <div className="sl-footer__tagline">former les leaders de demain</div>

                        <div className="sl-footer__social">
                            <a href="#" aria-label="Instagram"><i className="fa-brands fa-instagram" /></a>
                            <a href="#" aria-label="Facebook"><i className="fa-brands fa-facebook-f" /></a>
                        </div>
                    </div>

                    {/* ── Links columns ── */}
                    <div className="col-lg-8">
                        <div className="row row-gap-4">
                            <div className="col-6 col-md-4">
                                <div className="sl-footer__heading">{t('footer.learn', 'Learn')}</div>
                                <ul className="sl-footer__links">
                                    <li><Link to={route.courseList}>{t('footer.allCourses', 'All Courses')}</Link></li>
                                    <li><Link to={route.instructorList}>{t('footer.instructors', 'Instructors')}</Link></li>
                                    <li><Link to={route.courseGrid}>{t('student.certificates.title', 'Certificates')}</Link></li>
                                </ul>
                            </div>
                            <div className="col-6 col-md-4">
                                <div className="sl-footer__heading">{t('footer.academy', 'Academy')}</div>
                                <ul className="sl-footer__links">
                                    <li><Link to={route.about_us}>{t('footer.about', 'About Us')}</Link></li>
                                    <li><Link to={route.instructorList}>{t('footer.ourArtists', 'Our Artists')}</Link></li>
                                    <li><Link to={route.blogGrid}>{t('footer.journal', 'Journal')}</Link></li>
                                    <li><Link to={route.FAQ}>{t('footer.faq', 'FAQs')}</Link></li>
                                    <li><Link to={route.contactUs}>{t('footer.contact', 'Contact')}</Link></li>
                                </ul>
                            </div>
                            <div className="col-6 col-md-4">
                                <div className="sl-footer__heading">{t('footer.legal', 'Legal')}</div>
                                <ul className="sl-footer__links">
                                    <li><Link to={route.termsConditions}>{t('footer.termsOfUse', 'Terms of Use')}</Link></li>
                                    <li><Link to={route.privacyPolicy}>{t('footer.privacy', 'Privacy Policy')}</Link></li>
                                    <li><Link to="#">{t('footer.cookiePolicy', 'Cookie Policy')}</Link></li>
                                    <li><Link to="#">{t('footer.refundPolicy', 'Refund Policy')}</Link></li>
                                </ul>
                            </div>
                        </div>
                    </div>

                </div>

                {/* ── Bottom bar ── */}
                <div className="sl-footer__border" />
                <div className="d-flex flex-column align-items-center gap-4">

                    {/* Copyright + links row */}
                    <div className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-3 w-100">
                        <p className="sl-footer__copy mb-0">
                            © {new Date().getFullYear()} E-leaders By jlmalumni. {t('footer.allRightsReserved', 'All rights reserved.')}
                        </p>
                        <div className="sl-footer__bottom-links">
                            <Link to={route.termsConditions}>{t('footer.terms', 'Terms')}</Link>
                            <Link to={route.privacyPolicy}>{t('footer.privacy', 'Privacy')}</Link>
                            <Link to="#">{t('footer.cookies', 'Cookies')}</Link>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    )
}

export default Footer
