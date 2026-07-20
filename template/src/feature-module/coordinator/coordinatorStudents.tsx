import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAppDispatch, useAppSelector } from "../../core/redux/hooks";
import { all_routes } from "../router/all_routes";
import coordinatorService from "../../services/api/coordinator.service";
import authService from "../../services/api/auth.service";
import { extractApiError } from "../../services/api/error.utils";
import { StudentSummary, StudentDetail, StudentDocument, StudentQuizAttemptSummary } from "../../services/api/types";
import { message, Spin, Modal } from "antd";
import LuxuryDashboardLayout from "../../components/LuxuryDashboardLayout";

const acctColors: Record<string, { color: string; bg: string }> = {
  PENDING_EMAIL:      { color: "#6C727F", bg: "#EEF0F3" },
  PENDING_VALIDATION: { color: "#DB9015", bg: "#FDF1DC" },
  ACTIVE:             { color: "#4E7D2C", bg: "#EAF3E0" },
  REJECTED:           { color: "#D63A43", bg: "#FCE4E6" },
  SUSPENDED:          { color: "#6C727F", bg: "#EEF0F3" },
};
const docColors: Record<string, { color: string; bg: string }> = {
  PENDING:  { color: "#DB9015", bg: "#FDF1DC" },
  APPROVED: { color: "#4E7D2C", bg: "#EAF3E0" },
  REJECTED: { color: "#D63A43", bg: "#FCE4E6" },
};
const btn = (bg: string, color: string): React.CSSProperties => ({
  background: bg, color, border: "none", borderRadius: 8, padding: "7px 14px",
  fontWeight: 600, fontSize: 13, cursor: "pointer",
});

const CoordinatorStudents: React.FC = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const route = all_routes;
  const { user, isAuthenticated } = useAppSelector((s) => s.auth);
  const allowed = !!user && ["COORDINATEUR", "ADMIN", "CHEF_DE_PROJET"].includes(user.role);

  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [filter, setFilter] = useState<string>("PENDING_VALIDATION");
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<StudentDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [attempts, setAttempts] = useState<StudentQuizAttemptSummary[]>([]);
  const [attemptsLoading, setAttemptsLoading] = useState(false);
  const [busy, setBusy] = useState(false);

  const getAcctLabel = useCallback((status: string) => {
    const map: Record<string, string> = {
      PENDING_EMAIL:      t("coordinator.students.statusPendingEmail"),
      PENDING_VALIDATION: t("coordinator.students.statusPendingValidation"),
      ACTIVE:             t("coordinator.students.statusActive"),
      REJECTED:           t("coordinator.students.statusRejected"),
      SUSPENDED:          t("coordinator.students.statusSuspended"),
    };
    return map[status] ?? status;
  }, [t]);

  const getDocLabel = useCallback((status: string) => {
    const map: Record<string, string> = {
      PENDING:  t("coordinator.students.docPending"),
      APPROVED: t("coordinator.students.docApproved"),
      REJECTED: t("coordinator.students.docRejected"),
    };
    return map[status] ?? status;
  }, [t]);

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const page = await coordinatorService.getStudents({ status: filter || undefined, size: 100 });
      setStudents(page.content);
    } catch (e: unknown) {
      message.error(extractApiError(e, t("coordinator.students.failLoad")));
    }
    setLoading(false);
  }, [filter, t]);

  useEffect(() => {
    if (!isAuthenticated) { navigate(route.login); return; }
    if (!allowed) { navigate(route.homeone); return; }
    loadList();
  }, [isAuthenticated, allowed, navigate, route, loadList]);

  const openStudent = async (id: string) => {
    setDetailLoading(true);
    setDetail(null);
    setAttempts([]);
    try {
      const [det, att] = await Promise.all([
        coordinatorService.getStudent(id),
        coordinatorService.getStudentAttempts(id),
      ]);
      setDetail(det);
      setAttempts(att);
    } catch (e: unknown) {
      message.error(extractApiError(e, t("coordinator.students.failLoad")));
    }
    setDetailLoading(false);
  };

  const viewDoc = async (doc: StudentDocument) => {
    if (!doc.downloadUrl) return;
    try {
      const token = authService.getAccessToken();
      const resp = await fetch(doc.downloadUrl, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
      if (!resp.ok) throw new Error("download failed");
      window.open(URL.createObjectURL(await resp.blob()), "_blank");
    } catch {
      message.error(t("coordinator.students.openDoc"));
    }
  };

  const reviewDoc = async (doc: StudentDocument, approved: boolean) => {
    const note = approved ? undefined : (window.prompt(t("coordinator.students.rejectDocPrompt")) || undefined);
    setBusy(true);
    try {
      const updated = await coordinatorService.reviewDocument(doc.id, approved, note);
      setDetail((prev) => prev ? { ...prev, documents: prev.documents.map((x) => x.id === updated.id ? updated : x) } : prev);
    } catch (e: unknown) {
      message.error(extractApiError(e, t("coordinator.students.failGeneric")));
    }
    setBusy(false);
  };

  const activate = async () => {
    if (!detail) return;
    setBusy(true);
    try {
      await coordinatorService.activate(detail.student.id);
      message.success(t("coordinator.students.activatedSuccess"));
      setDetail(null);
      loadList();
    } catch (e: unknown) {
      message.error(extractApiError(e, t("coordinator.students.failActivate")));
    }
    setBusy(false);
  };

  const reject = async () => {
    if (!detail) return;
    const reason = window.prompt(t("coordinator.students.rejectAccountPrompt")) || undefined;
    setBusy(true);
    try {
      await coordinatorService.reject(detail.student.id, reason);
      message.success(t("coordinator.students.rejectedSuccess"));
      setDetail(null);
      loadList();
    } catch (e: unknown) {
      message.error(extractApiError(e, t("coordinator.students.failGeneric")));
    }
    setBusy(false);
  };

  const grantAttempt = async (quizId: string, quizTitle: string) => {
    if (!detail) return;
    if (!window.confirm(t("coordinator.students.grantConfirm", { quiz: quizTitle, name: detail.student.fullName }))) return;
    setBusy(true);
    try {
      await coordinatorService.grantAttempt(detail.student.id, quizId);
      message.success(t("coordinator.students.grantedSuccess"));
      setAttemptsLoading(true);
      const updated = await coordinatorService.getStudentAttempts(detail.student.id);
      setAttempts(updated);
      setAttemptsLoading(false);
    } catch (e: unknown) {
      message.error(extractApiError(e, t("coordinator.students.failGeneric")));
    }
    setBusy(false);
  };

  const filterTabs = [
    { key: "PENDING_VALIDATION", label: t("coordinator.students.filterPending") },
    { key: "ACTIVE",             label: t("coordinator.students.filterActive") },
    { key: "REJECTED",           label: t("coordinator.students.filterRejected") },
    { key: "",                   label: t("coordinator.students.filterAll") },
  ];

  return (
    <LuxuryDashboardLayout>
      {/* Welcome Banner */}
      <div className="lx-dashboard-welcome">
        <div className="welcome-text">
          <p className="welcome-greeting">
            {user?.role === "CHEF_DE_PROJET" ? "Chef de Projet" : "Coordinateur"}
            {user?.prefectureName ? ` · ${user.prefectureName}` : ""}
          </p>
          <h4>{t("coordinator.students.title")}</h4>
          <p>{t("coordinator.students.subtitle")}</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="lx-card mb-4">
        <div className="lx-card-header" style={{ flexWrap: "wrap", gap: 8 }}>
          <h6>{t("coordinator.students.filterStatus")}</h6>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {filterTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`lx-btn lx-btn-sm ${filter === tab.key ? "lx-btn-gold" : "lx-btn-outline"}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Student List */}
      <div className="lx-card">
        <div className="lx-card-body" style={{ padding: 0 }}>
          {loading ? (
            <div className="d-flex justify-content-center py-5"><Spin size="large" /></div>
          ) : students.length === 0 ? (
            <div className="lx-empty-state">
              <div className="empty-icon"><i className="isax isax-people" /></div>
              <h6>{t("coordinator.students.noStudents")}</h6>
              <p>{t("coordinator.students.noStudentsDesc")}</p>
            </div>
          ) : (
            <table className="lx-table">
              <thead>
                <tr>
                  <th>{t("coordinator.students.colStudent")}</th>
                  <th>{t("coordinator.students.colPrefecture")}</th>
                  <th style={{ textAlign: "center" }}>{t("coordinator.students.colDocuments")}</th>
                  <th style={{ textAlign: "center" }}>{t("coordinator.students.colStatus")}</th>
                  <th style={{ textAlign: "center" }}>{t("coordinator.students.colAction")}</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => {
                  const colors = acctColors[s.accountStatus] ?? acctColors["PENDING_EMAIL"];
                  return (
                    <tr key={s.id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div style={{
                            width: 38, height: 38, borderRadius: "50%",
                            background: "var(--lx-ink)", color: "#fff",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontWeight: 700, fontSize: 15, flexShrink: 0,
                          }}>
                            {s.fullName?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p style={{ margin: "0 0 1px", fontWeight: 600, fontSize: 13.5, color: "var(--lx-brown)" }}>{s.fullName}</p>
                            <span style={{ fontSize: 12, color: "var(--lx-text-muted)" }}>
                              {s.email}{s.age != null ? ` · ${s.age} ${t("coordinator.students.years")}` : ""}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontSize: 13, color: "var(--lx-text-muted)" }}>
                        {s.prefectureName || "—"}
                      </td>
                      <td style={{ textAlign: "center" }}>
                        <span className="lx-badge badge-info">{s.documentsCount} doc.</span>
                      </td>
                      <td style={{ textAlign: "center" }}>
                        <span className="lx-badge" style={{ background: colors.bg, color: colors.color }}>
                          {getAcctLabel(s.accountStatus)}
                        </span>
                      </td>
                      <td style={{ textAlign: "center" }}>
                        <button
                          className="lx-btn lx-btn-outline lx-btn-sm"
                          onClick={() => openStudent(s.id)}
                        >
                          <i className="isax isax-eye" /> {t("coordinator.students.viewFile")}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Modal
        open={!!detail || detailLoading}
        onCancel={() => setDetail(null)}
        footer={null}
        width={640}
        title={detail ? detail.student.fullName : t("coordinator.students.loading2")}
      >
        {detailLoading || !detail ? (
          <div style={{ padding: 30, textAlign: "center" }}><Spin /></div>
        ) : (
          <div>
            <div style={{ color: "#6C727F", fontSize: 14, marginBottom: 14 }}>
              {detail.student.email}
              {detail.student.age != null ? ` · ${detail.student.age} ${t("coordinator.students.years")}` : ""}
              {detail.student.prefectureName ? ` · ${detail.student.prefectureName}` : ""}
            </div>
            {detail.documents.length === 0 && (
              <p style={{ color: "#6C727F" }}>{t("coordinator.students.noDocuments")}</p>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {detail.documents.map((d) => {
                const docC = docColors[d.status] ?? docColors["PENDING"];
                return (
                  <div key={d.id} style={{ border: "1px solid #E6E8EC", borderRadius: 10, padding: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                      <div style={{ flex: 1, minWidth: 180 }}>
                        <div style={{ fontWeight: 600, color: "#181818", fontSize: 14 }}>{d.requiredDocumentLabel || "Document"}</div>
                        <div style={{ fontSize: 12, color: "#6C727F" }}>{d.originalFileName}</div>
                      </div>
                      <span style={{ background: docC.bg, color: docC.color, fontWeight: 700, fontSize: 11, padding: "3px 10px", borderRadius: 16 }}>
                        {getDocLabel(d.status)}
                      </span>
                    </div>
                    <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                      <button onClick={() => viewDoc(d)} style={btn("#181818", "#fff")}>{t("coordinator.students.view")}</button>
                      <button disabled={busy} onClick={() => reviewDoc(d, true)} style={btn("#EAF3E0", "#4E7D2C")}>{t("coordinator.students.validate")}</button>
                      <button disabled={busy} onClick={() => reviewDoc(d, false)} style={btn("#FCE4E6", "#D63A43")}>{t("coordinator.students.rejectDoc")}</button>
                    </div>
                    {d.status === "REJECTED" && d.reviewNote && (
                      <div style={{ fontSize: 12, color: "#D63A43", marginTop: 6 }}>
                        {t("coordinator.students.rejectionNote", { note: d.reviewNote })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Quiz attempts */}
            {(attemptsLoading || attempts.length > 0) && (
              <div style={{ marginTop: 18, borderTop: "1px solid #E6E8EC", paddingTop: 14 }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: "#181818", marginBottom: 10 }}>
                  {t("coordinator.students.quizAttempts")}
                </div>
                {attemptsLoading ? (
                  <div style={{ textAlign: "center", padding: 12 }}><Spin size="small" /></div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {attempts.map((a) => (
                      <div key={a.quizId} style={{
                        display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap",
                        background: "#F8F9FA", borderRadius: 8, padding: "8px 12px",
                      }}>
                        <div style={{ flex: 1, minWidth: 160 }}>
                          <div style={{ fontWeight: 600, fontSize: 13, color: "#181818" }}>{a.quizTitle}</div>
                          {a.courseTitle && <div style={{ fontSize: 11, color: "#6C727F" }}>{a.courseTitle}</div>}
                        </div>
                        <div style={{ fontSize: 12, color: "#6C727F", whiteSpace: "nowrap" }}>
                          {t("coordinator.students.attempts", { count: a.attemptCount, max: a.allowRetake ? a.maxAttempts : 1 })}
                        </div>
                        {a.passed ? (
                          <span style={{ background: "#EAF3E0", color: "#4E7D2C", fontWeight: 700, fontSize: 11, padding: "2px 9px", borderRadius: 12 }}>
                            {t("coordinator.students.passed", { pct: a.bestPercentage?.toFixed(0) })}
                          </span>
                        ) : (
                          <span style={{ background: "#FDF1DC", color: "#DB9015", fontWeight: 700, fontSize: 11, padding: "2px 9px", borderRadius: 12 }}>
                            {a.bestPercentage?.toFixed(0)}%
                          </span>
                        )}
                        {a.maxed && (
                          <button
                            disabled={busy}
                            onClick={() => grantAttempt(a.quizId, a.quizTitle)}
                            style={btn("#181818", "#fff")}
                          >
                            {t("coordinator.students.grantAttempt")}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div style={{ display: "flex", gap: 10, marginTop: 18, borderTop: "1px solid #E6E8EC", paddingTop: 16 }}>
              <button disabled={busy} onClick={activate} style={{ ...btn("#4E7D2C", "#fff"), flex: 1, padding: "10px" }}>
                <i className="isax isax-tick-circle me-1" />{t("coordinator.students.activate")}
              </button>
              <button disabled={busy} onClick={reject} style={{ ...btn("#fff", "#D63A43"), flex: 1, padding: "10px", border: "1px solid #E94F58" }}>
                {t("coordinator.students.rejectAccount")}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </LuxuryDashboardLayout>
  );
};

export default CoordinatorStudents;
