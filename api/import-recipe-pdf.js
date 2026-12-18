// api/import-recipe-pdf.js — lit un PDF (texte ou scan) et en extrait une ou plusieurs recettes.
// Sécurité : utilisateur connecté (jeton Supabase vérifié) + limite par utilisateur.
export const config = { maxDuration: 60 }

const MODELE = 'claude-sonnet-5-5'
const hits = new Map()
function limite(uid) {
  const now = Date.now()
  const arr = (hits.get(uid) || []).filter(t => now - t < 3600000)
  if (arr.length >= 20) return false
  arr.push(now); hits.set(uid, arr)
  return true
}
async function utilisateur(req) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '')
  if (!token) return null
  const r = await fetch(process.env.REACT_APP_SUPABASE_URL + '/auth/v1/user', {
    headers: { Authorization: 'Bearer ' + token, apikey: process.env.REACT_APP_SUPABASE_ANON_KEY }
  })
  return r.ok ? await r.json() : null
}
const UNITES = ['g', 'kg', 'ml', 'L', 'unité(s)', 'sachet(s)', 'boîte(s)', 'c. à soupe', 'c. à café', 'pincée']
const court = (s, n) => String(s == null ? '' : s).slice(0, n)
const nombre = (v, d) => { const x = parseFloat(v); return isFinite(x) ? x : d }

const PROMPT = `Ce PDF contient une ou plusieurs recettes de cuisine. Extrais chaque recette COMPLÈTE (maximum 8). Ignore les pages sans recette (sommaire, publicités, intro).

Réponds UNIQUEMENT avec un objet JSON valide (sans markdown, sans backticks) :
{"recettes":[{
  "title":"nom exact de la recette",
  "source":"auteur, livre ou magazine si indiqué, sinon vide",
  "emoji":"un emoji représentant le plat",
  "time_prep": minutes_entier_ou_null,
  "time_cook": minutes_entier_ou_null,
  "servings": nombre_portions_entier,
  "cats":["parmi: vegan, vegetarien, rapide, economique, dessert, plat, entree, soupe"],
  "ingredients":[{"name":"nom en minuscules","qty":quantite_nombre,"unit":"UNE valeur parmi : g, kg, ml, L, unité(s), sachet(s), boîte(s), c. à soupe, c. à café, pincée"}],
  "steps":["étape 1 complète","étape 2 complète"],
  "notes":"conseils ou variantes mentionnés",
  "nutrition":{"calories":kcal_par_portion,"proteines":g,"glucides":g,"lipides":g,"fibres":g_ou_null,"sel":g_ou_null}
}]}

Règles :
- Recopie fidèlement les quantités et les étapes du document ; n'invente rien. Si une quantité n'est pas donnée, mets qty 0.
- Noms d'ingrédients en minuscules, sans majuscule initiale, "oeuf" et "boeuf" sans ligature.
- Nutrition : valeurs du document si présentes, sinon estimation réaliste PAR PORTION ; calories, proteines, glucides, lipides jamais null.
- Si le PDF ne contient aucune recette : {"recettes":[]}.`

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ erreur: 'Méthode non autorisée' })
  try {
    const user = await utilisateur(req)
    if (!user) return res.status(401).json({ erreur: 'Connexion requise.' })
    if (!limite(user.id)) return res.status(429).json({ erreur: 'Trop d’imports PDF cette heure, réessaie plus tard.' })

    const pdf = req.body && req.body.pdf
    if (!pdf || typeof pdf !== 'string' || pdf.length > 4400000) return res.status(400).json({ erreur: 'PDF manquant ou trop gros (max ~3 Mo par envoi).' })

    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: MODELE, max_tokens: 8000,
        messages: [{ role: 'user', content: [
          { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: pdf } },
          { type: 'text', text: PROMPT }
        ] }]
      })
    })
    if (!r.ok) {
      const detail = await r.text()
      if (r.status === 401 || r.status === 403) return res.status(500).json({ erreur: 'Clé Claude refusée (vérifie ANTHROPIC_API_KEY sur Vercel).' })
      if (/credit/i.test(detail)) return res.status(500).json({ erreur: 'Crédit Claude épuisé : recharge-le sur platform.claude.com.' })
      if (r.status === 429) return res.status(429).json({ erreur: 'Trop de demandes, réessaie dans une minute.' })
      if (/pdf|page|document/i.test(detail)) return res.status(400).json({ erreur: 'Ce PDF ne peut pas être lu (protégé par mot de passe, trop de pages ou abîmé).' })
      return res.status(500).json({ erreur: 'Claude a répondu une erreur (' + r.status + ').' })
    }
    const data = await r.json()
    const texte = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n')
    const m = texte.match(/\{[\s\S]*\}/)
    let brut = {}
    try { brut = m ? JSON.parse(m[0]) : {} } catch (e) {}
    const recettes = (Array.isArray(brut.recettes) ? brut.recettes : []).slice(0, 8).filter(x => x && x.title).map(x => ({
      title: court(x.title, 160), source: court(x.source, 160), emoji: court(x.emoji, 8) || '🍳',
      time_prep: nombre(x.time_prep, null), time_cook: nombre(x.time_cook, null),
      servings: Math.max(1, Math.round(nombre(x.servings, 4))),
      cats: (Array.isArray(x.cats) ? x.cats : []).map(c => court(c, 30)).slice(0, 6),
      ingredients: (Array.isArray(x.ingredients) ? x.ingredients : []).slice(0, 80).map(i => ({
        name: court(i && i.name, 120).trim().toLowerCase(), qty: nombre(i && i.qty, 0), unit: UNITES.includes(i && i.unit) ? i.unit : 'unité(s)'
      })).filter(i => i.name),
      steps: (Array.isArray(x.steps) ? x.steps : []).slice(0, 40).map(s => court(s, 1500)).filter(Boolean),
      notes: court(x.notes, 1500),
      nutrition: x.nutrition && x.nutrition.calories ? x.nutrition : null
    }))
    return res.status(200).json({ recettes })
  } catch (e) {
    return res.status(500).json({ erreur: 'Erreur lors de l’analyse du PDF : ' + e.message })
  }
}
