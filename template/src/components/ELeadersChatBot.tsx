import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { all_routes } from '../feature-module/router/all_routes';

// ── Q&A data ────────────────────────────────────────────────────────────────
interface QA {
  id: string;
  question: string;
  answer: React.ReactNode;
}

const QA_LIST: QA[] = [
  {
    id: 'what',
    question: "C'est quoi E-leaders by JLM Alumni ?",
    answer: (
      <>
        <strong>E-leaders by JLM Alumni</strong> est une plateforme d'apprentissage en ligne
        gratuite dédiée aux jeunes de Casablanca. Elle offre des formations professionnelles
        en automatisation, vente, bureautique, soft skills et plus encore — entièrement
        conçues et suivies par les experts de JLM Alumni.
      </>
    ),
  },
  {
    id: 'jlm',
    question: 'Qui est JLM Alumni ?',
    answer: (
      <>
        <strong>JLM Alumni</strong> est l'association des diplômés du Lycée Lyautey de
        Casablanca. Elle œuvre pour l'insertion professionnelle des jeunes marocains à
        travers des programmes de formation, de mentorat et d'accompagnement à l'emploi.
      </>
    ),
  },
  {
    id: 'inscription',
    question: "Comment s'inscrire ?",
    answer: (
      <>
        L'inscription se fait en ligne en quelques étapes simples :
        <ol style={{ marginTop: 8, paddingLeft: 18, lineHeight: 1.8 }}>
          <li>Créez votre compte sur la plateforme</li>
          <li>Complétez votre profil avec votre préfecture</li>
          <li>Téléversez vos documents requis</li>
          <li>Accédez immédiatement aux cours de votre préfecture</li>
        </ol>
        <Link to={all_routes.register}
          style={{ display: 'inline-block', marginTop: 10, color: '#4E7D2C', fontWeight: 700 }}>
          → S'inscrire maintenant
        </Link>
      </>
    ),
  },
  {
    id: 'filieres',
    question: 'Quelles sont les filières disponibles ?',
    answer: (
      <>
        Le programme E-leaders couvre plusieurs filières :
        <ul style={{ marginTop: 8, paddingLeft: 18, lineHeight: 1.9 }}>
          <li>🤖 Automatisation & Intelligence Artificielle</li>
          <li>🛒 Vente & Gestion des Stocks</li>
          <li>💼 Soft Skills & Communication</li>
          <li>💻 Bureautique & Digital</li>
          <li>🎨 Branding & Marketing</li>
          <li>🛡️ Sécurité au Travail</li>
        </ul>
      </>
    ),
  },
  {
    id: 'duree',
    question: 'Quelle est la durée du programme ?',
    answer: (
      <>
        Le parcours complet E-leaders représente <strong>180 heures</strong> de formation,
        réparties sur environ <strong>6 mois</strong>. Vous progressez à votre rythme, avec
        accès illimité aux cours de votre filière.
      </>
    ),
  },
  {
    id: 'gratuit',
    question: 'Les cours sont-ils gratuits ?',
    answer: (
      <>
        <strong style={{ color: '#4E7D2C' }}>Oui, entièrement gratuits !</strong> L'accès
        à toutes les formations E-leaders est 100 % gratuit pour les bénéficiaires inscrits
        dans les préfectures de Casablanca. Aucun abonnement, aucune carte bancaire.
      </>
    ),
  },
  {
    id: 'certificat',
    question: 'Comment obtenir mon certificat ?',
    answer: (
      <>
        Pour obtenir votre certificat E-leaders :
        <ol style={{ marginTop: 8, paddingLeft: 18, lineHeight: 1.8 }}>
          <li>Complétez toutes les leçons de votre filière</li>
          <li>Réussissez les quiz et assignments</li>
          <li>Téléchargez votre certificat depuis votre tableau de bord</li>
        </ol>
        Le certificat est signé par JLM Alumni et reconnu par les partenaires du programme.
      </>
    ),
  },
  {
    id: 'eligibilite',
    question: 'Qui peut participer ?',
    answer: (
      <>
        Le programme est ouvert à <strong>tous les jeunes de Casablanca</strong>,
        quel que soit leur niveau d'études. Une priorité est donnée aux candidats résidant
        dans les 8 préfectures de Casablanca partenaires du programme.
        <br /><br />
        <em style={{ color: '#9A8080', fontSize: '0.82em' }}>
          Minimum requis : être majeur(e) et disposer d'un accès internet.
        </em>
      </>
    ),
  },
  {
    id: 'docs',
    question: 'Quels documents sont nécessaires ?',
    answer: (
      <>
        Lors de l'inscription, vous devrez fournir :
        <ul style={{ marginTop: 8, paddingLeft: 18, lineHeight: 1.9 }}>
          <li>📄 Pièce d'identité (CIN)</li>
          <li>📸 Photo d'identité récente</li>
          <li>📋 Justificatif de résidence (selon préfecture)</li>
        </ul>
        Les documents sont téléversés directement sur la plateforme.
        <Link to={all_routes.studentDocumentsUpload}
          style={{ display: 'inline-block', marginTop: 10, color: '#4E7D2C', fontWeight: 700 }}>
          → Gérer mes documents
        </Link>
      </>
    ),
  },
  {
    id: 'contact',
    question: "Comment contacter l'équipe ?",
    answer: (
      <>
        Vous pouvez joindre l'équipe E-leaders via :
        <ul style={{ marginTop: 8, paddingLeft: 18, lineHeight: 1.9 }}>
          <li>📧 Email : <a href="mailto:contact@jlmalumni.ma" style={{ color: '#4E7D2C' }}>contact@jlmalumni.ma</a></li>
          <li>🌐 Site : <a href="https://jlmalumni.ma" target="_blank" rel="noreferrer" style={{ color: '#4E7D2C' }}>jlmalumni.ma</a></li>
          <li>📍 Casablanca, Maroc</li>
        </ul>
      </>
    ),
  },
];

// ── Component ─────────────────────────────────────────────────────────────────
const ELeadersChatBot: React.FC = () => {
  const [open, setOpen]           = useState(false);
  const [activeQA, setActiveQA]   = useState<QA | null>(null);
  const [showPulse, setShowPulse] = useState(true);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Hide pulse dot after 8 s
  useEffect(() => {
    const t = setTimeout(() => setShowPulse(false), 8000);
    return () => clearTimeout(t);
  }, []);

  // Scroll to top when answer changes
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeQA]);

  const handleOpen = () => {
    setOpen(o => !o);
    if (!open) setActiveQA(null);
    setShowPulse(false);
  };

  return (
    <>
      {/* ── Floating panel ── */}
      <div
        aria-label="Chatbot E-leaders"
        style={{
          position: 'fixed', bottom: 90, right: 24, zIndex: 9999,
          width: 340,
          maxHeight: open ? 520 : 0,
          overflow: 'hidden',
          borderRadius: 18,
          boxShadow: '0 24px 64px rgba(24,24,24,0.22), 0 4px 16px rgba(78,125,44,0.18)',
          transition: 'max-height 0.38s cubic-bezier(0.4,0,0.2,1), opacity 0.28s ease',
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          background: '#fff',
          display: 'flex', flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #1A3A10 0%, #4E7D2C 50%, #8B2335 100%)',
          padding: '16px 18px 14px',
          display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0,
        }}>
          <div style={{
            width: 40, height: 40, borderRadius: '50%',
            background: 'rgba(255,255,255,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid rgba(255,255,255,0.3)',
          }}>
            <i className="fa-solid fa-graduation-cap" style={{ color: '#fff', fontSize: 17 }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 14, color: '#fff', fontFamily: '"Playfair Display", serif' }}>
              E-leaders Assistant
            </div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#7CB342', display: 'inline-block' }} />
              En ligne — JLM Alumni
            </div>
          </div>
          <button onClick={handleOpen} style={{
            background: 'rgba(255,255,255,0.15)', border: 'none', cursor: 'pointer',
            width: 30, height: 30, borderRadius: '50%', color: '#fff', fontSize: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <i className="fa-solid fa-xmark" />
          </button>
        </div>

        {/* Body */}
        <div ref={bodyRef} style={{ flex: 1, overflowY: 'auto', padding: '16px 14px' }}>
          {!activeQA ? (
            <>
              {/* Welcome */}
              <div style={{
                background: 'linear-gradient(135deg, rgba(78,125,44,0.06), rgba(139,35,53,0.04))',
                border: '1px solid rgba(78,125,44,0.12)',
                borderRadius: 12, padding: '12px 14px', marginBottom: 14,
              }}>
                <p style={{ fontSize: 13, color: '#33373D', margin: 0, lineHeight: 1.6 }}>
                  👋 Bonjour ! Je suis l'assistant E-leaders.<br />
                  <span style={{ color: '#9A8080', fontSize: 12 }}>Choisissez une question ci-dessous pour obtenir une réponse instantanée.</span>
                </p>
              </div>

              {/* Question chips */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {QA_LIST.map(qa => (
                  <button
                    key={qa.id}
                    onClick={() => setActiveQA(qa)}
                    style={{
                      background: '#fff',
                      border: '1.5px solid rgba(78,125,44,0.18)',
                      borderRadius: 10, padding: '9px 12px',
                      textAlign: 'left', cursor: 'pointer',
                      fontSize: 12.5, color: '#33373D', fontWeight: 600,
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      gap: 8, transition: 'all 0.18s ease',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = 'rgba(78,125,44,0.06)';
                      e.currentTarget.style.borderColor = 'rgba(78,125,44,0.4)';
                      e.currentTarget.style.color = '#4E7D2C';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = '#fff';
                      e.currentTarget.style.borderColor = 'rgba(78,125,44,0.18)';
                      e.currentTarget.style.color = '#33373D';
                    }}
                  >
                    <span>{qa.question}</span>
                    <i className="fa-solid fa-chevron-right" style={{ fontSize: 10, opacity: 0.5, flexShrink: 0 }} />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              {/* Back */}
              <button
                onClick={() => setActiveQA(null)}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: '#4E7D2C', fontWeight: 700, fontSize: 12,
                  padding: '4px 0 10px', display: 'flex', alignItems: 'center', gap: 5,
                }}
              >
                <i className="fa-solid fa-arrow-left" style={{ fontSize: 10 }} /> Retour aux questions
              </button>

              {/* Question badge */}
              <div style={{
                background: 'linear-gradient(135deg, #4E7D2C, #8B2335)',
                borderRadius: 10, padding: '10px 13px', marginBottom: 12,
                color: '#fff', fontSize: 13, fontWeight: 700, lineHeight: 1.4,
              }}>
                {activeQA.question}
              </div>

              {/* Answer */}
              <div style={{
                fontSize: 13, color: '#4B4B4B', lineHeight: 1.75,
                background: 'rgba(78,125,44,0.03)',
                border: '1px solid rgba(78,125,44,0.1)',
                borderRadius: 10, padding: '12px 14px',
              }}>
                {activeQA.answer}
              </div>

              {/* Ask another */}
              <div style={{ marginTop: 14, borderTop: '1px solid rgba(124,179,66,0.12)', paddingTop: 12 }}>
                <p style={{ fontSize: 11.5, color: '#9A8080', marginBottom: 8 }}>Avez-vous d'autres questions ?</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {QA_LIST.filter(q => q.id !== activeQA.id).slice(0, 3).map(qa => (
                    <button
                      key={qa.id}
                      onClick={() => setActiveQA(qa)}
                      style={{
                        background: '#fff', border: '1px solid rgba(78,125,44,0.15)',
                        borderRadius: 8, padding: '7px 10px',
                        textAlign: 'left', cursor: 'pointer',
                        fontSize: 11.5, color: '#4E7D2C', fontWeight: 600,
                        display: 'flex', alignItems: 'center', gap: 6,
                      }}
                    >
                      <i className="fa-regular fa-circle-question" style={{ fontSize: 11, opacity: 0.7 }} />
                      {qa.question}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '10px 14px',
          borderTop: '1px solid rgba(124,179,66,0.1)',
          flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          gap: 6,
        }}>
          <span style={{ fontSize: 10.5, color: '#9A8080' }}>Propulsé par</span>
          <span style={{
            fontSize: 11, fontWeight: 800, fontFamily: '"Playfair Display", serif',
            background: 'linear-gradient(135deg, #4E7D2C, #8B2335)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            E-leaders by JLM Alumni
          </span>
        </div>
      </div>

      {/* ── FAB button ── */}
      <button
        onClick={handleOpen}
        aria-label={open ? 'Fermer le chatbot' : 'Ouvrir le chatbot E-leaders'}
        style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
          width: 56, height: 56, borderRadius: '50%', border: 'none',
          background: open
            ? 'linear-gradient(135deg,#8B2335,#4E7D2C)'
            : 'linear-gradient(135deg,#4E7D2C,#8B2335)',
          color: '#fff', fontSize: 22,
          cursor: 'pointer',
          boxShadow: '0 6px 28px rgba(78,125,44,0.45), 0 2px 8px rgba(0,0,0,0.18)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
          transform: open ? 'rotate(180deg) scale(1.05)' : 'rotate(0deg) scale(1)',
        }}
        onMouseEnter={e => { e.currentTarget.style.transform = open ? 'rotate(180deg) scale(1.12)' : 'scale(1.12)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform = open ? 'rotate(180deg) scale(1.05)' : 'rotate(0deg) scale(1)'; }}
      >
        <i className={`fa-solid ${open ? 'fa-xmark' : 'fa-comment-dots'}`} />

        {/* Pulse ring when not open */}
        {!open && showPulse && (
          <span style={{
            position: 'absolute', inset: -4, borderRadius: '50%',
            border: '2px solid rgba(78,125,44,0.5)',
            animation: 'chatbotPulse 1.8s ease-out infinite',
          }} />
        )}

        {/* Notification dot */}
        {!open && (
          <span style={{
            position: 'absolute', top: 2, right: 2,
            width: 14, height: 14, borderRadius: '50%',
            background: '#8B2335', border: '2px solid #fff',
            fontSize: 8, color: '#fff', fontWeight: 800,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {QA_LIST.length}
          </span>
        )}
      </button>

      {/* ── Keyframes (injected once) ── */}
      <style>{`
        @keyframes chatbotPulse {
          0%   { transform: scale(1); opacity: 0.8; }
          70%  { transform: scale(1.5); opacity: 0; }
          100% { transform: scale(1.5); opacity: 0; }
        }
      `}</style>
    </>
  );
};

export default ELeadersChatBot;
