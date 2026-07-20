import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { all_routes } from "../../router/all_routes";
import { useAppDispatch, useAppSelector } from "../../../core/redux/hooks";
import { login, clearError } from "../../../core/redux/authSlice";
import { authService } from "../../../services/api/auth.service";
import { Spin, Alert, App } from "antd";

type PasswordField = "password" | "confirmPassword";

interface LocationState {
  registrationSuccess?: boolean;
  email?: string;
}

interface FieldErrors {
  email?: string;
  password?: string;
}

/* ── Floating gold particle ── */
const Particle: React.FC<{ style: React.CSSProperties }> = ({ style }) => (
  <div className="sl-auth__particle" style={style} />
);

const Login = () => {
  const { t } = useTranslation();
  const { message } = App.useApp();

  const [passwordVisibility, setPasswordVisibility] = useState({
    password: false,
    confirmPassword: false,
  });

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [rememberMe, setRememberMe] = useState(false);
  const [showVerificationAlert, setShowVerificationAlert] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [resendState, setResendState] = useState<'idle' | 'sending' | 'sent'>('idle');

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as LocationState;
  const { isLoading, error, isAuthenticated, user } = useAppSelector((state) => state.auth);
  const route = all_routes;

  useEffect(() => {
    if (locationState?.registrationSuccess) {
      setShowVerificationAlert(true);
      if (locationState.email) {
        setRegisteredEmail(locationState.email);
        setFormData((prev) => ({ ...prev, email: locationState.email || "" }));
      }
      navigate(location.pathname, { replace: true });
    }
  }, [locationState, navigate, location.pathname]);

  useEffect(() => { dispatch(clearError()); }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === "ADMIN") navigate(route.adminDashboard);
      else if (user.role === "INSTRUCTOR") navigate(route.instructorDashboard);
      else if (user.role === "COORDINATEUR" || user.role === "CHEF_DE_PROJET") navigate(route.coordinatorStudents);
      else if (user.role === "CHEF_DE_MATIERE") navigate(route.instructorDashboard);
      else if (user.role === "STUDENT") {
        if (!user.accountStatus || user.accountStatus === 'ACTIVE') navigate(route.studentDashboard);
        else navigate(route.onboardingDocuments);
      } else navigate(route.studentDashboard);
    }
  }, [isAuthenticated, user, navigate, route]);

  const togglePasswordVisibility = (field: PasswordField) => {
    setPasswordVisibility((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name as keyof FieldErrors]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (error) dispatch(clearError());
  };

  const validateField = (name: string, value: string): string | undefined => {
    if (name === "email") {
      if (!value.trim()) return "Email is required.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Please enter a valid email address.";
    }
    if (name === "password") {
      if (!value) return "Password is required.";
    }
    return undefined;
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const err = validateField(name, value);
    setFieldErrors((prev) => ({ ...prev, [name]: err }));
  };

  /* Whether the current error is "email not verified" */
  const isVerifyError = !!error && error.toLowerCase().includes('verify your email');

  const handleResendVerification = async () => {
    if (!formData.email || resendState !== 'idle') return;
    setResendState('sending');
    try {
      await authService.resendVerificationEmail(formData.email);
      setResendState('sent');
    } catch {
      setResendState('idle');
      message.error({ content: 'Could not send the email. Please try again.', duration: 4 });
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const errors: FieldErrors = {
      email: validateField("email", formData.email),
      password: validateField("password", formData.password),
    };
    if (Object.values(errors).some(Boolean)) { setFieldErrors(errors); return; }
    try {
      await dispatch(login(formData)).unwrap();
    } catch (err: unknown) {
      const errorMsg = typeof err === "string" ? err : "Invalid credentials. Please check your email and password.";
      message.error({ content: errorMsg, duration: 5, key: "login-error" });
    }
  };

  /* ── Particles data ── */
  const particles = [
    { top: "8%",  left: "12%", width: 6,  height: 6,  animationDelay: "0s",    animationDuration: "7s"  },
    { top: "20%", left: "82%", width: 4,  height: 4,  animationDelay: "1.2s",  animationDuration: "9s"  },
    { top: "55%", left: "6%",  width: 8,  height: 8,  animationDelay: "2.5s",  animationDuration: "11s" },
    { top: "72%", left: "75%", width: 5,  height: 5,  animationDelay: "0.8s",  animationDuration: "8s"  },
    { top: "38%", left: "90%", width: 3,  height: 3,  animationDelay: "3s",    animationDuration: "6s"  },
    { top: "88%", left: "40%", width: 7,  height: 7,  animationDelay: "1.8s",  animationDuration: "10s" },
    { top: "14%", left: "55%", width: 4,  height: 4,  animationDelay: "4s",    animationDuration: "8s"  },
    { top: "63%", left: "28%", width: 5,  height: 5,  animationDelay: "0.5s",  animationDuration: "12s" },
  ];

  const STATS = [
    { num: '120', lbl: 'Jeunes / an' },
    { num: '180h', lbl: 'Formation' },
    { num: '100%', lbl: 'Gratuit' },
  ] as { num: string; lbl: string }[];

  return (
    <div className="sl-auth-unified">
      {/* ── Full-page background ── */}
      <div
        className="sl-auth-unified__bg"
        style={{ backgroundImage: `url(https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1920&q=80&auto=format&fit=crop)` }}
      />
      <div className="sl-auth-unified__overlay" />
      {particles.map((p, i) => (
        <Particle key={i} style={{ top: p.top, left: p.left, width: p.width, height: p.height, animationDelay: p.animationDelay, animationDuration: p.animationDuration, position: 'fixed', zIndex: 2 }} />
      ))}

      <div className="sl-auth-unified__inner">
        {/* ── Top bar ── */}
        <div className="sl-auth-unified__topbar">
          <Link to={route.homeone} className="sl-auth-unified__logo-link">
            <img
              src={`${process.env.PUBLIC_URL}/assets/img/Logos/ledrs-blanc.webp`}
              alt="E-Leaders by JLM Alumni"
              style={{ height: 38, objectFit: 'contain' }}
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
          </Link>
          <Link to={route.homeone} className="sl-auth-unified__back-link">
            <i className="isax isax-arrow-left-2" />{t('common.back', 'Retour')}
          </Link>
        </div>

        {/* ── Main: brand + form ── */}
        <div className="sl-auth-unified__main">

          {/* Brand text — desktop only */}
          <div className="sl-auth-unified__brand">
            <div className="sl-auth__panel-tagline" style={{ textAlign: 'left' }}>
              {t('auth.login.panelTagline', 'Digital Skills For Future')}
            </div>
            <h2 className="sl-auth__panel-headline" style={{ textAlign: 'left' }}>
              {t('auth.login.panelHeadline', 'Former. Accompagner.')}<br />
              <span className="sl-auth__panel-headline--gold">{t('auth.login.panelInspire', 'Insérer.')}</span>
            </h2>
            <p className="sl-auth__panel-desc" style={{ textAlign: 'left' }}>
              {t('auth.login.panelDesc', "Programme gratuit de formation aux compétences digitales, porté par JLM Alumni en partenariat avec Stellantis. 120 jeunes par an, 180h, Casablanca.")}
            </p>
          </div>

          {/* Form card */}
          <div className="sl-auth-unified__card">

            {/* Heading */}
            <h1 className="sl-auth__form-title">{t('auth.login.title', 'Bon retour')}</h1>
            <p className="sl-auth__form-subtitle">{t('auth.login.subtitle', 'Connectez-vous pour accéder à vos formations')}</p>

            {showVerificationAlert && (
              <Alert
                message={t('auth.login.registrationSuccess', 'Registration Successful!')}
                description={
                  <div>
                    <p className="mb-2">{t('auth.login.verificationSent', "We've sent a verification email to")} <strong>{registeredEmail}</strong>.</p>
                    <p className="mb-0">{t('auth.login.checkInbox', 'Please check your inbox and click the verification link before logging in.')}</p>
                  </div>
                }
                type="success" showIcon closable onClose={() => setShowVerificationAlert(false)} className="mb-4"
              />
            )}

            {error && !isVerifyError && (
              <Alert message={error} type="error" showIcon closable onClose={() => dispatch(clearError())} className="mb-3" style={{ borderRadius: 8 }} />
            )}
            {error && isVerifyError && (
              <Alert
                type="warning" showIcon closable
                onClose={() => { dispatch(clearError()); setResendState('idle'); }}
                className="mb-3" style={{ borderRadius: 8 }}
                message={t('auth.login.emailNotVerified', 'Email Not Verified')}
                description={
                  resendState === 'sent' ? (
                    <span style={{ color: '#3a7d44' }}>
                      <strong>{t('auth.login.verificationEmailSent', 'Verification email sent!')}</strong> {t('auth.login.checkInboxLink', 'Check your inbox and click the link.')}
                    </span>
                  ) : (
                    <span>
                      {t('auth.login.pleaseVerify', 'Please verify your email before signing in.')}{' '}
                      <button type="button" onClick={handleResendVerification} disabled={resendState === 'sending'}
                        style={{ background: 'none', border: 'none', padding: 0, color: '#7CB342', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline', fontSize: 'inherit' }}>
                        {resendState === 'sending' ? t('auth.login.sending', 'Sending…') : t('auth.login.resendVerification', 'Resend verification email')}
                      </button>
                    </span>
                  )
                }
              />
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="sl-auth__field">
                <label className="sl-auth__label">{t('auth.login.email', 'Email')} <span className="sl-auth__required">*</span></label>
                <div className="sl-auth__input-wrap">
                  <input type="email" name="email" value={formData.email} onChange={handleInputChange} onBlur={handleBlur}
                    className={`sl-auth__input${fieldErrors.email ? " sl-auth__input--error" : ""}`}
                    placeholder={t('auth.login.emailPlaceholder', 'Enter your email')} disabled={isLoading} autoComplete="email" />
                  <i className="isax isax-sms sl-auth__input-icon" />
                </div>
                {fieldErrors.email && <div className="sl-auth__field-error"><i className="isax isax-info-circle me-1" />{fieldErrors.email}</div>}
              </div>

              <div className="sl-auth__field">
                <label className="sl-auth__label">{t('auth.login.password', 'Password')} <span className="sl-auth__required">*</span></label>
                <div className="sl-auth__input-wrap">
                  <input type={passwordVisibility.password ? "text" : "password"} name="password" value={formData.password}
                    onChange={handleInputChange} onBlur={handleBlur}
                    className={`sl-auth__input${fieldErrors.password ? " sl-auth__input--error" : ""}`}
                    placeholder={t('auth.login.passwordPlaceholder', 'Enter your password')} disabled={isLoading} autoComplete="current-password" />
                  <span className={`sl-auth__toggle-pw isax ${passwordVisibility.password ? "isax-eye" : "isax-eye-slash"}`}
                    onClick={() => togglePasswordVisibility("password")} />
                </div>
                {fieldErrors.password && <div className="sl-auth__field-error"><i className="isax isax-info-circle me-1" />{fieldErrors.password}</div>}
              </div>

              <div className="sl-auth__row-between">
                <label className="sl-auth__remember">
                  <input type="checkbox" className="sl-auth__checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
                  <span>{t('auth.login.rememberMe', 'Remember Me')}</span>
                </label>
                <Link to={route.forgotpassword} className="sl-auth__forgot">{t('auth.login.forgotPassword', 'Forgot Password?')}</Link>
              </div>

              <button type="submit" className="sl-auth__submit" disabled={isLoading}>
                {isLoading
                  ? <><Spin size="small" className="me-2" />{t('auth.login.signingIn', 'Signing In...')}</>
                  : <>{t('auth.login.signIn', 'Sign In')} <i className="isax isax-arrow-right-3 ms-1" /></>}
              </button>
            </form>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(124,179,66,0.08)', borderRadius: 10, borderLeft: '3px solid #7CB342', padding: '9px 14px', marginBottom: '1.25rem' }}>
              <i className="isax isax-shield-tick" style={{ color: '#7CB342', fontSize: 15, flexShrink: 0 }} />
              <span style={{ fontSize: '0.77rem', color: '#4A5568', fontWeight: 500 }}>Programme E-Leaders — 100% gratuit, financé par Stellantis</span>
            </div>

            <div className="sl-auth__switch">
              {t('auth.login.noAccount', "Pas encore de compte ?")}{" "}
              <Link to={route.register} className="sl-auth__switch-link">{t('auth.login.createOne', "S'inscrire gratuitement")}</Link>
            </div>
          </div>
        </div>

        {/* ── Stats bar — always visible ── */}
        <div className="sl-auth-unified__stats">
          <div className="sl-auth__panel-badges">
            {STATS.map((s, i, arr) => (
              <React.Fragment key={s.lbl}>
                <div className="sl-auth__panel-badge">
                  <span className="sl-auth__panel-badge-num">{s.num}</span>
                  <span className="sl-auth__panel-badge-lbl">{s.lbl}</span>
                </div>
                {i < arr.length - 1 && <div className="sl-auth__panel-badge-divider" />}
              </React.Fragment>
            ))}
            <div className="sl-auth__panel-badge-divider" />
            <div className="sl-auth__panel-badge">
              <i className="isax isax-medal-star" style={{ fontSize: 18, color: '#7CB342', display: 'block', marginBottom: 3 }} />
              <span className="sl-auth__panel-badge-lbl">Stellantis</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
