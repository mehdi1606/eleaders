import React from 'react'
import { Link } from 'react-router-dom'
import { all_routes } from '../../../feature-module/router/all_routes'

const NAV_LINKS = [
  { label: 'Accueil',       to: all_routes.homeone    },
  { label: 'Le Programme',  to: all_routes.about_us   },
  { label: 'Nos Formations',to: all_routes.courseList  },
  { label: 'Actualités',    to: all_routes.blogGrid   },
  { label: 'FAQ',           to: all_routes.FAQ        },
]

const STUDENT_LINKS = [
  { label: 'Se connecter',           to: all_routes.login          },
  { label: 'Déposer ma candidature', to: all_routes.contactUs      },
  { label: 'Tableau de bord',        to: all_routes.studentDashboard },
  { label: 'Mes formations',         to: all_routes.studentCourses  },
  { label: 'Confidentialité',        to: all_routes.privacyPolicy  },
]

const PARTNERS = ['Stellantis', 'JLM Alumni', 'Mikafric', 'ManpowerGroup', 'Centre American', 'INDH']

const Footer = () => {
  const year = new Date().getFullYear()

  return (
    <>
      <style>{`
        /* ── Pre-footer CTA band ───────────────────────────────────────── */
        .sl-footer-cta {
          background: linear-gradient(135deg, #3a6b1c 0%, #7CB342 60%, #5a9828 100%);
          padding: 72px 0;
          position: relative;
          overflow: hidden;
        }
        .sl-footer-cta::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Ccircle cx='30' cy='30' r='28' fill='none' stroke='rgba(255,255,255,0.06)' stroke-width='1'/%3E%3C/svg%3E");
          background-size: 60px 60px;
          pointer-events: none;
        }
        .sl-footer-cta__sub {
          display: block;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.65);
          margin-bottom: 10px;
        }
        .sl-footer-cta__headline {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(1.5rem, 3vw, 2.4rem);
          font-weight: 800;
          color: #fff;
          margin: 0;
          line-height: 1.25;
        }
        .sl-footer-cta__btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: #fff;
          color: #3a6b1c;
          padding: 15px 30px;
          border-radius: 50px;
          font-weight: 800;
          font-size: 14px;
          text-decoration: none;
          transition: background 0.2s, transform 0.2s;
          white-space: nowrap;
        }
        .sl-footer-cta__btn:hover {
          background: #edfade;
          transform: translateY(-2px);
          color: #2d5516;
          text-decoration: none;
        }

        /* ── Main footer ──────────────────────────────────────────────── */
        .sl-new-footer {
          background: #0D1108;
          color: rgba(255,255,255,0.55);
        }
        .sl-new-footer__main {
          padding: 80px 0 48px;
          border-bottom: 1px solid rgba(124,179,66,0.1);
        }
        .sl-new-footer__logo-wrap {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
          text-decoration: none;
        }
        .sl-new-footer__logo-mark {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          background: linear-gradient(135deg, #7CB342 0%, #4E7D2C 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 22px;
          font-weight: 900;
          color: #fff;
          flex-shrink: 0;
        }
        .sl-new-footer__logo-name {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.1rem;
          font-weight: 700;
          color: #fff;
          display: block;
          line-height: 1.1;
        }
        .sl-new-footer__logo-tagline {
          font-size: 10px;
          font-weight: 700;
          color: #7CB342;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          display: block;
        }
        .sl-new-footer__desc {
          font-size: 13.5px;
          line-height: 1.85;
          color: rgba(255,255,255,0.45);
          margin-bottom: 24px;
          max-width: 320px;
        }
        .sl-new-footer__socials {
          display: flex;
          gap: 10px;
        }
        .sl-new-footer__social {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background: rgba(124,179,66,0.1);
          border: 1px solid rgba(124,179,66,0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          color: rgba(255,255,255,0.5);
          font-size: 16px;
          text-decoration: none;
          transition: background 0.2s, color 0.2s;
        }
        .sl-new-footer__social:hover {
          background: rgba(124,179,66,0.2);
          color: #7CB342;
          text-decoration: none;
        }
        .sl-new-footer__col-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 0.78rem;
          font-weight: 700;
          color: #fff;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          margin-bottom: 18px;
          padding-bottom: 10px;
          border-bottom: 1px solid rgba(124,179,66,0.15);
        }
        .sl-new-footer__links {
          list-style: none;
          padding: 0;
          margin: 0;
        }
        .sl-new-footer__links li { margin-bottom: 9px; }
        .sl-new-footer__links a {
          color: rgba(255,255,255,0.45);
          text-decoration: none;
          font-size: 13.5px;
          transition: color 0.2s;
          display: inline-flex;
          align-items: center;
          gap: 7px;
        }
        .sl-new-footer__links a::before {
          content: '';
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: rgba(124,179,66,0.35);
          flex-shrink: 0;
          transition: background 0.2s;
        }
        .sl-new-footer__links a:hover { color: #7CB342; text-decoration: none; }
        .sl-new-footer__links a:hover::before { background: #7CB342; }
        .sl-new-footer__contact-row {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 16px;
        }
        .sl-new-footer__contact-icon {
          width: 34px;
          height: 34px;
          border-radius: 8px;
          background: rgba(124,179,66,0.1);
          border: 1px solid rgba(124,179,66,0.18);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #7CB342;
          font-size: 13px;
          flex-shrink: 0;
        }
        .sl-new-footer__contact-label {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.35);
          display: block;
          margin-bottom: 2px;
        }
        .sl-new-footer__contact-val {
          font-size: 13px;
          color: rgba(255,255,255,0.6);
          line-height: 1.5;
          margin: 0;
        }

        /* ── Partners bar ─────────────────────────────────────────────── */
        .sl-new-footer__partners {
          padding: 20px 0;
          border-bottom: 1px solid rgba(124,179,66,0.07);
        }
        .sl-new-footer__partners-inner {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px 0;
        }
        .sl-new-footer__partners-label {
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.2);
          margin-right: 18px;
          flex-shrink: 0;
        }
        .sl-new-footer__partner {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.07em;
          color: rgba(255,255,255,0.28);
          padding: 4px 14px;
          border-right: 1px solid rgba(255,255,255,0.07);
          transition: color 0.2s;
        }
        .sl-new-footer__partner:last-child { border-right: none; }
        .sl-new-footer__partner:hover { color: rgba(124,179,66,0.75); }

        /* ── Bottom bar ───────────────────────────────────────────────── */
        .sl-new-footer__bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
          padding: 18px 0;
        }
        .sl-new-footer__copyright {
          font-size: 12px;
          color: rgba(255,255,255,0.22);
          margin: 0;
        }
        .sl-new-footer__legal {
          display: flex;
          gap: 20px;
          list-style: none;
          padding: 0;
          margin: 0;
        }
        .sl-new-footer__legal a {
          font-size: 11.5px;
          color: rgba(255,255,255,0.22);
          text-decoration: none;
          transition: color 0.2s;
        }
        .sl-new-footer__legal a:hover { color: #7CB342; }
        @media (max-width: 576px) {
          .sl-new-footer__bottom { flex-direction: column; align-items: center; text-align: center; }
          .sl-footer-cta { text-align: center; }
        }
      `}</style>

      {/* ── Pre-footer CTA band ─────────────────────────────────────── */}
      <div className="sl-footer-cta">
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <span className="sl-footer-cta__sub">Prochain appel à candidatures · Casablanca</span>
              <h2 className="sl-footer-cta__headline">
                Vous avez entre 18 et 30 ans ?<br />
                Rejoignez la prochaine cohorte E-Leaders.
              </h2>
            </div>
            <div className="col-lg-4 d-flex justify-content-lg-end">
              <Link to={all_routes.contactUs} className="sl-footer-cta__btn">
                Déposer ma candidature
                <i className="isax isax-arrow-right-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main footer ─────────────────────────────────────────────── */}
      <footer className="sl-new-footer">
        <div className="sl-new-footer__main">
          <div className="container">
            <div className="row row-gap-5">

              {/* Brand */}
              <div className="col-lg-4">
                <Link to={all_routes.homeone} className="sl-new-footer__logo-wrap">
                  <img
                    src={`${process.env.PUBLIC_URL}/assets/img/Logos/ledrs-blanc.webp`}
                    alt="E-Leaders by JLM Alumni"
                    style={{ height: 40, width: 'auto', objectFit: 'contain' }}
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                </Link>
                <p className="sl-new-footer__desc">
                  Plateforme du programme <strong style={{ color: '#7CB342' }}>Digital Skills For Future</strong> — portée par <strong style={{ color: 'rgba(255,255,255,0.7)' }}>JLM Alumni</strong> en partenariat avec <strong style={{ color: 'rgba(255,255,255,0.7)' }}>Stellantis</strong>. Former, accompagner et insérer 120 jeunes par an.
                </p>
                <div className="sl-new-footer__socials">
                  <a href="https://instagram.com/jlm.alumni" target="_blank" rel="noopener noreferrer" className="sl-new-footer__social" aria-label="Instagram">
                    <i className="isax isax-instagram" />
                  </a>
                  <a href="https://linkedin.com/company/jeunes-leaders-marocains-alumni-jlm-alumni" target="_blank" rel="noopener noreferrer" className="sl-new-footer__social" aria-label="LinkedIn">
                    <i className="isax isax-linkedin-1" />
                  </a>
                  <a href="https://facebook.com/AssociationJLM" target="_blank" rel="noopener noreferrer" className="sl-new-footer__social" aria-label="Facebook">
                    <i className="isax isax-facebook" />
                  </a>
                </div>
              </div>

              {/* Navigation */}
              <div className="col-6 col-lg-2">
                <p className="sl-new-footer__col-title">Navigation</p>
                <ul className="sl-new-footer__links">
                  {NAV_LINKS.map((l) => (
                    <li key={l.label}><Link to={l.to}>{l.label}</Link></li>
                  ))}
                </ul>
              </div>

              {/* Espace étudiant */}
              <div className="col-6 col-lg-2">
                <p className="sl-new-footer__col-title">Espace Étudiant</p>
                <ul className="sl-new-footer__links">
                  {STUDENT_LINKS.map((l) => (
                    <li key={l.label}><Link to={l.to}>{l.label}</Link></li>
                  ))}
                </ul>
              </div>

              {/* Contact */}
              <div className="col-lg-4">
                <p className="sl-new-footer__col-title">Contact</p>

                <div className="sl-new-footer__contact-row">
                  <div className="sl-new-footer__contact-icon"><i className="isax isax-location" /></div>
                  <div>
                    <span className="sl-new-footer__contact-label">Adresse</span>
                    <p className="sl-new-footer__contact-val">Complexe Social INDH — Sidi Maarouf,<br />Préfecture Aïn Chok, Casablanca</p>
                  </div>
                </div>

                <div className="sl-new-footer__contact-row">
                  <div className="sl-new-footer__contact-icon"><i className="isax isax-sms" /></div>
                  <div>
                    <span className="sl-new-footer__contact-label">Email</span>
                    <p className="sl-new-footer__contact-val">contact@e-leaders.ma</p>
                  </div>
                </div>

                <div className="sl-new-footer__contact-row">
                  <div className="sl-new-footer__contact-icon"><i className="isax isax-instagram" /></div>
                  <div>
                    <span className="sl-new-footer__contact-label">Instagram</span>
                    <p className="sl-new-footer__contact-val">@jlm.alumni</p>
                  </div>
                </div>

                <div style={{ marginTop: 18, padding: '12px 16px', borderRadius: 10, background: 'rgba(124,179,66,0.07)', border: '1px solid rgba(124,179,66,0.14)' }}>
                  <p style={{ margin: 0, fontStyle: 'italic', fontSize: 12.5, color: 'rgba(255,255,255,0.38)', lineHeight: 1.65 }}>
                    "All we do is for our nation"
                    <br />
                    <span style={{ color: 'rgba(124,179,66,0.65)', fontStyle: 'normal', fontWeight: 700, fontSize: 10.5, letterSpacing: '0.1em' }}>— JLM Alumni</span>
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Partners */}
        <div className="sl-new-footer__partners">
          <div className="container">
            <div className="sl-new-footer__partners-inner">
              <span className="sl-new-footer__partners-label">Partenaires</span>
              {PARTNERS.map((p) => (
                <span key={p} className="sl-new-footer__partner">{p}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="container">
          <div className="sl-new-footer__bottom">
            <p className="sl-new-footer__copyright">
              © {year} E-leaders by JLM Alumni — Tous droits réservés.
            </p>
            <ul className="sl-new-footer__legal">
              <li><Link to={all_routes.termsConditions}>Conditions d'utilisation</Link></li>
              <li><Link to={all_routes.privacyPolicy}>Politique de confidentialité</Link></li>
            </ul>
          </div>
        </div>
      </footer>
    </>
  )
}

export default Footer
