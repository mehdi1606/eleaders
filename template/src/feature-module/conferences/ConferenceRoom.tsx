import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { conferenceService } from '../../services/api';
import { ConferenceDetail, ConferenceMessage } from '../../services/api/types';
import { all_routes } from '../router/all_routes';
import ConferenceStatusBadge from './components/ConferenceStatusBadge';
import { formatDateTime, formatDuration, countdownParts, CONF_COLORS } from './components/conferenceUtils';

type PanelTab = 'participants' | 'chat' | 'info';

const ConferenceRoom: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const [conf, setConf] = useState<ConferenceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<PanelTab>('chat');
  const [panelOpen, setPanelOpen] = useState(true);
  const [messages, setMessages] = useState<ConferenceMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [micOn, setMicOn] = useState(false);
  const [camOn, setCamOn] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!id) return;
      setLoading(true);
      try {
        const data = await conferenceService.getConferenceById(id);
        if (mounted) { setConf(data); setMessages(data.messages ?? []); }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [id]);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const leave = () => navigate(all_routes.conferences);

  // TODO(sdk): replace with real chat transport (WebSocket / SDK data channel)
  const sendMessage = () => {
    const text = draft.trim();
    if (!text) return;
    setMessages((prev) => [
      ...prev,
      { id: `local-${Date.now()}`, userId: 'me', fullName: t('conferences.room.you', 'Vous'), message: text, sentAt: new Date().toISOString() },
    ]);
    setDraft('');
  };

  if (loading) {
    return (
      <div style={roomShell}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid rgba(255,255,255,0.25)', borderTopColor: '#fff', animation: 'spin 1s linear infinite' }} />
        <style>{spinKeyframes}</style>
      </div>
    );
  }

  if (!conf) {
    return (
      <div style={roomShell}>
        <div style={{ textAlign: 'center', color: '#fff' }}>
          <i className="isax isax-video-slash" style={{ fontSize: 44, opacity: 0.6 }} />
          <h5 style={{ marginTop: 14, color: '#fff' }}>{t('conferences.room.notFound', 'Conférence introuvable')}</h5>
          <button onClick={leave} style={leaveBtn}>{t('conferences.room.back', 'Retour')}</button>
        </div>
      </div>
    );
  }

  const isEnded = conf.status === 'FINISHED' || conf.status === 'CANCELLED';
  const isWaiting = conf.status === 'UPCOMING';
  const isLive = conf.status === 'LIVE';

  return (
    <div style={{ ...roomShell, flexDirection: 'column', padding: 0, justifyContent: 'flex-start' }}>
      {/* ── Top bar ── */}
      <header style={topBar}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
          <button onClick={leave} title={t('conferences.room.leave', 'Quitter')} style={iconBtn}>
            <i className="isax isax-arrow-left-2" />
          </button>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h6 style={{ margin: 0, color: '#fff', fontWeight: 700, fontSize: 15, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '52vw' }}>
                {conf.title}
              </h6>
              <ConferenceStatusBadge status={conf.status} size="sm" />
            </div>
            <span style={{ color: 'rgba(255,255,255,0.55)', fontSize: 12 }}>
              {conf.courseName} · {conf.instructorName}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={() => setPanelOpen((v) => !v)} className="conf-panel-toggle" style={iconBtn} title={t('conferences.room.togglePanel', 'Panneau')}>
            <i className={`isax isax-${panelOpen ? 'sidebar-right' : 'sidebar-left'}`} />
          </button>
          <button onClick={leave} style={leaveBtn}>
            <i className="isax isax-logout" style={{ marginRight: 6 }} />
            {t('conferences.room.leave', 'Quitter')}
          </button>
        </div>
      </header>

      {/* ── Body ── */}
      <div style={{ flex: 1, display: 'flex', minHeight: 0 }} className="conf-room-body">
        {/* Stage */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 16, minWidth: 0 }}>
          <div style={stage}>
            {isEnded ? (
              <EndedScreen conf={conf} onLeave={leave} t={t} />
            ) : isWaiting ? (
              <WaitingRoom conf={conf} t={t} locale={i18n.language} />
            ) : (
              /* TODO(sdk): mount the live video stream here (LiveKit / Agora / Twilio / Jitsi …) */
              <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.7)' }}>
                  <div style={{
                    width: 88, height: 88, borderRadius: '50%', margin: '0 auto 16px',
                    background: 'rgba(226,55,68,0.14)', border: '1px solid rgba(226,55,68,0.4)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <i className="isax isax-video" style={{ fontSize: 36, color: CONF_COLORS.live }} />
                  </div>
                  <h5 style={{ color: '#fff', margin: '0 0 6px' }}>{t('conferences.room.videoPlaceholder', 'Flux vidéo en direct')}</h5>
                  <p style={{ fontSize: 13, maxWidth: 380, margin: '0 auto' }}>
                    {/* Placeholder — video streaming SDK not yet integrated */}
                    {t('conferences.room.videoTodo', 'La diffusion vidéo sera activée ici une fois le SDK intégré.')}
                  </p>
                </div>
                <span style={liveTag}><span style={liveDot} /> {t('conferences.status.live', 'En direct')}</span>
              </div>
            )}
          </div>

          {/* Controls (only while live) */}
          {isLive && (
            <div style={controlsBar}>
              <RoomControl active={micOn} onClick={() => setMicOn((v) => !v)} onIcon="isax-microphone-2" offIcon="isax-microphone-slash" label={t('conferences.room.mic', 'Micro')} />
              <RoomControl active={camOn} onClick={() => setCamOn((v) => !v)} onIcon="isax-video" offIcon="isax-video-slash" label={t('conferences.room.cam', 'Caméra')} />
              <button style={{ ...ctrlBtn, background: CONF_COLORS.live, color: '#fff', border: 'none' }} onClick={leave} title={t('conferences.room.leave', 'Quitter')}>
                <i className="isax isax-call-slash" style={{ fontSize: 20 }} />
              </button>
            </div>
          )}
        </div>

        {/* Side panel */}
        {panelOpen && (
          <aside style={panel} className="conf-room-panel">
            <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              {([
                { k: 'chat' as const,         icon: 'isax isax-messages-2', label: t('conferences.room.chat', 'Chat') },
                { k: 'participants' as const, icon: 'isax isax-profile-2user', label: t('conferences.room.participants', 'Participants') },
                { k: 'info' as const,         icon: 'isax isax-info-circle', label: t('conferences.room.info', 'Infos') },
              ]).map((p) => (
                <button key={p.k} onClick={() => setTab(p.k)} style={{
                  flex: 1, padding: '12px 4px', background: 'none', border: 'none', cursor: 'pointer',
                  color: tab === p.k ? '#fff' : 'rgba(255,255,255,0.5)',
                  borderBottom: tab === p.k ? `2px solid ${CONF_COLORS.green2}` : '2px solid transparent',
                  fontSize: 12, fontWeight: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                }}>
                  <i className={p.icon} style={{ fontSize: 17 }} />
                  {p.label}
                </button>
              ))}
            </div>

            {/* Participants */}
            {tab === 'participants' && (
              <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
                <p style={panelHint}>{conf.participants.length} {t('conferences.room.online', 'en ligne')}</p>
                {conf.participants.map((p) => (
                  <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 6px' }}>
                    <div style={avatarCircle}>{p.fullName.charAt(0)}</div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ color: '#fff', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.fullName}</div>
                      {p.isHost && <span style={{ fontSize: 10, color: CONF_COLORS.gold, fontWeight: 700, letterSpacing: '0.05em' }}>{t('conferences.room.host', 'ANIMATEUR')}</span>}
                    </div>
                    <i className="isax isax-microphone-slash" style={{ color: 'rgba(255,255,255,0.35)', fontSize: 15 }} />
                  </div>
                ))}
                {conf.participants.length === 0 && <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, textAlign: 'center', marginTop: 20 }}>{t('conferences.room.noParticipants', 'Aucun participant.')}</p>}
              </div>
            )}

            {/* Chat */}
            {tab === 'chat' && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
                  {/* TODO(sdk): stream chat messages in realtime */}
                  {messages.length === 0 ? (
                    <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, textAlign: 'center', marginTop: 24 }}>{t('conferences.room.noMessages', 'Aucun message pour le moment.')}</p>
                  ) : messages.map((m) => (
                    <div key={m.id} style={{ marginBottom: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                        <span style={{ color: CONF_COLORS.green2, fontSize: 12.5, fontWeight: 700 }}>{m.fullName}</span>
                        <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: 10 }}>
                          {new Date(m.sentAt).toLocaleTimeString(i18n.language === 'ar' ? 'ar-MA' : 'fr-FR', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p style={{ margin: '2px 0 0', color: 'rgba(255,255,255,0.85)', fontSize: 13, lineHeight: 1.5 }}>{m.message}</p>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>
                {!isEnded && (
                  <div style={{ padding: 10, borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', gap: 8 }}>
                    <input
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') sendMessage(); }}
                      placeholder={t('conferences.room.messagePlaceholder', 'Écrire un message…')}
                      style={chatInput}
                    />
                    <button onClick={sendMessage} style={sendBtn} title={t('conferences.room.send', 'Envoyer')}>
                      <i className="isax isax-send-2" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Info */}
            {tab === 'info' && (
              <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
                <InfoRow icon="isax isax-book-1" label={t('conferences.form.course', 'Formation')} value={conf.courseName || '—'} />
                <InfoRow icon="isax isax-user" label={t('conferences.form.instructor', 'Formateur')} value={conf.instructorName} />
                <InfoRow icon="isax isax-calendar-1" label={t('conferences.form.startDate', 'Début')} value={formatDateTime(conf.startDateTime, i18n.language === 'ar' ? 'ar-MA' : 'fr-FR')} />
                <InfoRow icon="isax isax-clock" label={t('conferences.form.duration', 'Durée')} value={formatDuration(conf.durationMinutes)} />
                <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                  <p style={{ ...panelHint, marginBottom: 6 }}>{t('conferences.form.description', 'Description')}</p>
                  <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, lineHeight: 1.65, margin: 0 }}>{conf.description}</p>
                </div>
              </div>
            )}
          </aside>
        )}
      </div>

      <style>{`
        ${spinKeyframes}
        @media (max-width: 860px) {
          .conf-room-body { flex-direction: column; }
          .conf-room-panel { width: 100% !important; height: 40vh; border-left: none !important; border-top: 1px solid rgba(255,255,255,0.08); }
        }
      `}</style>
    </div>
  );
};

/* ── Waiting room ── */
const WaitingRoom: React.FC<{ conf: ConferenceDetail; t: any; locale: string }> = ({ conf, t, locale }) => {
  const [parts, setParts] = useState(countdownParts(conf.startDateTime));
  useEffect(() => {
    const id = setInterval(() => setParts(countdownParts(conf.startDateTime)), 1000);
    return () => clearInterval(id);
  }, [conf.startDateTime]);
  const box = (v: number, label: string) => (
    <div style={{ textAlign: 'center' }}>
      <div style={{
        minWidth: 62, padding: '12px 8px', borderRadius: 12,
        background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
        color: '#fff', fontSize: 26, fontWeight: 800, fontVariantNumeric: 'tabular-nums',
      }}>{String(v).padStart(2, '0')}</div>
      <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, marginTop: 6, display: 'block', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</span>
    </div>
  );
  return (
    <div style={{ textAlign: 'center', color: '#fff', maxWidth: 520, padding: 24 }}>
      <div style={{ width: 74, height: 74, borderRadius: '50%', margin: '0 auto 18px', background: 'rgba(201,168,76,0.14)', border: '1px solid rgba(201,168,76,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <i className="isax isax-clock" style={{ fontSize: 32, color: CONF_COLORS.gold }} />
      </div>
      <h4 style={{ color: '#fff', margin: '0 0 8px', fontWeight: 700 }}>{t('conferences.room.waitingTitle', 'La conférence n’a pas encore commencé')}</h4>
      <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, margin: '0 0 22px' }}>
        {t('conferences.room.waitingDesc', 'Restez sur cette page, vous rejoindrez automatiquement dès le démarrage.')}
      </p>
      {!parts.done && (
        <div style={{ display: 'inline-flex', gap: 10, justifyContent: 'center' }}>
          {parts.d > 0 && box(parts.d, t('conferences.room.days', 'jours'))}
          {box(parts.h, t('conferences.room.hours', 'heures'))}
          {box(parts.m, t('conferences.room.minutes', 'min'))}
          {box(parts.s, t('conferences.room.seconds', 'sec'))}
        </div>
      )}
      <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12.5, marginTop: 22 }}>
        {t('conferences.form.startDate', 'Début')} : {formatDateTime(conf.startDateTime, locale === 'ar' ? 'ar-MA' : 'fr-FR')}
      </p>
    </div>
  );
};

/* ── Ended screen ── */
const EndedScreen: React.FC<{ conf: ConferenceDetail; onLeave: () => void; t: any }> = ({ conf, onLeave, t }) => (
  <div style={{ textAlign: 'center', color: '#fff', maxWidth: 460, padding: 24 }}>
    <div style={{ width: 74, height: 74, borderRadius: '50%', margin: '0 auto 18px', background: 'rgba(108,114,127,0.16)', border: '1px solid rgba(108,114,127,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <i className={`isax ${conf.status === 'CANCELLED' ? 'isax-close-circle' : 'isax-tick-circle'}`} style={{ fontSize: 34, color: 'rgba(255,255,255,0.75)' }} />
    </div>
    <h4 style={{ color: '#fff', margin: '0 0 8px', fontWeight: 700 }}>
      {conf.status === 'CANCELLED' ? t('conferences.room.cancelledTitle', 'Conférence annulée') : t('conferences.room.endedTitle', 'La conférence est terminée')}
    </h4>
    <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, margin: '0 0 22px' }}>
      {t('conferences.room.endedDesc', 'Merci d’avoir participé. Le replay sera disponible prochainement.')}
    </p>
    <button onClick={onLeave} style={{ ...leaveBtn, background: CONF_COLORS.green }}>
      <i className="isax isax-arrow-left-2" style={{ marginRight: 6 }} />
      {t('conferences.room.backToList', 'Retour aux conférences')}
    </button>
  </div>
);

/* ── Small pieces ── */
const RoomControl: React.FC<{ active: boolean; onClick: () => void; onIcon: string; offIcon: string; label: string }> = ({ active, onClick, onIcon, offIcon, label }) => (
  <button onClick={onClick} title={label} style={{ ...ctrlBtn, background: active ? 'rgba(124,179,66,0.18)' : 'rgba(255,255,255,0.08)', border: `1px solid ${active ? 'rgba(124,179,66,0.5)' : 'rgba(255,255,255,0.12)'}`, color: active ? CONF_COLORS.green2 : 'rgba(255,255,255,0.85)' }}>
    <i className={`isax ${active ? onIcon : offIcon}`} style={{ fontSize: 20 }} />
  </button>
);

const InfoRow: React.FC<{ icon: string; label: string; value: string }> = ({ icon, label, value }) => (
  <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
    <i className={icon} style={{ fontSize: 17, color: CONF_COLORS.green2, marginTop: 2 }} />
    <div>
      <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
      <div style={{ color: '#fff', fontSize: 13.5, fontWeight: 500 }}>{value}</div>
    </div>
  </div>
);

/* ── Styles ── */
const roomShell: React.CSSProperties = { position: 'fixed', inset: 0, background: '#0C1A0E', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1, overflow: 'hidden' };
const topBar: React.CSSProperties = { width: '100%', height: 60, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', background: '#111820', borderBottom: '1px solid rgba(255,255,255,0.08)' };
const stage: React.CSSProperties = { flex: 1, borderRadius: 16, background: 'linear-gradient(160deg, #16232b 0%, #0C1A0E 100%)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', minHeight: 0 };
const panel: React.CSSProperties = { width: 320, flexShrink: 0, background: '#111820', borderLeft: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', minHeight: 0 };
const iconBtn: React.CSSProperties = { width: 38, height: 38, borderRadius: 10, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.05)', color: '#fff', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 };
const leaveBtn: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', padding: '9px 16px', borderRadius: 10, border: 'none', cursor: 'pointer', background: CONF_COLORS.live, color: '#fff', fontWeight: 700, fontSize: 13 };
const controlsBar: React.CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 14 };
const ctrlBtn: React.CSSProperties = { width: 52, height: 52, borderRadius: '50%', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' };
const panelHint: React.CSSProperties = { color: 'rgba(255,255,255,0.45)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '2px 0 8px' };
const avatarCircle: React.CSSProperties = { width: 34, height: 34, borderRadius: '50%', background: 'rgba(124,179,66,0.18)', color: CONF_COLORS.green2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, flexShrink: 0 };
const chatInput: React.CSSProperties = { flex: 1, padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.06)', color: '#fff', fontSize: 13, outline: 'none' };
const sendBtn: React.CSSProperties = { width: 40, flexShrink: 0, borderRadius: 10, border: 'none', background: CONF_COLORS.green, color: '#fff', cursor: 'pointer', fontSize: 17 };
const liveTag: React.CSSProperties = { position: 'absolute', top: 14, left: 14, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 50, background: 'rgba(226,55,68,0.16)', border: '1px solid rgba(226,55,68,0.5)', color: '#fff', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' };
const liveDot: React.CSSProperties = { width: 7, height: 7, borderRadius: '50%', background: CONF_COLORS.live };
const spinKeyframes = `@keyframes spin { to { transform: rotate(360deg); } }`;

export default ConferenceRoom;
