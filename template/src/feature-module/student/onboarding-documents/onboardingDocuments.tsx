import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../../core/redux/hooks";
import { logout } from "../../../core/redux/authSlice";
import { all_routes } from "../../router/all_routes";
import prefectureService from "../../../services/api/prefecture.service";
import { Prefecture } from "../../../services/api/types";
import { Spin } from "antd";
import { Link } from "react-router-dom";

/* ─── Bilingual content ─────────────────────────────────────────────────────── */
type Lang = 'fr' | 'ar';

const T = {
  fr: {
    status:      "Compte en attente de validation",
    rejected:    "Compte rejeté",
    title:       (n: string) => `Bonjour ${n}, préparez votre dossier`,
    rejTitle:    (n: string) => `Bonjour ${n}, votre dossier a été refusé`,
    prefLabel:   "Préfecture",
    info:        "Votre compte sera activé après vérification physique de votre dossier papier par le coordinateur de votre préfecture.",
    rejInfo:     "Votre dossier a été examiné et n'a pas été retenu. Contactez votre coordinateur pour plus d'informations.",
    steps: [
      { icon: "isax-document-text",  title: "Préparez votre dossier",  desc: "Rassemblez les documents ci-dessous. Respectez le nombre de copies et les exigences de légalisation." },
      { icon: "isax-buildings",      title: "Déposez votre dossier",   desc: "Remettez votre dossier papier au coordinateur de votre préfecture ou à l'agence désignée." },
      { icon: "isax-shield-tick",    title: "Activation du compte",    desc: "Votre coordinateur vérifie votre dossier et active votre compte. Vous recevrez un email de confirmation." },
    ],
    docTitle:    "Documents à fournir",
    copies:      (n: number) => `${n} ${n > 1 ? 'copies' : 'copie'}`,
    legalized:   "légalisée(s)",
    noDoc:       "Aucun document requis pour votre préfecture pour le moment.",
    footerNote:  "Une fois votre dossier validé, vous aurez accès à l'ensemble des formations de la plateforme.",
    contactNote: "Pour toute question, contactez le coordinateur de votre préfecture.",
    logout:      "Se déconnecter",
    step:        "Étape",
    uploadBannerTitle: "Téléversez vos documents en ligne",
    uploadBannerDesc:  "Vous pouvez aussi soumettre des copies numériques de vos documents directement depuis la plateforme.",
    uploadBannerBtn:   "Accéder à l'espace de téléversement →",
  },
  ar: {
    status:      "الحساب في انتظار التحقق",
    rejected:    "تم رفض الحساب",
    title:       (n: string) => `مرحباً ${n}، جهّز ملفّك`,
    rejTitle:    (n: string) => `مرحباً ${n}، تم رفض ملفّك`,
    prefLabel:   "العمالة",
    info:        "سيتم تفعيل حسابك بعد مراجعة ملفّك الورقي من طرف منسّق عمالتك.",
    rejInfo:     "تمت مراجعة ملفّك ولم يُقبل. تواصل مع منسّق عمالتك للمزيد من المعلومات.",
    steps: [
      { icon: "isax-document-text",  title: "جهّز ملفّك",      desc: "اجمع الوثائق المدرجة أدناه مع احترام عدد النسخ ومتطلبات التصديق." },
      { icon: "isax-buildings",      title: "سلّم ملفّك",      desc: "سلّم ملفّك الورقي إلى منسّق عمالتك أو الوكالة المخصّصة." },
      { icon: "isax-shield-tick",    title: "تفعيل الحساب",    desc: "سيراجع منسّقك ملفّك ويفعّل حسابك. ستتلقى بريداً إلكترونياً للتأكيد." },
    ],
    docTitle:    "الوثائق الواجب تقديمها",
    copies:      (n: number) => `${n} ${n > 1 ? 'نسخ' : 'نسخة'}`,
    legalized:   "مصادق عليها",
    noDoc:       "لا توجد وثائق مطلوبة لعمالتك في الوقت الحالي.",
    footerNote:  "بمجرد التحقق من ملفّك، ستتمكن من الوصول إلى جميع تكوينات المنصة.",
    contactNote: "في حال وجود استفسار، تواصل مع منسّق عمالتك.",
    logout:      "تسجيل الخروج",
    step:        "خطوة",
    uploadBannerTitle: "رفع وثائقك إلكترونياً",
    uploadBannerDesc:  "يمكنك أيضاً تقديم نسخ رقمية من وثائقك مباشرةً عبر المنصة.",
    uploadBannerBtn:   "الدخول إلى فضاء الرفع ←",
  },
} as const;

/* ─── Component ─────────────────────────────────────────────────────────────── */
const OnboardingDocuments: React.FC = () => {
  const dispatch   = useAppDispatch();
  const navigate   = useNavigate();
  const route      = all_routes;
  const { user, isAuthenticated } = useAppSelector((s) => s.auth);

  const [lang, setLang]           = useState<Lang>('fr');
  const [prefecture, setPrefecture] = useState<Prefecture | null>(null);
  const [loading, setLoading]     = useState(true);

  const t = T[lang];
  const isRtl = lang === 'ar';
  const isRejected = user?.accountStatus === 'REJECTED';

  const load = useCallback(async () => {
    if (!user?.prefectureId) { setLoading(false); return; }
    try {
      const pref = await prefectureService.getPrefecture(user.prefectureId);
      setPrefecture(pref);
    } catch { /* ignore */ }
    setLoading(false);
  }, [user?.prefectureId]);

  useEffect(() => {
    if (!isAuthenticated) { navigate(route.login); return; }
    // ACTIVE students don't belong here
    if (user?.accountStatus === 'ACTIVE') {
      navigate(route.studentDashboard);
      return;
    }
    load();
  }, [isAuthenticated, user, navigate, route, load]);

  const firstName = user?.fullName?.split(' ')[0] ?? '';
  const prefName  = lang === 'ar' ? (prefecture?.nameAr || prefecture?.name || '—') : (prefecture?.name || '—');
  const docs      = prefecture?.requiredDocuments ?? [];

  /* ── Loading ── */
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F3F5F8' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="ob-root" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* ══ Top bar ══════════════════════════════════════════════════════════ */}
      <header className="ob-topbar">
        <div className="ob-topbar__brand">
          <img
            src={`${process.env.PUBLIC_URL}/assets/img/Logos/ledrs-blanc.webp`}
            alt="E-Leaders by JLM Alumni"
            style={{ height: 32, width: 'auto', objectFit: 'contain' }}
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        </div>

        <div className="ob-topbar__actions">
          {/* Language toggle */}
          <div className="ob-lang-toggle">
            <button
              className={`ob-lang-btn${lang === 'fr' ? ' active' : ''}`}
              onClick={() => setLang('fr')}
            >
              FR
            </button>
            <button
              className={`ob-lang-btn${lang === 'ar' ? ' active' : ''}`}
              onClick={() => setLang('ar')}
            >
              عر
            </button>
          </div>

          <button
            className="ob-logout-btn"
            onClick={() => { dispatch(logout()); navigate(route.login); }}
          >
            <i className="isax isax-logout" />
            <span>{t.logout}</span>
          </button>
        </div>
      </header>

      {/* ══ Page body ════════════════════════════════════════════════════════ */}
      <main className="ob-main">

        {/* Status chip */}
        <div className={`ob-status-chip${isRejected ? ' rejected' : ''}`}>
          <i className={`isax ${isRejected ? 'isax-close-circle' : 'isax-timer'}`} />
          {isRejected ? t.rejected : t.status}
        </div>

        {/* Header */}
        <h1 className="ob-heading">
          {isRejected ? t.rejTitle(firstName) : t.title(firstName)}
        </h1>
        {prefecture && (
          <div className="ob-prefecture-tag">
            <i className="isax isax-location" />
            {t.prefLabel} : <strong>{prefName}</strong>
          </div>
        )}

        {/* Info banner */}
        <div className={`ob-info-banner${isRejected ? ' rejected' : ''}`}>
          <i className={`isax ${isRejected ? 'isax-info-circle' : 'isax-shield-tick'} ob-info-banner__icon`} />
          <p>{isRejected ? t.rejInfo : t.info}</p>
        </div>

        {!isRejected && (
          <>
            {/* ── Process steps ────────────────────────────────────────────── */}
            <div className="ob-steps">
              {t.steps.map((s, i) => (
                <div key={i} className="ob-step">
                  <div className="ob-step__num">{i + 1}</div>
                  <div className="ob-step__icon-wrap">
                    <i className={`isax ${s.icon}`} />
                  </div>
                  <div className="ob-step__content">
                    <h3 className="ob-step__title">{s.title}</h3>
                    <p className="ob-step__desc">{s.desc}</p>
                  </div>
                  {i < t.steps.length - 1 && <div className="ob-step__connector" />}
                </div>
              ))}
            </div>

            {/* ── Document checklist ──────────────────────────────────────── */}
            <div className="ob-card">
              <div className="ob-card__header">
                <span className="ob-card__header-icon">
                  <i className="isax isax-document-text" />
                </span>
                <h2 className="ob-card__title">{t.docTitle}</h2>
                {docs.length > 0 && (
                  <span className="ob-card__count">{docs.length}</span>
                )}
              </div>

              <div className="ob-doc-list">
                {docs.length === 0 ? (
                  <p className="ob-doc-empty">{t.noDoc}</p>
                ) : (
                  docs.map((doc) => {
                    const name   = lang === 'ar' ? (doc.labelAr || doc.label) : doc.label;
                    const copies = t.copies(doc.copies);
                    const legal  = doc.requiresLegalization ? ` · ${t.legalized}` : '';

                    return (
                      <div key={doc.id} className="ob-doc-item">
                        <span className="ob-doc-item__name">{name}</span>
                        <span className="ob-doc-item__meta">{copies}{legal}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* ── Footer notes ─────────────────────────────────────────────── */}
            <div className="ob-footer-notes">
              <div className="ob-note ob-note--green">
                <i className="isax isax-tick-circle" />
                <span>{t.footerNote}</span>
              </div>
              <div className="ob-note ob-note--blue">
                <i className="isax isax-message-question" />
                <span>{t.contactNote}</span>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default OnboardingDocuments;
