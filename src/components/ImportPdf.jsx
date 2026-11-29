import { useState, useRef } from 'react'
import { supabase } from '../lib/supabase'

const MAX_OCTETS = 3000000 // limite d'envoi Vercel (4,5 Mo en base64)
const VERT = '#2F6B4A'

function enBase64(octets) {
  var s = '', pas = 0x8000
  for (var i = 0; i < octets.length; i += pas) s += String.fromCharCode.apply(null, octets.subarray(i, i + pas))
  return btoa(s)
}

// Import de recettes depuis un PDF (magazine, livre, recette imprimée, scan…).
export default function ImportPdf({ onOuvrir, onToutImporter }) {
  const [etat, setEtat] = useState('')          // '' | 'lecture' | 'analyse'
  const [erreur, setErreur] = useState('')
  const [trop, setTrop] = useState(null)        // { file, n, max } si le PDF est trop gros
  const [de, setDe] = useState(1)
  const [a, setA] = useState(1)
  const [recettes, setRecettes] = useState(null)
  const [fait, setFait] = useState('')
  const inputRef = useRef(null)

  async function analyser(octets) {
    setEtat('analyse')
    var { data: sess } = await supabase.auth.getSession()
    var token = sess && sess.session ? sess.session.access_token : ''
    var resp = await fetch('/api/import-recipe-pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ pdf: enBase64(octets) })
    })
    var d = {}
    try { d = await resp.json() } catch (e) {}
    if (!resp.ok) throw new Error(d.erreur || 'Erreur ' + resp.status)
    if (!d.recettes || !d.recettes.length) throw new Error('Aucune recette trouvée dans ce PDF.')
    setRecettes(d.recettes)
  }

  async function choisi(file) {
    if (!file) return
    setErreur(''); setRecettes(null); setTrop(null); setFait('')
    if (!/pdf$/i.test(file.name) && file.type !== 'application/pdf') { setErreur('Choisis un fichier PDF.'); return }
    try {
      setEtat('lecture')
      var octets = new Uint8Array(await file.arrayBuffer())
      if (octets.length <= MAX_OCTETS) { await analyser(octets); setEtat(''); return }
      // PDF trop lourd : on propose de n'envoyer que certaines pages
      var { PDFDocument } = await import('pdf-lib')
      var doc = await PDFDocument.load(octets, { ignoreEncryption: true })
      var n = doc.getPageCount()
      var max = Math.max(1, Math.floor(n * MAX_OCTETS / octets.length * 0.8))
      setTrop({ file: file, n: n, max: max, octets: octets })
      setDe(1); setA(Math.min(n, max))
      setEtat('')
    } catch (e) { setErreur(e.message || 'PDF illisible.'); setEtat('') }
  }

  async function envoyerPages() {
    try {
      var { PDFDocument } = await import('pdf-lib')
      var src = await PDFDocument.load(trop.octets, { ignoreEncryption: true })
      var d1 = Math.max(1, Math.min(trop.n, parseInt(de, 10) || 1)), d2 = Math.max(d1, Math.min(trop.n, parseInt(a, 10) || d1))
      setEtat('lecture'); setErreur('')
      var neuf = await PDFDocument.create()
      var idx = []; for (var i = d1 - 1; i < d2; i++) idx.push(i)
      var pages = await neuf.copyPages(src, idx)
      pages.forEach(function(p) { neuf.addPage(p) })
      var out = await neuf.save()
      if (out.length > MAX_OCTETS) { setErreur('Ces pages sont encore trop lourdes (' + Math.round(out.length / 1e5) / 10 + ' Mo). Choisis-en moins.'); setEtat(''); return }
      setTrop(null)
      await analyser(out)
    } catch (e) { setErreur(e.message || 'Impossible de découper ce PDF.') }
    setEtat('')
  }

  async function toutImporter() {
    setEtat('analyse')
    try { var n = await onToutImporter(recettes); setFait(n + ' recette' + (n > 1 ? 's' : '') + ' ajoutée' + (n > 1 ? 's' : '') + ' à ta bibliothèque.'); setRecettes(null) }
    catch (e) { setErreur(e.message || 'Import impossible.') }
    setEtat('')
  }

  var occupe = etat !== ''
  return (
    <div style={{ borderTop: '1px solid #E5E9DF', marginTop: '14px', paddingTop: '14px' }}>
      <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '4px' }}>Ou depuis un PDF</div>
      <p style={{ fontSize: '12.5px', color: '#6B6556', margin: '0 0 10px' }}>Une recette imprimée, un magazine, un livre ou un scan : Claude lit le PDF et propose les recettes trouvées.</p>
      <input ref={inputRef} type="file" accept="application/pdf,.pdf" style={{ display: 'none' }} onChange={function(e) { var f = e.target.files[0]; e.target.value = ''; choisi(f) }} />
      <button onClick={function() { inputRef.current && inputRef.current.click() }} disabled={occupe}
        style={{ background: 'white', color: VERT, border: '1px solid ' + VERT, borderRadius: '8px', padding: '9px 14px', fontSize: '13px', fontWeight: 500, opacity: occupe ? 0.6 : 1 }}>
        {etat === 'lecture' ? '⏳ Lecture du fichier…' : etat === 'analyse' ? '⏳ Claude lit le PDF… (peut prendre une minute)' : '📄 Choisir un PDF'}
      </button>

      {erreur && <div role="alert" style={{ background: '#FCEBEB', color: '#791F1F', padding: '10px', borderRadius: '8px', fontSize: '13px', marginTop: '10px' }}>{erreur}</div>}
      {fait && <div role="status" style={{ background: '#E3EDE2', color: '#1F4A33', padding: '10px', borderRadius: '8px', fontSize: '13px', marginTop: '10px' }}>{fait}</div>}

      {trop && (
        <div style={{ background: '#FFF4E0', border: '1px solid #E8C98A', borderRadius: '10px', padding: '12px', marginTop: '10px', fontSize: '13px', color: '#6B4A12' }}>
          Ce PDF a {trop.n} pages et pèse {Math.round(trop.octets.length / 1e5) / 10} Mo : c’est trop pour un seul envoi. Indique les pages de la recette (environ {trop.max} pages maximum) :
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', margin: '10px 0' }}>
            de <input type="number" min="1" max={trop.n} value={de} onChange={function(e) { setDe(e.target.value) }} aria-label="Première page" style={{ width: '64px', padding: '7px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '14px' }} />
            à <input type="number" min="1" max={trop.n} value={a} onChange={function(e) { setA(e.target.value) }} aria-label="Dernière page" style={{ width: '64px', padding: '7px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '14px' }} />
          </div>
          <button onClick={envoyerPages} disabled={occupe} style={{ background: VERT, color: 'white', border: 'none', borderRadius: '8px', padding: '9px 14px', fontSize: '13px', fontWeight: 500 }}>Analyser ces pages</button>
        </div>
      )}

      {recettes && (
        <div style={{ marginTop: '12px' }}>
          <div style={{ fontSize: '13px', color: '#4A4438', marginBottom: '8px' }}>{recettes.length} recette{recettes.length > 1 ? 's' : ''} trouvée{recettes.length > 1 ? 's' : ''}. Ouvre-en une pour la vérifier avant de l’enregistrer :</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '6px', maxHeight: '240px', overflowY: 'auto' }}>
            {recettes.map(function(r, i) {
              return (
                <button key={i} onClick={function() { onOuvrir(r) }} style={{ textAlign: 'left', background: '#F6F8F2', border: '1px solid #DDE2D6', borderRadius: '10px', padding: '10px 12px', fontSize: '14px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <span style={{ fontSize: '20px' }}>{r.emoji}</span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontWeight: 500 }}>{r.title}</span>
                    <span style={{ display: 'block', fontSize: '12px', color: '#6B6556' }}>{r.ingredients.length} ingrédients · {r.steps.length} étapes · {r.servings} portions</span>
                  </span>
                  <span style={{ color: VERT, fontSize: '13px', fontWeight: 600 }}>Ouvrir</span>
                </button>
              )
            })}
          </div>
          {recettes.length > 1 && (
            <button onClick={toutImporter} disabled={occupe} style={{ background: VERT, color: 'white', border: 'none', borderRadius: '8px', padding: '9px 14px', fontSize: '13px', fontWeight: 500, marginTop: '10px' }}>Tout enregistrer d’un coup</button>
          )}
        </div>
      )}
    </div>
  )
}
