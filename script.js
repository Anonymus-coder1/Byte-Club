const body = document.body;
const langBtn = document.getElementById('langBtn');
const themeBtn = document.getElementById('themeBtn');

function currentLang() {
  return body.getAttribute('data-lang') === 'fr' ? 'fr' : 'en';
}

function applyLang(lang) {
  body.setAttribute('data-lang', lang);
  langBtn.textContent = lang === 'en' ? 'FR' : 'EN';
  localStorage.setItem('itclub-lang', lang);
  updatePlaceholder();
  renderSuggestions();
}

function applyTheme(theme) {
  body.setAttribute('data-theme', theme);
  themeBtn.textContent = theme === 'light' ? '🌙' : '☀️';
  localStorage.setItem('itclub-theme', theme);
}

langBtn.addEventListener('click', () => applyLang(currentLang() === 'en' ? 'fr' : 'en'));
themeBtn.addEventListener('click', () => applyTheme(body.getAttribute('data-theme') === 'light' ? 'dark' : 'light'));

/* ---------- Q&A bot: a simple keyword-matching algorithm ---------- */

const knowledge = [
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
  en: ["battery", "Wi-Fi", "processor", "camera", "Bluetooth", "5G", "why is it slow"],
  fr: ["batterie", "Wi-Fi", "processeur", "appareil photo", "Bluetooth", "5G", "pourquoi c'est lent"]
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
      "A SQL query walks into a bar, walks up to two tables and asks: can I join you?"
    ],
    fr: [
      "Pourquoi les développeurs préfèrent le mode sombre ? Parce que la lumière attire les bugs.",
      "Il y a 10 types de personnes : celles qui comprennent le binaire, et les autres.",
      "Pourquoi le développeur a-t-il fait faillite ? Il a épuisé tout son cache.",
      "Une requête SQL entre dans un bar, s'approche de deux tables et demande : je peux vous JOIN-dre ?"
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
  applyLang(localStorage.getItem('itclub-lang') || 'en');
  applyTheme(localStorage.getItem('itclub-theme') || 'light');
} catch (e) {
  applyLang('en');
  applyTheme('light');
}
renderQuiz();
