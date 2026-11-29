// Catalogue de cocktails classiques + similarité + correspondance avec le stock.
// Ingrédients : clé -> { nom, alcool (true = compte pour la dispo), alias (regex sur le nom d'un article du stock) }
export const ING = {
  rhum_blanc: { nom: 'Rhum blanc', alcool: true, alias: /rhum blanc|rhum agricole|white rum|havana (3|club)|bacardi (carta )?blanca|bacardi|clement blanc|rhum/ },
  rhum_ambre: { nom: 'Rhum ambré / vieux', alcool: true, alias: /rhum (ambr|vieux|brun|hors)|dark rum|spiced rum|havana (7|club 7)|diplomatico|zacapa|rhum/ },
  cachaca: { nom: 'Cachaça', alcool: true, alias: /cacha[cç]a|pitu|sagatiba/ },
  gin: { nom: 'Gin', alcool: true, alias: /\bgin\b|bombay|tanqueray|hendrick|beefeater|gordon|monkey 47|citadelle|plymouth/ },
  vodka: { nom: 'Vodka', alcool: true, alias: /vodka|absolut|smirnoff|grey goose|belvedere|sobieski|eristoff/ },
  tequila: { nom: 'Tequila', alcool: true, alias: /tequila|mezcal|patr[oó]n|jose cuervo|olmeca|sierra/ },
  whisky: { nom: 'Whisky', alcool: true, alias: /whisk|scotch|jack daniel|jameson|chivas|johnnie|glenfiddich|talisker|lagavulin|ballantine|bourbon|rye/ },
  bourbon: { nom: 'Bourbon / rye', alcool: true, alias: /bourbon|rye|jack daniel|maker'?s mark|jim beam|wild turkey|buffalo trace|four roses|whisk/ },
  cognac: { nom: 'Cognac / brandy', alcool: true, alias: /cognac|brandy|armagnac|h[eé]nnessy|courvoisier|remy martin|r[eé]my|martell|calvados/ },
  pisco: { nom: 'Pisco', alcool: true, alias: /pisco/ },
  triple_sec: { nom: 'Triple sec / Cointreau', alcool: true, alias: /triple.?sec|cointreau|curaçao|curacao|grand marnier|combier/ },
  curacao_bleu: { nom: 'Curaçao bleu', alcool: true, alias: /cura[cç]ao bleu|blue cura/ },
  vermouth_rouge: { nom: 'Vermouth rouge', alcool: true, alias: /vermouth|martini rosso|martini rouge|carpano|cinzano|noilly|dolin/ },
  vermouth_sec: { nom: 'Vermouth sec', alcool: true, alias: /vermouth|martini (dry|bianco|extra)|noilly|dolin|cinzano/ },
  campari: { nom: 'Campari', alcool: true, alias: /campari|bitter rouge/ },
  aperol: { nom: 'Aperol', alcool: true, alias: /aperol|apérol/ },
  amaretto: { nom: 'Amaretto', alcool: true, alias: /amaretto|disaronno/ },
  kahlua: { nom: 'Liqueur de café', alcool: true, alias: /kahl[uú]a|tia maria|liqueur de caf|coffee liqueur/ },
  baileys: { nom: 'Crème irlandaise', alcool: true, alias: /baileys|bailey's|cr[eè]me irlandaise|irish cream/ },
  chartreuse: { nom: 'Chartreuse', alcool: true, alias: /chartreuse/ },
  maraschino: { nom: 'Maraschino', alcool: true, alias: /maraschino|luxardo/ },
  liqueur_menthe: { nom: 'Crème de menthe', alcool: true, alias: /menthe|peppermint/ },
  creme_cassis: { nom: 'Crème de cassis', alcool: true, alias: /cassis/ },
  liqueur_sureau: { nom: 'Liqueur de sureau', alcool: true, alias: /sureau|st.?germain|elderflower/ },
  pastis: { nom: 'Pastis / absinthe', alcool: true, alias: /pastis|absinthe|ricard|pernod|suze/ },
  benedictine: { nom: 'Bénédictine / Drambuie', alcool: true, alias: /b[eé]n[eé]dictine|drambuie/ },
  fernet: { nom: 'Amaro / Fernet', alcool: true, alias: /fernet|amaro|averna|montenegro|cynar/ },
  galliano: { nom: 'Galliano', alcool: true, alias: /galliano/ },
  melon: { nom: 'Liqueur de melon', alcool: true, alias: /midori|melon/ },
  peche: { nom: 'Liqueur de pêche', alcool: true, alias: /p[eê]che|peach|schnapps/ },
  prosecco: { nom: 'Prosecco / champagne', alcool: true, alias: /prosecco|champagne|cr[eé]mant|brut|mousseux|cava|spumante|p[eé]tillant/ },
  vin_blanc: { nom: 'Vin blanc', alcool: true, alias: /vin blanc|chasselas|sauvignon|chardonnay|riesling/ },
  vin_rouge: { nom: 'Vin rouge', alcool: true, alias: /vin rouge|merlot|pinot noir|gamay|syrah|cabernet/ },
  porto: { nom: 'Porto / sherry', alcool: true, alias: /porto|sherry|x[eé]r[eè]s|madeira/ },
  biere: { nom: 'Bière', alcool: true, alias: /bi[eè]re|beer|lager|ipa/ },
  citron: { nom: 'Jus de citron', alias: /citron/ }, citron_vert: { nom: 'Citron vert', alias: /citron vert|lime/ },
  orange: { nom: 'Orange / jus d’orange' }, ananas: { nom: 'Jus d’ananas' }, canneberge: { nom: 'Jus de canneberge' },
  pamplemousse: { nom: 'Pamplemousse' }, tomate: { nom: 'Jus de tomate' }, pomme: { nom: 'Jus de pomme' },
  sucre: { nom: 'Sirop de sucre' }, grenadine: { nom: 'Grenadine' }, menthe: { nom: 'Menthe fraîche' },
  soda: { nom: 'Eau gazeuse' }, tonic: { nom: 'Tonic' }, ginger_beer: { nom: 'Ginger beer' }, cola: { nom: 'Cola' },
  coco: { nom: 'Crème de coco' }, creme: { nom: 'Crème' }, oeuf: { nom: 'Blanc d’œuf' }, bitter: { nom: 'Angostura' },
  cafe: { nom: 'Café / espresso' }, framboise: { nom: 'Framboises' }, fraise: { nom: 'Fraises' }, concombre: { nom: 'Concombre' },
  sel: { nom: 'Sel / piment' }, sauce: { nom: 'Worcestershire, Tabasco' }, basilic: { nom: 'Basilic' }, rose: { nom: 'Sirop de rose' }, miel: { nom: 'Miel' },
}

export const FAMILLES = { sour: 'Sour & acidulés', long: 'Longs drinks', spiritueux: 'Tout alcool (stirred)', tiki: 'Tiki & tropicaux', fizz: 'Pétillants', creme: 'Crémeux & desserts', amer: 'Amers & apéritifs', chaud: 'Chauds' }
export const BASES = { rhum: 'Rhum', gin: 'Gin', vodka: 'Vodka', tequila: 'Tequila', whisky: 'Whisky', cognac: 'Cognac', autre: 'Autre' }
export const GOUTS = { frais: 'Frais', acide: 'Acidulé', sucre: 'Sucré', amer: 'Amer', fort: 'Corsé', fruite: 'Fruité', cremeux: 'Crémeux', petillant: 'Pétillant', herbal: 'Herbal', tropical: 'Tropical', epice: 'Épicé' }

// id | nom | base | famille | verre | ingrédients (clé:dose) | goûts | préparation
const RAW = `
mojito|Mojito|rhum|long|Tumbler haut|rhum_blanc:5 cl,citron_vert:½,sucre:2 c.s.,menthe:8 feuilles,soda:top|frais,acide,herbal,petillant|Piler menthe, citron vert et sucre, ajouter rhum et glace pilée, allonger d’eau gazeuse.
caipirinha|Caipirinha|rhum|sour|Tumbler bas|cachaca:5 cl,citron_vert:1,sucre:2 c.c.|acide,fort,frais|Piler le citron vert avec le sucre, ajouter cachaça et beaucoup de glace.
daiquiri|Daiquiri|rhum|sour|Coupe|rhum_blanc:6 cl,citron_vert:2 cl,sucre:1,5 cl|acide,frais|Shaker avec glace, filtrer dans une coupe.
hemingway|Hemingway Daiquiri|rhum|sour|Coupe|rhum_blanc:6 cl,citron_vert:2 cl,pamplemousse:1,5 cl,maraschino:1,5 cl|acide,amer,frais|Shaker, filtrer.
southside|Southside|gin|sour|Coupe|gin:6 cl,citron_vert:2 cl,sucre:1,5 cl,menthe:6 feuilles|frais,acide,herbal|Shaker avec la menthe, double filtrage.
mint_julep|Mint Julep|whisky|spiritueux|Gobelet|bourbon:6 cl,sucre:1 c.s.,menthe:8 feuilles|herbal,fort,frais|Piler la menthe avec le sucre, bourbon, glace pilée.
pina_colada|Piña Colada|rhum|tiki|Verre tiki|rhum_blanc:5 cl,coco:3 cl,ananas:9 cl|tropical,sucre,cremeux,fruite|Mixer avec glace pilée.
cuba_libre|Cuba Libre|rhum|long|Tumbler haut|rhum_ambre:5 cl,citron_vert:½,cola:top|sucre,fruite|Verre rempli de glace, rhum, jus de citron vert, cola.
dark_stormy|Dark ’n’ Stormy|rhum|long|Tumbler haut|rhum_ambre:5 cl,ginger_beer:top,citron_vert:1 cl|epice,fort,petillant|Rhum sur glace, ginger beer, citron vert.
mai_tai|Mai Tai|rhum|tiki|Tumbler bas|rhum_ambre:4 cl,rhum_blanc:2 cl,triple_sec:1,5 cl,citron_vert:3 cl,sucre:1,5 cl|tropical,acide,fruite|Shaker, glace pilée.
zombie|Zombie|rhum|tiki|Verre tiki|rhum_blanc:3 cl,rhum_ambre:3 cl,citron_vert:2 cl,ananas:3 cl,grenadine:1 cl,bitter:2 traits|tropical,fort,fruite|Shaker, glace pilée.
planteur|Planteur|rhum|tiki|Tumbler haut|rhum_ambre:5 cl,orange:6 cl,ananas:6 cl,grenadine:1 cl|tropical,fruite,sucre|Verser sur glace, remuer.
ti_punch|Ti’ Punch|rhum|sour|Tumbler bas|rhum_blanc:5 cl,citron_vert:1 rondelle,sucre:1 c.c.|fort,acide|Citron, sucre, rhum, un peu de glace.
blue_hawaiian|Blue Hawaiian|rhum|tiki|Verre tiki|rhum_blanc:3 cl,curacao_bleu:2 cl,coco:3 cl,ananas:9 cl|tropical,sucre,cremeux|Mixer avec glace.
gimlet|Gimlet|gin|sour|Coupe|gin:6 cl,citron_vert:2 cl,sucre:1,5 cl|acide,frais,fort|Shaker, filtrer.
gin_tonic|Gin Tonic|gin|long|Ballon|gin:5 cl,tonic:top,citron_vert:1 quartier|frais,amer,petillant|Gin sur glace, tonic, citron vert.
tom_collins|Tom Collins|gin|long|Tumbler haut|gin:5 cl,citron:3 cl,sucre:1,5 cl,soda:top|acide,frais,petillant|Shaker sans soda, allonger.
gin_fizz|Gin Fizz|gin|fizz|Tumbler haut|gin:5 cl,citron:3 cl,sucre:1,5 cl,soda:top|acide,frais,petillant|Shaker, allonger d’eau gazeuse.
french75|French 75|gin|fizz|Flûte|gin:3 cl,citron:1,5 cl,sucre:1 cl,prosecco:6 cl|petillant,acide,frais|Shaker gin/citron/sucre, compléter de champagne.
martini|Martini (dry)|gin|spiritueux|Verre à martini|gin:6 cl,vermouth_sec:1 cl|fort,herbal|Mélanger sur glace, filtrer.
vodka_martini|Vodka Martini|vodka|spiritueux|Verre à martini|vodka:6 cl,vermouth_sec:1 cl|fort|Mélanger sur glace, filtrer.
negroni|Negroni|gin|amer|Tumbler bas|gin:3 cl,campari:3 cl,vermouth_rouge:3 cl|amer,fort,herbal|Verser sur glace, remuer, zeste d’orange.
boulevardier|Boulevardier|whisky|amer|Tumbler bas|bourbon:4,5 cl,campari:3 cl,vermouth_rouge:3 cl|amer,fort|Mélanger sur glace.
americano|Americano|autre|amer|Tumbler haut|campari:3 cl,vermouth_rouge:3 cl,soda:top|amer,petillant,frais|Sur glace, allonger d’eau gazeuse.
spritz|Aperol Spritz|autre|fizz|Verre ballon|aperol:6 cl,prosecco:9 cl,soda:1 trait|frais,fruite,amer,petillant|Prosecco, aperol, eau gazeuse, orange.
campari_spritz|Campari Spritz|autre|fizz|Verre ballon|campari:6 cl,prosecco:9 cl,soda:1 trait|amer,petillant,frais|Prosecco, Campari, eau gazeuse.
negroni_sbagliato|Negroni Sbagliato|autre|fizz|Tumbler bas|campari:3 cl,vermouth_rouge:3 cl,prosecco:6 cl|amer,petillant,fruite|Campari et vermouth, compléter de prosecco.
old_fashioned|Old Fashioned|whisky|spiritueux|Tumbler bas|bourbon:5 cl,sucre:1 c.c.,bitter:2 traits|fort,sucre|Remuer sur glace avec sucre et bitter.
manhattan|Manhattan|whisky|spiritueux|Coupe|bourbon:5 cl,vermouth_rouge:2,5 cl,bitter:2 traits|fort,herbal,sucre|Remuer avec glace, filtrer.
whisky_sour|Whiskey Sour|whisky|sour|Tumbler bas|bourbon:5 cl,citron:3 cl,sucre:1,5 cl,oeuf:1|acide,fort,cremeux|Shaker (sec puis glace), filtrer.
new_york_sour|New York Sour|whisky|sour|Tumbler bas|bourbon:5 cl,citron:3 cl,sucre:1,5 cl,vin_rouge:1,5 cl|acide,fort,fruite|Shaker, filtrer, float de vin rouge.
rusty_nail|Rusty Nail|whisky|spiritueux|Tumbler bas|whisky:5 cl,benedictine:2 cl|fort,sucre,herbal|Sur glace, remuer.
godfather|Godfather|whisky|spiritueux|Tumbler bas|whisky:5 cl,amaretto:2 cl|fort,sucre|Sur glace, remuer.
penicillin|Penicillin|whisky|sour|Tumbler bas|whisky:5 cl,citron:2,5 cl,miel:2 cl|acide,epice,fort|Shaker, filtrer sur glace.
paper_plane|Paper Plane|whisky|amer|Coupe|bourbon:2,5 cl,aperol:2,5 cl,fernet:2,5 cl,citron:2,5 cl|amer,acide|Shaker, filtrer.
sazerac|Sazerac|whisky|spiritueux|Tumbler bas|whisky:5 cl,sucre:1 c.c.,pastis:rinçage,bitter:3 traits|fort,herbal|Rincer le verre, remuer le reste, filtrer.
vieux_carre|Vieux Carré|whisky|spiritueux|Tumbler bas|whisky:2 cl,cognac:2 cl,vermouth_rouge:2 cl,benedictine:1 cl,bitter:2 traits|fort,herbal|Remuer sur glace.
whisky_highball|Highball|whisky|long|Tumbler haut|whisky:5 cl,soda:top|frais,petillant,fort|Sur glace, allonger.
irish_coffee|Irish Coffee|whisky|chaud|Verre à pied|whisky:4 cl,cafe:12 cl,sucre:1 c.c.,creme:float|chaud,cremeux,fort|Café chaud sucré, whisky, crème fouettée.
sidecar|Sidecar|cognac|sour|Coupe|cognac:5 cl,triple_sec:2 cl,citron:2 cl|acide,fort,fruite|Shaker, filtrer.
brandy_alexander|Brandy Alexander|cognac|creme|Coupe|cognac:3 cl,creme:3 cl,liqueur_menthe:3 cl|cremeux,sucre|Shaker, filtrer.
french_connection|French Connection|cognac|spiritueux|Tumbler bas|cognac:4 cl,amaretto:2 cl|fort,sucre|Sur glace.
stinger|Stinger|cognac|spiritueux|Coupe|cognac:5 cl,liqueur_menthe:2 cl|fort,herbal,frais|Remuer, filtrer.
margarita|Margarita|tequila|sour|Coupe givrée|tequila:5 cl,triple_sec:2 cl,citron_vert:2 cl|acide,frais,fort|Shaker, filtrer, bord salé.
tequila_sunrise|Tequila Sunrise|tequila|long|Tumbler haut|tequila:4,5 cl,orange:9 cl,grenadine:1,5 cl|fruite,sucre,tropical|Tequila et jus d’orange, grenadine au fond.
paloma|Paloma|tequila|long|Tumbler haut|tequila:5 cl,pamplemousse:6 cl,citron_vert:1 cl,soda:top|frais,acide,petillant|Sur glace, allonger.
tommys|Tommy’s Margarita|tequila|sour|Tumbler bas|tequila:6 cl,citron_vert:3 cl,sucre:1,5 cl|acide,frais|Shaker, filtrer sur glace.
cosmopolitan|Cosmopolitan|vodka|sour|Verre à martini|vodka:4 cl,triple_sec:1,5 cl,citron_vert:1,5 cl,canneberge:3 cl|fruite,acide,frais|Shaker, filtrer.
moscow_mule|Moscow Mule|vodka|long|Mug cuivre|vodka:5 cl,ginger_beer:top,citron_vert:1,5 cl|epice,frais,petillant|Sur glace, ginger beer.
bloody_mary|Bloody Mary|vodka|long|Tumbler haut|vodka:4,5 cl,tomate:9 cl,citron:1,5 cl,sauce:à votre goût,sel:1 pincée|epice,fort|Rouler les ingrédients sur glace.
screwdriver|Screwdriver|vodka|long|Tumbler haut|vodka:5 cl,orange:12 cl|fruite,frais|Sur glace.
sex_on_beach|Sex on the Beach|vodka|long|Tumbler haut|vodka:4 cl,peche:2 cl,orange:4 cl,canneberge:4 cl|fruite,sucre,tropical|Shaker, glace.
sea_breeze|Sea Breeze|vodka|long|Tumbler haut|vodka:4 cl,canneberge:12 cl,pamplemousse:3 cl|fruite,acide,frais|Sur glace.
white_russian|White Russian|vodka|creme|Tumbler bas|vodka:5 cl,kahlua:2 cl,creme:3 cl|cremeux,sucre|Sur glace, crème en float.
black_russian|Black Russian|vodka|spiritueux|Tumbler bas|vodka:5 cl,kahlua:2 cl|fort,sucre|Sur glace.
espresso_martini|Espresso Martini|vodka|creme|Verre à martini|vodka:4 cl,kahlua:2 cl,cafe:3 cl,sucre:1 c.c.|fort,sucre,amer|Shaker énergique, filtrer.
lemon_drop|Lemon Drop|vodka|sour|Verre à martini|vodka:5 cl,triple_sec:2 cl,citron:2 cl,sucre:1 cl|acide,frais|Shaker, bord sucré.
kamikaze|Kamikaze|vodka|sour|Verre à shot|vodka:3 cl,triple_sec:3 cl,citron_vert:3 cl|acide,fort|Shaker, filtrer.
cape_codder|Cape Codder|vodka|long|Tumbler haut|vodka:5 cl,canneberge:12 cl,citron_vert:1 quartier|fruite,acide|Sur glace.
vodka_tonic|Vodka Tonic|vodka|long|Tumbler haut|vodka:5 cl,tonic:top,citron_vert:1 quartier|frais,amer,petillant|Sur glace.
harvey|Harvey Wallbanger|vodka|long|Tumbler haut|vodka:4 cl,orange:12 cl,galliano:1,5 cl|fruite,herbal|Sur glace, galliano en float.
kir|Kir|autre|fizz|Verre à vin|vin_blanc:12 cl,creme_cassis:2 cl|fruite,sucre,frais|Cassis puis vin blanc.
kir_royal|Kir Royal|autre|fizz|Flûte|prosecco:12 cl,creme_cassis:2 cl|fruite,petillant,sucre|Cassis puis champagne.
mimosa|Mimosa|autre|fizz|Flûte|prosecco:7,5 cl,orange:7,5 cl|fruite,petillant,frais|Jus d’orange puis champagne.
bellini|Bellini|autre|fizz|Flûte|prosecco:10 cl,peche:5 cl|fruite,petillant,sucre|Purée de pêche, prosecco.
hugo|Hugo|autre|fizz|Verre ballon|prosecco:9 cl,liqueur_sureau:4 cl,menthe:6 feuilles,soda:top|frais,herbal,petillant|Sur glace avec menthe.
aperol_gin|Gin Basil Smash|gin|sour|Tumbler bas|gin:6 cl,citron:2 cl,sucre:1,5 cl,basilic:10 feuilles|herbal,acide,frais|Piler le basilic, shaker, double filtrage.
bramble|Bramble|gin|sour|Tumbler bas|gin:5 cl,citron:2,5 cl,sucre:1,5 cl,creme_cassis:1,5 cl|fruite,acide|Sur glace pilée, cassis en float.
last_word|The Last Word|gin|sour|Coupe|gin:2 cl,chartreuse:2 cl,maraschino:2 cl,citron_vert:2 cl|herbal,acide,fort|Shaker, filtrer.
aviation|Aviation|gin|sour|Coupe|gin:5 cl,maraschino:1,5 cl,citron:1,5 cl|acide,herbal|Shaker, filtrer.
white_lady|White Lady|gin|sour|Coupe|gin:4 cl,triple_sec:2 cl,citron:2 cl,oeuf:1|acide,cremeux,frais|Shaker (sec puis glace).
clover_club|Clover Club|gin|sour|Coupe|gin:5 cl,citron:2 cl,framboise:4,sucre:1,5 cl,oeuf:1|fruite,acide,cremeux|Shaker, double filtrage.
bees_knees|Bee’s Knees|gin|sour|Coupe|gin:6 cl,citron:2 cl,miel:2 cl|acide,sucre|Shaker, filtrer.
gin_basil|Gin Cucumber|gin|long|Tumbler haut|gin:5 cl,concombre:4 rondelles,citron_vert:2 cl,tonic:top|frais,herbal|Piler concombre, gin, tonic.
singapore_sling|Singapore Sling|gin|tiki|Tumbler haut|gin:3 cl,benedictine:1 cl,ananas:12 cl,citron_vert:1,5 cl,grenadine:1 cl|tropical,fruite|Shaker, allonger.
pisco_sour|Pisco Sour|autre|sour|Coupe|pisco:6 cl,citron_vert:3 cl,sucre:2 cl,oeuf:1,bitter:3 gouttes|acide,cremeux,frais|Shaker (sec puis glace).
amaretto_sour|Amaretto Sour|autre|sour|Tumbler bas|amaretto:5 cl,citron:3 cl,oeuf:1|sucre,acide,cremeux|Shaker, filtrer.
mudslide|Mudslide|vodka|creme|Tumbler bas|vodka:3 cl,kahlua:3 cl,baileys:3 cl,creme:3 cl|cremeux,sucre|Shaker, sur glace.
b52|B-52|autre|creme|Verre à shot|kahlua:2 cl,baileys:2 cl,triple_sec:2 cl|cremeux,sucre,fort|Verser en couches.
grasshopper|Grasshopper|autre|creme|Coupe|liqueur_menthe:3 cl,creme:3 cl,baileys:3 cl|cremeux,herbal,sucre|Shaker, filtrer.
rob_roy|Rob Roy|whisky|spiritueux|Coupe|whisky:5 cl,vermouth_rouge:2,5 cl,bitter:2 traits|fort,herbal|Remuer, filtrer.
americano_gin|Gin Sour|gin|sour|Tumbler bas|gin:5 cl,citron:3 cl,sucre:1,5 cl,oeuf:1|acide,cremeux|Shaker, filtrer.
sangria|Sangria|autre|long|Pichet|vin_rouge:12 cl,orange:3 cl,citron:1,5 cl,sucre:1 c.s.,soda:top|fruite,frais,sucre|Macérer les fruits avec le vin, servir frais.
mulled|Vin chaud|autre|chaud|Tasse|vin_rouge:15 cl,orange:2 tranches,sucre:1 c.s.|chaud,epice,sucre|Chauffer sans bouillir avec épices.
cuba_pinacolada|Rum Punch|rhum|tiki|Tumbler haut|rhum_ambre:4 cl,rhum_blanc:2 cl,orange:6 cl,ananas:6 cl,grenadine:1 cl|tropical,fruite,sucre|Shaker, glace.
margarita_frozen|Margarita fraise|tequila|tiki|Coupe|tequila:5 cl,triple_sec:2 cl,citron_vert:2 cl,fraise:5|fruite,acide,frais|Mixer avec glace.
`

function parseIng(s) {
  // les doses peuvent contenir une virgule décimale (« 1,5 cl ») : on découpe sur « ,clé: »
  var out = [], re = /(?:^|,)([a-z_]+):/g, m, pos = [], keys = []
  while ((m = re.exec(s)) !== null) { pos.push(m.index + (m[0].charAt(0) === ',' ? 1 : 0)); keys.push(m[1]) }
  for (var i = 0; i < keys.length; i++) {
    var fin = i + 1 < keys.length ? pos[i + 1] - 1 : s.length
    out.push({ k: keys[i], dose: s.slice(pos[i] + keys[i].length + 1, fin).trim() })
  }
  return out
}

export const COCKTAILS = RAW.trim().split('\n').map(function(l) {
  var p = l.split('|')
  var ings = parseIng(p[5]).filter(function(i) { return ING[i.k] })
  return { id: p[0], nom: p[1], base: p[2], famille: p[3], verre: p[4], ings: ings, gouts: p[6].split(','), prepa: p[7] }
})
export const PAR_ID = {}
COCKTAILS.forEach(function(c) { PAR_ID[c.id] = c })

// --- Similarité ---------------------------------------------------------------
function poids(k) {
  var i = ING[k]
  if (!i) return 0
  if (i.alcool) return 3
  if (k === 'sucre' || k === 'soda' || k === 'bitter') return 0.5
  return 1
}
export function similarite(a, b) {
  var ka = {}, kb = {}
  a.ings.forEach(function(i) { ka[i.k] = 1 }); b.ings.forEach(function(i) { kb[i.k] = 1 })
  var inter = 0, union = 0, all = Object.keys(Object.assign({}, ka, kb))
  all.forEach(function(k) {
    var w = poids(k)
    union += w
    if (ka[k] && kb[k]) inter += w
  })
  var jac = union ? inter / union : 0
  var gi = a.gouts.filter(function(g) { return b.gouts.indexOf(g) >= 0 }).length
  var gu = new Set(a.gouts.concat(b.gouts)).size
  var gt = gu ? gi / gu : 0
  var s = 0.5 * jac + 0.3 * gt + (a.famille === b.famille ? 0.12 : 0) + (a.base === b.base ? 0.08 : 0)
  return Math.round(Math.min(1, s) * 100)
}
export function similaires(c, n) {
  return COCKTAILS.filter(function(x) { return x.id !== c.id })
    .map(function(x) { return { c: x, s: similarite(c, x) } })
    .sort(function(x, y) { return y.s - x.s })
    .slice(0, n || 8)
}

// --- Stock ---------------------------------------------------------------------
function norm(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}
// noms[] = articles du stock (+ vins effervescents/blancs/rouges de la cave) -> ensemble des clés d'alcool disponibles
export function alcoolsDispo(noms) {
  var dispo = {}
  var t = noms.map(norm)
  Object.keys(ING).forEach(function(k) {
    var i = ING[k]
    if (!i.alcool) return
    var re = new RegExp(i.alias.source.normalize('NFD').replace(/[̀-ͯ]/g, ''), 'i')
    if (t.some(function(n) { return re.test(n) })) dispo[k] = true
  })
  return dispo
}
export function manquants(c, dispo) {
  return c.ings.filter(function(i) { return ING[i.k].alcool && !dispo[i.k] }).map(function(i) { return i.k })
}
