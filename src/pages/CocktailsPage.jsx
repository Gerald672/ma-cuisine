import { useState, useEffect, useMemo } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { COCKTAILS, PAR_ID, ING, BASES, GOUTS, FAMILLES, similaires, alcoolsDispo, manquants } from '../data/cocktails'

const VERT = '#2F6B4A', VERT_CLAIR = '#E3EDE2', CARAMEL = '#C98A3A', LIGNE = '#DDE2D6'
const chip = function(on) {
  return { padding: '7px 13px', borderRadius: '999px', border: '1px solid ' + (on ? VERT : LIGNE), background: on ? VERT : '#FCFDFA', color: on ? 'white' : '#2A2118', fontSize: '13px', fontWeight: on ? 600 : 500, whiteSpace: 'nowrap', flex: '0 0 auto' }
}
const rangee = { display: 'flex', gap: '8px', overflowX: 'auto', padding: '2px 1px 6px', WebkitOverflowScrolling: 'touch' }
const btnPrimary = { background: VERT, color: 'white', border: 'none', borderRadius: '10px', padding: '11px 16px', fontSize: '14px', fontWeight: 600 }
const btnGhost = { background: 'white', color: '#444', border: '1px solid ' + LIGNE, borderRadius: '10px', padding: '10px 14px', fontSize: '14px' }

function Etoile({ on, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={on ? CARAMEL : 'none'} stroke={on ? CARAMEL : '#8A8272'} strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.7 6.8 19.5l1-5.8L3.6 9.6l5.8-.8L12 3.5Z" />
    </svg>
  )
}

export default function CocktailsPage() {
  const { user } = useAuth()
  const [vue, setVue] = useState('tous')
  const [q, setQ] = useState('')
  const [base, setBase] = useState('')
  const [gout, setGout] = useState('')
  const [fav, setFav] = useState({})
  const [listes, setListes] = useState([])
  const [noms, setNoms] = useState([])
  const [erreur, setErreur] = useState('')
  const [ouvert, setOuvert] = useState(null)       // cocktail affiché en détail
  const [listeOuverte, setListeOuverte] = useState(null)
  const [nomListe, setNomListe] = useState(null)   // saisie du nom quand on enregistre
  const [barOuvert, setBarOuvert] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(function() { charger() }, []) // eslint-disable-line

  async function charger() {
    var r1 = await supabase.from('cocktail_favorites').select('cocktail_id').eq('user_id', user.id)
    var r2 = await supabase.from('cocktail_lists').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
    var err = r1.error || r2.error
    if (err) {
      setErreur(/cocktail_|schema cache|does not exist/i.test(err.message)
        ? 'Les favoris et les listes ne sont pas encore activés. Exécute le fichier supabase-cocktails.sql dans Supabase (SQL Editor), puis recharge la page.'
        : 'Erreur de chargement : ' + err.message)
    }
    var f = {}
    ;(r1.data || []).forEach(function(x) { f[x.cocktail_id] = true })
    setFav(f)
    setListes(r2.data || [])
    // Stock + cave : sert à savoir quels alcools sont déjà à la maison
    var st = await supabase.from('stock').select('name, qty').eq('user_id', user.id)
    var n = (st.data || []).filter(function(x) { return x.qty == null || Number(x.qty) > 0 }).map(function(x) { return x.name })
    var w = await supabase.from('wines').select('couleur, quantite').eq('user_id', user.id)
    var couleurs = {}
    ;(w.data || []).forEach(function(x) { if ((x.quantite || 0) > 0) couleurs[x.couleur] = true })
    if (couleurs.bulles) n.push('champagne prosecco')
    if (couleurs.blanc) n.push('vin blanc')
    if (couleurs.rouge) n.push('vin rouge')
    setNoms(n)
  }

  const dispo = useMemo(function() { return alcoolsDispo(noms) }, [noms])
  const dispoListe = Object.keys(dispo).map(function(k) { return ING[k].nom })
  const manque = function(c) { return manquants(c, dispo) }

  function flash(t) { setMsg(t); setTimeout(function() { setMsg('') }, 2200) }

  async function basculerFav(c) {
    var on = !!fav[c.id]
    setFav(function(f) { var n = { ...f }; if (on) delete n[c.id]; else n[c.id] = true; return n })
    var r = on
      ? await supabase.from('cocktail_favorites').delete().eq('user_id', user.id).eq('cocktail_id', c.id)
      : await supabase.from('cocktail_favorites').insert({ user_id: user.id, cocktail_id: c.id })
    if (r.error) {
      setFav(function(f) { var n = { ...f }; if (on) n[c.id] = true; else delete n[c.id]; return n })
      flash('Enregistrement impossible : ' + r.error.message)
    }
  }

  async function enregistrerListe(c, nom) {
    var ids = [c.id].concat(similaires(c, 10).map(function(x) { return x.c.id }))
    var r = await supabase.from('cocktail_lists').insert({ user_id: user.id, nom: nom.trim() || ('Comme ' + c.nom), source_id: c.id, cocktail_ids: ids }).select().single()
    if (r.error) { flash('Enregistrement impossible : ' + r.error.message); return }
    setListes(function(l) { return [r.data].concat(l) })
    setNomListe(null)
    flash('Liste enregistrée')
  }

  async function supprimerListe(l) {
    var r = await supabase.from('cocktail_lists').delete().eq('id', l.id).eq('user_id', user.id)
    if (r.error) { flash('Suppression impossible : ' + r.error.message); return }
    setListes(function(x) { return x.filter(function(y) { return y.id !== l.id }) })
    setListeOuverte(null)
  }

  const tousLesGouts = Object.keys(GOUTS)
  const filtres = useMemo(function() {
    var s = q.trim().toLowerCase()
    return COCKTAILS.filter(function(c) {
      if (base && c.base !== base) return false
      if (gout && c.gouts.indexOf(gout) < 0) return false
      if (vue === 'bar' && manquants(c, dispo).length > 0) return false
      if (vue === 'fav' && !fav[c.id]) return false
      if (s) {
        var txt = (c.nom + ' ' + c.ings.map(function(i) { return ING[i.k].nom }).join(' ')).toLowerCase()
        if (txt.indexOf(s) < 0) return false
      }
      return true
    })
  }, [q, base, gout, vue, fav, dispo])

  const presque = useMemo(function() {
    if (vue !== 'bar') return []
    return COCKTAILS.filter(function(c) { return manquants(c, dispo).length === 1 && (!base || c.base === base) })
  }, [vue, dispo, base])

  function carte(c, score) {
    var m = manque(c)
    var ok = m.length === 0
    return (
      <button key={c.id} onClick={function() { setOuvert(c) }} style={{ width: '100%', minWidth: 0, boxSizing: 'border-box', textAlign: 'left', background: '#F6F8F2', border: '1px solid ' + LIGNE, borderRadius: '14px', padding: '12px 14px', display: 'flex', gap: '12px', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: 'var(--serif)', fontSize: '17px', color: '#2A2118' }}>{c.nom}</div>
          <div style={{ fontSize: '12.5px', color: '#6B6556', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {c.ings.filter(function(i) { return ING[i.k].alcool }).map(function(i) { return ING[i.k].nom }).join(' · ') || c.ings.map(function(i) { return ING[i.k].nom }).join(' · ')}
          </div>
          <div style={{ marginTop: '6px', fontSize: '12px', fontWeight: 600, color: ok ? VERT : '#8A6A2A' }}>
            {ok ? '✓ Tout est dans mon bar' : 'Il manque : ' + m.map(function(k) { return ING[k].nom }).join(', ')}
          </div>
        </div>
        {score != null && <div style={{ fontSize: '13px', fontWeight: 700, color: VERT, background: VERT_CLAIR, borderRadius: '999px', padding: '4px 10px' }}>{score} %</div>}
        {fav[c.id] && <Etoile on size={18} />}
      </button>
    )
  }

  const listeActive = listeOuverte && listes.find(function(l) { return l.id === listeOuverte })

  return (
    <div style={{ padding: '4px 0 24px' }}>
      {msg && <div role="status" style={{ position: 'fixed', top: 'calc(env(safe-area-inset-top) + 70px)', left: '50%', transform: 'translateX(-50%)', background: '#2A2118', color: 'white', padding: '9px 16px', borderRadius: '999px', fontSize: '13px', zIndex: 80 }}>{msg}</div>}
      {erreur && <div style={{ background: '#FFF4E0', border: '1px solid #E8C98A', borderRadius: '12px', padding: '12px 14px', fontSize: '13px', color: '#6B4A12', marginBottom: '12px' }}>{erreur}</div>}

      <div style={rangee} role="tablist">
        {[['tous', 'Tous (' + COCKTAILS.length + ')'], ['bar', 'Dans mon bar'], ['fav', 'Favoris (' + Object.keys(fav).length + ')'], ['listes', 'Mes listes (' + listes.length + ')']].map(function(t) {
          return <button key={t[0]} role="tab" aria-selected={vue === t[0]} style={chip(vue === t[0])} onClick={function() { setVue(t[0]); setListeOuverte(null) }}>{t[1]}</button>
        })}
      </div>

      {vue === 'listes' ? (
        <div style={{ marginTop: '10px' }}>
          {listeActive ? (
            <div>
              <button onClick={function() { setListeOuverte(null) }} style={{ ...btnGhost, marginBottom: '10px' }}>‹ Mes listes</button>
              <h2 style={{ fontSize: '22px', margin: '0 0 4px' }}>{listeActive.nom}</h2>
              <div style={{ fontSize: '13px', color: '#6B6556', marginBottom: '12px' }}>{listeActive.cocktail_ids.length} cocktails · {listeActive.cocktail_ids.filter(function(id) { return PAR_ID[id] && manque(PAR_ID[id]).length === 0 }).length} faisables avec mon bar</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '8px' }}>
                {listeActive.cocktail_ids.filter(function(id) { return PAR_ID[id] }).map(function(id) { return carte(PAR_ID[id]) })}
              </div>
              <button onClick={function() { supprimerListe(listeActive) }} style={{ ...btnGhost, color: '#B3402F', marginTop: '16px' }}>Supprimer cette liste</button>
            </div>
          ) : listes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '36px 12px', color: '#6B6556', fontSize: '14px' }}>
              Aucune liste pour l’instant.<br />Ouvre un cocktail (le Mojito par exemple), puis « Enregistrer cette liste » pour garder ses semblables.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '8px' }}>
              {listes.map(function(l) {
                var src = PAR_ID[l.source_id]
                return (
                  <button key={l.id} onClick={function() { setListeOuverte(l.id) }} style={{ textAlign: 'left', background: '#F6F8F2', border: '1px solid ' + LIGNE, borderRadius: '14px', padding: '13px 14px' }}>
                    <div style={{ fontFamily: 'var(--serif)', fontSize: '17px' }}>{l.nom}</div>
                    <div style={{ fontSize: '12.5px', color: '#6B6556', marginTop: '2px' }}>{l.cocktail_ids.length} cocktails{src ? ' · autour du ' + src.nom : ''}</div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      ) : (
        <div>
          <input value={q} onChange={function(e) { setQ(e.target.value) }} placeholder="Chercher un cocktail ou un alcool…" aria-label="Chercher un cocktail"
            style={{ width: '100%', padding: '11px 14px', border: '1px solid ' + LIGNE, borderRadius: '12px', fontSize: '15px', background: '#FCFDFA', boxSizing: 'border-box', outline: 'none', margin: '4px 0 8px' }} />
          <div style={rangee}>
            <button style={chip(!base)} onClick={function() { setBase('') }}>Toutes bases</button>
            {Object.keys(BASES).map(function(b) { return <button key={b} style={chip(base === b)} onClick={function() { setBase(base === b ? '' : b) }}>{BASES[b]}</button> })}
          </div>
          <div style={rangee}>
            <button style={chip(!gout)} onClick={function() { setGout('') }}>Tous les goûts</button>
            {tousLesGouts.map(function(g) { return <button key={g} style={chip(gout === g)} onClick={function() { setGout(gout === g ? '' : g) }}>{GOUTS[g]}</button> })}
          </div>

          <button onClick={function() { setBarOuvert(!barOuvert) }} style={{ background: 'none', border: 'none', color: VERT, fontSize: '13px', fontWeight: 600, padding: '6px 2px' }}>
            {barOuvert ? '▾' : '▸'} Mon bar : {dispoListe.length} alcool{dispoListe.length > 1 ? 's' : ''} reconnu{dispoListe.length > 1 ? 's' : ''} dans le stock
          </button>
          {barOuvert && (
            <div style={{ background: '#FCFDFA', border: '1px solid ' + LIGNE, borderRadius: '12px', padding: '10px 12px', fontSize: '13px', color: '#4A4438', marginBottom: '8px' }}>
              {dispoListe.length ? dispoListe.join(' · ') : 'Rien de reconnu pour l’instant.'}
              <div style={{ color: '#6B6556', marginTop: '6px' }}>Pour ajouter une bouteille, saisis-la dans l’onglet Stock avec son nom (« Gin Bombay », « Cointreau », « Rhum blanc »…). Les vins de la cave comptent pour les effervescents, blancs et rouges.</div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '8px', marginTop: '6px' }}>
            {filtres.map(function(c) { return carte(c) })}
          </div>
          {filtres.length === 0 && (
            <div style={{ textAlign: 'center', padding: '32px 12px', color: '#6B6556', fontSize: '14px' }}>
              {vue === 'bar' ? 'Aucun cocktail complet avec les alcools du stock. Regarde ceux à un ingrédient près ci-dessous.' : vue === 'fav' ? 'Pas encore de favori : touche l’étoile dans la fiche d’un cocktail.' : 'Aucun cocktail ne correspond.'}
            </div>
          )}
          {vue === 'bar' && presque.length > 0 && (
            <div style={{ marginTop: '18px' }}>
              <h3 style={{ fontSize: '17px', margin: '0 0 8px' }}>À une bouteille près</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '8px' }}>{presque.map(function(c) { return carte(c) })}</div>
            </div>
          )}
        </div>
      )}

      {ouvert && detail(ouvert)}
    </div>
  )

  function detail(c) {
    var sim = similaires(c, 8)
    var m = manque(c)
    return (
      <div role="dialog" aria-modal="true" aria-label={c.nom} style={{ position: 'fixed', inset: 0, background: 'rgba(42,33,24,0.45)', zIndex: 60, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }} onClick={function() { setOuvert(null); setNomListe(null) }}>
        <div onClick={function(e) { e.stopPropagation() }} style={{ background: '#FCFDFA', width: '100%', maxWidth: '560px', maxHeight: '92vh', overflowY: 'auto', borderRadius: '20px 20px 0 0', padding: '18px 18px calc(22px + env(safe-area-inset-bottom))', boxSizing: 'border-box' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
            <div style={{ flex: 1 }}>
              <h2 style={{ fontSize: '26px', margin: 0 }}>{c.nom}</h2>
              <div style={{ fontSize: '13px', color: '#6B6556', marginTop: '3px' }}>{FAMILLES[c.famille]} · {c.verre}</div>
            </div>
            <button onClick={function() { basculerFav(c) }} aria-label={fav[c.id] ? 'Retirer des favoris' : 'Ajouter aux favoris'} aria-pressed={!!fav[c.id]} style={{ background: 'none', border: 'none', padding: '6px' }}><Etoile on={!!fav[c.id]} size={26} /></button>
            <button onClick={function() { setOuvert(null); setNomListe(null) }} aria-label="Fermer" style={{ background: 'none', border: 'none', fontSize: '26px', color: '#6B6556', padding: '0 4px', lineHeight: 1 }}>×</button>
          </div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', margin: '10px 0' }}>
            {c.gouts.map(function(g) { return <span key={g} style={{ fontSize: '12px', background: VERT_CLAIR, color: '#1F4A33', borderRadius: '999px', padding: '3px 10px' }}>{GOUTS[g]}</span> })}
          </div>
          <div style={{ background: '#F6F8F2', border: '1px solid ' + LIGNE, borderRadius: '14px', padding: '4px 14px' }}>
            {c.ings.map(function(i) {
              var info = ING[i.k], absent = info.alcool && !dispo[i.k]
              return (
                <div key={i.k} style={{ display: 'flex', gap: '10px', padding: '9px 0', borderTop: '0.5px solid #E5E9DF', fontSize: '14.5px' }}>
                  <span style={{ flex: 1 }}>{info.nom}</span>
                  <span style={{ color: '#6B6556' }}>{i.dose}</span>
                  <span style={{ width: '70px', textAlign: 'right', fontSize: '12px', fontWeight: 600, color: !info.alcool ? '#9A9484' : absent ? '#B3402F' : VERT }}>{!info.alcool ? '' : absent ? 'À acheter' : '✓ en stock'}</span>
                </div>
              )
            })}
          </div>
          <p style={{ fontSize: '14px', lineHeight: 1.55, margin: '12px 0 4px', color: '#2A2118' }}>{c.prepa}</p>
          <div style={{ fontSize: '13px', fontWeight: 600, color: m.length ? '#8A6A2A' : VERT, marginBottom: '16px' }}>{m.length ? 'Il manque : ' + m.map(function(k) { return ING[k].nom }).join(', ') : '✓ Faisable avec ce que j’ai'}</div>

          <h3 style={{ fontSize: '19px', margin: '4px 0 8px' }}>Cocktails similaires</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '8px' }}>
            {sim.map(function(x) { return carte(x.c, x.s) })}
          </div>

          {nomListe === null ? (
            <button onClick={function() { setNomListe('Comme ' + c.nom) }} style={{ ...btnPrimary, width: '100%', marginTop: '14px' }}>Enregistrer cette liste</button>
          ) : (
            <div style={{ marginTop: '14px', display: 'flex', gap: '8px' }}>
              <input value={nomListe} onChange={function(e) { setNomListe(e.target.value) }} aria-label="Nom de la liste" style={{ flex: 1, padding: '10px 12px', border: '1px solid ' + LIGNE, borderRadius: '10px', fontSize: '15px', minWidth: 0 }} />
              <button onClick={function() { enregistrerListe(c, nomListe) }} style={btnPrimary}>Enregistrer</button>
            </div>
          )}
        </div>
      </div>
    )
  }
}
