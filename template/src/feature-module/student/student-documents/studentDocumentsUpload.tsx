import React, { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Spin, message } from "antd";
import { useAppDispatch, useAppSelector } from "../../../core/redux/hooks";
import { logout } from "../../../core/redux/authSlice";
import { all_routes } from "../../router/all_routes";
import prefectureService from "../../../services/api/prefecture.service";
import documentService from "../../../services/api/document.service";
import { Prefecture, RequiredDocument, StudentDocument } from "../../../services/api/types";
import { API_URL } from "../../../environment";

type Lang = "fr" | "ar";

const T = {
  fr: {
    status:    "Compte en attente de validation",
    title:     (n: string) => `Bonjour ${n}, finalisez votre inscription`,
    prefLabel: "Préfecture",
    subtitle:  "Téléversez les documents ci-dessous (PDF, JPG, PNG). Votre coordinateur les vérifiera pour achever votre compte.",
    docTitle:  "Documents à téléverser",
    copies:    (n: number) => `${n} ${n > 1 ? "copies" : "copie"}`,
    legalized: "Légalisée(s)",
    noDoc:     "Aucun document requis pour votre préfecture.",
    uploading: "Téléversement…",
    upload:    "Téléverser",
    replace:   "Remplacer",
    view:      "Voir",
    remove:    "Supprimer",
    uploaded:  "Téléversé",
    approved:  "Validé",
    rejected:  "Rejeté",
    pending:   "En attente",
    note:      "Motif : ",
    back:      "Retour",
    logout:    "Se déconnecter",
    errUpload: "Échec du téléversement",
    errRemove: "Échec de la suppression",
    errLoad:   "Erreur de chargement",
    successUp: "Document téléversé",
    successRm: "Document supprimé",
  },
  ar: {
    status:    "الحساب في انتظار التحقق",
    title:     (n: string) => `مرحباً ${n}، أتمم تسجيلك`,
    prefLabel: "العمالة",
    subtitle:  "حمّل الوثائق أدناه (PDF، JPG، PNG). سيراجعها منسّقك لاستكمال تفعيل حسابك.",
    docTitle:  "الوثائق الواجب رفعها",
    copies:    (n: number) => `${n} ${n > 1 ? "نسخ" : "نسخة"}`,
    legalized: "مصادق عليها",
    noDoc:     "لا توجد وثائق مطلوبة لعمالتك.",
    uploading: "جارٍ الرفع…",
    upload:    "رفع",
    replace:   "استبدال",
    view:      "عرض",
    remove:    "حذف",
    uploaded:  "تم الرفع",
    approved:  "مقبول",
    rejected:  "مرفوض",
    pending:   "قيد الانتظار",
    note:      "السبب: ",
    back:      "رجوع",
    logout:    "تسجيل الخروج",
    errUpload: "فشل الرفع",
    errRemove: "فشل الحذف",
    errLoad:   "خطأ في التحميل",
    successUp: "تم رفع الوثيقة",
    successRm: "تم حذف الوثيقة",
  },
} as const;

const docStatusStyle = (status: string): React.CSSProperties => {
  if (status === "APPROVED") return { background: "#EAF3E0", color: "#4E7D2C" };
  if (status === "REJECTED")  return { background: "#FCE4E6", color: "#D63A43" };
  return { background: "#FDF1DC", color: "#DB9015" };
};

const StudentDocumentsUpload: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const routes   = all_routes;
  const { user, isAuthenticated } = useAppSelector((s) => s.auth);

  const [lang, setLang]             = useState<Lang>("fr");
  const [prefecture, setPrefecture] = useState<Prefecture | null>(null);
  const [myDocs, setMyDocs]         = useState<StudentDocument[]>([]);
  const [loading, setLoading]       = useState(true);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const fileInputs = useRef<Record<string, HTMLInputElement | null>>({});
  const t = T[lang];
  const isRtl = lang === "ar";

  const load = useCallback(async () => {
    if (!user?.prefectureId) { setLoading(false); return; }
    try {
      const [pref, docs] = await Promise.all([
        prefectureService.getPrefecture(user.prefectureId),
        documentService.getMyDocuments(),
      ]);
      setPrefecture(pref);
      setMyDocs(docs);
    } catch {
      message.error(t.errLoad);
    }
    setLoading(false);
  }, [user?.prefectureId, t.errLoad]);

  useEffect(() => {
    if (!isAuthenticated) { navigate(routes.login); return; }
    if (user?.accountStatus === "ACTIVE") { navigate(routes.studentDashboard); return; }
    load();
  }, [isAuthenticated, user, navigate, routes, load]);

  const getUploaded = (reqDocId: string): StudentDocument | undefined =>
    myDocs.find((d) => d.requiredDocumentId === reqDocId);

  const handleUpload = async (reqDoc: RequiredDocument, file: File) => {
    setUploadingId(reqDoc.id);
    try {
      const existing = getUploaded(reqDoc.id);
      if (existing) {
        await documentService.remove(existing.id);
      }
      const created = await documentService.upload(reqDoc.id, file);
      setMyDocs((prev) => {
        const next = prev.filter((d) => d.requiredDocumentId !== reqDoc.id);
        return [...next, created];
      });
      message.success(t.successUp);
    } catch {
      message.error(t.errUpload);
    }
    setUploadingId(null);
  };

  const handleRemove = async (doc: StudentDocument) => {
    try {
      await documentService.remove(doc.id);
      setMyDocs((prev) => prev.filter((d) => d.id !== doc.id));
      message.success(t.successRm);
    } catch {
      message.error(t.errRemove);
    }
  };

  const openFile = (reqDocId: string) => {
    fileInputs.current[reqDocId]?.click();
  };

  const firstName  = user?.fullName?.split(" ")[0] ?? "";
  const prefName   = lang === "ar" ? (prefecture?.nameAr || prefecture?.name || "—") : (prefecture?.name || "—");
  const reqDocs    = prefecture?.requiredDocuments ?? [];

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#F3F5F8" }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="ob-root" dir={isRtl ? "rtl" : "ltr"}>
      {/* Top bar */}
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
          <div className="ob-lang-toggle">
            <button className={`ob-lang-btn${lang === "fr" ? " active" : ""}`} onClick={() => setLang("fr")}>FR</button>
            <button className={`ob-lang-btn${lang === "ar" ? " active" : ""}`} onClick={() => setLang("ar")}>عر</button>
          </div>
          <button className="ob-logout-btn" onClick={() => navigate(routes.onboardingDocuments)}>
            <i className="isax isax-arrow-left" />
            <span>{t.back}</span>
          </button>
          <button className="ob-logout-btn" onClick={() => { dispatch(logout()); navigate(routes.login); }}>
            <i className="isax isax-logout" />
            <span>{t.logout}</span>
          </button>
        </div>
      </header>

      {/* Page body */}
      <main className="ob-main">
        {/* Status chip */}
        <div className="ob-status-chip">
          <i className="isax isax-timer" />{t.status}
        </div>

        {/* Header */}
        <h1 className="ob-heading">{t.title(firstName)}</h1>
        {prefecture && (
          <div className="ob-prefecture-tag">
            <i className="isax isax-location" />
            {t.prefLabel} : <strong>{prefName}</strong>
            {" "}— {t.subtitle}
          </div>
        )}

        {/* Document upload list */}
        <div className="ob-card" style={{ marginTop: 24 }}>
          <div className="ob-card__header">
            <span className="ob-card__header-icon"><i className="isax isax-document-upload" /></span>
            <h2 className="ob-card__title">{t.docTitle}</h2>
            {reqDocs.length > 0 && <span className="ob-card__count">{reqDocs.length}</span>}
          </div>

          <div className="ob-doc-list" style={{ padding: "0 24px 24px" }}>
            {reqDocs.length === 0 ? (
              <p className="ob-doc-empty">{t.noDoc}</p>
            ) : (
              reqDocs.map((doc) => {
                const uploaded  = getUploaded(doc.id);
                const busy      = uploadingId === doc.id;
                const name      = lang === "ar" ? (doc.labelAr || doc.label) : doc.label;
                const copies    = t.copies(doc.copies);
                const legal     = doc.requiresLegalization ? ` · ${t.legalized}` : "";
                const statusKey = uploaded?.status as string | undefined;

                const statusLabel = statusKey === "APPROVED" ? t.approved
                  : statusKey === "REJECTED" ? t.rejected
                  : uploaded ? t.pending
                  : undefined;

                return (
                  <div key={doc.id} style={{
                    border: "1px solid #E6E8EC",
                    borderRadius: 12,
                    padding: "14px 18px",
                    marginBottom: 12,
                    background: uploaded ? "#FAFBFC" : "#fff",
                  }}>
                    {/* Hidden file input */}
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      style={{ display: "none" }}
                      ref={(el) => { fileInputs.current[doc.id] = el; }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUpload(doc, file);
                        e.target.value = "";
                      }}
                    />

                    <div style={{ display: "flex", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
                      {/* Icon + info */}
                      <div style={{
                        width: 36, height: 36, borderRadius: 8,
                        background: uploaded ? "#EAF3E0" : "#F3F5F8",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        flexShrink: 0,
                      }}>
                        <i className={`isax ${uploaded ? "isax-document-text" : "isax-document-add"}`}
                           style={{ fontSize: 18, color: uploaded ? "#4E7D2C" : "#6C727F" }} />
                      </div>

                      <div style={{ flex: 1, minWidth: 180 }}>
                        <div style={{ fontWeight: 700, fontSize: 14, color: "#181818", marginBottom: 2 }}>{name}</div>
                        <div style={{ fontSize: 12, color: "#6C727F" }}>
                          {copies}{legal}
                          {uploaded?.originalFileName && (
                            <span style={{ marginLeft: 8, color: "#4E7D2C" }}>
                              · {uploaded.originalFileName}
                            </span>
                          )}
                        </div>
                        {statusKey === "REJECTED" && uploaded?.reviewNote && (
                          <div style={{ fontSize: 12, color: "#D63A43", marginTop: 4 }}>
                            {t.note}{uploaded.reviewNote}
                          </div>
                        )}
                      </div>

                      {/* Status badge */}
                      {statusLabel && (
                        <span style={{
                          ...docStatusStyle(statusKey!),
                          fontWeight: 700, fontSize: 11,
                          padding: "3px 10px", borderRadius: 16,
                          alignSelf: "center",
                        }}>
                          {statusLabel}
                        </span>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
                      {busy ? (
                        <span style={{ fontSize: 13, color: "#6C727F" }}>
                          <Spin size="small" style={{ marginRight: 6 }} />{t.uploading}
                        </span>
                      ) : (
                        <>
                          <button
                            onClick={() => openFile(doc.id)}
                            style={{
                              background: uploaded ? "#F3F5F8" : "#181818",
                              color: uploaded ? "#181818" : "#fff",
                              border: "none", borderRadius: 8,
                              padding: "7px 16px", fontWeight: 600, fontSize: 13, cursor: "pointer",
                            }}
                          >
                            <i className={`isax ${uploaded ? "isax-refresh" : "isax-document-upload"} me-1`} />
                            {uploaded ? t.replace : t.upload}
                          </button>

                          {uploaded && (
                            <>
                              <a
                                href={`${API_URL}${uploaded.downloadUrl}`}
                                target="_blank"
                                rel="noreferrer"
                                style={{
                                  background: "#EAF3E0", color: "#4E7D2C",
                                  border: "none", borderRadius: 8,
                                  padding: "7px 14px", fontWeight: 600, fontSize: 13, cursor: "pointer",
                                  textDecoration: "none", display: "inline-block",
                                }}
                              >
                                <i className="isax isax-eye me-1" />{t.view}
                              </a>
                              {statusKey !== "APPROVED" && (
                                <button
                                  onClick={() => handleRemove(uploaded)}
                                  style={{
                                    background: "rgba(214,58,67,0.08)", color: "#D63A43",
                                    border: "none", borderRadius: 8,
                                    padding: "7px 14px", fontWeight: 600, fontSize: 13, cursor: "pointer",
                                  }}
                                >
                                  {t.remove}
                                </button>
                              )}
                            </>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDocumentsUpload;
