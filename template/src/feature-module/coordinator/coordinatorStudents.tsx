import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../core/redux/hooks";
import { logout } from "../../core/redux/authSlice";
import { all_routes } from "../router/all_routes";
import coordinatorService from "../../services/api/coordinator.service";
import authService from "../../services/api/auth.service";
import { extractApiError } from "../../services/api/error.utils";
import { StudentSummary, StudentDetail, StudentDocument } from "../../services/api/types";
import { message, Spin, Modal } from "antd";

const acctMeta: Record<string, { label: string; color: string; bg: string }> = {
  PENDING_EMAIL:      { label: "Email non confirmé", color: "#6C727F", bg: "#EEF0F3" },
  PENDING_VALIDATION: { label: "À valider",          color: "#DB9015", bg: "#FDF1DC" },
  ACTIVE:             { label: "Actif",              color: "#4E7D2C", bg: "#EAF3E0" },
  REJECTED:           { label: "Rejeté",             color: "#D63A43", bg: "#FCE4E6" },
  SUSPENDED:          { label: "Suspendu",           color: "#6C727F", bg: "#EEF0F3" },
};
const docMeta: Record<string, { label: string; color: string; bg: string }> = {
  PENDING:  { label: "En attente", color: "#DB9015", bg: "#FDF1DC" },
  APPROVED: { label: "Validé",     color: "#4E7D2C", bg: "#EAF3E0" },
  REJECTED: { label: "Rejeté",     color: "#D63A43", bg: "#FCE4E6" },
};
const btn = (bg: string, color: string): React.CSSProperties => ({
  background: bg, color, border: "none", borderRadius: 8, padding: "7px 14px",
  fontWeight: 600, fontSize: 13, cursor: "pointer",
});

const CoordinatorStudents: React.FC = () => {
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
  const [busy, setBusy] = useState(false);

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const page = await coordinatorService.getStudents({ status: filter || undefined, size: 100 });
      setStudents(page.content);
    } catch (e: unknown) {
      message.error(extractApiError(e, "Échec du chargement"));
    }
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    if (!isAuthenticated) { navigate(route.login); return; }
    if (!allowed) { navigate(route.homeone); return; }
    loadList();
  }, [isAuthenticated, allowed, navigate, route, loadList]);

  const openStudent = async (id: string) => {
    setDetailLoading(true);
    setDetail(null);
    try {
      setDetail(await coordinatorService.getStudent(id));
    } catch (e: unknown) {
      message.error(extractApiError(e, "Échec du chargement"));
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
      message.error("Impossible d'ouvrir le document");
    }
  };

  const reviewDoc = async (doc: StudentDocument, approved: boolean) => {
    const note = approved ? undefined : (window.prompt("Motif du rejet (optionnel) :") || undefined);
    setBusy(true);
    try {
      const updated = await coordinatorService.reviewDocument(doc.id, approved, note);
      setDetail((prev) => prev ? { ...prev, documents: prev.documents.map((x) => x.id === updated.id ? updated : x) } : prev);
    } catch (e: unknown) {
      message.error(extractApiError(e, "Échec"));
    }
    setBusy(false);
  };

  const activate = async () => {
    if (!detail) return;
    setBusy(true);
    try {
      await coordinatorService.activate(detail.student.id);
      message.success("Étudiant activé");
      setDetail(null);
      loadList();
    } catch (e: unknown) {
      message.error(extractApiError(e, "Échec de l'activation"));
    }
    setBusy(false);
  };

  const reject = async () => {
    if (!detail) return;
    const reason = window.prompt("Motif du rejet du compte :") || undefined;
    setBusy(true);
    try {
      await coordinatorService.reject(detail.student.id, reason);
      message.success("Compte rejeté");
      setDetail(null);
      loadList();
    } catch (e: unknown) {
      message.error(extractApiError(e, "Échec"));
    }
    setBusy(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#F5F6F8" }}>
      {/* Top bar */}
      <div style={{ background: "#181818", padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 36, height: 36, borderRadius: 9, background: "linear-gradient(135deg,#7CB342,#4E7D2C)", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 800 }}>E</span>
          <span style={{ color: "#fff", fontWeight: 700 }}>E-leaders <span style={{ color: "#7CB342", fontSize: 12, fontWeight: 500 }}>coordinateur</span></span>
        </div>
        <button onClick={() => { dispatch(logout()); navigate(route.login); }} style={{ background: "rgba(255,255,255,0.08)", color: "#fff", border: "none", padding: "8px 16px", borderRadius: 8, cursor: "pointer" }}>Se déconnecter</button>
      </div>

      <div style={{ maxWidth: 960, margin: "0 auto", padding: "28px 20px" }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: "#181818", margin: "0 0 4px" }}>
          Étudiants{user?.prefectureName ? ` · ${user.prefectureName}` : ""}
        </h1>
        <p style={{ color: "#6C727F", marginTop: 0 }}>Vérifiez les documents puis activez les comptes.</p>

        <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
          {[
            { key: "PENDING_VALIDATION", label: "À valider" },
            { key: "ACTIVE", label: "Actifs" },
            { key: "REJECTED", label: "Rejetés" },
            { key: "", label: "Tous" },
          ].map((tab) => (
            <button key={tab.key} onClick={() => setFilter(tab.key)} style={{
              padding: "7px 16px", borderRadius: 20, border: "1px solid", cursor: "pointer", fontWeight: 600, fontSize: 13,
              borderColor: filter === tab.key ? "#4E7D2C" : "#E6E8EC",
              background: filter === tab.key ? "#EAF3E0" : "#fff",
              color: filter === tab.key ? "#4E7D2C" : "#33373D",
            }}>{tab.label}</button>
          ))}
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: "center" }}><Spin size="large" /></div>
        ) : students.length === 0 ? (
          <div style={{ background: "#fff", borderRadius: 12, padding: 32, textAlign: "center", color: "#6C727F" }}>Aucun étudiant.</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {students.map((s) => {
              const meta = acctMeta[s.accountStatus];
              return (
                <div key={s.id} onClick={() => openStudent(s.id)} style={{ background: "#fff", borderRadius: 12, padding: 16, display: "flex", alignItems: "center", gap: 14, cursor: "pointer", boxShadow: "0 1px 4px rgba(0,0,0,.04)" }}>
                  <div style={{ width: 42, height: 42, borderRadius: "50%", background: "#181818", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>{s.fullName?.charAt(0).toUpperCase()}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, color: "#181818" }}>{s.fullName}</div>
                    <div style={{ fontSize: 13, color: "#6C727F" }}>{s.email}{s.age != null ? ` · ${s.age} ans` : ""} · {s.documentsCount} doc.</div>
                  </div>
                  {meta && <span style={{ background: meta.bg, color: meta.color, fontWeight: 700, fontSize: 12, padding: "4px 12px", borderRadius: 20 }}>{meta.label}</span>}
                  <i className="isax isax-arrow-right-3" style={{ color: "#6C727F" }} />
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal open={!!detail || detailLoading} onCancel={() => setDetail(null)} footer={null} width={640} title={detail ? detail.student.fullName : "Chargement…"}>
        {detailLoading || !detail ? (
          <div style={{ padding: 30, textAlign: "center" }}><Spin /></div>
        ) : (
          <div>
            <div style={{ color: "#6C727F", fontSize: 14, marginBottom: 14 }}>
              {detail.student.email}{detail.student.age != null ? ` · ${detail.student.age} ans` : ""}{detail.student.prefectureName ? ` · ${detail.student.prefectureName}` : ""}
            </div>
            {detail.documents.length === 0 && <p style={{ color: "#6C727F" }}>Aucun document téléversé.</p>}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {detail.documents.map((d) => {
                const m = docMeta[d.status];
                return (
                  <div key={d.id} style={{ border: "1px solid #E6E8EC", borderRadius: 10, padding: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                      <div style={{ flex: 1, minWidth: 180 }}>
                        <div style={{ fontWeight: 600, color: "#181818", fontSize: 14 }}>{d.requiredDocumentLabel || "Document"}</div>
                        <div style={{ fontSize: 12, color: "#6C727F" }}>{d.originalFileName}</div>
                      </div>
                      {m && <span style={{ background: m.bg, color: m.color, fontWeight: 700, fontSize: 11, padding: "3px 10px", borderRadius: 16 }}>{m.label}</span>}
                    </div>
                    <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                      <button onClick={() => viewDoc(d)} style={btn("#181818", "#fff")}>Voir</button>
                      <button disabled={busy} onClick={() => reviewDoc(d, true)} style={btn("#EAF3E0", "#4E7D2C")}>Valider</button>
                      <button disabled={busy} onClick={() => reviewDoc(d, false)} style={btn("#FCE4E6", "#D63A43")}>Rejeter</button>
                    </div>
                    {d.status === "REJECTED" && d.reviewNote && <div style={{ fontSize: 12, color: "#D63A43", marginTop: 6 }}>Motif : {d.reviewNote}</div>}
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 18, borderTop: "1px solid #E6E8EC", paddingTop: 16 }}>
              <button disabled={busy} onClick={activate} style={{ ...btn("#4E7D2C", "#fff"), flex: 1, padding: "10px" }}>
                <i className="isax isax-tick-circle me-1" />Activer le compte
              </button>
              <button disabled={busy} onClick={reject} style={{ ...btn("#fff", "#D63A43"), flex: 1, padding: "10px", border: "1px solid #E94F58" }}>
                Rejeter le compte
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CoordinatorStudents;
