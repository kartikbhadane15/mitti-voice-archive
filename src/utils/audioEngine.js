export { devanagariToRoman };

let activeStopFn = null;
let activeUtter = null;

export function stopCurrentPlayback() {
  if (activeStopFn) {
    activeStopFn();
    activeStopFn = null;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function playPracticeBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.26);
  } catch {
    // Ignore if audio context is blocked
  }
}

export function playMemoryVoice(item, rate = 1.0, onEnd) {
  stopCurrentPlayback();

  // Prefer raw elder audio recording if present
  if (item?.audioUrl) {
    const audio = new Audio(item.audioUrl);
    audio.playbackRate = rate;
    audio.preservesPitch = true;

    const cleanup = () => {
      audio.pause();
      audio.currentTime = 0;
    };
    activeStopFn = cleanup;

    audio.onended = () => {
      if (activeStopFn === cleanup) activeStopFn = null;
      onEnd?.();
    };
    audio.onerror = () => {
      if (activeStopFn === cleanup) activeStopFn = null;
      speakFallback(item, rate, onEnd);
    };
    audio.play().catch(() => {
      if (activeStopFn === cleanup) activeStopFn = null;
      speakFallback(item, rate, onEnd);
    });
    return cleanup;
  }

  return speakFallback(item, rate, onEnd);
}

function devanagariToRoman(input) {
  if (!input) return '';
  const vowels = {
    'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo',
    'ऋ': 'ri', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'अं': 'am', 'अः': 'aha',
  };
  const matras = {
    'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'ृ': 'ri',
    'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ं': 'n', 'ः': 'h', 'ँ': 'n',
  };
  const consonants = {
    'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ng',
    'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'ny',
    'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
    'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
    'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
    'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh',
    'ष': 'sh', 'स': 's', 'ह': 'h', 'ळ': 'l', 'क्ष': 'ksh', 'ज्ञ': 'gya',
  };
  let out = '';
  const chars = Array.from(input);
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = chars[i + 1];
    if (vowels[ch]) {
      out += vowels[ch];
    } else if (consonants[ch]) {
      out += consonants[ch];
      if (next === '्') {
        i++; // halant suppresses inherent 'a'
      } else if (next && matras[next]) {
        out += matras[next];
        i++;
      } else if (next && (consonants[next] || vowels[next])) {
        out += 'a';
      }
    } else if (matras[ch]) {
      out += matras[ch];
    } else {
      out += ch;
    }
  }
  return out;
}

function speakFallback(item, rate = 1.0, onEnd) {
  if (!('speechSynthesis' in window)) {
    onEnd?.();
    return () => {};
  }

  const synth = window.speechSynthesis;
  if (synth.paused) {
    synth.resume();
  }
  const wasBusy = synth.speaking || synth.pending;
  if (wasBusy) {
    synth.cancel();
  }

  const voices = synth.getVoices();
  const mrVoice = voices.find((v) => v.lang.toLowerCase().startsWith('mr'));
  const hiVoice = voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
  const enInVoice =
    voices.find((v) => v.lang.toLowerCase().includes('en-in') && v.localService) ||
    voices.find((v) => v.lang.toLowerCase().includes('en-in')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    voices[0];

  // Prefer native mr-IN if available; otherwise use Rishi (en-IN) for clean Romanized text, or Lekha (hi-IN) for Devanagari
  const hasCleanRoman =
    item.elderQuoteRoman && !/[\u0900-\u097F]/.test(item.elderQuoteRoman);

  let text = '';
  let chosenVoice = null;

  if (mrVoice && item.elderQuote) {
    text = item.elderQuote;
    chosenVoice = mrVoice;
  } else if (hasCleanRoman && enInVoice) {
    text = item.elderQuoteRoman;
    chosenVoice = enInVoice;
  } else if (hiVoice && item.elderQuote) {
    // Replace ASCII '.' with '।' so hi-IN (Lekha) never reads the word "dot"
    text = item.elderQuote.replace(/\./g, '।');
    chosenVoice = hiVoice;
  } else {
    const rawText = item.elderQuote || item.elderQuoteRoman || item.devanagari || item.roman || '';
    text = /[\u0900-\u097F]/.test(rawText) ? devanagariToRoman(rawText) : rawText;
    chosenVoice = enInVoice;
  }
  const utter = new SpeechSynthesisUtterance(text);
  activeUtter = utter;
  if (chosenVoice) {
    utter.voice = chosenVoice;
    utter.lang = chosenVoice.lang;
  } else {
    utter.lang = 'en-US';
  }
  utter.rate = rate;
  utter.pitch = 0.98;

  let finished = false;
  let speakTimer = null;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimeout(safetyTimer);
    clearTimeout(speakTimer);
    if (activeStopFn === cleanup) activeStopFn = null;
    onEnd?.();
  };

  const safetyTimer = setTimeout(finish, 15000);

  const cleanup = () => {
    clearTimeout(safetyTimer);
    clearTimeout(speakTimer);
    synth.cancel();
    finished = true;
  };
  activeStopFn = cleanup;

  utter.onend = finish;
  utter.onerror = finish;

  // Chrome/macOS swallows speak() if called synchronously right after cancel()
  if (wasBusy) {
    speakTimer = setTimeout(() => {
      if (!finished) synth.speak(utter);
    }, 60);
  } else {
    synth.speak(utter);
  }
  return cleanup;
}

export function isSafariBrowser(uaInput) {
  const ua =
    uaInput !== undefined
      ? uaInput
      : typeof navigator !== 'undefined'
      ? navigator.userAgent || ''
      : '';
  return /Safari/i.test(ua) && !/Chrome|Chromium|Edg|CriOS|FxiOS|OPR/i.test(ua);
}

export function getIndicAsrEndpoint() {
  const url = import.meta.env?.VITE_INDIC_ASR_URL || '';
  if (!url || url.includes('example.com')) return '';
  return url;
}

export async function transcribeWithIndicAsr(blob, language = 'Ahirani') {
  const endpoint = getIndicAsrEndpoint();
  if (!endpoint || !blob || blob.size === 0) {
    return { ok: false, reason: 'not-configured', text: '' };
  }
  try {
    const formData = new FormData();
    formData.append('audio', blob, 'recording.webm');
    formData.append('language', language);
    const res = await fetch(endpoint, { method: 'POST', body: formData });
    if (!res.ok) return { ok: false, reason: 'http-error', text: '' };
    const data = await res.json();
    return { ok: true, text: data.transcript || data.text || '' };
  } catch {
    return { ok: false, reason: 'network-error', text: '' };
  }
}

export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export function compressImageFile(file, maxWidth = 640) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(reader.result);
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function startSpeechListener({
  lang = 'en-IN',
  continuous = true,
  onStart,
  onInterim,
  onFinal,
  onError,
  onEnd,
}) {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    onError?.('unsupported');
    return null;
  }

  const rec = new SpeechRecognition();
  rec.lang = lang;
  rec.continuous = continuous;
  rec.interimResults = true;
  rec.maxAlternatives = 1;

  let finalText = '';

  rec.onstart = () => {
    onStart?.();
  };

  rec.onresult = (e) => {
    let finals = [];
    let interim = '';
    for (let i = 0; i < e.results.length; i++) {
      const piece = e.results[i][0]?.transcript || '';
      if (e.results[i].isFinal) {
        if (piece.trim()) finals.push(piece.trim());
      } else {
        interim += piece;
      }
    }
    finalText = finals.join(' ');
    const combined = [finalText, interim.trim()].filter(Boolean).join(' ').trim();
    if (combined) {
      onInterim?.(combined);
      if (finalText) onFinal?.(finalText);
    }
  };

  rec.onerror = (e) => {
    onError?.(e.error || 'unknown');
  };

  rec.onend = () => {
    onEnd?.(finalText);
  };

  try {
    rec.start();
    return rec;
  } catch {
    onError?.('start-failed');
    return null;
  }
}

export function listenOnce({ lang = 'en-IN', onInterim, onResult, onUnavailable, onEnd }) {
  let latest = '';
  let resolved = false;
  return startSpeechListener({
    lang,
    continuous: false,
    onInterim: (text) => {
      latest = text;
      onInterim?.(text);
    },
    onFinal: (text) => {
      resolved = true;
      onResult?.(text);
    },
    onError: (err) => {
      if (!resolved && err !== 'aborted') {
        onUnavailable?.(err);
      }
    },
    onEnd: () => {
      if (!resolved && latest) {
        resolved = true;
        onResult?.(latest);
      }
      onEnd?.();
    },
  });
}

export function detectMemoryCategory(spokenText) {
  const text = (spokenText || '').toLowerCase();
  if (!text.trim()) return 'Dialect Word';

  const recipeWords = [
    'recipe', 'bhaji', 'shev', 'masala', 'cook', 'dish', 'food', 'bhakri',
    'poli', 'dal', 'kanda', 'khobra', 'tel', 'tadka', 'chutney', 'curry',
    'भाजी', 'शेव', 'मसाला', 'रेसिपी', 'भाकरी', 'फोडणी', 'चव', 'स्वयंपाक', 'कांदा',
  ];
  const songWords = [
    'song', 'ovi', 'geet', 'sing', 'gana', 'gaana', 'kanbai', 'bhajan',
    'aarti', 'lullaby', 'festival', 'लोकगीत', 'ओवी', 'गाणं', 'कानबाई', 'गीत', 'भजन',
  ];
  const proverbWords = [
    'mhani', 'proverb', 'saying', 'kahavat', 'wisdom', 'quote', 'moral',
    'म्हणी', 'म्हण', 'कहावत', 'दाणा', 'माणा',
  ];

  if (recipeWords.some((w) => text.includes(w))) return 'Family Recipe';
  if (songWords.some((w) => text.includes(w))) return 'Folk Song';
  if (proverbWords.some((w) => text.includes(w))) return 'Proverb / Mhani';
  return 'Dialect Word';
}

export function computePhoneticMatch(spokenText, targetWord, targetDevanagari = '') {
  const toAscii = (s) => {
    const raw = (s || '').trim();
    const romanized = /[\u0900-\u097F]/.test(raw) ? devanagariToRoman(raw) : raw;
    return romanized
      .replace(/\([^)]*\)/g, '') // strip parenthetical hints like "(Bamboo Grain Bin)"
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  };

  // Phonetic skeleton normalizes Indic vowel lengths & silent schwas (e.g. kanagaa <-> kanga)
  const phoneticSkeleton = (s) =>
    s
      .replace(/aa/g, 'a')
      .replace(/ee/g, 'i')
      .replace(/oo/g, 'u')
      .replace(/([bcdfghjklmnpqrstvwxyz])a(?=[bcdfghjklmnpqrstvwxyz])/g, '$1')
      .replace(/\s+/g, '');

  const levenshteinRatio = (x, y) => {
    if (!x || !y) return 0;
    const matrix = Array.from({ length: x.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= y.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= x.length; i++) {
      for (let j = 1; j <= y.length; j++) {
        const cost = x[i - 1] === y[j - 1] ? 0 : 1;
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j - 1] + cost
        );
      }
    }
    const dist = matrix[x.length][y.length];
    return Math.round((1 - dist / Math.max(x.length, y.length)) * 100);
  };

  const a = toAscii(spokenText);
  const b = toAscii(targetWord);
  const c = toAscii(targetDevanagari);
  const target = b || c;
  if (!a || !target) return 0;

  if (a.includes(target) || target.includes(a) || (c && (a.includes(c) || c.includes(a)))) {
    return 95;
  }

  const skelA = phoneticSkeleton(a);
  const skelB = phoneticSkeleton(target);
  const skelC = phoneticSkeleton(c);

  if (skelA && (skelA === skelB || (skelC && skelA === skelC))) {
    return 93;
  }

  const rawScore = Math.max(levenshteinRatio(a, target), levenshteinRatio(a, c));
  const skelScore = Math.max(
    levenshteinRatio(skelA, skelB),
    skelC ? levenshteinRatio(skelA, skelC) : 0
  );

  return Math.max(20, Math.min(98, Math.max(rawScore, skelScore)));
}

export function findBestMatchingItem(query, items) {
  const q = (query || '').toLowerCase();
  if (!q) return items[0] || null;
  let best = null;
  let bestScore = -1;
  for (const item of items) {
    let score = 0;
    const haystack = [
      item.roman,
      item.devanagari,
      item.meaning,
      item.language,
      ...(item.keywords || []),
    ]
      .join(' ')
      .toLowerCase();
    for (const word of q.split(/\s+/)) {
      if (word.length > 2 && haystack.includes(word)) score += 2;
    }
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }
  return bestScore > 0 ? best : items[0] || null;
}
