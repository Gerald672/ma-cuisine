// Table de normalisation des ingrédients
// Clé = variantes à corriger, valeur = forme canonique
const INGREDIENT_NORMALIZATION = {
  // Oeufs
  'oeuf':          'oeuf',
  'oeufs':         'oeufs',
  'œuf':           'oeuf',
  'œufs':          'oeufs',
  'Oeuf':          'oeuf',
  'Oeufs':         'oeufs',
  'Œuf':           'oeuf',
  'Œufs':          'oeufs',
  // Boeuf
  'bœuf':          'boeuf',
  'Bœuf':          'boeuf',
  'Boeuf':         'boeuf',
  'bœuf haché':    'boeuf haché',
  'bœuf hache':    'boeuf haché',
  'boeuf hache':   'boeuf haché',
  'rôti de bœuf':  'rôti de boeuf',
  'roti de boeuf': 'rôti de boeuf',
  // Ail
  'Ail':           'ail',
  'gousse d\'ail': 'gousse d\'ail',
  'gousses d\'ail':'gousses d\'ail',
  // Beurre
  'Beurre':        'beurre',
  // Crème
  'crème fraîche': 'crème fraîche',
  'creme fraiche': 'crème fraîche',
  'Crème':         'crème',
  'Crème fraîche': 'crème fraîche',
  // Champignons
  'Champignons':   'champignons',
  'champignon':    'champignons',
  'Champignon':    'champignons',
  // Curry
  'Curry':         'curry',
  // Chocolat
  'Chocolat':      'chocolat',
  // Carottes
  'carotte':       'carottes',
  'Carotte':       'carottes',
  'Carottes':      'carottes',
  // Courgettes
  'courgette':     'courgettes',
  'Courgette':     'courgettes',
  'Courgettes':    'courgettes',
  // Echalotes
  'échalote':      'échalotes',
  'echalote':      'échalotes',
  'echalotes':     'échalotes',
  'Échalote':      'échalotes',
  'Echalote':      'échalotes',
  'Échalotes':     'échalotes',
  // Oignon
  'Oignon':        'oignon',
  'oignons':       'oignon',
  'Oignons':       'oignon',
  // Poivre
  'Poivre':        'poivre',
}

/**
 * Normalise le nom d'un ingrédient selon la table de référence.
 * Si pas de correspondance exacte, retourne le nom en minuscules avec trim.
 */
function normalizeIngredientName(name) {
  if (!name) return name
  const trimmed = name.trim()
  // Correspondance exacte dans la table
  if (INGREDIENT_NORMALIZATION[trimmed]) {
    return INGREDIENT_NORMALIZATION[trimmed]
  }
  // Sinon : minuscules + trim (évite au moins les Majuscules parasites)
  return trimmed.toLowerCase()
}

// ---------------------------------------------------------------------------
// Import d'une recette depuis une URL — FIDÈLE à la page.
// 1. On télécharge réellement la page (avant : Claude ne la voyait pas et inventait).
// 2. On lit les données structurées de la page (schema.org/Recipe, JSON-LD) :
//    titre, ingrédients, étapes, temps, portions sont recopiés tels quels.
// 3. Claude sert uniquement à découper « 250 g de farine » en quantité/unité/nom,
//    à choisir l'emoji et les catégories. Il n'écrit jamais les étapes.
// 4. Si la page est illisible, on renvoie une erreur claire : jamais de recette inventée.
// ---------------------------------------------------------------------------

export const config = { maxDuration: 60 }

const MODELE = 'claude-opus-4-6'
const UNITES = ['g', 'kg', 'ml', 'L', 'unité(s)', 'sachet(s)', 'boîte(s)', 'c. à soupe', 'c. à café', 'pincée']
const CATS = ['vegan', 'vegetarien', 'rapide', 'economique', 'dessert', 'plat', 'entree', 'soupe', 'accompagnement', 'airfryer', 'aperitif', 'healthy', 'viennoiserie', 'thermomix', 'sauce', 'sansgluten']

// --- Sécurité : on refuse les adresses internes (SSRF) ----------------------
function urlAutorisee(u) {
  let x
  try { x = new URL(u) } catch (e) { return null }
  if (!/^https?:$/.test(x.protocol)) return null
  const h = x.hostname.toLowerCase()
  if (h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal') || !h.includes('.')) return null
  if (/^(127\.|10\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h) || h.startsWith('[')) return null
  return x.toString()
}

// --- Outils texte -------------------------------------------------------------
const ENTITES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', eacute: 'é', egrave: 'è', ecirc: 'ê', agrave: 'à', acirc: 'â', ccedil: 'ç', ocirc: 'ô', ucirc: 'û', ugrave: 'ù', icirc: 'î', iuml: 'ï', euml: 'ë', rsquo: '’', lsquo: '‘', laquo: '«', raquo: '»', deg: '°', oelig: 'œ' }
function propre(t) {
  return String(t == null ? '' : t)
    .replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITES[n.toLowerCase()] !== undefined ? ENTITES[n.toLowerCase()] : m)
    .replace(/\s+/g, ' ').trim()
}
function minutes(iso) {
  if (!iso || typeof iso !== 'string') return null
  const m = iso.match(/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/i)
  if (!m) return null
  const t = (+m[1] || 0) * 1440 + (+m[2] || 0) * 60 + (+m[3] || 0)
  return t > 0 ? t : null
}
function nombrePremier(v) {
  const flat = Array.isArray(v) ? v.join(' ') : String(v == null ? '' : v)
  const m = flat.match(/\d+/)
  return m ? parseInt(m[0], 10) : null
}

// --- Lecture du JSON-LD (schema.org/Recipe) ---------------------------------
function noeuds(x, out) {
  if (!x) return out
  if (Array.isArray(x)) { x.forEach(y => noeuds(y, out)); return out }
  if (typeof x === 'object') { out.push(x); if (x['@graph']) noeuds(x['@graph'], out) }
  return out
}
function estRecette(n) {
  const t = n['@type']
  return (Array.isArray(t) ? t : [t]).some(v => typeof v === 'string' && /(^|\/)Recipe$/i.test(v))
}
function extraireRecetteJsonLd(html) {
  const re = /<script[^>]+type=["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi
  let m
  while ((m = re.exec(html)) !== null) {
    let data
    try { data = JSON.parse(m[1].trim().replace(/^\uFEFF/, '')) } catch (e) { continue }
    const r = noeuds(data, []).find(estRecette)
    if (r) return r
  }
  return null
}
function etapes(ri) {
  const out = []
  const parcourir = (x) => {
    if (!x) return
    if (typeof x === 'string') { propre(x).split(/\s*(?:\r?\n)+\s*/).forEach(l => { if (l) out.push(l) }); return }
    if (Array.isArray(x)) { x.forEach(parcourir); return }
    if (typeof x === 'object') {
      if (x.itemListElement) { parcourir(x.itemListElement); return }
      const t = x.text || x.description || x.name
      if (t) out.push(propre(t))
    }
  }
  if (typeof ri === 'string' && /<li|<p[ >]/i.test(ri)) {
    ri.split(/<\/(?:li|p)>/i).forEach(b => { const t = propre(b); if (t) out.push(t) })
  } else parcourir(ri)
  return out.filter(Boolean)
}
function nutritionJsonLd(n) {
  if (!n || typeof n !== 'object') return null
  const g = (v) => { const x = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(x) ? x : null }
  const cal = g(n.calories)
  if (!cal) return null
  const sel = g(n.sodiumContent)
  return { calories: cal, proteines: g(n.proteinContent) || 0, glucides: g(n.carbohydrateContent) || 0, lipides: g(n.fatContent) || 0, fibres: g(n.fiberContent), sel: sel }
}

// --- Texte brut de la page (si pas de données structurées) ------------------
function texteDePage(html) {
  return propre(
    html.replace(/<(script|style|noscript|svg|nav|footer|header|aside|form)[\s\S]*?<\/\1>/gi, ' ')
        .replace(/<\/(p|li|h[1-6]|div|tr)>/gi, '\n')
  ).slice(0, 40000)
}

async function telecharger(url) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 15000)
  try {
    const r = await fetch(url, {
      signal: ctrl.signal, redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml', 'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.5'
      }
    })
    if (!r.ok) throw new Error('HTTP ' + r.status)
    const html = await r.text()
    return html.slice(0, 3000000)
  } finally { clearTimeout(timer) }
}

async function claude(prompt, max) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: MODELE, max_tokens: max, temperature: 0, messages: [{ role: 'user', content: prompt }] })
  })
  const d = await r.json()
  if (!r.ok) throw new Error('Erreur API Anthropic')
  const txt = (d.content || []).map(i => i.text || '').join('')
  const m = txt.replace(/```json|```/g, '').match(/\{[\s\S]*\}/)
  return JSON.parse(m ? m[0] : txt)
}

const REGLES_ING = `Règles pour chaque ingrédient (recopie fidèle, n'invente rien) :
- "qty" : la quantité EXACTEMENT comme écrite (nombre ; 1/2 = 0.5 ; "2 à 3" = 2). Si aucune quantité n'est écrite : 0.
- "unit" : une valeur parmi ${JSON.stringify(UNITES)}. Conversions autorisées uniquement : cl → ml (×10), dl → ml (×100), "c. à s."/"cuillère à soupe" → "c. à soupe", "c. à c."/"cuillère à café" → "c. à café", gousse/pièce/tranche/brin sans unité → "unité(s)".
- "name" : le nom de l'ingrédient tel qu'écrit dans la ligne (sans la quantité ni l'unité, sans le "de"/"d'" initial), en minuscules, avec ses précisions (ex : "feuilles de lasagnes sèches sans précuisson", "mozzarella spéciale cuisson"). "oeuf" et "boeuf" sans ligature.
- Une ligne = un ingrédient, dans le même ordre, sans en omettre ni en ajouter.`

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const url = urlAutorisee(req.body && req.body.url)
  if (!url) return res.status(400).json({ error: 'URL invalide (https://… attendu).' })

  let html
  try { html = await telecharger(url) }
  catch (e) {
    return res.status(422).json({ error: 'page_inaccessible', details: 'Impossible de lire la page (' + e.message + '). Le site bloque peut-être les robots.' })
  }

  try {
    const ld = extraireRecetteJsonLd(html)
    let titre, ingredientsBruts, steps, tPrep, tCook, tTotal, portions, notes = '', nutrition = null, source = '', recCat = []

    const host = new URL(url).hostname.replace(/^www\./, '')
    const og = html.match(/<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)["']/i)
    source = og ? propre(og[1]) : host

    if (ld) {
      titre = propre(ld.name)
      ingredientsBruts = (Array.isArray(ld.recipeIngredient) ? ld.recipeIngredient : (ld.ingredients || [])).map(propre).filter(Boolean)
      steps = etapes(ld.recipeInstructions)
      tPrep = minutes(ld.prepTime); tCook = minutes(ld.cookTime); tTotal = minutes(ld.totalTime)
      portions = nombrePremier(ld.recipeYield)
      nutrition = nutritionJsonLd(ld.nutrition)
      recCat = [].concat(ld.recipeCategory || [], ld.keywords || []).join(' ').slice(0, 300)
    }

    let out
    if (ld && ingredientsBruts.length && steps.length) {
      // Cas normal : données structurées -> Claude ne fait que découper les lignes d'ingrédients.
      const r = await claude(`Titre : ${titre}
Catégorie du site : ${recCat || '(non précisée)'}

Lignes d'ingrédients (numérotées) :
${ingredientsBruts.map((l, i) => (i + 1) + '. ' + l).join('\n')}

${REGLES_ING}

Choisis aussi "emoji" (un seul, représentant le plat) et "cats" (parmi ${JSON.stringify(CATS)}, 1 à 3 valeurs vraiment justifiées).

Réponds UNIQUEMENT par un objet JSON : {"emoji":"…","cats":["…"],"ingredients":[{"name":"…","qty":0,"unit":"g"}]}`, 3000)
      let ings = Array.isArray(r.ingredients) ? r.ingredients : []
      if (ings.length !== ingredientsBruts.length) {
        // Sécurité : si Claude a perdu/ajouté une ligne, on garde les lignes d'origine telles quelles.
        ings = ingredientsBruts.map(l => ({ name: l.toLowerCase(), qty: 0, unit: 'unité(s)' }))
      }
      out = { emoji: r.emoji, cats: r.cats, ingredients: ings }
    } else {
      // Pas de données structurées : Claude lit le texte de la page, en recopiant seulement.
      const texte = texteDePage(html)
      const r = await claude(`Voici le texte d'une page web (${url}). Si elle contient UNE recette de cuisine, recopie-la FIDÈLEMENT : n'invente, ne complète et ne reformule rien. Si la page ne contient pas de recette complète, réponds {"erreur":"pas_de_recette"}.

${REGLES_ING}

Réponds UNIQUEMENT par un objet JSON :
{"title":"…","time_prep":minutes_ou_null,"time_cook":minutes_ou_null,"servings":entier_ou_null,"emoji":"…","cats":[parmi ${JSON.stringify(CATS)}],"ingredients":[{"name":"…","qty":0,"unit":"g"}],"steps":["étape recopiée mot pour mot"],"notes":"conseils écrits sur la page, sinon vide"}

TEXTE DE LA PAGE :
${texte}`, 6000)
      if (r.erreur || !r.title || !Array.isArray(r.ingredients) || !r.ingredients.length || !Array.isArray(r.steps) || !r.steps.length) {
        return res.status(422).json({ error: 'pas_de_recette', details: 'Aucune recette complète trouvée sur cette page.' })
      }
      titre = r.title; steps = r.steps.map(propre).filter(Boolean); tPrep = r.time_prep || null; tCook = r.time_cook || null
      portions = r.servings || null; notes = r.notes || ''
      out = { emoji: r.emoji, cats: r.cats, ingredients: r.ingredients }
    }

    const ingredients = out.ingredients.map(i => ({
      name: normalizeIngredientName(String(i.name || '')),
      qty: isFinite(parseFloat(i.qty)) ? parseFloat(i.qty) : 0,
      unit: UNITES.includes(i.unit) ? i.unit : 'unité(s)'
    })).filter(i => i.name)
    const total = tTotal || ((tPrep || 0) + (tCook || 0)) || 30

    return res.status(200).json({
      title: titre, source, emoji: out.emoji || '🍳',
      time: total, time_prep: tPrep || null, time_cook: tCook || null,
      cost: 0, servings: portions || 4,
      cats: (Array.isArray(out.cats) ? out.cats : []).filter(c => CATS.includes(c)),
      ingredients, steps, notes, nutrition
    })
  } catch (error) {
    return res.status(500).json({ error: "Erreur lors de l'analyse", details: error.message })
  }
}
