import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { all_routes } from "../../router/all_routes";
import { useAppDispatch, useAppSelector } from "../../../core/redux/hooks";
import { register, clearError } from "../../../core/redux/authSlice";
import prefectureService from "../../../services/api/prefecture.service";
import { Prefecture } from "../../../services/api/types";
import { Spin, Alert } from "antd";
import ImageWithBasePath from "../../../core/common/imageWithBasePath";
import { useTranslation } from "react-i18next";

interface FieldErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  dateOfBirth?: string;
  prefectureId?: string;
  terms?: string;
}

const hasNumber  = (v: string) => /[0-9]/.test(v);
const hasMixed   = (v: string) => /[a-z]/.test(v) && /[A-Z]/.test(v);
const hasSpecial = (v: string) => /[!#@$%^&*)(+=._-]/.test(v);

const strengthColor = (count: number): string => {
  if (count < 1) return "poor";
  if (count < 2) return "weak";
  if (count < 3) return "strong";
  return "heavy";
};

const strengthIndicator = (value: string): number => {
  let s = 0;
  if (value.length >= 8) s = 1;
  if (hasNumber(value) && value.length >= 8) s = 2;
  if (hasSpecial(value) && value.length >= 8 && hasNumber(value)) s = 3;
  if (hasMixed(value) && hasSpecial(value) && value.length >= 8 && hasNumber(value)) s = 3;
  return s;
};

const MONTHS = [
  'Janvier','Février','Mars','Avril','Mai','Juin',
  'Juillet','Août','Septembre','Octobre','Novembre','Décembre',
];

/* ── Particle ── */
const Particle: React.FC<{ style: React.CSSProperties }> = ({ style }) => (
  <div className="sl-auth__particle" style={style} />
);

const Register: React.FC = () => {
  const { t } = useTranslation();
  const [eye, setEye] = useState(true);
  const [eyeConfirm, setEyeConfirm] = useState(true);
  const [strength, setStrength] = useState("");
  const [validationError, setValidationError] = useState(0);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const [formData, setFormData] = useState({
    fullName: "", email: "", phone: "", password: "", confirmPassword: "",
    dateOfBirth: "", prefectureId: "",
  });
  const [prefectures, setPrefectures] = useState<Prefecture[]>([]);

  // Prefecture custom dropdown
  const [prefOpen, setPrefOpen] = useState(false);
  const prefRef = useRef<HTMLDivElement>(null);

  // DOB segmented state
  const [dob, setDob] = useState({ day: '', month: '', year: '' });
  const dayRef   = useRef<HTMLInputElement>(null);
  const monthRef = useRef<HTMLInputElement>(null);
  const yearRef  = useRef<HTMLInputElement>(null);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isLoading, error, isAuthenticated } = useAppSelector((s) => s.auth);
  const route = all_routes;

  useEffect(() => { dispatch(clearError()); }, [dispatch]);
  useEffect(() => {
    prefectureService.getPrefectures().then(setPrefectures).catch(() => {});
  }, []);

  // Close prefecture dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (prefRef.current && !prefRef.current.contains(e.target as Node)) {
        setPrefOpen(false);
      }
    };
    if (prefOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [prefOpen]);

  const computeAge = (dob: string): number | null => {
    if (!dob) return null;
    const d = new Date(dob);
    if (isNaN(d.getTime())) return null;
    const today = new Date();
    let age = today.getFullYear() - d.getFullYear();
    const m = today.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < d.getDate())) age--;
    return age;
  };

  const handleFieldChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name as keyof FieldErrors]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (error) dispatch(clearError());
  };

  useEffect(() => {
    if (isAuthenticated) navigate(route.studentDashboard);
  }, [isAuthenticated, navigate, route]);

  useEffect(() => {
    if (formData.password) setStrength(strengthColor(strengthIndicator(formData.password)));
    else setStrength("");
  }, [formData.password]);

  const validatePassword = (value: string) => {
    if (!value) { setValidationError(1); return; }
    if (value.length < 8) { setValidationError(2); return; }
    if (!/[0-9]/.test(value)) { setValidationError(3); return; }
    if (!/[!@#$%^&*()]/.test(value)) { setValidationError(4); return; }
    setValidationError(5);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "password") validatePassword(value);
    if (fieldErrors[name as keyof FieldErrors]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (error) dispatch(clearError());
  };

  // DOB segmented input handler
  const handleDobPart = (part: 'day' | 'month' | 'year', raw: string) => {
    const digits = raw.replace(/\D/g, '');
    let clamped = digits;

    if (part === 'day') {
      clamped = digits.slice(0, 2);
      const n = parseInt(clamped);
      if (n > 31) clamped = '31';
      if (clamped.length === 2 && n >= 1) monthRef.current?.focus();
    } else if (part === 'month') {
      clamped = digits.slice(0, 2);
      const n = parseInt(clamped);
      if (n > 12) clamped = '12';
      if (clamped.length === 2 && n >= 1) yearRef.current?.focus();
    } else {
      clamped = digits.slice(0, 4);
    }

    setDob(prev => {
      const next = { ...prev, [part]: clamped };
      if (next.day && next.month && next.year.length === 4) {
        const iso = `${next.year}-${next.month.padStart(2,'0')}-${next.day.padStart(2,'0')}`;
        handleFieldChange('dateOfBirth', iso);
      } else {
        handleFieldChange('dateOfBirth', '');
      }
      return next;
    });
  };

  const handleDobKeyDown = (part: 'day' | 'month' | 'year', e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      const val = part === 'day' ? dob.day : part === 'month' ? dob.month : dob.year;
      if (!val) {
        if (part === 'month') dayRef.current?.focus();
        else if (part === 'year') monthRef.current?.focus();
      }
    }
  };

  const validateField = (name: string, value: string): string | undefined => {
    switch (name) {
      case "fullName":
        if (!value.trim()) return "Full name is required.";
        if (value.trim().length < 2) return "Must be at least 2 characters.";
        if (value.trim().length > 100) return "Must not exceed 100 characters.";
        break;
      case "email":
        if (!value.trim()) return "Email is required.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Please enter a valid email address.";
        break;
      case "password":
        if (!value) return "Password is required.";
        if (value.length < 8) return "Password must be at least 8 characters.";
        break;
      case "confirmPassword":
        if (!value) return "Please confirm your password.";
        if (value !== formData.password) return "Passwords do not match.";
        break;
      case "dateOfBirth": {
        if (!value) return "Date de naissance requise.";
        const age = computeAge(value);
        if (age === null) return "Date invalide.";
        if (age < 10) return "Vous devez avoir au moins 10 ans.";
        if (age > 100) return "Veuillez saisir une date valide.";
        break;
      }
      case "prefectureId":
        if (!value) return "Veuillez sélectionner votre préfecture.";
        break;
    }
    return undefined;
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFieldErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const passwordMessages = () => {
    switch (validationError) {
      case 2: return <span className="sl-auth__pw-hint sl-auth__pw-hint--weak"><ImageWithBasePath src="assets/img/icon/angry.svg" className="me-2" alt="" />{t('auth.register.pwHintWeak', 'Weak — at least 8 characters')}</span>;
      case 3: return <span className="sl-auth__pw-hint sl-auth__pw-hint--avg"><ImageWithBasePath src="assets/img/icon/anguish.svg" className="me-2" alt="" />{t('auth.register.pwHintAverage', 'Average — add a number')}</span>;
      case 4: return <span className="sl-auth__pw-hint sl-auth__pw-hint--good"><ImageWithBasePath src="assets/img/icon/smile.svg" className="me-2" alt="" />{t('auth.register.pwHintGood', 'Almost — add a special character')}</span>;
      case 5: return <span className="sl-auth__pw-hint sl-auth__pw-hint--great"><ImageWithBasePath src="assets/img/icon/smile.svg" className="me-2" alt="" />{t('auth.register.pwHintSecure', 'Secure password ✓')}</span>;
      default: return null;
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const errors: FieldErrors = {
      fullName:        validateField("fullName", formData.fullName),
      email:           validateField("email", formData.email),
      password:        validateField("password", formData.password),
      confirmPassword: validateField("confirmPassword", formData.confirmPassword),
      dateOfBirth:     validateField("dateOfBirth", formData.dateOfBirth),
      prefectureId:    validateField("prefectureId", formData.prefectureId),
    };
    if (!agreeTerms) errors.terms = "Vous devez accepter les conditions d'utilisation.";
    if (Object.values(errors).some(Boolean)) { setFieldErrors(errors); return; }

    try {
      await dispatch(register({
        fullName: formData.fullName,
        email:    formData.email,
        password: formData.password,
        phone:    formData.phone || undefined,
        dateOfBirth:  formData.dateOfBirth,
        prefectureId: formData.prefectureId,
      })).unwrap();
      navigate(route.confirmCode, { state: { email: formData.email } });
    } catch { /* Error shown via Alert */ }
  };

  const particles = [
    { top: "10%", left: "15%", width: 5,  height: 5,  animationDelay: "0s",   animationDuration: "8s"  },
    { top: "25%", left: "78%", width: 7,  height: 7,  animationDelay: "1.5s", animationDuration: "10s" },
    { top: "50%", left: "8%",  width: 4,  height: 4,  animationDelay: "3s",   animationDuration: "7s"  },
    { top: "70%", left: "70%", width: 6,  height: 6,  animationDelay: "0.6s", animationDuration: "9s"  },
    { top: "85%", left: "35%", width: 3,  height: 3,  animationDelay: "2s",   animationDuration: "11s" },
    { top: "40%", left: "88%", width: 5,  height: 5,  animationDelay: "4.5s", animationDuration: "6s"  },
    { top: "18%", left: "48%", width: 4,  height: 4,  animationDelay: "1s",   animationDuration: "12s" },
    { top: "60%", left: "22%", width: 8,  height: 8,  animationDelay: "2.8s", animationDuration: "8s"  },
  ];

  const selectedPref = prefectures.find(p => p.id === formData.prefectureId);

  const STATS = [
    { num: '120', lbl: 'Jeunes / an' },
    { num: '180h', lbl: 'Formation' },
    { num: '100%', lbl: 'Gratuit' },
  ] as { num: string; lbl: string }[];

  return (
    <div className="sl-auth-unified">
      {/* ── Full-page background ── */}
      <div className="sl-auth-unified__bg"
        style={{ backgroundImage: `url(https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1920&q=80&auto=format&fit=crop)` }}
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
            <i className="isax isax-arrow-left-2" />{t('common.backToHome', 'Retour')}
          </Link>
        </div>

        {/* ── Main: brand + form ── */}
        <div className="sl-auth-unified__main">

          {/* Brand text — desktop only */}
          <div className="sl-auth-unified__brand">
            <div className="sl-auth__panel-tagline" style={{ textAlign: 'left' }}>
              {t('auth.register.panelTagline', 'Rejoignez E-leaders')}
            </div>
            <h2 className="sl-auth__panel-headline" style={{ textAlign: 'left' }}>
              {t('auth.register.panelHeadline1', 'Apprendre. Grandir.')}<br />
              <span className="sl-auth__panel-headline--gold">{t('auth.register.panelHeadline2', 'Réussir.')}</span>
            </h2>
            <p className="sl-auth__panel-desc" style={{ textAlign: 'left' }}>
              {t('auth.register.panelDesc', 'Rejoignez 120 jeunes par an dans le programme gratuit de compétences digitales, porté par JLM Alumni en partenariat avec Stellantis.')}
            </p>
          </div>

          {/* Form card */}
          <div className="sl-auth-unified__card sl-auth-unified__card--tall">

            <h1 className="sl-auth__form-title">{t('auth.register.title', 'Rejoignez E-Leaders')}</h1>
            <p className="sl-auth__form-subtitle">{t('auth.register.subtitle', 'Créez votre compte gratuit et commencez à apprendre')}</p>

            {error && (
              <Alert message={error} type="error" showIcon closable onClose={() => dispatch(clearError())} className="mb-3" style={{ borderRadius: 8 }} />
            )}

          <form onSubmit={handleSubmit} noValidate>
            {/* Full Name */}
            <div className="sl-auth__field">
              <label className="sl-auth__label">{t('auth.register.fullName', 'Full Name')} <span className="sl-auth__required">*</span></label>
              <div className="sl-auth__input-wrap">
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={`sl-auth__input${fieldErrors.fullName ? " sl-auth__input--error" : ""}`}
                  placeholder={t('auth.register.fullNamePlaceholder', 'Entrez votre nom complet')}
                  disabled={isLoading}
                  autoComplete="name"
                />
                <i className="isax isax-user sl-auth__input-icon" />
              </div>
              {fieldErrors.fullName && <div className="sl-auth__field-error"><i className="isax isax-info-circle me-1" />{fieldErrors.fullName}</div>}
            </div>

            {/* Email */}
            <div className="sl-auth__field">
              <label className="sl-auth__label">{t('auth.register.email', 'Email')} <span className="sl-auth__required">*</span></label>
              <div className="sl-auth__input-wrap">
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={`sl-auth__input${fieldErrors.email ? " sl-auth__input--error" : ""}`}
                  placeholder={t('auth.register.emailPlaceholder', 'Entrez votre email')}
                  disabled={isLoading}
                  autoComplete="email"
                />
                <i className="isax isax-sms sl-auth__input-icon" />
              </div>
              {fieldErrors.email && <div className="sl-auth__field-error"><i className="isax isax-info-circle me-1" />{fieldErrors.email}</div>}
            </div>

            {/* Phone */}
            <div className="sl-auth__field">
              <label className="sl-auth__label">{t('common.phone', 'Téléphone')} <span className="sl-auth__label--optional">({t('common.optional', 'Optionnel')})</span></label>
              <div className="sl-auth__input-wrap">
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="sl-auth__input"
                  placeholder={t('auth.register.phonePlaceholder', 'Entrez votre numéro de téléphone')}
                  disabled={isLoading}
                  autoComplete="tel"
                />
                <i className="isax isax-call sl-auth__input-icon" />
              </div>
            </div>

            {/* ── Date of birth — segmented DD / MM / AAAA ── */}
            <div className="sl-auth__field">
              <label className="sl-auth__label">
                {t('auth.register.dob', 'Date de naissance')} <span className="sl-auth__required">*</span>
              </label>

              <div className={`sl-dob-wrap${fieldErrors.dateOfBirth ? ' sl-dob-wrap--error' : ''}`}>
                {/* Calendar icon */}
                <span className="sl-dob-cal-icon">
                  <i className="isax isax-calendar-1" />
                </span>

                {/* Day */}
                <input
                  ref={dayRef}
                  type="text"
                  inputMode="numeric"
                  className="sl-dob-part"
                  placeholder="JJ"
                  value={dob.day}
                  maxLength={2}
                  disabled={isLoading}
                  onChange={(e) => handleDobPart('day', e.target.value)}
                  onKeyDown={(e) => handleDobKeyDown('day', e)}
                />
                <span className="sl-dob-sep">/</span>

                {/* Month */}
                <input
                  ref={monthRef}
                  type="text"
                  inputMode="numeric"
                  className="sl-dob-part"
                  placeholder="MM"
                  value={dob.month}
                  maxLength={2}
                  disabled={isLoading}
                  onChange={(e) => handleDobPart('month', e.target.value)}
                  onKeyDown={(e) => handleDobKeyDown('month', e)}
                />
                <span className="sl-dob-sep">/</span>

                {/* Year */}
                <input
                  ref={yearRef}
                  type="text"
                  inputMode="numeric"
                  className="sl-dob-part sl-dob-part--year"
                  placeholder="AAAA"
                  value={dob.year}
                  maxLength={4}
                  disabled={isLoading}
                  onChange={(e) => handleDobPart('year', e.target.value)}
                  onKeyDown={(e) => handleDobKeyDown('year', e)}
                  onBlur={() => setFieldErrors(prev => ({ ...prev, dateOfBirth: validateField('dateOfBirth', formData.dateOfBirth) }))}
                />

                {/* Age chip — inline, right side */}
                {formData.dateOfBirth && computeAge(formData.dateOfBirth) !== null && !fieldErrors.dateOfBirth && (
                  <span className="sl-dob-age-chip">
                    {computeAge(formData.dateOfBirth)} ans
                  </span>
                )}
              </div>

              {fieldErrors.dateOfBirth && (
                <div className="sl-auth__field-error">
                  <i className="isax isax-info-circle me-1" />{fieldErrors.dateOfBirth}
                </div>
              )}
            </div>

            {/* ── Prefecture — custom dropdown ── */}
            <div className="sl-auth__field">
              <label className="sl-auth__label">
                {t('auth.register.prefecture', 'Préfecture')} <span className="sl-auth__required">*</span>
              </label>

              <div
                className={`sl-pref-select${prefOpen ? ' is-open' : ''}${fieldErrors.prefectureId ? ' has-error' : ''}`}
                ref={prefRef}
              >
                <button
                  type="button"
                  className="sl-pref-select__trigger"
                  onClick={() => !isLoading && setPrefOpen(o => !o)}
                  disabled={isLoading}
                >
                  <span className="sl-pref-select__map-dot">
                    <i className="isax isax-location" />
                  </span>

                  <span className={`sl-pref-select__value${!selectedPref ? ' sl-pref-select__value--placeholder' : ''}`}>
                    {selectedPref
                      ? selectedPref.name
                      : t('auth.register.selectPrefecture', 'Sélectionnez votre préfecture')}
                  </span>

                  <i className={`isax isax-arrow-down-2 sl-pref-select__chevron${prefOpen ? ' open' : ''}`} />
                </button>

                {prefOpen && (
                  <div className="sl-pref-select__panel">
                    {/* header strip */}
                    <div className="sl-pref-select__panel-head">
                      <i className="isax isax-location" />
                      <span>Casablanca — {prefectures.length} préfectures</span>
                    </div>

                    <div className="sl-pref-select__list">
                      {prefectures.map((p, idx) => {
                        const active = formData.prefectureId === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            className={`sl-pref-select__option${active ? ' is-active' : ''}`}
                            style={{ animationDelay: `${idx * 35}ms` }}
                            onClick={() => {
                              handleFieldChange('prefectureId', p.id);
                              setFieldErrors(prev => ({ ...prev, prefectureId: undefined }));
                              setPrefOpen(false);
                            }}
                          >
                            <span className={`sl-pref-select__opt-pin${active ? ' active' : ''}`}>
                              <i className="isax isax-location-tick" />
                            </span>
                            <span className="sl-pref-select__opt-name">{p.name}</span>
                            {active && (
                              <span className="sl-pref-select__opt-check">
                                <i className="isax isax-tick-circle" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {fieldErrors.prefectureId && (
                <div className="sl-auth__field-error">
                  <i className="isax isax-info-circle me-1" />{fieldErrors.prefectureId}
                </div>
              )}
            </div>

            {/* Password */}
            <div className="sl-auth__field">
              <label className="sl-auth__label">{t('auth.register.password', 'Mot de passe')} <span className="sl-auth__required">*</span></label>
              <div className="sl-auth__input-wrap">
                <input
                  type={eye ? "password" : "text"}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={`sl-auth__input${fieldErrors.password ? " sl-auth__input--error" : ""}`}
                  placeholder={t('auth.register.passwordPlaceholder', 'Créez un mot de passe (min 8 caractères)')}
                  disabled={isLoading}
                  autoComplete="new-password"
                />
                <span
                  className={`sl-auth__toggle-pw isax ${eye ? "isax-eye-slash" : "isax-eye"}`}
                  onClick={() => setEye((p) => !p)}
                />
              </div>
              <div
                className={`sl-auth__pw-strength ${
                  strength === "poor" ? "poor-active" :
                  strength === "weak" ? "avg-active" :
                  strength === "strong" ? "strong-active" :
                  strength === "heavy" ? "heavy-active" : ""
                }`}
              >
                <span /><span /><span /><span />
              </div>
              {passwordMessages()}
              {fieldErrors.password && <div className="sl-auth__field-error"><i className="isax isax-info-circle me-1" />{fieldErrors.password}</div>}
            </div>

            {/* Confirm Password */}
            <div className="sl-auth__field">
              <label className="sl-auth__label">{t('auth.register.confirmPassword', 'Confirmer le mot de passe')} <span className="sl-auth__required">*</span></label>
              <div className="sl-auth__input-wrap">
                <input
                  type={eyeConfirm ? "password" : "text"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={`sl-auth__input${fieldErrors.confirmPassword ? " sl-auth__input--error" : ""}`}
                  placeholder={t('auth.register.confirmPasswordPlaceholder', 'Confirmez votre mot de passe')}
                  disabled={isLoading}
                  autoComplete="new-password"
                />
                <span
                  className={`sl-auth__toggle-pw isax ${eyeConfirm ? "isax-eye-slash" : "isax-eye"}`}
                  onClick={() => setEyeConfirm((p) => !p)}
                />
              </div>
              {fieldErrors.confirmPassword && <div className="sl-auth__field-error"><i className="isax isax-info-circle me-1" />{fieldErrors.confirmPassword}</div>}
            </div>

            {/* Terms */}
            <div className="sl-auth__field sl-auth__field--terms">
              <label className="sl-auth__remember">
                <input
                  type="checkbox"
                  className={`sl-auth__checkbox${fieldErrors.terms ? " sl-auth__checkbox--error" : ""}`}
                  checked={agreeTerms}
                  onChange={(e) => {
                    setAgreeTerms(e.target.checked);
                    if (fieldErrors.terms) setFieldErrors((p) => ({ ...p, terms: undefined }));
                  }}
                />
                <span>
                  {t('auth.register.agreeTerms', 'J\'accepte les')}{" "}
                  <Link to={route.termsConditions} className="sl-auth__terms-link">{t('auth.register.termsConditions', 'Conditions d\'utilisation')}</Link>
                  {" "}{t('common.and', 'et')}{" "}
                  <Link to={route.privacyPolicy} className="sl-auth__terms-link">{t('auth.register.privacyPolicy', 'Politique de confidentialité')}</Link>
                </span>
              </label>
              {fieldErrors.terms && <div className="sl-auth__field-error mt-1"><i className="isax isax-info-circle me-1" />{fieldErrors.terms}</div>}
            </div>

            {/* Submit */}
            <button type="submit" className="sl-auth__submit" disabled={isLoading}>
              {isLoading ? (
                <><Spin size="small" className="me-2" />{t('auth.register.creating', 'Création du compte...')}</>
              ) : (
                <>{t('auth.register.createAccount', 'Créer mon compte')} <i className="isax isax-arrow-right-3 ms-1" /></>
              )}
            </button>
          </form>

          {/* Trust note */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: 'rgba(124,179,66,0.08)', borderRadius: 10,
            borderLeft: '3px solid #7CB342',
            padding: '9px 14px', marginBottom: '1.25rem',
          }}>
            <i className="isax isax-shield-tick" style={{ color: '#7CB342', fontSize: 15, flexShrink: 0 }} />
            <span style={{ fontSize: '0.77rem', color: '#4A5568', fontWeight: 500 }}>
              Inscription 100% gratuite — Programme Digital Skills For Future
            </span>
          </div>

          <div className="sl-auth__switch">
            {t('auth.register.alreadyHaveAccount', 'Déjà un compte ?')}{" "}
            <Link to={route.login} className="sl-auth__switch-link">{t('auth.register.signIn', 'Se connecter')}</Link>
          </div>
          </div>{/* card */}
        </div>{/* main */}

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
      </div>{/* inner */}
    </div>
  );
};

export default Register;
