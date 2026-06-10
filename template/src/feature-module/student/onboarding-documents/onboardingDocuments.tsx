import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../../core/redux/hooks";
import { logout } from "../../../core/redux/authSlice";
import { all_routes } from "../../router/all_routes";
import prefectureService from "../../../services/api/prefecture.service";
import documentService from "../../../services/api/document.service";
import { extractApiError } from "../../../services/api/error.utils";
import { Prefecture, RequiredDocument, StudentDocument } from "../../../services/api/types";
import { message, Spin } from "antd";

const statusMeta: Record<string, { label: string; color: string; bg: string }> = {
  PENDING:  { label: "En attente", color: "#DB9015", bg: "#FDF1DC" },
  APPROVED: { label: "Validé",     color: "#4E7D2C", bg: "#EAF3E0" },
  REJECTED: { label: "Rejeté",     color: "#D63A43", bg: "#FCE4E6" },
};

const OnboardingDocuments: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const route = all_routes;
  const { user, isAuthenticated } = useAppSelector((s) => s.auth);

  const [prefecture, setPrefecture] = useState<Prefecture | null>(null);
  const [docs, setDocs] = useState<StudentDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user?.prefectureId) { setLoading(false); return; }
    try {
      const [pref, myDocs] = await Promise.all([
        prefectureService.getPrefecture(user.prefectureId),
        documentService.getMyDocuments(),
      ]);
      setPrefecture(pref);
      setDocs(myDocs);
    } catch { /* ignore */ }
    setLoading(false);
  }, [user?.prefectureId]);

  useEffect(() => {
    if (!isAuthenticated) { navigate(route.login); return; }
    load();
  }, [isAuthenticated, navigate, route, load]);

  const docFor = (reqId: string) => docs.find((d) => d.requiredDocumentId === reqId);

  const handleUpload = async (req: RequiredDocument, file: File) => {
    setUploadingId(req.id);
    try {
      const saved = await documentService.upload(req.id, file);
      setDocs((prev) => [saved, ...prev.filter((d) => d.requiredDocumentId !== req.id)]);
      message.success("Document téléversé");
    } catch (e: unknown) {
      message.error(extractApiError(e, "Échec du téléversement"));
    }
    setUploadingId(null);
  };

  const requiredDocs = prefecture?.requiredDocuments || [];
  const allUploaded = requiredDocs.length > 0 && requiredDocs.every((r) => !!docFor(r.id));

  if (loading) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#F5F6F8" }}>
      {/* Top bar */}
      <div style={{ background: "#181818", padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 36, height: 36, borderRadius: 9, background: "linear-gradient(135deg,#7CB342,#4E7D2C)", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 800 }}>E</span>
          <span style={{ color: "#fff", fontWeight: 700 }}>E-leaders <span style={{ color: "#7CB342", fontSize: 12, fontWeight: 500 }}>by jlmalumni</span></span>
        </div>
        <button
          onClick={() => { dispatch(logout()); navigate(route.login); }}
          style={{ background: "rgba(255,255,255,0.08)", color: "#fff", border: "none", padding: "8px 16px", borderRadius: 8, cursor: "pointer" }}
        >
          Se déconnecter
        </button>
      </div>

      <div style={{ maxWidth: 820, margin: "0 auto", padding: "32px 20px" }}>
        <div style={{ background: "#fff", borderRadius: 14, padding: 28, boxShadow: "0 2px 12px rgba(0,0,0,.05)" }}>
          <span style={{ display: "inline-block", background: "#FDF1DC", color: "#DB9015", fontWeight: 700, fontSize: 12, padding: "4px 12px", borderRadius: 20 }}>
            Compte en attente de validation
          </span>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: "#181818", margin: "14px 0 6px" }}>
            Bonjour {user?.fullName?.split(" ")[0]}, finalisez votre inscription
          </h1>
          <p style={{ color: "#6C727F", margin: 0 }}>
            Préfecture : <strong style={{ color: "#33373D" }}>{prefecture?.name || "—"}</strong>. Téléversez les documents ci-dessous (PDF, JPG ou PNG). Votre coordinateur les vérifiera puis activera votre compte.
          </p>

          <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 14 }}>
            {requiredDocs.map((req) => {
              const d = docFor(req.id);
              const meta = d ? statusMeta[d.status] : null;
              return (
                <div key={req.id} style={{ border: "1px solid #E6E8EC", borderRadius: 12, padding: 16, display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <div style={{ fontWeight: 600, color: "#181818" }}>{req.label}</div>
                    <div style={{ fontSize: 13, color: "#6C727F" }}>
                      {req.copies} {req.copies > 1 ? "copies" : "copie"}{req.requiresLegalization ? " · légalisée(s)" : ""}
                    </div>
                    {d?.originalFileName && (
                      <div style={{ fontSize: 12, color: "#6C727F", marginTop: 2 }}>
                        <i className="isax isax-document-text me-1" />{d.originalFileName}
                      </div>
                    )}
                    {d?.status === "REJECTED" && d.reviewNote && (
                      <div style={{ fontSize: 13, color: "#D63A43", marginTop: 4 }}>Motif : {d.reviewNote}</div>
                    )}
                  </div>
                  {meta && (
                    <span style={{ background: meta.bg, color: meta.color, fontWeight: 700, fontSize: 12, padding: "4px 12px", borderRadius: 20 }}>{meta.label}</span>
                  )}
                  <label style={{
                    background: d ? "#F5F6F8" : "#4E7D2C", color: d ? "#33373D" : "#fff",
                    fontWeight: 600, fontSize: 14, padding: "8px 16px", borderRadius: 8, cursor: "pointer",
                    border: d ? "1px solid #E6E8EC" : "none", display: "inline-flex", alignItems: "center", gap: 8,
                  }}>
                    {uploadingId === req.id ? <Spin size="small" /> : <i className="isax isax-document-upload" />}
                    {d ? "Remplacer" : "Téléverser"}
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      style={{ display: "none" }}
                      disabled={uploadingId === req.id}
                      onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(req, f); e.currentTarget.value = ""; }}
                    />
                  </label>
                </div>
              );
            })}
            {requiredDocs.length === 0 && (
              <p style={{ color: "#6C727F" }}>Aucun document requis pour votre préfecture pour le moment.</p>
            )}
          </div>

          {allUploaded && (
            <div style={{ marginTop: 20, background: "#EAF3E0", color: "#4E7D2C", padding: 14, borderRadius: 10, fontWeight: 600 }}>
              <i className="isax isax-tick-circle me-2" />Tous les documents sont téléversés. Votre coordinateur va les vérifier.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OnboardingDocuments;
