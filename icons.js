// Rozpoznávání položek -> ikonka (emoji).
// Klíčová slova jsou bez diakritiky a malými písmeny; porovnává se začátek slova.
// Slovo začínající "=" musí odpovídat přesně (pro krátká slova jako "med").
// Pořadí je důležité: dřív uvedená pravidla mají přednost.
const ICON_RULES = [
  ['🧽', ['houbick', 'jar', 'saponat', 'aviv', 'praci', 'prasek', 'cistic', 'savo', 'domestos', 'hadr', 'uterk']],
  ['🪥', ['kartacek', 'zubn', 'nit']],
  ['🧻', ['toaletn', 'papir', 'ubrous', 'kapesnik']],
  ['🧼', ['mydl', 'sampon', 'sprchov', 'gel', 'kondicion']],
  ['🧴', ['krem', 'deodor', '=deo', 'oplach', 'telove', 'oleje na']],
  ['🗑️', ['pytl', 'sacky na odpad']],
  ['💊', ['=lek', 'leky', 'paralen', 'ibalgin', 'ibuprofen', 'vitamin', 'naplast', 'kapky']],
  ['🔋', ['bateri']],
  ['💡', ['zarovk']],
  ['👶', ['plenk', 'pleny', 'detsk', 'kojenec', 'priesnic']],
  ['🐶', ['granul', '=pes', 'psi', 'pro psa', 'pamlsk']],
  ['🐱', ['kocic', 'kockolit', 'stelivo']],
  ['🌸', ['kvetin', 'kytic', 'kvetina']],

  ['🥃', ['vodk', '=rum', 'whisk', '=gin', 'slivovic', 'becherovk', 'liker', 'alkohol', 'tuzemak', 'fernet']],
  ['🍷', ['=vino', 'vina', 'prosecc', 'sekt', 'sampan']],
  ['🍺', ['piv', 'lezak', 'plzen', 'radler']],
  ['☕', ['kav', 'kafe', 'espress', 'kapucin', 'cappucc']],
  ['🍵', ['caj']],
  ['🧃', ['dzus', 'limonad', 'kofol', 'cola', 'sirup', 'napoj', 'fanta', 'sprite', 'tonic', 'mosty']],
  ['💧', ['=voda', 'vody', 'vodu', 'mineralk', 'sodovk', 'perliv', 'neperliv', 'mattoni', 'magnesia']],

  ['🥛', ['mlek', 'mlic', 'mleko', 'smetan', 'podmasl', 'kefir', 'acidofil', 'slehack']],
  ['🧀', ['syr', 'eidam', 'gouda', 'mozzarel', 'parmaz', 'parmez', 'niva', 'hermelin', 'cottage', 'tvaruz', 'ricott', 'mascarpon', 'cheddar', 'brynz', 'lucin', 'philadelph', 'gervais']],
  ['🧈', ['masl', 'margarin', '=rama', 'perla', 'flora']],
  ['🥚', ['vejc', 'vajic', 'vajec']],
  ['🥣', ['jogurt', 'musli', 'cerealie', 'lupinky', 'ovesn', 'vlocky', 'kase', 'tvaroh', 'puding']],

  ['🥐', ['rohlik', 'croissant', 'kroasan', 'housk', 'loupak', 'bagel', 'vanocka']],
  ['🍞', ['chleb', 'chleba', 'toust', 'baget', 'peciv', 'veka', 'dalamank', 'kaiser']],
  ['🍰', ['dort', 'zakusk', 'kolac', 'buchta', 'buchty', 'babovk', 'muffin', 'strudl', 'zavin', 'kobliha', 'koblih', 'donut', 'cukrov']],
  ['🧇', ['palacin', 'vafl', 'livanec', 'livance']],

  ['🍎', ['jablk', 'jablic', 'jablek']],
  ['🍌', ['banan']],
  ['🍊', ['pomeranc', 'mandarin', 'klementin', 'grep']],
  ['🍋', ['citron', 'limet']],
  ['🍐', ['hrusk', 'hrusek']],
  ['🍇', ['hrozn']],
  ['🍓', ['jahod']],
  ['🍒', ['tresn', 'tresen', 'visn', 'visen']],
  ['🍑', ['broskv', 'merunk', 'nektarin']],
  ['🍍', ['ananas']],
  ['🥝', ['kiwi']],
  ['🍉', ['meloun']],
  ['🫐', ['boruvk', 'malin', 'ostruzin', 'rybiz', 'brusink']],
  ['🥥', ['kokos']],
  ['🥑', ['avokad']],

  ['🍅', ['rajc', 'rajat', 'kecup', 'protlak', 'passat']],
  ['🥒', ['okurk', 'okurek', 'cuket']],
  ['🥕', ['mrkev', 'mrkve', 'mrkvi', 'petrzel', 'celer', 'pastink']],
  ['🥔', ['brambor', 'hranolk', 'chips', 'lupinek']],
  ['🧅', ['cibul', 'por', 'pazitk', 'salotk']],
  ['🧄', ['cesnek', 'cesnak', 'cesneku']],
  ['🥦', ['brokolic', 'kvetak', 'kedluben', 'rusicka']],
  ['🥬', ['salat', 'zeli', 'spenat', 'kapust', 'rukol', 'ledovy', 'polnicek']],
  ['🫑', ['paprik']],
  ['🌶️', ['chilli', 'chili', 'feferonk', 'jalapen']],
  ['🌽', ['kukuric']],
  ['🍄', ['houb', 'zampion', 'hrib', 'hliv']],
  ['🍆', ['lilek', 'lilky']],
  ['🫘', ['fazol', 'cocka', 'cocku', 'hrach', 'hrasek', 'cizrn', 'sojov']],

  ['🍗', ['kure', 'kurec', 'kureci', 'krut', 'krocan', 'stehn', 'kridel', 'kachn', 'husa', 'husi', 'drubez']],
  ['🥓', ['slanin', 'sunk', 'salam', 'parek', 'park', 'klobas', 'spekac', 'uzen', 'uzene', 'vurt', 'prosciut', 'chorizo', 'jitrnic', 'jelit', 'pastik', 'pastet']],
  ['🥩', ['maso', 'masa', 'hovez', 'veprov', 'vepr', 'steak', 'rizek', 'rizky', 'krkovic', 'kotlet', 'mlete', 'mleteho', 'svickov', 'zebir', 'jehnec', 'telec', 'kralik']],
  ['🐟', ['ryb', 'losos', 'tunak', 'sardin', 'makrel', 'pstruh', 'kapr', 'treska', 'pangas', 'krevet', 'sled', 'surimi']],

  ['🍝', ['testovin', 'spaget', 'spaghet', 'penne', 'nudl', 'fusill', 'lasagn', 'makaron', 'kolinka', 'vrete']],
  ['🍚', ['ryze', 'ryzi', 'rizot', 'kuskus', 'bulgur', 'quinoa', 'jahl']],
  ['🌾', ['mouk', 'krupic', 'drozd', 'kvasnic', 'prasek do', 'strouhank']],
  ['🫒', ['olej', 'oliv', 'ocet', 'octa']],
  ['🧂', ['=sul', 'soli', 'pepr', 'koreni', 'koren', 'majoran', 'skorice', 'kmin', 'oregan', 'bazalk', 'vegeta', 'bujon', 'kari', 'curry']],
  ['🍯', ['=med', 'medu', 'dzem', 'marmelad', 'povidl', 'nutell']],
  ['🍬', ['cukr', 'bonbon', 'sladkost', 'gumov', 'lizat', 'lentilk', 'marcipan']],
  ['🍫', ['cokolad', 'tycink', 'kakao', 'pralink', 'kinder', 'milka', 'mila']],
  ['🍪', ['susenk', 'oplatk', 'keks', 'piskot', 'pernik', 'tatranka', 'horalk', 'bebe']],
  ['🍦', ['zmrzlin', 'nanuk', 'kornout']],
  ['🥜', ['orech', 'arasid', 'mandl', 'kesu', 'pistac', 'semin', 'slunecnic', 'rozinky', 'datle', 'susene']],
  ['🥨', ['preclik', 'tycinky', 'krekr', 'slane']],
  ['🍿', ['popcorn']],
  ['🍕', ['pizz']],
  ['🍜', ['instant', 'polevk', 'ramen', 'vyvar']],
  ['🥫', ['konzerv', 'plechovk', 'omack', 'majonez', 'horcic', 'tatarsk', 'dresink', 'pesto', 'sterilovan']],
  ['🧊', ['=led', 'ledu', 'mrazen']],
];

const DEFAULT_ICON = '🛒';

function normalizeText(s) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
}

function iconFor(name) {
  const norm = normalizeText(name);
  if (!norm) return DEFAULT_ICON;
  const words = norm.split(/[^a-z0-9]+/).filter(Boolean);
  // 1) víceslovné výrazy (např. "pro psa") hledáme v celém textu
  for (const [icon, keys] of ICON_RULES) {
    for (const k of keys) if (k.includes(' ') && norm.includes(k)) return icon;
  }
  // 2) slova zleva doprava – první rozpoznané slovo vyhrává
  for (const w of words) {
    for (const [icon, keys] of ICON_RULES) {
      for (const k of keys) {
        if (k.includes(' ')) continue;
        if (k[0] === '=' ? w === k.slice(1) : w.startsWith(k)) return icon;
      }
    }
  }
  return DEFAULT_ICON;
}
