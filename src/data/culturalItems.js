export const SUPPORTED_LANGUAGES = [
  'Ahirani',
  'Malvani',
  'Varhadi',
  'Konkani',
  'Bhojpuri',
  'Bhili',
  'Gondi',
  'Tulu',
];

export const MEMORY_CATEGORIES = [
  'Dialect Word',
  'Family Recipe',
  'Folk Song',
  'Proverb / Mhani',
];

const svgDataUri = (svgBody, bg1, bg2) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320" viewBox="0 0 640 320">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="640" height="320" fill="url(#bg)"/>
    <circle cx="560" cy="50" r="95" fill="rgba(255,255,255,0.18)"/>
    <circle cx="80" cy="280" r="80" fill="rgba(200,90,50,0.09)"/>
    ${svgBody}
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export function generateVoiceCardArtwork(title, language = 'Ahirani') {
  const safeTitle = (title || 'Voice Memory').slice(0, 32).replace(/[<>&"]/g, '');
  const safeLang = (language || 'Local').replace(/[<>&"]/g, '');
  return svgDataUri(
    `<g transform="translate(320,136)">
      <circle cx="0" cy="0" r="54" fill="rgba(200,90,50,0.14)"/>
      <circle cx="0" cy="0" r="38" fill="#C85A32"/>
      <rect x="-8" y="-20" width="16" height="26" rx="8" fill="#FFFFFF"/>
      <path d="M-16,-2 A16,16 0 0,0 16,-2" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="0" y1="14" x2="0" y2="23" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>
    </g>
    <text x="320" y="232" font-family="-apple-system,sans-serif" font-size="20" font-weight="700" fill="#1C1917" text-anchor="middle">${safeTitle}</text>
    <text x="320" y="262" font-family="-apple-system,sans-serif" font-size="14" font-weight="600" fill="#C85A32" text-anchor="middle">${safeLang} · Spoken Voice Card</text>`,
    '#FFF5EB',
    '#F5DFC8'
  );
}

const KANGA_ART = svgDataUri(
  `<g transform="translate(320,152)">
    <ellipse cx="0" cy="76" rx="88" ry="18" fill="rgba(28,25,23,0.14)"/>
    <path d="M-66,-48 L66,-48 L56,70 Q0,88 -56,70 Z" fill="#C98A4B" stroke="#7C4A21" stroke-width="4"/>
    <ellipse cx="0" cy="-48" rx="66" ry="18" fill="#E3B074" stroke="#7C4A21" stroke-width="4"/>
    <ellipse cx="0" cy="-48" rx="48" ry="10" fill="#8C5324"/>
    <path d="M-61,-14 Q0,4 61,-14 M-58,20 Q0,38 58,20 M-56,50 Q0,66 56,50" fill="none" stroke="#8C5324" stroke-width="3" stroke-dasharray="8 6"/>
    <path d="M-32,-40 L-26,72 M0,-38 L0,76 M32,-40 L26,72" fill="none" stroke="#8C5324" stroke-width="2.5" opacity="0.65"/>
    <circle cx="-14" cy="-50" r="4" fill="#FDE68A"/><circle cx="0" cy="-52" r="4" fill="#FDE68A"/><circle cx="14" cy="-49" r="4" fill="#FDE68A"/>
  </g>
  <text x="320" y="278" font-family="-apple-system,sans-serif" font-size="18" font-weight="700" fill="#5C3414" text-anchor="middle">Kanga · Bamboo Grain Bin</text>`,
  '#F9EBD9',
  '#EBCAA4'
);

const SHEV_ART = svgDataUri(
  `<g transform="translate(320,155)">
    <ellipse cx="0" cy="68" rx="102" ry="20" fill="rgba(28,25,23,0.14)"/>
    <path d="M-84,-10 Q-80,72 0,72 Q80,72 84,-10 Z" fill="#B44C27" stroke="#6E2810" stroke-width="4"/>
    <ellipse cx="0" cy="-10" rx="84" ry="22" fill="#D95F2B" stroke="#6E2810" stroke-width="4"/>
    <ellipse cx="0" cy="-10" rx="70" ry="15" fill="#9E2A14"/>
    <path d="M-45,-12 Q-20,-20 5,-10 T45,-12 M-32,-4 Q0,-14 34,-4" fill="none" stroke="#FBBF24" stroke-width="5" stroke-linecap="round"/>
    <path d="M-25,-40 Q-32,-58 -20,-72 M0,-44 Q-6,-62 4,-78 M25,-40 Q18,-58 30,-72" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="4" stroke-linecap="round"/>
  </g>
  <text x="320" y="278" font-family="-apple-system,sans-serif" font-size="18" font-weight="700" fill="#6E2810" text-anchor="middle">Aaji's Khandeshi Shev Bhaji</text>`,
  '#FDE7D6',
  '#F5BF98'
);

const KANBAI_ART = svgDataUri(
  `<g transform="translate(320,158)">
    <ellipse cx="0" cy="64" rx="92" ry="18" fill="rgba(28,25,23,0.13)"/>
    <path d="M-68,18 Q0,74 68,18 L48,54 Q0,66 -48,54 Z" fill="#D97706" stroke="#78350F" stroke-width="4"/>
    <ellipse cx="0" cy="18" rx="68" ry="14" fill="#F59E0B" stroke="#78350F" stroke-width="3.5"/>
    <path d="M0,-58 C18,-30 22,-4 0,10 C-22,-4 -18,-30 0,-58 Z" fill="#FDE047" stroke="#EA580C" stroke-width="3"/>
    <path d="M0,-36 C9,-20 10,-6 0,4 C-10,-6 -9,-20 0,-36 Z" fill="#FFFFFF"/>
    <circle cx="-86" cy="-18" r="6" fill="#F59E0B" opacity="0.65"/><circle cx="88" cy="-24" r="5" fill="#EA580C" opacity="0.55"/>
  </g>
  <text x="320" y="278" font-family="-apple-system,sans-serif" font-size="18" font-weight="700" fill="#78350F" text-anchor="middle">Kanbai Festival Folk Ovi</text>`,
  '#FEF3C7',
  '#FCD34D'
);

const SOLKADHI_ART = svgDataUri(
  `<g transform="translate(320,152)">
    <ellipse cx="0" cy="70" rx="78" ry="16" fill="rgba(28,25,23,0.12)"/>
    <path d="M-54,-42 L54,-42 L42,64 Q0,76 -42,64 Z" fill="#F472B6" stroke="#9D174D" stroke-width="4"/>
    <ellipse cx="0" cy="-42" rx="54" ry="14" fill="#FBCFE8" stroke="#9D174D" stroke-width="3.5"/>
    <circle cx="-14" cy="-42" r="5" fill="#16A34A"/><circle cx="10" cy="-38" r="4" fill="#16A34A"/>
  </g>
  <text x="320" y="278" font-family="-apple-system,sans-serif" font-size="18" font-weight="700" fill="#831843" text-anchor="middle">Malvani Solkadhi · Coastal Recipe</text>`,
  '#FDF2F8',
  '#FBCFE8'
);

const MANDO_ART = svgDataUri(
  `<g transform="translate(320,150)">
    <ellipse cx="0" cy="72" rx="88" ry="16" fill="rgba(28,25,23,0.12)"/>
    <rect x="-58" y="-36" width="116" height="84" rx="22" fill="#B45309" stroke="#78350F" stroke-width="4"/>
    <ellipse cx="-58" cy="6" rx="14" ry="42" fill="#FDE68A" stroke="#78350F" stroke-width="3.5"/>
    <ellipse cx="58" cy="6" rx="14" ry="42" fill="#FDE68A" stroke="#78350F" stroke-width="3.5"/>
    <path d="M-38,-34 L-12,46 M-12,-34 L14,46 M14,-34 L40,46" stroke="#F59E0B" stroke-width="3"/>
  </g>
  <text x="320" y="278" font-family="-apple-system,sans-serif" font-size="18" font-weight="700" fill="#78350F" text-anchor="middle">Konkani Mando · Evening Folk Song</text>`,
  '#FEF3C7',
  '#FDE68A'
);

const VARHADI_ART = svgDataUri(
  `<g transform="translate(320,152)">
    <ellipse cx="0" cy="70" rx="88" ry="16" fill="rgba(28,25,23,0.12)"/>
    <path d="M-64,40 Q0,-40 64,40 Z" fill="#854D0E" opacity="0.28"/>
    <path d="M0,44 L0,-36" stroke="#15803D" stroke-width="5" stroke-linecap="round"/>
    <path d="M0,6 Q-34,-18 -42,-36 Q-12,-34 0,6 Z" fill="#22C55E" stroke="#15803D" stroke-width="3"/>
    <path d="M0,-6 Q34,-28 42,-46 Q12,-44 0,-6 Z" fill="#4ADE80" stroke="#15803D" stroke-width="3"/>
  </g>
  <text x="320" y="278" font-family="-apple-system,sans-serif" font-size="18" font-weight="700" fill="#14532D" text-anchor="middle">Varhadi Vavar · Harvest Wisdom</text>`,
  '#ECFDF5',
  '#BBF7D0'
);

const LITTICHOKHA_ART = svgDataUri(
  `<g transform="translate(320,154)">
    <ellipse cx="0" cy="68" rx="96" ry="18" fill="rgba(28,25,23,0.13)"/>
    <ellipse cx="0" cy="40" rx="84" ry="24" fill="#D97706" stroke="#78350F" stroke-width="4"/>
    <circle cx="-26" cy="18" r="24" fill="#B45309" stroke="#78350F" stroke-width="3.5"/>
    <circle cx="24" cy="20" r="24" fill="#CA8A04" stroke="#78350F" stroke-width="3.5"/>
    <circle cx="0" cy="-6" r="23" fill="#D97706" stroke="#78350F" stroke-width="3.5"/>
  </g>
  <text x="320" y="278" font-family="-apple-system,sans-serif" font-size="18" font-weight="700" fill="#78350F" text-anchor="middle">Bhojpuri Litti Chokha · Hearth Recipe</text>`,
  '#FEF3C7',
  '#FDE047'
);

const TULU_ART = svgDataUri(
  `<g transform="translate(320,152)">
    <ellipse cx="0" cy="70" rx="92" ry="16" fill="rgba(28,25,23,0.12)"/>
    <path d="M-86,-12 L86,-12 L68,60 Q0,74 -68,60 Z" fill="#86EFAC" stroke="#15803D" stroke-width="4"/>
    <circle cx="-28" cy="18" r="18" fill="#FEF3C7" stroke="#D97706" stroke-width="3"/>
    <circle cx="22" cy="16" r="20" fill="#FDE68A" stroke="#D97706" stroke-width="3"/>
    <path d="M-64,-12 L64,-12" stroke="#16A34A" stroke-width="3"/>
  </g>
  <text x="320" y="278" font-family="-apple-system,sans-serif" font-size="18" font-weight="700" fill="#14532D" text-anchor="middle">Tulu Neer Dosa · Coastal Kitchen</text>`,
  '#F0FDF4',
  '#DCFCE7'
);

const BHILI_ART = svgDataUri(
  `<g transform="translate(320,150)">
    <ellipse cx="0" cy="72" rx="90" ry="16" fill="rgba(28,25,23,0.12)"/>
    <polygon points="-70,50 -20,-42 30,50" fill="#A16207" stroke="#713F12" stroke-width="4"/>
    <polygon points="-10,50 40,-28 84,50" fill="#CA8A04" stroke="#713F12" stroke-width="4"/>
    <circle cx="48" cy="-48" r="18" fill="#FBBF24"/>
  </g>
  <text x="320" y="278" font-family="-apple-system,sans-serif" font-size="18" font-weight="700" fill="#713F12" text-anchor="middle">Bhili Dongar · Mountain Wisdom</text>`,
  '#FEF9C3',
  '#FDE68A'
);

const GONDI_ART = svgDataUri(
  `<g transform="translate(320,152)">
    <ellipse cx="0" cy="70" rx="88" ry="16" fill="rgba(28,25,23,0.12)"/>
    <circle cx="0" cy="8" r="56" fill="#C85A32" stroke="#7C2D12" stroke-width="4"/>
    <circle cx="0" cy="8" r="36" fill="none" stroke="#FDE68A" stroke-width="4" stroke-dasharray="10 6"/>
    <circle cx="0" cy="8" r="14" fill="#FDE68A"/>
  </g>
  <text x="320" y="278" font-family="-apple-system,sans-serif" font-size="18" font-weight="700" fill="#7C2D12" text-anchor="middle">Gondi Dhola · Forest Folk Song</text>`,
  '#FFEDD5',
  '#FED7AA'
);

const PURANPOLI_ART = svgDataUri(
  `<g transform="translate(320,152)">
    <ellipse cx="0" cy="70" rx="96" ry="18" fill="rgba(28,25,23,0.13)"/>
    <circle cx="0" cy="8" r="62" fill="#F59E0B" stroke="#92400E" stroke-width="4"/>
    <circle cx="0" cy="8" r="46" fill="#FBBF24" opacity="0.75"/>
    <circle cx="-18" cy="-8" r="7" fill="#B45309" opacity="0.45"/><circle cx="20" cy="18" r="8" fill="#B45309" opacity="0.4"/><circle cx="-8" cy="28" r="6" fill="#B45309" opacity="0.4"/>
  </g>
  <text x="320" y="278" font-family="-apple-system,sans-serif" font-size="18" font-weight="700" fill="#78350F" text-anchor="middle">Khandeshi Puranpoli · Festive Dish</text>`,
  '#FEF3C7',
  '#FDE68A'
);

const BHAKAR_ART = svgDataUri(
  `<g transform="translate(320,152)">
    <ellipse cx="0" cy="72" rx="96" ry="16" fill="rgba(28,25,23,0.14)"/>
    <ellipse cx="0" cy="16" rx="76" ry="48" fill="#E7D3B4" stroke="#78512A" stroke-width="4"/>
    <circle cx="-22" cy="4" r="6" fill="#78512A" opacity="0.35"/><circle cx="18" cy="24" r="7" fill="#78512A" opacity="0.3"/><circle cx="10" cy="-6" r="5" fill="#78512A" opacity="0.35"/>
  </g>
  <text x="320" y="278" font-family="-apple-system,sans-serif" font-size="18" font-weight="700" fill="#5C3414" text-anchor="middle">Ahirani Kalnachi Bhakar · Millet Bread</text>`,
  '#F5EBE0',
  '#E3D5CA'
);

const HODI_ART = svgDataUri(
  `<g transform="translate(320,152)">
    <path d="M-95,38 Q-45,22 0,38 T95,38" fill="none" stroke="#0284C7" stroke-width="5" stroke-linecap="round"/>
    <path d="M-64,20 L64,20 L42,46 L-42,46 Z" fill="#92400E" stroke="#451A03" stroke-width="4"/>
    <line x1="0" y1="20" x2="0" y2="-48" stroke="#451A03" stroke-width="4"/>
    <polygon points="0,-46 46,10 0,10" fill="#FFFFFF" stroke="#C85A32" stroke-width="3"/>
  </g>
  <text x="320" y="278" font-family="-apple-system,sans-serif" font-size="18" font-weight="700" fill="#075985" text-anchor="middle">Malvani Hodi · Coastal Tide Wisdom</text>`,
  '#E0F2FE',
  '#BAE6FD'
);

const KAJRI_ART = svgDataUri(
  `<g transform="translate(320,150)">
    <ellipse cx="0" cy="72" rx="88" ry="16" fill="rgba(28,25,23,0.12)"/>
    <path d="M-48,-40 L48,-40 L48,54 M-48,-40 L-48,54" fill="none" stroke="#78350F" stroke-width="5" stroke-linecap="round"/>
    <rect x="-28" y="34" width="56" height="14" rx="7" fill="#C85A32"/>
    <path d="M-76,-48 Q-40,-76 0,-48 Q40,-76 76,-48" fill="none" stroke="#0EA5E9" stroke-width="4" stroke-linecap="round"/>
  </g>
  <text x="320" y="278" font-family="-apple-system,sans-serif" font-size="18" font-weight="700" fill="#0369A1" text-anchor="middle">Bhojpuri Kajri · Monsoon Folk Song</text>`,
  '#ECFEFF',
  '#CFFAFE'
);

const AMBO_ART = svgDataUri(
  `<g transform="translate(320,150)">
    <ellipse cx="0" cy="72" rx="82" ry="15" fill="rgba(28,25,23,0.12)"/>
    <path d="M-14,-44 C36,-48 56,-4 38,34 C22,64 -26,64 -38,34 C-50,4 -36,-42 -14,-44 Z" fill="#F59E0B" stroke="#B45309" stroke-width="4"/>
    <path d="M-6,-44 Q18,-66 42,-48 Q18,-36 -6,-44 Z" fill="#16A34A" stroke="#14532D" stroke-width="3"/>
  </g>
  <text x="320" y="278" font-family="-apple-system,sans-serif" font-size="18" font-weight="700" fill="#92400E" text-anchor="middle">Konkani Ambo · Alphonso Heritage</text>`,
  '#FEF9C3',
  '#FDE047'
);

export const INITIAL_CULTURAL_ITEMS = [
  {
    id: 'kanga',
    language: 'Ahirani',
    category: 'Dialect Word',
    devanagari: 'कणगा',
    roman: 'Kanga (Bamboo Grain Bin)',
    meaning:
      'A traditional woven bamboo grain bin coated with mud, used in Khandesh village homes to store jwari and bajri.',
    meaningMr:
      'खान्देशातील घरांमध्ये ज्वारी आणि बाजरी साठवण्यासाठी वापरली जाणारी पारंपारिक बांबूची कणगी.',
    elderQuote: 'ह्याले आमच्या गावात कणगा म्हणतत. शेतातला ज्वारी-बाजरी ह्यातच ठेवतत.',
    elderQuoteRoman:
      'Kanga. In our village, we call this bamboo grain bin a Kanga, and store our jwari and bajri inside it.',
    proverb: 'कणग्यात दाणा, तर घरात माणा (Kangyat dana, tar gharat mana)',
    speaker: 'Aaji (Jalgaon)',
    visibility: 'Shared Community',
    imageUrl: KANGA_ART,
    keywords: ['kanga', 'bamboo', 'grain', 'bin', 'jwari', 'bajri', 'store'],
    audioUrl: null,
    verified: true,
    verifiedCount: 18,
    saved: true,
  },
  {
    id: 'shev-bhaji',
    language: 'Ahirani',
    category: 'Family Recipe',
    devanagari: 'आजीची खानदेशी शेव भाजी',
    roman: "Aaji's Khandeshi Shev Bhaji",
    meaning:
      'Signature spicy Khandeshi curry made with roasted kala masala, dry coconut, and thick crisp besan shev.',
    meaningMr:
      'भाजलेला काळा मसाला, सुकं खोबरं आणि जाड कुरकुरीत बेसन शेव घालून बनवलेली खानदेशी झणझणीत शेव भाजी.',
    elderQuote: 'कांदा-खोबरं भाजून काळा मसाला टाका आणि शेव शेवटी घाला म्हणजे खुसखुशीत राहते.',
    elderQuoteRoman:
      'Khandeshi Shev Bhaji. Roast onion and dry coconut with kala masala, and add crisp shev right before serving.',
    proverb: 'घरचा मसाला, अन तोंडात चव (Gharcha masala, an tondat chav)',
    speaker: 'Aai (Dhule)',
    visibility: 'Family Only',
    imageUrl: SHEV_ART,
    keywords: ['shev', 'bhaji', 'recipe', 'aaji', 'curry', 'masala', 'khandeshi'],
    audioUrl: null,
    verified: true,
    verifiedCount: 14,
    saved: false,
  },
  {
    id: 'kanbai-ovi',
    language: 'Ahirani',
    category: 'Folk Song',
    devanagari: 'कानबाई लोकगीत (ओवी)',
    roman: 'Kanbai Folk Song (Ovi)',
    meaning:
      'Sacred monsoon festival song sung by women in Khandesh celebrating Kanbai Mata, rain, and family unity.',
    meaningMr:
      'पावसाळ्यात कानबाई मातेच्या उत्सवात घरातील आणि गावातील महिला एकत्र येऊन गात असलेले पारंपारिक लोकगीत.',
    elderQuote: 'कानबाई माय येई घरी, आनंद झाला गावावरी.',
    elderQuoteRoman:
      'Kanbai Ovi. Mother Kanbai comes home, bringing joy and rain to the entire village.',
    proverb: 'ओवीतून जिवंत राहतो गावाचा आवाज (Ovitun jivant rahto gavacha aavaj)',
    speaker: 'Kaku & Village Elders',
    visibility: 'Shared Community',
    imageUrl: KANBAI_ART,
    keywords: ['kanbai', 'folk', 'song', 'ovi', 'festival', 'monsoon'],
    audioUrl: null,
    verified: true,
    verifiedCount: 22,
    saved: true,
  },
  {
    id: 'ahirani-puranpoli',
    language: 'Ahirani',
    category: 'Family Recipe',
    devanagari: 'खानदेशी पुरणपोळी',
    roman: 'Khandeshi Puranpoli & Amti',
    meaning:
      'Festive Khandeshi sweet flatbread stuffed with chana dal and jaggery, served hot with ghee and tangy katachi amti.',
    meaningMr:
      'चणाडाळ आणि गुळाचं सारण भरून बनवलेली खानदेशी मऊ पुरणपोळी, साजूक तूप आणि झणझणीत कटाची आमटी.',
    elderQuote: 'पुरण चांगलं मऊ वाटून घ्या, तूप लावून गरम पोळी खा आणि कटाची आमटी सोबत घ्या.',
    elderQuoteRoman:
      'Khandeshi Puranpoli. Grind the jaggery and chana dal filling smooth, roast with ghee, and serve with spicy katachi amti.',
    proverb: 'सनवाराला पुरणपोळी, अन घरात गोडवा (Puranpoli brings festive sweetness home)',
    speaker: 'Aaji (Chalisgaon)',
    visibility: 'Shared Community',
    imageUrl: PURANPOLI_ART,
    keywords: ['puranpoli', 'ahirani', 'khandeshi', 'recipe', 'amti', 'sweet'],
    audioUrl: null,
    verified: true,
    verifiedCount: 19,
    saved: true,
  },
  {
    id: 'ahirani-bhakar',
    language: 'Ahirani',
    category: 'Dialect Word',
    devanagari: 'कळणाची भाकर',
    roman: 'Kalnachi Bhakar (Millet Bread)',
    meaning:
      'In Ahirani, "Kalnachi Bhakar" is a rustic hand-patted bread made from mixed jwari and black gram flour, eaten daily by farmers.',
    meaningMr:
      'अहिराणी भाषेत ज्वारी आणि उडदाच्या पिठापासून हाताने थापून तव्यावर भाजलेली पौष्टिक "कळणाची भाकर".',
    elderQuote: 'शेतकरी सकाळी कळणाची भाकर आणि ठेचा खाऊन वावरात कामाले जातात.',
    elderQuoteRoman:
      'Kalnachi Bhakar. Farmers eat hand-patted Kalnachi Bhakar with green chili thecha before heading to the fields.',
    proverb: 'कळणाची भाकर, अंगामध्ये ताकद (Millet bread gives lasting strength)',
    speaker: 'Baba (Amalner)',
    visibility: 'Shared Community',
    imageUrl: BHAKAR_ART,
    keywords: ['bhakar', 'kalnachi', 'ahirani', 'millet', 'jwari', 'thecha'],
    audioUrl: null,
    verified: true,
    verifiedCount: 15,
    saved: true,
  },
  {
    id: 'solkadhi',
    language: 'Malvani',
    category: 'Family Recipe',
    devanagari: 'मालवणी सोलकढी',
    roman: 'Malvani Solkadhi',
    meaning:
      'Cooling coastal digestive drink made from sun-dried kokum petals, fresh coconut milk, crushed garlic, and green chili.',
    meaningMr:
      'कोकम, ताज्या नारळाचं दूध, लसूण आणि मिरची घालून बनवलेली कोकणातील थंडगार व पाचक सोलकढी.',
    elderQuote: 'ताज्या नारळाचं दूध आणि कोकम एकत्र करा, जेवणानंतर सोलकढी प्यायल्याने पचन छान होतं.',
    elderQuoteRoman:
      'Malvani Solkadhi. Mix fresh coconut milk with kokum and garlic for a cooling drink after meals.',
    proverb: 'जेवणानंतर सोलकढी, अन मनाला थंडावा (Jevananantar solkadhi, an manala thandava)',
    speaker: 'Aaji (Sindhudurg)',
    visibility: 'Shared Community',
    imageUrl: SOLKADHI_ART,
    keywords: ['solkadhi', 'malvani', 'kokum', 'coconut', 'recipe', 'drink'],
    audioUrl: null,
    verified: true,
    verifiedCount: 11,
    saved: false,
  },
  {
    id: 'konkani-mando',
    language: 'Konkani',
    category: 'Folk Song',
    devanagari: 'Mando · कोंकणी मांडो',
    roman: 'Konkani Mando Folk Song',
    meaning:
      'Melodic traditional Goan-Konkani folk song sung with ghumot drums during family weddings and evening gatherings.',
    meaningMr:
      'लग्नसमारंभात आणि संध्याकाळच्या गप्पांमध्ये घुमटाच्या तालावर गायले जाणारे गोड कोंकणी लोकगीत.',
    elderQuote: 'Sanzechea vellar ghumot vazoun saglim mando gaitat.',
    elderQuoteRoman:
      'Konkani Mando. In the evening everyone gathers in the courtyard with ghumot drums to sing Mando.',
    proverb: 'Geetat japali jate gharachi olakh (Song preserves family identity)',
    speaker: 'Mai (Ratnagiri / Goa)',
    visibility: 'Shared Community',
    imageUrl: MANDO_ART,
    keywords: ['mando', 'konkani', 'song', 'folk', 'ghumat', 'wedding'],
    audioUrl: null,
    verified: true,
    verifiedCount: 9,
    saved: false,
  },
  {
    id: 'varhadi-soil',
    language: 'Varhadi',
    category: 'Proverb / Mhani',
    devanagari: 'वावर आणि पाऊस',
    roman: 'Vavar (Farm Field Wisdom)',
    meaning:
      'In Varhadi (Vidarbha), "Vavar" means the family farm field—representing livelihood, monsoon hope, and ancestral roots.',
    meaningMr:
      'विदर्भातील वऱ्हाडी बोलीत शेताला "वावर" म्हणतात—कष्ट, पाऊस आणि घराच्या मुळांचं प्रतीक.',
    elderQuote: 'आमच्या वऱ्हाडात शेताले वावर म्हणतात. पाऊस आला की वावर हिरवंगार होतं.',
    elderQuoteRoman:
      'Vavar. In Varhadi we call the farm field Vavar. When the rain arrives, the Vavar turns lush green.',
    proverb: 'वावरात घाम गाळला तरच घरात धान्य येते (Vavarat gham galala tarach gharat dhanya yete)',
    speaker: 'Ajoba (Amravati)',
    visibility: 'Family Only',
    imageUrl: VARHADI_ART,
    keywords: ['vavar', 'varhadi', 'farm', 'field', 'vidarbha', 'proverb'],
    audioUrl: null,
    verified: false,
    verifiedCount: 4,
    saved: false,
  },
  {
    id: 'litti-chokha',
    language: 'Bhojpuri',
    category: 'Family Recipe',
    devanagari: 'लिट्टी चोखा (Litti Chokha)',
    roman: 'Bhojpuri Litti Chokha',
    meaning:
      'Whole-wheat dough balls stuffed with roasted sattu, baked over coal embers and dipped in pure desi ghee.',
    meaningMr:
      'भाजलेलं सत्तू भरून कोळशावर भाजलेली आणि शुद्ध तुपात बुडवलेली पारंपारिक भोजपुरी लिट्टी चोखा.',
    elderQuote: 'Sattu mein ajwain aur achar ka masala milake aag par seki jaati hai.',
    elderQuoteRoman:
      'Litti Chokha. Mix roasted sattu with ajwain and pickle spices, stuff inside wheat dough, and roast over embers.',
    proverb: 'Chulhe ki aanch aur ghar ka swaad (Warmth of the hearth & taste of home)',
    speaker: 'Dadi (Varanasi)',
    visibility: 'Shared Community',
    imageUrl: LITTICHOKHA_ART,
    keywords: ['litti', 'chokha', 'bhojpuri', 'sattu', 'recipe', 'ghee'],
    audioUrl: null,
    verified: true,
    verifiedCount: 16,
    saved: false,
  },
  {
    id: 'tulu-neer-dosa',
    language: 'Tulu',
    category: 'Family Recipe',
    devanagari: 'ನೀರ್ ದೋಸೆ · Neer Dosa',
    roman: 'Tulu Neer Dosa',
    meaning:
      'Delicate lacy rice crepes from coastal Karnataka made with soaked raw rice batter, served with coconut chutney.',
    meaningMr:
      'तांदूळ भिजवून पातळ पिठापासून तव्यावर बनवलेले मऊ, जाळीदार तुलु नीर दोसे आणि खोबऱ्याची चटणी.',
    elderQuote: 'Ari nanchad neer dosa tave da mitt padle.',
    elderQuoteRoman:
      'Neer Dosa. Soak raw rice overnight, grind into a thin watery batter, and pour gently onto a hot griddle.',
    proverb: 'Simple taste, unforgettable warmth of Mangaluru kitchens',
    speaker: 'Ajji (Mangaluru)',
    visibility: 'Shared Community',
    imageUrl: TULU_ART,
    keywords: ['neer', 'dosa', 'tulu', 'rice', 'coastal', 'recipe'],
    audioUrl: null,
    verified: true,
    verifiedCount: 12,
    saved: false,
  },
  {
    id: 'bhili-dongar',
    language: 'Bhili',
    category: 'Dialect Word',
    devanagari: 'डोंगर (Dongar)',
    roman: 'Dongar (Sacred Hill)',
    meaning:
      'In Bhili spoken across Satpura hills, "Dongar" refers to the forested hills that shelter medicinal herbs and streams.',
    meaningMr:
      'सातपुडा डोंगररांगांतील भिली बोलीत "डोंगर" म्हणजे औषधी वनस्पती आणि झऱ्यांनी समृद्ध असलेली टेकडी.',
    elderQuote: 'Amcha dongar par pavsala ma aushadhi vanaspati ugate.',
    elderQuoteRoman:
      'Dongar. In our Satpura hills, the monsoon brings fresh green medicinal herbs across the Dongar.',
    proverb: 'Dongar japla tar pani tikte (Protect the hills and the water stays)',
    speaker: 'Kaka (Nandurbar Hills)',
    visibility: 'Shared Community',
    imageUrl: BHILI_ART,
    keywords: ['dongar', 'bhili', 'hill', 'satpura', 'forest', 'word'],
    audioUrl: null,
    verified: false,
    verifiedCount: 3,
    saved: false,
  },
  {
    id: 'gondi-dhola',
    language: 'Gondi',
    category: 'Folk Song',
    devanagari: 'गोंडी ढोला (Gondi Dhola)',
    roman: 'Gondi Dhola Folk Song',
    meaning:
      'Rhythmic community harvest and gratitude song sung in Gondi around evening bonfires with traditional drums.',
    meaningMr:
      'शेती आणि निसर्गाबद्दल कृतज्ञता व्यक्त करणारे ढोलाच्या तालावर गायले जाणारे सामूहिक गोंडी लोकगीत.',
    elderQuote: 'Dhola taala te kheda ani jangal na geet gaayat.',
    elderQuoteRoman:
      'Gondi Dhola. Community songs thanking the forest and harvest are sung together to the rhythm of the drum.',
    proverb: 'Taalavar jodli jatat gavachi mane (Rhythm unites the village)',
    speaker: 'Gadchiroli Elders',
    visibility: 'Shared Community',
    imageUrl: GONDI_ART,
    keywords: ['gondi', 'dhola', 'song', 'folk', 'drum', 'harvest'],
    audioUrl: null,
    verified: true,
    verifiedCount: 8,
    saved: false,
  },
  {
    id: 'malvani-hodi',
    language: 'Malvani',
    category: 'Proverb / Mhani',
    devanagari: 'मालवणी होडी आणि भरती',
    roman: 'Hodi (Sea Tide Wisdom)',
    meaning:
      'Coastal Malvani fishing wisdom reminding youth to respect ocean currents and weather before setting out in a wooden boat (Hodi).',
    meaningMr:
      'समुद्राची भरती-ओहोटी आणि वारा ओळखूनच लाकडी होडी पाण्यात सोडावी, ही कोकणातील जुनी सागरी म्हण.',
    elderQuote: 'दर्याची भरती बघूनच होडी पाण्यात घालावी, घाई केली तर लाटा धोका देतात.',
    elderQuoteRoman:
      'Malvani Hodi. Always watch the ocean tide before launching your wooden Hodi boat; haste invites rough waves.',
    proverb: 'दर्या शांत दिसला तरी भरतीचा अंदाज घ्यावा (Respect the tide even on calm seas)',
    speaker: 'Ajoba (Malvan Coast)',
    visibility: 'Shared Community',
    imageUrl: HODI_ART,
    keywords: ['hodi', 'malvani', 'boat', 'sea', 'proverb', 'mhani', 'tide'],
    audioUrl: null,
    verified: true,
    verifiedCount: 10,
    saved: false,
  },
  {
    id: 'bhojpuri-kajri',
    language: 'Bhojpuri',
    category: 'Folk Song',
    devanagari: 'भोजपुरी कजरी गीत',
    roman: 'Bhojpuri Kajri Folk Song',
    meaning:
      'Joyful monsoon folk song sung by women on mango-tree swings during the month of Sawan in eastern UP and Bihar.',
    meaningMr:
      'श्रावण महिन्यात पावसाच्या सरी कोसळताना झाडांच्या झोपाळ्यावर बसून गायले जाणारे पारंपारिक भोजपुरी कजरी लोकगीत.',
    elderQuote: 'Sawan ke badar barse, sab sakhi milke jhula par Kajri gaave.',
    elderQuoteRoman:
      'Bhojpuri Kajri. As monsoon clouds rain in Sawan, women gather on garden swings to sing Kajri folk melodies.',
    proverb: 'Sawan mein Kajri aur gaon ki mitti ki khushboo (Monsoon songs & scent of rain)',
    speaker: 'Nani (Ghazipur)',
    visibility: 'Shared Community',
    imageUrl: KAJRI_ART,
    keywords: ['kajri', 'bhojpuri', 'song', 'folk', 'sawan', 'monsoon'],
    audioUrl: null,
    verified: true,
    verifiedCount: 13,
    saved: false,
  },
  {
    id: 'konkani-ambo',
    language: 'Konkani',
    category: 'Dialect Word',
    devanagari: 'आंबो · Ambo (Mango)',
    roman: 'Ambo (Konkan Alphonso)',
    meaning:
      'In Konkani, "Ambo" is the prized summer mango—symbolizing family orchards, sun-dried amba poli, and nostalgic childhood vacations.',
    meaningMr:
      'कोंकणी भाषेत "आंबो" म्हणजे कोकणची ओळख असलेला हापूस आंबा, आंबा पोळी आणि उन्हाळ्याच्या सुट्टीतील गोड आठवणी.',
    elderQuote: 'Gima disanim ranantlo piklelo ambo ani amba poli khaupak khup maza yeta.',
    elderQuoteRoman:
      'Ambo. During summer days, eating ripe Alphonso mangoes and sun-dried amba poli in the orchard brings pure joy.',
    proverb: 'Ambo piklo mhanje gharant sukh ailo (Ripe mangoes bring happiness home)',
    speaker: 'Kaka (Devgad / Goa)',
    visibility: 'Shared Community',
    imageUrl: AMBO_ART,
    keywords: ['ambo', 'konkani', 'mango', 'alphonso', 'summer', 'word'],
    audioUrl: null,
    verified: true,
    verifiedCount: 11,
    saved: false,
  },
];
