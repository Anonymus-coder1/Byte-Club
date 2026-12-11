const body = document.body;
const langBtn = document.getElementById('langBtn');
const themeBtn = document.getElementById('themeBtn');

function currentLang() {
  return body.getAttribute('data-lang') === 'fr' ? 'fr' : 'en';
}

function applyLang(lang) {
  body.setAttribute('data-lang', lang);
  langBtn.textContent = lang === 'en' ? 'FR' : 'EN';
  localStorage.setItem('byteclub-lang', lang);
  updatePlaceholder();
  renderSuggestions();
}

function applyTheme(theme) {
  body.setAttribute('data-theme', theme);
  themeBtn.textContent = theme === 'light' ? '🌙' : '☀️';
  localStorage.setItem('byteclub-theme', theme);
}

langBtn.addEventListener('click', () => applyLang(currentLang() === 'en' ? 'fr' : 'en'));
themeBtn.addEventListener('click', () => applyTheme(body.getAttribute('data-theme') === 'light' ? 'dark' : 'light'));

/* ---------- Q&A bot: a simple keyword-matching algorithm ---------- */

const knowledge = [
  {
    // Kernel corn: the food kind of kernel
    keywords: { en: ["kernel corn", "corn kernel", "kernel of corn", "corn", "popcorn"], fr: ["kernel corn", "grain de mais", "epi de mais", "popcorn", "pop corn", "corn"] },
    answer: {
      en: "A kernel of corn is one single grain (a seed) on a corn cob 🌽 Heat it up and the water inside turns to steam, the shell bursts and it pops into popcorn 🍿 The word \"kernel\" simply means \"the seed or core inside something\" - and that's the exact idea behind a phone kernel!",
      fr: "Un kernel de maïs, c'est un seul grain (une graine) sur un épi de maïs 🌽 Quand on le chauffe, l'eau à l'intérieur devient de la vapeur, l'enveloppe éclate et ça fait du popcorn 🍿 Le mot \"kernel\" veut juste dire \"la graine ou le noyau à l'intérieur de quelque chose\" - et c'est exactement l'idée du kernel d'un téléphone !"
    }
  },
  {
    // Link between a corn kernel and a phone kernel
    keywords: { en: ["link", "connection", "connected", "relation", "related", "same word", "same name", "why is it called", "why called", "why is it named", "in common", "corn"], fr: ["lien", "rapport", "relation", "connexion", "meme mot", "meme nom", "pourquoi s appelle", "pourquoi ca s appelle", "en commun", "corn"] },
    require: { en: ["kernel"], fr: ["kernel", "noyau"] },
    answer: {
      en: "The link is the word itself! 🔗 \"Kernel\" comes from the Old English \"cyrnel\", meaning \"little seed\" (it's related to the word \"corn\"). A corn kernel is the hard seed at the heart of the cob. A phone kernel is the core at the heart of the operating system: it talks to the hardware (CPU, RAM, battery...) and everything else grows around it. Same idea: the small essential center 🌽📱",
      fr: "Le lien, c'est le mot lui-même ! 🔗 \"Kernel\" vient du vieil anglais \"cyrnel\", qui veut dire \"petite graine\" (c'est de la même famille que \"corn\"). Un kernel de maïs est la graine dure au cœur de l'épi. Le kernel d'un téléphone est le noyau au cœur du système : il parle au matériel (CPU, RAM, batterie...) et tout le reste se construit autour. Même idée : le petit centre essentiel 🌽📱"
    }
  },
  {
    // How was Verity created
    keywords: {
      en: ["how were you", "were you created", "were you made", "were you built", "created you", "create you", "made you", "make you", "built you", "build you", "programmed you", "coded you", "wrote you", "developed you", "invented you", "your creator", "your maker", "your developer", "your programmer", "your author", "who made this site", "who created this site", "who built this site", "how was verity", "verity created", "verity made", "verity built", "where do you come from", "who are you made by"],
      fr: ["comment as tu ete cree", "comment tu as ete cree", "tu as ete cree", "tu as ete fait", "qui t a cree", "qui t a fait", "qui t a programme", "qui t a code", "ton createur", "ton developpeur", "ton programmeur", "qui a cree ce site", "qui a fait ce site", "comment verity", "verity a ete", "d ou viens tu", "d ou tu viens", "comment es tu fait", "comment tu fonctionnes ou"]
    },
    answer: { en: "What do you want from me gng?🫩🥀💔", fr: "What do you want from me gng?🫩🥀💔" }
  },
  {
    keywords: { en: ["cpu", "processor", "brain", "think", "chip"], fr: ["cpu", "processeur", "cerveau", "reflechit", "puce"] },
    answer: {
      en: "The processor (CPU) reads and runs instructions very fast, like a chef following recipes one step at a time.",
      fr: "Le processeur (CPU) lit et exécute des instructions très vite, comme un chef qui suit des recettes étape par étape."
    }
  },
  {
    keywords: { en: ["ram", "memory", "temporary"], fr: ["ram", "memoire", "temporaire"] },
    answer: {
      en: "RAM is temporary memory used while apps run. It's like a desk: you spread things out to work, then it's cleared when the phone turns off.",
      fr: "La RAM est une mémoire temporaire utilisée pendant que les applis tournent. C'est comme un bureau : tu étales tes affaires, puis tout est effacé quand le téléphone s'éteint."
    }
  },
  {
    keywords: { en: ["storage", "flash", "files", "photos", "space"], fr: ["stockage", "fichiers", "photos", "espace"] },
    answer: {
      en: "Storage keeps your photos, apps and files saved permanently, like a filing cabinet that doesn't forget.",
      fr: "Le stockage garde tes photos, applis et fichiers enregistrés en permanence, comme une armoire qui n'oublie rien."
    }
  },
  {
    keywords: { en: ["battery", "charge", "charging", "power"], fr: ["batterie", "charge", "recharge", "energie"] },
    answer: {
      en: "The battery stores energy, like a fuel tank. Charging fills it back up; using the phone burns through it.",
      fr: "La batterie stocke de l'énergie, comme un réservoir. La recharge le remplit, l'utilisation du téléphone le vide."
    }
  },
  {
    keywords: { en: ["wifi", "wi-fi", "internet", "network", "data", "mobile data"], fr: ["wifi", "internet", "reseau", "donnees"] },
    answer: {
      en: "Wi-Fi and mobile data send information through invisible radio waves, like an invisible postal service.",
      fr: "Le Wi-Fi et les données mobiles envoient des informations par ondes radio invisibles, comme un service postal invisible."
    }
  },
  {
    keywords: { en: ["os", "operating system", "android", "ios", "software"], fr: ["systeme", "exploitation", "android", "logiciel"] },
    answer: {
      en: "The operating system (like Android) manages everything so apps work together, like a conductor directing an orchestra.",
      fr: "Le système d'exploitation (comme Android) gère tout pour que les applis fonctionnent ensemble, comme un chef d'orchestre."
    }
  },
  {
    keywords: { en: ["hot", "heat", "warm", "overheating"], fr: ["chaud", "chauffe", "surchauffe"] },
    answer: {
      en: "A phone gets warm when the processor works hard, exactly like a muscle warming up during exercise.",
      fr: "Un téléphone chauffe quand le processeur travaille dur, comme un muscle qui chauffe à l'effort."
    }
  },
  {
    keywords: { en: ["screen", "touch", "touchscreen", "display"], fr: ["ecran", "tactile", "affichage"] },
    answer: {
      en: "A touchscreen senses the tiny electrical charge in your finger, like a grid that feels where you tap.",
      fr: "Un écran tactile détecte la petite charge électrique de ton doigt, comme une grille qui sent où tu appuies."
    }
  },
  {
    keywords: { en: ["gps", "location", "position", "map"], fr: ["gps", "localisation", "position", "carte"] },
    answer: {
      en: "GPS uses satellites like lighthouses in the sky: the phone measures distances to several of them to find your position.",
      fr: "Le GPS utilise des satellites comme des phares dans le ciel : le téléphone mesure la distance à plusieurs d'entre eux pour trouver ta position."
    }
  },
  {
    keywords: { en: ["app", "apps", "application"], fr: ["appli", "application", "applis"] },
    answer: {
      en: "Apps are like tools in a toolbox: each one is built for a specific job (messaging, photos, games...).",
      fr: "Les applis sont comme des outils dans une boîte à outils : chacune est faite pour une tâche précise (messages, photos, jeux...)."
    }
  },
  {
    keywords: { en: ["update", "reboot", "restart"], fr: ["mise a jour", "redemarrer", "reboot"] },
    answer: {
      en: "Restarting clears temporary memory and lets updates finish installing, a bit like tidying a desk before starting fresh.",
      fr: "Redémarrer vide la mémoire temporaire et permet aux mises à jour de s'installer, un peu comme ranger un bureau avant de repartir à zéro."
    }
  },
  {
    keywords: { en: ["camera", "photo", "picture", "lens"], fr: ["camera", "appareil photo", "photo", "objectif"] },
    answer: {
      en: "The camera's sensor turns light into a grid of numbers, like an eye that writes down everything it sees.",
      fr: "Le capteur de l'appareil photo transforme la lumière en une grille de chiffres, comme un œil qui note tout ce qu'il voit."
    }
  },
  {
    keywords: { en: ["bluetooth"], fr: ["bluetooth"] },
    answer: {
      en: "Bluetooth is a short-range radio link between two nearby devices, like whispering directly to a friend instead of mailing a letter.",
      fr: "Le Bluetooth est une liaison radio courte distance entre deux appareils proches, comme chuchoter à un ami au lieu de lui envoyer une lettre."
    }
  },
  {
    keywords: { en: ["sim", "sim card", "carrier", "phone number"], fr: ["sim", "carte sim", "operateur", "numero"] },
    answer: {
      en: "The SIM card identifies your phone number to the network, like an ID card your phone shows to the carrier.",
      fr: "La carte SIM identifie ton numéro auprès du réseau, comme une carte d'identité que le téléphone montre à l'opérateur."
    }
  },
  {
    keywords: { en: ["notification", "notifications", "alert"], fr: ["notification", "notifications", "alerte"] },
    answer: {
      en: "Apps send small signals through the system to get your attention, like a tap on the shoulder.",
      fr: "Les applis envoient de petits signaux au système pour attirer ton attention, comme une petite tape sur l'épaule."
    }
  },
  {
    keywords: { en: ["fingerprint", "face unlock", "biometric", "unlock"], fr: ["empreinte", "deverrouillage", "visage", "biometrique"] },
    answer: {
      en: "A fingerprint or face sensor reads your unique pattern and compares it to a saved copy, like a lock that only recognizes your key.",
      fr: "Un capteur d'empreinte ou de visage lit un motif unique et le compare à une copie enregistrée, comme une serrure qui ne reconnaît que ta clé."
    }
  },
  {
    keywords: { en: ["nfc", "contactless", "tap to pay", "payment"], fr: ["nfc", "sans contact", "paiement"] },
    answer: {
      en: "NFC exchanges a tiny bit of data when two devices almost touch, which is how tap-to-pay works.",
      fr: "La NFC échange un petit bout de donnée quand deux appareils se touchent presque, c'est comme ça que marche le paiement sans contact."
    }
  },
  {
    keywords: { en: ["5g", "4g", "lte", "mobile network"], fr: ["5g", "4g", "reseau mobile"] },
    answer: {
      en: "4G and 5G are generations of mobile networks, each one faster, like upgrading from a country road to a highway.",
      fr: "La 4G et la 5G sont des générations de réseaux mobiles, chacune plus rapide, comme passer d'une route de campagne à une autoroute."
    }
  },
  {
    keywords: { en: ["airplane mode", "flight mode"], fr: ["mode avion"] },
    answer: {
      en: "Airplane mode turns off every radio (Wi-Fi, Bluetooth, mobile network) at once, like closing every door that sends or receives signals.",
      fr: "Le mode avion coupe toutes les ondes (Wi-Fi, Bluetooth, réseau mobile) d'un coup, comme fermer toutes les portes qui envoient ou reçoivent des signaux."
    }
  },
  {
    keywords: { en: ["speaker", "microphone", "sound", "volume"], fr: ["haut-parleur", "microphone", "son", "volume"] },
    answer: {
      en: "A speaker shakes a tiny membrane to push air and make sound; a microphone does the opposite, turning air vibrations into data.",
      fr: "Un haut-parleur fait vibrer une petite membrane pour pousser l'air et créer du son ; un micro fait l'inverse, il transforme les vibrations de l'air en données."
    }
  },
  {
    keywords: { en: ["slow", "slowdown", "lag", "laggy"], fr: ["lent", "ralenti", "lag"] },
    answer: {
      en: "A phone slows down as storage and memory fill up and updates ask more from the same hardware, like a desk getting more cluttered over time.",
      fr: "Un téléphone ralentit quand le stockage et la mémoire se remplissent, et que les mises à jour demandent plus au même matériel, comme un bureau qui s'encombre avec le temps."
    }
  },
  {
    keywords: { en: ["cloud", "backup", "sync"], fr: ["cloud", "sauvegarde", "synchronisation"] },
    answer: {
      en: "The cloud copies your data to a server far away over the internet, like a storage locker you can reach from anywhere.",
      fr: "Le cloud copie tes données sur un serveur distant via internet, comme un box de stockage accessible de partout."
    }
  },
  {
    keywords: { en: ["vibrate", "vibration"], fr: ["vibreur", "vibration"] },
    answer: {
      en: "A tiny unbalanced motor spins very fast inside the phone to shake it, alerting you without making any sound.",
      fr: "Un petit moteur déséquilibré tourne très vite dans le téléphone pour le faire vibrer, pour t'alerter sans faire de bruit."
    }
  },
  {
    keywords: { en: ["kernel"], fr: ["kernel", "noyau"] },
    answer: {
      en: "The kernel is the core part of the operating system: it talks directly to the hardware (processor, screen, battery...) so every app can use it safely, like a translator standing between the software and the physical parts of the phone.",
      fr: "Le kernel (noyau) est la partie centrale du système d'exploitation : il parle directement au matériel (processeur, écran, batterie...) pour que chaque appli puisse l'utiliser en sécurité, comme un traducteur entre les logiciels et les pièces physiques du téléphone."
    }
  },
  {
    keywords: { en: ["transistor"], fr: ["transistor"] },
    answer: {
      en: "A transistor is a tiny electronic switch that turns a small signal on or off. Billions of them packed together make up the processor, like countless tiny light switches wired together to do a huge job.",
      fr: "Un transistor est un minuscule interrupteur électronique qui allume ou coupe un petit signal. Des milliards d'entre eux assemblés forment le processeur, comme d'innombrables petits interrupteurs reliés pour accomplir une tâche énorme."
    }
  },
  {
    keywords: { en: ["motherboard", "circuit board"], fr: ["carte mere", "circuit imprime"] },
    answer: {
      en: "The motherboard is the big circuit board that every other part plugs into and communicates through, like a city's road network connecting every building together.",
      fr: "La carte mère est le grand circuit imprimé auquel chaque autre pièce est reliée pour communiquer, comme un réseau routier qui relie tous les bâtiments d'une ville."
    }
  },
  {
    keywords: { en: ["gpu", "graphics", "graphics card"], fr: ["gpu", "carte graphique", "graphismes"] },
    answer: {
      en: "The GPU specializes in drawing images and games very fast by splitting the work into thousands of small tasks done at the same time, like a huge team of painters each covering one tiny part of a giant mural at once.",
      fr: "Le GPU est spécialisé dans l'affichage des images et des jeux très vite, en divisant le travail en milliers de petites tâches faites en même temps, comme une immense équipe de peintres qui couvrent chacun un petit bout d'une fresque géante en même temps."
    }
  },
  {
    keywords: { en: ["antenna"], fr: ["antenne"] },
    answer: {
      en: "The antenna is a tiny metal part inside the phone that catches and sends radio waves, like an ear tuned to listen only for certain specific whistles.",
      fr: "L'antenne est une petite pièce métallique à l'intérieur du téléphone qui capte et envoie des ondes radio, comme une oreille réglée pour n'écouter que certains sifflements précis."
    }
  },
  {
    keywords: { en: ["usb", "cable", "port", "charger cable"], fr: ["usb", "cable", "port", "cable de charge"] },
    answer: {
      en: "A USB cable and port let two devices exchange data and power by following an agreed set of rules both sides understand, like two people who agree to speak the exact same language before talking.",
      fr: "Un câble et un port USB permettent à deux appareils d'échanger des données et du courant en suivant des règles que les deux comprennent, comme deux personnes qui se mettent d'accord pour parler exactement la même langue."
    }
  },
  {
    keywords: { en: ["sd card", "memory card", "micro sd"], fr: ["carte sd", "carte memoire", "micro sd"] },
    answer: {
      en: "An SD card is small removable storage you can take out and put in another device, unlike the SIM card it just adds extra space, like a small removable drawer of extra storage.",
      fr: "Une carte SD est un petit stockage amovible que tu peux retirer et mettre dans un autre appareil ; contrairement à la carte SIM, elle sert juste à ajouter de l'espace, comme un petit tiroir de stockage amovible."
    }
  },
  {
    keywords: { en: ["dual sim", "esim", "two numbers"], fr: ["double sim", "esim", "deux numeros"] },
    answer: {
      en: "Some phones can hold two SIM identities at once, physical or electronic (eSIM), like carrying two ID cards in the same wallet.",
      fr: "Certains téléphones peuvent contenir deux identités SIM en même temps, physique ou électronique (eSIM), comme avoir deux cartes d'identité dans le même portefeuille."
    }
  },
  {
    keywords: { en: ["pixel", "resolution", "sharp", "sharpness"], fr: ["pixel", "resolution", "nettete"] },
    answer: {
      en: "A screen is made of millions of tiny dots called pixels, each lighting up its own color. More pixels means a sharper picture, like a mosaic made of more, smaller tiles.",
      fr: "Un écran est composé de millions de petits points appelés pixels, chacun allumant sa propre couleur. Plus il y en a, plus l'image est nette, comme une mosaïque faite de carreaux plus nombreux et plus petits."
    }
  },
  {
    keywords: { en: ["refresh rate", "hz", "smooth", "fps"], fr: ["taux de rafraichissement", "hz", "fluide"] },
    answer: {
      en: "The refresh rate is how many times per second the screen redraws its image. A higher number looks smoother, like a flipbook with more pages flipped every second.",
      fr: "Le taux de rafraîchissement, c'est le nombre de fois par seconde que l'écran redessine son image. Plus c'est élevé, plus c'est fluide, comme un folioscope avec plus de pages tournées chaque seconde."
    }
  },
  {
    keywords: { en: ["voice assistant", "siri", "google assistant", "voice recognition"], fr: ["assistant vocal", "siri", "google assistant", "reconnaissance vocale"] },
    answer: {
      en: "A voice assistant records what you say, turns the sound into text, then searches for an answer or runs a command, step by step, like a very fast secretary taking notes and acting on them.",
      fr: "Un assistant vocal enregistre ce que tu dis, transforme le son en texte, puis cherche une réponse ou exécute une commande, étape par étape, comme une secrétaire très rapide qui note et agit aussitôt."
    }
  },
  {
    keywords: { en: ["autocorrect", "autocomplete"], fr: ["correction automatique", "autocorrection"] },
    answer: {
      en: "The keyboard compares what you type to a dictionary of common words and guesses the closest match, like someone proofreading over your shoulder as you write.",
      fr: "Le clavier compare ce que tu tapes à un dictionnaire de mots courants et devine le mot le plus proche, comme quelqu'un qui relit par-dessus ton épaule pendant que tu écris."
    }
  },
  {
    keywords: { en: ["factory reset", "reset phone", "wipe"], fr: ["reinitialisation", "reinitialiser", "effacer"] },
    answer: {
      en: "A factory reset erases all the data and apps and puts the phone back to how it was when it left the factory, like wiping a whiteboard completely clean.",
      fr: "Une réinitialisation d'usine efface toutes les données et applis et remet le téléphone comme à sa sortie d'usine, comme effacer complètement un tableau blanc."
    }
  },
  {
    keywords: { en: ["two-factor", "2fa", "verification code"], fr: ["double authentification", "2fa", "code de verification"] },
    answer: {
      en: "Two-factor authentication asks for two separate proofs that it's really you, like a password plus a code, the same way a safe might need both a key and a fingerprint to open.",
      fr: "La double authentification demande deux preuves séparées que c'est bien toi, comme un mot de passe plus un code, un peu comme un coffre-fort qui exigerait à la fois une clé et une empreinte."
    }
  },
  {
    keywords: { en: ["vpn"], fr: ["vpn"] },
    answer: {
      en: "A VPN wraps your internet traffic in an extra tunnel through another server, hiding where it really came from, like sending a letter through a trusted middleman instead of directly.",
      fr: "Un VPN enveloppe ton trafic internet dans un tunnel supplémentaire via un autre serveur, pour cacher d'où il vient vraiment, comme envoyer une lettre par un intermédiaire de confiance plutôt que directement."
    }
  },
  {
    keywords: { en: ["encryption", "password", "encrypted"], fr: ["chiffrement", "mot de passe", "chiffre"] },
    answer: {
      en: "Encryption scrambles data using a secret key so only someone with the matching key can read it, like a lockbox that only opens with the exact right key.",
      fr: "Le chiffrement brouille les données avec une clé secrète, pour que seule une personne possédant la bonne clé puisse les lire, comme un coffre qui ne s'ouvre qu'avec la clé exacte."
    }
  },
  {
    keywords: { en: ["malware", "virus", "hacked", "hacker"], fr: ["malware", "virus", "pirate", "piratage"] },
    answer: {
      en: "Malware is software that sneaks onto a device to spy, steal data or cause damage, like an uninvited guest hiding somewhere in the house.",
      fr: "Un malware est un logiciel qui s'infiltre dans un appareil pour espionner, voler des données ou causer des dégâts, comme un invité non désiré caché quelque part dans la maison."
    }
  },
  {
    keywords: { en: ["ip address", "ip"], fr: ["adresse ip"] },
    answer: {
      en: "Every device online gets a unique number called an IP address, so others know exactly where to send information back, like a postal address for the internet.",
      fr: "Chaque appareil en ligne reçoit un numéro unique appelé adresse IP, pour que les autres sachent où renvoyer les informations, comme une adresse postale pour internet."
    }
  },
  {
    keywords: { en: ["router", "modem"], fr: ["routeur", "modem"] },
    answer: {
      en: "A router directs internet traffic between the devices at home and the wider internet, like a traffic officer managing a busy intersection.",
      fr: "Un routeur dirige le trafic internet entre les appareils de la maison et le reste d'internet, comme un agent de circulation à un carrefour très fréquenté."
    }
  },
  {
    keywords: { en: ["streaming", "buffering", "bandwidth"], fr: ["streaming", "mise en memoire tampon", "bande passante"] },
    answer: {
      en: "Streaming sends small pieces of a video continuously while you watch, instead of downloading the whole file first, like a hose delivering water as you need it instead of filling a bucket beforehand.",
      fr: "Le streaming envoie de petits morceaux de vidéo en continu pendant que tu regardes, au lieu de télécharger tout le fichier d'abord, comme un tuyau qui livre de l'eau au fur et à mesure plutôt que de remplir un seau à l'avance."
    }
  }
];

const fallback = {
  en: "I don't have an answer for that yet, and I couldn't find a short explanation online either. Try asking about the battery, Wi-Fi, the processor, or the screen!",
  fr: "Je n'ai pas encore de réponse pour ça, et je n'ai pas trouvé d'explication courte en ligne non plus. Essaie de demander la batterie, le Wi-Fi, le processeur, ou l'écran !"
};

const searching = {
  en: "Let me look that up online...",
  fr: "Laisse-moi chercher ça en ligne..."
};

function normalize(str) {
  return str
    .toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "") // strip accents
    .replace(/[^a-z0-9\s]/g, " ");
}

// Step 1: look inside the local knowledge base. Score each entry by how
// many of its keywords appear in the normalized question, keep the best.
function findLocalAnswer(question) {
  const lang = currentLang();
  const text = normalize(question);
  let bestEntry = null;
  let bestScore = 0;

  knowledge.forEach(entry => {
    const words = entry.keywords[lang];
    // Some entries only apply when the question also contains a required word
    if (entry.require && !entry.require[lang].some(r => text.includes(normalize(r)))) return;
    let score = 0;
    words.forEach(kw => {
      if (text.includes(normalize(kw))) score++;
    });
    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  });

  return bestScore > 0 ? bestEntry.answer[lang] : null;
}

// Common question words that don't help a Wikipedia title search ("what
// is", "comment fonctionne"...). Stripping them before searching makes
// the match much more reliable.
const stopwords = {
  en: ["what", "is", "are", "a", "an", "the", "how", "does", "do", "in",
       "on", "of", "i", "my", "your", "phone", "phones", "work", "works",
       "explain", "tell", "me", "about", "s"],
  fr: ["quest", "ce", "que", "qu", "est", "un", "une", "le", "la", "les",
       "comment", "ca", "sa", "fonctionne", "fonctionnent", "marche",
       "marchent", "pourquoi", "cest", "quoi", "mon", "ton", "telephone",
       "telephones", "expliquer", "dis", "moi", "sur", "des", "de"]
};

function extractSearchTerm(question, lang) {
  const words = normalize(question).split(/\s+/).filter(Boolean);
  const filtered = words.filter(w => !stopwords[lang].includes(w));
  return (filtered.length ? filtered : words).join(' ') || question;
}

// Step 2: if nothing matched locally, search the web for a short, free
// explanation (Wikipedia's public API, no key needed). First we strip
// question words to get the real topic, ask Wikipedia's "opensearch" for
// the closest matching article title, then fetch that article's summary.
async function searchWeb(question, lang) {
  const wikiLang = lang === 'fr' ? 'fr' : 'en';
  const term = extractSearchTerm(question, lang);
  try {
    const searchUrl = `https://${wikiLang}.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(term)}&limit=1&namespace=0&format=json&origin=*`;
    const searchRes = await fetch(searchUrl);
    if (!searchRes.ok) return null;
    const searchData = await searchRes.json();
    const title = searchData && searchData[1] && searchData[1][0];
    if (!title) return null;

    const summaryUrl = `https://${wikiLang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
    const summaryRes = await fetch(summaryUrl);
    if (!summaryRes.ok) return null;
    const summaryData = await summaryRes.json();
    if (!summaryData.extract) return null;

    // Skip disambiguation pages ("X may refer to:") which aren't useful.
    if (summaryData.type === 'disambiguation' || /may refer to/i.test(summaryData.extract)) {
      return null;
    }

    // Keep it short: just the first sentence or two.
    const sentences = summaryData.extract.split(/(?<=[.!?])\s+/);
    const short = sentences.slice(0, 2).join(' ');
    return { text: short, title: summaryData.title };
  } catch (e) {
    return null; // offline, blocked, or no match: fall back gracefully
  }
}

const chatLog = document.getElementById('chatLog');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');
const suggestionsBox = document.getElementById('suggestions');
const chatSection = document.getElementById('chatSection');

const VERITY_AVATAR_URL = "verity.png";

function makeAvatar(who) {
  const div = document.createElement('div');
  div.className = 'avatar';
  if (who === 'bot') {
    if (VERITY_AVATAR_URL) {
      const img = document.createElement('img');
      img.src = VERITY_AVATAR_URL;
      img.alt = 'Verity';
      div.appendChild(img);
    } else {
      div.textContent = 'V';
    }
  } else {
    div.textContent = '🙂';
    div.style.background = 'var(--muted)';
  }
  return div;
}

function addMessage(text, who, extraClass) {
  const row = document.createElement('div');
  row.className = 'msg-row ' + who + (extraClass ? ' ' + extraClass : '');
  row.appendChild(makeAvatar(who));
  const bubble = document.createElement('div');
  bubble.className = 'msg';
  bubble.textContent = text;
  row.appendChild(bubble);
  chatLog.appendChild(row);
  chatLog.scrollTop = chatLog.scrollHeight;
  return row;
}

async function askQuestion(q) {
  if (!q.trim()) return;
  addMessage(q, 'user');
  chatInput.value = '';

  const lang = currentLang();

  // Step 1: try the local knowledge base first (instant, no network).
  const local = findLocalAnswer(q);
  if (local) {
    setTimeout(() => addMessage(local, 'bot'), 150);
    return;
  }

  // Step 2: nothing local matched, so look it up online. We force a
  // short minimum wait so the "searching" message is actually visible,
  // even when Wikipedia answers very fast (or fails instantly).
  const waitRow = addMessage(searching[lang], 'bot');
  const [result] = await Promise.all([
    searchWeb(q, lang),
    new Promise(resolve => setTimeout(resolve, 600))
  ]);
  waitRow.remove();

  if (result) {
    const prefix = lang === 'fr' ? `🌐 D'après Wikipédia (${result.title}) : ` : `🌐 From Wikipedia (${result.title}): `;
    addMessage(prefix + result.text, 'bot');
  } else {
    addMessage(fallback[lang], 'bot');
  }
}

// Intro animation: Verity introduces herself once, when the chat
// section scrolls into view for the first time.
const introLine = {
  en: "Hey! It's me, it's Verity! Ask me anything!",
  fr: "Hey ! C'est moi, c'est Verity ! Pose-moi n'importe quelle question !"
};

let introShown = false;
const introObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !introShown) {
      introShown = true;
      addMessage(introLine[currentLang()], 'bot', 'intro');
      introObserver.disconnect();
    }
  });
}, { threshold: 0.4 });
introObserver.observe(chatSection);

sendBtn.addEventListener('click', () => askQuestion(chatInput.value));
chatInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') askQuestion(chatInput.value);
});

function updatePlaceholder() {
  const lang = currentLang();
  chatInput.placeholder = chatInput.getAttribute('data-' + lang + '-ph');
}

const suggestionTopics = {
  en: ["What is a kernel corn?", "What is the link with a phone kernel?", "How were you created?", "battery", "Wi-Fi", "processor", "camera", "Bluetooth", "5G", "why is it slow"],
  fr: ["C'est quoi un kernel corn ?", "Quel est le lien avec un kernel de téléphone ?", "Comment as-tu été créée ?", "batterie", "Wi-Fi", "processeur", "appareil photo", "Bluetooth", "5G", "pourquoi c'est lent"]
};

function renderSuggestions() {
  const lang = currentLang();
  suggestionsBox.innerHTML = '';
  suggestionTopics[lang].forEach(word => {
    const btn = document.createElement('button');
    btn.className = 'chip';
    btn.textContent = word;
    btn.addEventListener('click', () => askQuestion(word));
    suggestionsBox.appendChild(btn);
  });
}

/* ---------- Quiz ---------- */

const quizData = [
  {
    q: { en: "What happens to RAM when you turn off your phone?", fr: "Que devient la RAM quand tu éteins ton téléphone ?" },
    options: {
      en: ["It's saved forever", "It's cleared, it's temporary", "It turns into storage"],
      fr: ["Elle est sauvegardée pour toujours", "Elle est effacée, c'est temporaire", "Elle devient du stockage"]
    },
    correct: 1
  },
  {
    q: { en: "Why does a phone get warm during a game?", fr: "Pourquoi un téléphone chauffe pendant un jeu ?" },
    options: {
      en: ["The battery is leaking", "The processor is working hard", "The screen is too bright"],
      fr: ["La batterie fuit", "Le processeur travaille dur", "L'écran est trop lumineux"]
    },
    correct: 1
  },
  {
    q: { en: "How does Wi-Fi send information?", fr: "Comment le Wi-Fi envoie-t-il des informations ?" },
    options: {
      en: ["Through cables only", "Through invisible radio waves", "Through sound waves"],
      fr: ["Seulement par câbles", "Par ondes radio invisibles", "Par ondes sonores"]
    },
    correct: 1
  },
  {
    q: { en: "What part keeps your photos even after a restart?", fr: "Quelle partie garde tes photos même après un redémarrage ?" },
    options: {
      en: ["RAM", "Storage", "The battery"],
      fr: ["La RAM", "Le stockage", "La batterie"]
    },
    correct: 1
  },
  {
    q: { en: "How does GPS find your position?", fr: "Comment le GPS trouve-t-il ta position ?" },
    options: {
      en: ["By asking nearby phones", "By measuring distance to satellites", "By reading Wi-Fi passwords"],
      fr: ["En demandant aux téléphones voisins", "En mesurant la distance à des satellites", "En lisant les mots de passe Wi-Fi"]
    },
    correct: 1
  },
  {
    q: { en: "What does the kernel do?", fr: "À quoi sert le kernel (noyau) ?" },
    options: {
      en: ["It talks directly to the hardware", "It takes photos", "It charges the battery"],
      fr: ["Il parle directement au matériel", "Il prend des photos", "Il recharge la batterie"]
    },
    correct: 0
  },
  {
    q: { en: "What is a transistor?", fr: "Qu'est-ce qu'un transistor ?" },
    options: {
      en: ["A tiny electronic switch", "A type of battery", "A camera lens"],
      fr: ["Un minuscule interrupteur électronique", "Un type de batterie", "Un objectif d'appareil photo"]
    },
    correct: 0
  },
  {
    q: { en: "What does the GPU mainly do?", fr: "À quoi sert surtout le GPU ?" },
    options: {
      en: ["Draws images and games fast", "Stores your contacts", "Cools down the battery"],
      fr: ["Il affiche les images et les jeux très vite", "Il stocke tes contacts", "Il refroidit la batterie"]
    },
    correct: 0
  },
  {
    q: { en: "What does encryption do?", fr: "À quoi sert le chiffrement ?" },
    options: {
      en: ["Scrambles data so only the right key can read it", "Makes the screen brighter", "Deletes old photos automatically"],
      fr: ["Il brouille les données pour que seule la bonne clé les lise", "Il rend l'écran plus lumineux", "Il efface automatiquement les vieilles photos"]
    },
    correct: 0
  },
  {
    q: { en: "What does a VPN hide?", fr: "Qu'est-ce qu'un VPN cache ?" },
    options: {
      en: ["Where your internet traffic really came from", "Your phone's battery percentage", "The apps installed on your phone"],
      fr: ["D'où vient vraiment ton trafic internet", "Le pourcentage de batterie de ton téléphone", "Les applis installées sur ton téléphone"]
    },
    correct: 0
  },
  {
    q: { en: "What is the role of a router?", fr: "Quel est le rôle d'un routeur ?" },
    options: {
      en: ["Directs internet traffic between devices", "Takes photos in low light", "Cools the processor"],
      fr: ["Il dirige le trafic internet entre les appareils", "Il prend des photos en basse lumière", "Il refroidit le processeur"]
    },
    correct: 0
  },
  {
    q: { en: "What makes a higher refresh rate screen look different?", fr: "Qu'est-ce qui change avec un écran à taux de rafraîchissement plus élevé ?" },
    options: {
      en: ["It looks smoother", "It uses less storage", "It takes sharper photos"],
      fr: ["Il paraît plus fluide", "Il utilise moins de stockage", "Il prend des photos plus nettes"]
    },
    correct: 0
  },
  {
    q: { en: "What's special about an SD card compared to a SIM card?", fr: "Qu'est-ce qui différencie une carte SD d'une carte SIM ?" },
    options: {
      en: ["It just adds extra storage space", "It identifies your phone number", "It connects to Bluetooth"],
      fr: ["Elle sert juste à ajouter de l'espace de stockage", "Elle identifie ton numéro de téléphone", "Elle se connecte en Bluetooth"]
    },
    correct: 0
  },
  {
    q: { en: "What does two-factor authentication add to a password?", fr: "Qu'est-ce que la double authentification ajoute à un mot de passe ?" },
    options: {
      en: ["A second separate proof it's really you", "A faster Wi-Fi connection", "More phone storage"],
      fr: ["Une deuxième preuve séparée que c'est bien toi", "Une connexion Wi-Fi plus rapide", "Plus d'espace de stockage"]
    },
    correct: 0
  }
];

let quizIndex = 0;
let quizScore = 0;
let answered = false;

const quizProgress = document.getElementById('quizProgress');
const quizQuestion = document.getElementById('quizQuestion');
const quizOptions = document.getElementById('quizOptions');
const quizFeedback = document.getElementById('quizFeedback');
const quizNext = document.getElementById('quizNext');

function renderQuiz() {
  answered = false;
  quizFeedback.textContent = '';
  quizNext.style.display = 'none';
  const lang = currentLang();

  if (quizIndex >= quizData.length) {
    quizProgress.textContent = '';
    quizQuestion.textContent = (lang === 'en'
      ? `Done! Score: ${quizScore}/${quizData.length}`
      : `Terminé ! Score : ${quizScore}/${quizData.length}`);
    quizOptions.innerHTML = '';
    const restart = document.createElement('button');
    restart.className = 'option';
    restart.textContent = lang === 'en' ? 'Restart' : 'Recommencer';
    restart.addEventListener('click', () => { quizIndex = 0; quizScore = 0; renderQuiz(); });
    quizOptions.appendChild(restart);
    return;
  }

  const item = quizData[quizIndex];
  quizProgress.textContent = (lang === 'en' ? 'Question ' : 'Question ') + (quizIndex + 1) + ' / ' + quizData.length;
  quizQuestion.textContent = item.q[lang];
  quizOptions.innerHTML = '';

  item.options[lang].forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'option';
    btn.textContent = opt;
    btn.addEventListener('click', () => {
      if (answered) return;
      answered = true;
      const buttons = quizOptions.querySelectorAll('button');
      buttons.forEach((b, j) => {
        if (j === item.correct) b.classList.add('correct');
        else if (j === i) b.classList.add('wrong');
      });
      if (i === item.correct) {
        quizScore++;
        quizFeedback.textContent = lang === 'en' ? 'Correct!' : 'Correct !';
      } else {
        quizFeedback.textContent = lang === 'en' ? 'Not quite, see the right answer above.' : 'Pas tout à fait, la bonne réponse est au-dessus.';
      }
      quizNext.style.display = 'inline-block';
    });
    quizOptions.appendChild(btn);
  });
}

quizNext.addEventListener('click', () => { quizIndex++; renderQuiz(); });

/* ---------- Tip / joke helper ---------- */

const helperText = document.getElementById('helperText');
const tipBtn = document.getElementById('tipBtn');
const jokeBtn = document.getElementById('jokeBtn');

const content = {
  tips: {
    en: [
      "Use the FR/EN button to switch languages anytime.",
      "Try asking the bot about 'battery' or 'Wi-Fi'.",
      "This page remembers your theme and language choice.",
      "Everything here is plain HTML, CSS and JavaScript, no framework."
    ],
    fr: [
      "Utilise le bouton FR/EN pour changer de langue à tout moment.",
      "Essaie de demander au bot 'batterie' ou 'Wi-Fi'.",
      "Cette page se souvient de ton thème et de ta langue.",
      "Tout ici est en HTML, CSS et JavaScript, sans framework."
    ]
  },
  jokes: {
    en: [
      "Why do programmers prefer dark mode? Because light attracts bugs.",
      "There are 10 types of people: those who understand binary and those who don't.",
      "Why did the developer go broke? Because he used up all his cache.",
      "A SQL query walks into a bar, walks up to two tables and asks: can I join you?",
      "Why was the phone cold? It left its Bluetooth on.",
      "Why did the smartphone go to therapy? Too many unresolved notifications.",
      "I told my phone a joke about Wi-Fi. It didn't get the connection.",
      "Why don't phones ever get tired? They recharge every night.",
      "My phone's battery and I have a lot in common: we both die around 2pm.",
      "Why did the processor break up with the RAM? It needed some space.",
      "What did the SD card say to the SIM card? You hold the number, I'll hold the memories.",
      "Why was the router calm during the storm? It had a stable connection."
    ],
    fr: [
      "Pourquoi les développeurs préfèrent le mode sombre ? Parce que la lumière attire les bugs.",
      "Il y a 10 types de personnes : celles qui comprennent le binaire, et les autres.",
      "Pourquoi le développeur a-t-il fait faillite ? Il a épuisé tout son cache.",
      "Une requête SQL entre dans un bar, s'approche de deux tables et demande : je peux vous JOIN-dre ?",
      "Pourquoi le téléphone avait froid ? Il avait laissé son Bluetooth allumé.",
      "Pourquoi le smartphone est allé voir un psy ? Trop de notifications non résolues.",
      "J'ai raconté une blague sur le Wi-Fi à mon téléphone. Il n'a pas capté la connexion.",
      "Pourquoi les téléphones ne sont jamais fatigués ? Ils se rechargent toutes les nuits.",
      "Ma batterie et moi on a un point commun : on meurt tous les deux vers 14h.",
      "Pourquoi le processeur a quitté la RAM ? Il avait besoin d'espace.",
      "Qu'est-ce que la carte SD a dit à la carte SIM ? Toi tu gardes le numéro, moi je garde les souvenirs.",
      "Pourquoi le routeur restait calme pendant l'orage ? Il avait une connexion stable."
    ]
  }
};

let lastText = '';

function pick(list) {
  if (list.length === 1) return list[0];
  let choice;
  do { choice = list[Math.floor(Math.random() * list.length)]; } while (choice === lastText);
  lastText = choice;
  return choice;
}

function showFrom(category) {
  helperText.textContent = pick(content[category][currentLang()]);
}

tipBtn.addEventListener('click', () => showFrom('tips'));
jokeBtn.addEventListener('click', () => showFrom('jokes'));

// Everything above is defined now: safe to restore saved settings and render.
try {
  applyLang(localStorage.getItem('byteclub-lang') || 'en');
  applyTheme(localStorage.getItem('byteclub-theme') || 'light');
} catch (e) {
  applyLang('en');
  applyTheme('light');
}
renderQuiz();
