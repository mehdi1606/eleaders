import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { all_routes } from "../../router/all_routes";
import { useAppDispatch, useAppSelector } from "../../../core/redux/hooks";
import { confirmCode, clearError } from "../../../core/redux/authSlice";
import authService from "../../../services/api/auth.service";
import { Spin, Alert } from "antd";
import { useTranslation } from "react-i18next";

const ConfirmCode: React.FC = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const route = all_routes;
  const { isLoading, error, isAuthenticated } = useAppSelector((s) => s.auth);

  const emailFromState = (location.state as { email?: string } | null)?.email || "";
  const [email, setEmail] = useState(emailFromState);
  const [code, setCode] = useState("");
  const [resendMsg, setResendMsg] = useState("");
  const [localError, setLocalError] = useState("");

  useEffect(() => { dispatch(clearError()); }, [dispatch]);
  useEffect(() => {
    if (isAuthenticated) navigate(route.onboardingDocuments);
  }, [isAuthenticated, navigate, route]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError("");
    if (!email) { setLocalError("Email is required."); return; }
    if (!/^[0-9]{6}$/.test(code)) { setLocalError("Enter the 6-digit code."); return; }
    try {
      await dispatch(confirmCode({ email, code })).unwrap();
      // success → redirect handled by the effect above
    } catch { /* error shown via slice */ }
  };

  const handleResend = async () => {
    setResendMsg(""); setLocalError("");
    if (!email) { setLocalError("Enter your email to resend the code."); return; }
    try {
      await authService.resendCode(email);
    } catch { /* response is intentionally generic */ }
    setResendMsg(t('auth.confirm.resent', 'If your account is awaiting confirmation, a new code has been sent.'));
  };

  return (
    <div className="sl-auth">
      <div className="sl-auth__panel sl-auth__panel--right" style={{ width: "100%" }}>
        <div className="sl-auth__form-wrap">
          <div className="sl-auth__form-header">
            <Link to={route.homeone} className="sl-auth__logo-link">
              <span style={{
                width: 38, height: 38, borderRadius: 9,
                background: "linear-gradient(135deg, #7CB342 0%, #4E7D2C 100%)",
                display: "inline-flex", alignItems: "center", justifyContent: "center",
                color: "#fff", fontWeight: 800, fontSize: 18, fontFamily: '"Montserrat", sans-serif',
              }}>E</span>
              <span className="sl-auth__logo-text">E-leaders</span>
            </Link>
          </div>

          <h1 className="sl-auth__form-title">{t('auth.confirm.title', 'Confirm your email')}</h1>
          <p className="sl-auth__form-subtitle">
            {t('auth.confirm.subtitle', 'Enter the 6-digit code we sent to your email.')}
            {email ? <strong> {email}</strong> : null}
          </p>

          {(error || localError) && (
            <Alert message={error || localError} type="error" showIcon closable className="mb-3" onClose={() => { dispatch(clearError()); setLocalError(""); }} />
          )}
          {resendMsg && <Alert message={resendMsg} type="success" showIcon className="mb-3" />}

          <form onSubmit={handleSubmit} noValidate>
            {!emailFromState && (
              <div className="sl-auth__field">
                <label className="sl-auth__label">{t('auth.register.email', 'Email')}</label>
                <div className="sl-auth__input-wrap">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="sl-auth__input"
                    placeholder={t('auth.register.emailPlaceholder', 'Enter your email')}
                    disabled={isLoading}
                  />
                  <i className="isax isax-sms sl-auth__input-icon" />
                </div>
              </div>
            )}

            <div className="sl-auth__field">
              <label className="sl-auth__label">{t('auth.confirm.code', 'Confirmation code')} <span className="sl-auth__required">*</span></label>
              <div className="sl-auth__input-wrap">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="sl-auth__input"
                  placeholder="••••••"
                  style={{ letterSpacing: "0.5em", fontWeight: 700, fontSize: 20, textAlign: "center" }}
                  disabled={isLoading}
                  autoFocus
                />
              </div>
            </div>

            <button type="submit" className="sl-auth__submit" disabled={isLoading}>
              {isLoading ? (
                <><Spin size="small" className="me-2" />{t('auth.confirm.verifying', 'Verifying...')}</>
              ) : (
                <>{t('auth.confirm.verify', 'Confirm')} <i className="isax isax-arrow-right-3 ms-1" /></>
              )}
            </button>
          </form>

          <div className="sl-auth__switch">
            {t('auth.confirm.noCode', "Didn't get the code?")}{" "}
            <button
              type="button"
              onClick={handleResend}
              className="sl-auth__switch-link"
              style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: "#4E7D2C", fontWeight: 600 }}
            >
              {t('auth.confirm.resend', 'Resend')}
            </button>
          </div>
          <div className="sl-auth__switch">
            <Link to={route.login} className="sl-auth__switch-link">{t('common.backToLogin', 'Back to login')}</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmCode;
