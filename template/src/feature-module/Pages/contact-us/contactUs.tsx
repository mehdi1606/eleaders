/**
 * ContactUs — E-Leaders by JLM Alumni
 * Candidature & contact — adresse JLM Alumni, réseaux sociaux, formulaire de candidature
 */
import React, { useState } from 'react'

const VERT    = '#4E7D2C'
const VERT_B  = '#7CB342'
const AMBRE   = '#F2A626'
const INK     = '#181818'
const CLOUD   = '#F5F6F8'
const SLATE   = '#6C727F'
const LINE    = '#E6E8EC'

const inputSt: React.CSSProperties = {
  width: '100%', padding: '13px 16px',
  border: `1.5px solid ${LINE}`,
  borderRadius: 10, fontSize: 15, outline: 'none',
  background: '#fff', color: INK, fontFamily: 'inherit',
  transition: 'border-color 0.2s', boxSizing: 'border-box',
}

const labelSt: React.CSSProperties = {
  display: 'block', fontSize: 12, fontWeight: 700,
  color: SLATE, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 7,
}

interface CandidatureForm {
  nom: string; prenom: string; age: string; telephone: string;
  centre: string; filiere: string; motivation: string;
}

const INITIAL: CandidatureForm = {
  nom: '', prenom: '', age: '', telephone: '',
  centre: '', filiere: '', motivation: '',
}

const ContactUs: React.FC = () => {
  const [form, setForm]       = useState<CandidatureForm>(INITIAL)
  const [errors, setErrors]   = useState<Partial<Record<keyof CandidatureForm, boolean>>>({})
  const [sending, setSending] = useState(false)
  const [sent, setSent]       = useState(false)
  const [submitError, setSubmitError] = useState('')

  const set = (f: keyof CandidatureForm, v: string) => {
    setForm(p => ({ ...p, [f]: v }))
    if (errors[f]) setErrors(p => ({ ...p, [f]: false }))
  }

  const validate = () => {
    const e: Partial<Record<keyof CandidatureForm, boolean>> = {}
    if (!form.nom.trim())         e.nom         = true
    if (!form.prenom.trim())      e.prenom      = true
    if (!form.telephone.trim())   e.telephone   = true
    if (!form.centre.trim())      e.centre      = true
    if (!form.filiere)            e.filiere     = true
    if (!form.motivation.trim())  e.motivation  = true
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    setSubmitError('')
    if (!validate()) { setSubmitError('Veuillez remplir tous les champs obligatoires.'); return }
    setSending(true)
    try {
      // POST to backend contact endpoint (subject = candidature)
      const res = await fetch('/api/v1/public/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name:    `${form.prenom} ${form.nom}`.trim(),
          email:   'candidature@e-leaders.ma',
          subject: `Candidature — ${form.filiere} — ${form.centre}`,
          message: `Âge : ${form.age || 'n/a'}\nTél : ${form.telephone}\nCentre/Ville : ${form.centre}\nFilière souhaitée : ${form.filiere}\n\nMotivation :\n${form.motivation}`,
        }),
      })
      if (!res.ok) throw new Error()
      setSent(true)
    } catch {
      setSubmitError('Une erreur est survenue. Veuillez réessayer ou nous contacter directement.')
    } finally {
      setSending(false)
    }
  }

  const infoItems = [
    {
      icon: '📍',
      label: 'Adresse',
      value: 'Complexe Social INDH — Sidi Maarouf, Préfecture Aïn Chok, Casablanca',
      href: 'https://maps.google.com/?q=Sidi+Maarouf+Casablanca',
    },
    {
      icon: '📸',
      label: 'Instagram',
      value: '@jlm.alumni',
      href: 'https://instagram.com/jlm.alumni',
    },
    {
      icon: '💼',
      label: 'LinkedIn',
      value: 'JLM Alumni',
      href: 'https://linkedin.com/company/jeunes-leaders-marocains-alumni-jlm-alumni',
    },
    {
      icon: '👥',
      label: 'Facebook',
      value: 'AssociationJLM',
      href: 'https://facebook.com/AssociationJLM',
    },
  ]

  return (
    <div style={{ fontFamily: "'Inter', 'Segoe UI', sans-serif", background: CLOUD }}>

      {/* ── Hero ── */}
      <section style={{
        background: `linear-gradient(135deg, ${INK} 0%, #1a2e12 60%, #0d1a09 100%)`,
        padding: '90px 24px 80px', textAlign: 'center', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: `radial-gradient(circle at 25% 50%, ${VERT_B}14 0%, transparent 55%)`,
        }} />
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 3,
          background: `linear-gradient(90deg, transparent, ${VERT_B}, transparent)`,
        }} />

        <div style={{ position: 'relative', maxWidth: 720, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{ width: 36, height: 1, background: VERT_B, opacity: 0.6 }} />
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', color: VERT_B }}>
              Candidature & contact
            </span>
            <div style={{ width: 36, height: 1, background: VERT_B, opacity: 0.6 }} />
          </div>
          <h1 style={{
            fontFamily: "'Montserrat', sans-serif",
            fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 800, color: '#fff', margin: '0 0 20px', lineHeight: 1.2,
          }}>
            Rejoindre E-Leaders
          </h1>
          <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.72)', lineHeight: 1.7, margin: 0 }}>
            Vous êtes jeune, motivé(e) et vous souhaitez développer vos compétences digitales ? Déposez votre candidature pour intégrer la prochaine cohorte Digital Skills For Future.
          </p>
        </div>
      </section>

      {/* ── Info Cards ── */}
      <section style={{ padding: '0 24px', position: 'relative' }}>
        <div style={{ maxWidth: 1060, margin: '0 auto', transform: 'translateY(-44px)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            {infoItems.map(item => (
              <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer"
                style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  background: '#fff', borderRadius: 14, padding: '20px 22px',
                  boxShadow: '0 8px 32px rgba(24,24,24,0.09)', border: `1px solid ${LINE}`,
                  textDecoration: 'none', transition: 'transform 0.2s',
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)' }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(0)' }}
              >
                <div style={{
                  width: 48, height: 48, borderRadius: 12, flexShrink: 0,
                  background: `${VERT_B}18`, border: `1.5px solid ${VERT_B}30`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22,
                }}>
                  {item.icon}
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: VERT_B, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                    {item.label}
                  </p>
                  <p style={{ margin: '3px 0 0', fontSize: 13.5, fontWeight: 600, color: INK }}>{item.value}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ── Candidature form + Promise ── */}
      <section style={{ padding: '0 24px 80px', marginTop: -24 }}>
        <div style={{ maxWidth: 1060, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 40, alignItems: 'start' }}>

          {/* ── Form ── */}
          <div style={{
            background: '#fff', borderRadius: 20, padding: '44px 40px',
            boxShadow: '0 16px 48px rgba(24,24,24,0.08)', border: `1px solid ${LINE}`,
          }}>
            <div style={{ width: 44, height: 3, background: `linear-gradient(90deg, ${VERT_B}, ${VERT})`, borderRadius: 2, marginBottom: 24 }} />
            <h2 style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 24, fontWeight: 800, color: INK, margin: '0 0 6px' }}>
              Formulaire de candidature
            </h2>
            <p style={{ fontSize: 14, color: SLATE, margin: '0 0 32px' }}>
              Remplissez ce formulaire pour rejoindre la prochaine cohorte Digital Skills For Future.
            </p>

            {sent ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <div style={{
                  width: 72, height: 72, borderRadius: '50%',
                  background: `${VERT_B}18`, border: `2px solid ${VERT_B}55`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 32, margin: '0 auto 20px', color: VERT_B,
                }}>✓</div>
                <h3 style={{ fontFamily: "'Montserrat', sans-serif", color: INK, margin: '0 0 12px', fontSize: 22 }}>
                  Candidature envoyée !
                </h3>
                <p style={{ color: SLATE, lineHeight: 1.6, margin: '0 0 28px', fontSize: 15 }}>
                  Merci pour votre intérêt. Notre équipe vous contactera dans les prochains jours pour la suite du processus de sélection.
                </p>
                <button
                  onClick={() => { setForm(INITIAL); setSent(false) }}
                  style={{
                    background: 'transparent', border: `2px solid ${VERT_B}`,
                    color: VERT_B, padding: '11px 28px', borderRadius: 10,
                    fontSize: 14, fontWeight: 600, cursor: 'pointer',
                  }}
                >
                  Nouvelle candidature
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                {/* Nom + Prénom */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                  <div>
                    <label style={labelSt}>Nom <span style={{ color: '#c0392b' }}>*</span></label>
                    <input type="text" placeholder="El Amrani" value={form.nom} onChange={e => set('nom', e.target.value)}
                      style={{ ...inputSt, borderColor: errors.nom ? '#c0392b' : LINE }} />
                  </div>
                  <div>
                    <label style={labelSt}>Prénom <span style={{ color: '#c0392b' }}>*</span></label>
                    <input type="text" placeholder="Youssef" value={form.prenom} onChange={e => set('prenom', e.target.value)}
                      style={{ ...inputSt, borderColor: errors.prenom ? '#c0392b' : LINE }} />
                  </div>
                </div>

                {/* Âge + Téléphone */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                  <div>
                    <label style={labelSt}>Âge</label>
                    <input type="number" placeholder="22" min={16} max={35} value={form.age} onChange={e => set('age', e.target.value)}
                      style={inputSt} />
                  </div>
                  <div>
                    <label style={labelSt}>Téléphone <span style={{ color: '#c0392b' }}>*</span></label>
                    <input type="tel" placeholder="+212 6 00 00 00 00" value={form.telephone} onChange={e => set('telephone', e.target.value)}
                      style={{ ...inputSt, borderColor: errors.telephone ? '#c0392b' : LINE }} />
                  </div>
                </div>

                {/* Centre/Ville */}
                <div style={{ marginBottom: 14 }}>
                  <label style={labelSt}>Centre / Ville <span style={{ color: '#c0392b' }}>*</span></label>
                  <input type="text" placeholder="Centre Oasis, Casablanca" value={form.centre} onChange={e => set('centre', e.target.value)}
                    style={{ ...inputSt, borderColor: errors.centre ? '#c0392b' : LINE }} />
                </div>

                {/* Filière */}
                <div style={{ marginBottom: 14 }}>
                  <label style={labelSt}>Filière souhaitée <span style={{ color: '#c0392b' }}>*</span></label>
                  <select value={form.filiere} onChange={e => set('filiere', e.target.value)}
                    style={{ ...inputSt, borderColor: errors.filiere ? '#c0392b' : LINE, appearance: 'auto' }}>
                    <option value="">— Choisissez une filière —</option>
                    <option value="Automatisation & IA">Automatisation & Intelligence Artificielle</option>
                    <option value="Vente & Gestion des Stocks">Vente & Gestion des Stocks</option>
                    <option value="Pas encore décidé(e)">Je n'ai pas encore décidé</option>
                  </select>
                </div>

                {/* Motivation */}
                <div style={{ marginBottom: 24 }}>
                  <label style={labelSt}>Motivation <span style={{ color: '#c0392b' }}>*</span></label>
                  <textarea rows={4} placeholder="Expliquez en quelques lignes pourquoi vous souhaitez rejoindre le programme Digital Skills For Future…"
                    value={form.motivation} onChange={e => set('motivation', e.target.value)}
                    style={{ ...inputSt, resize: 'vertical', borderColor: errors.motivation ? '#c0392b' : LINE }} />
                </div>

                {submitError && (
                  <div style={{
                    padding: '11px 16px', borderRadius: 10, marginBottom: 20,
                    background: 'rgba(192,57,43,0.07)', border: '1px solid rgba(192,57,43,0.18)', color: '#c0392b', fontSize: 14,
                  }}>
                    {submitError}
                  </div>
                )}

                <button type="submit" disabled={sending} style={{
                  width: '100%', padding: '15px',
                  background: sending ? SLATE : VERT_B,
                  color: '#fff', border: 'none', borderRadius: 12,
                  fontSize: 15, fontWeight: 700, letterSpacing: '0.06em',
                  cursor: sending ? 'not-allowed' : 'pointer', transition: 'background 0.2s',
                }}>
                  {sending ? 'Envoi en cours…' : 'Envoyer ma candidature'}
                </button>
              </form>
            )}
          </div>

          {/* ── Promise / Programme cards ── */}
          <div>
            <h3 style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 20, fontWeight: 800, color: INK, margin: '0 0 24px' }}>
              Pourquoi rejoindre E-Leaders ?
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[
                {
                  icon: '🎓',
                  heading: '180 h de formation certifiante',
                  body: 'Tronc commun + spécialisation + bootcamps. Certification officielle délivrée en partenariat avec Stellantis.',
                },
                {
                  icon: '🤝',
                  heading: 'Accompagnement tout au long du parcours',
                  body: 'Suivi pédagogique individuel, bilans trimestriels et dispositifs anti-décrochage pour chaque bénéficiaire.',
                },
                {
                  icon: '💼',
                  heading: 'Insertion professionnelle garantie',
                  body: '10 partenariats entreprises, 60 stages par an, Job Days et mise en relation directe avec les employeurs.',
                },
              ].map((item, i) => (
                <div key={i} style={{
                  display: 'flex', gap: 16, alignItems: 'flex-start',
                  background: '#fff', borderRadius: 14, padding: '20px 22px',
                  boxShadow: '0 4px 18px rgba(24,24,24,0.06)', border: `1px solid ${LINE}`,
                }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                    background: CLOUD, border: `1.5px solid ${VERT_B}30`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22,
                  }}>
                    {item.icon}
                  </div>
                  <div>
                    <h4 style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 700, color: INK }}>{item.heading}</h4>
                    <p style={{ margin: 0, fontSize: 14, color: SLATE, lineHeight: 1.6 }}>{item.body}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* JLM Alumni quote */}
            <div style={{
              marginTop: 28, padding: '22px 26px',
              background: `linear-gradient(135deg, ${INK} 0%, #1a2e12 100%)`,
              borderRadius: 16, borderLeft: `4px solid ${VERT_B}`,
            }}>
              <p style={{
                fontFamily: "'Montserrat', sans-serif", fontStyle: 'italic',
                fontSize: 15.5, color: 'rgba(255,255,255,0.88)', lineHeight: 1.6, margin: '0 0 12px',
              }}>
                "All we do is for our nation."
              </p>
              <p style={{ margin: 0, fontSize: 12, color: VERT_B, fontWeight: 700, letterSpacing: '0.1em' }}>
                — JLM Alumni · Programme Digital Skills For Future
              </p>
            </div>
          </div>

        </div>
      </section>

    </div>
  )
}

export default ContactUs
