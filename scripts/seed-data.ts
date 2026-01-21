import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, Timestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Helper function
const now = Timestamp.now();
const futureDate = (days: number) => Timestamp.fromDate(new Date(Date.now() + days * 24 * 60 * 60 * 1000));

// ============================================
// ARTICLES
// ============================================
const articles = [
  {
    title: 'OpenAI lancerer GPT-5 med banebrydende funktioner',
    slug: 'openai-lancerer-gpt-5',
    intro: 'OpenAI har afsløret den næste generation af deres AI-model med markante forbedringer inden for ræsonnement og multimodale evner.',
    content: `# GPT-5: En ny æra for AI

OpenAI har netop annonceret lanceringen af GPT-5, deres mest avancerede sprogmodel til dato. Den nye model viser betydelige fremskridt inden for flere områder:

## Nøglefunktioner

- **Forbedret ræsonnement**: GPT-5 kan nu løse komplekse matematiske problemer og logiske opgaver med langt højere præcision.
- **Multimodal forståelse**: Modellen kan nu arbejde sømløst med tekst, billeder, lyd og video.
- **Længere kontekstvindue**: Op til 1 million tokens kan nu behandles i én samtale.

## Implikationer for erhvervslivet

Virksomheder kan forvente at se forbedringer inden for:
- Kundeservice automatisering
- Kodegenerering og debugging
- Dokumentanalyse og opsummering

> "Dette er den største fremgang vi har set inden for AI i årevis," udtaler eksperter.`,
    type: 'nyhed',
    category: 'AI Nyheder',
    tags: ['OpenAI', 'GPT-5', 'LLM', 'AI'],
    difficulty: 'alle',
    featuredImageUrl: null,
    featuredImageAlt: null,
    faq: [
      { question: 'Hvornår bliver GPT-5 tilgængelig?', answer: 'GPT-5 forventes at blive rullet ud gradvist over de næste måneder.' },
      { question: 'Hvad koster GPT-5?', answer: 'Priser er endnu ikke annonceret, men forventes at ligge højere end GPT-4.' }
    ],
    metaTitle: 'OpenAI lancerer GPT-5 | Learnai.nu',
    metaDescription: 'Læs om OpenAIs nye GPT-5 model med banebrydende funktioner inden for ræsonnement og multimodale evner.',
    published: true,
    publishedAt: now,
    author: 'Learnai Redaktion',
    viewCount: 156,
    locale: 'da',
    translationOf: null,
    createdAt: now,
    updatedAt: now,
  },
  {
    title: 'Hvad er Retrieval-Augmented Generation (RAG)?',
    slug: 'hvad-er-rag',
    intro: 'RAG kombinerer søgning med AI-generering for at give mere præcise og opdaterede svar. Lær hvordan teknologien virker.',
    content: `# Retrieval-Augmented Generation (RAG)

RAG er en teknik der kombinerer traditionel informationssøgning med generativ AI for at producere mere præcise og faktuelle svar.

## Hvordan virker RAG?

1. **Brugerforespørgsel**: Brugeren stiller et spørgsmål
2. **Søgning**: Systemet søger i en vidensbase efter relevante dokumenter
3. **Kontekst**: De fundne dokumenter tilføjes som kontekst til AI-modellen
4. **Generering**: AI-modellen genererer et svar baseret på den tilførte kontekst

## Fordele ved RAG

- **Opdateret viden**: Kan tilgå information der er nyere end AI-modellens træningsdata
- **Kildehenvisninger**: Kan pege på kilder til informationen
- **Reducerer hallucinationer**: Mindre risiko for at AI'en opfinder fakta

## Anvendelsesområder

RAG bruges bredt i:
- Enterprise søgemaskiner
- Kundeservice chatbots
- Dokumentanalyse systemer`,
    type: 'viden',
    category: 'AI Koncepter',
    tags: ['RAG', 'LLM', 'Søgning', 'AI Arkitektur'],
    difficulty: 'øvet',
    featuredImageUrl: null,
    featuredImageAlt: null,
    faq: [
      { question: 'Kræver RAG meget regnekraft?', answer: 'RAG kræver primært en god søgeinfrastruktur og kan køre med mindre modeller.' },
      { question: 'Kan jeg bygge RAG med open source?', answer: 'Ja, værktøjer som LangChain og LlamaIndex gør det nemt at bygge RAG-systemer.' }
    ],
    metaTitle: 'Hvad er RAG? | Learnai.nu',
    metaDescription: 'Lær om Retrieval-Augmented Generation og hvordan det forbedrer AI-svar med faktuel viden.',
    published: true,
    publishedAt: now,
    author: 'Learnai Redaktion',
    viewCount: 89,
    locale: 'da',
    translationOf: null,
    createdAt: now,
    updatedAt: now,
  },
  {
    title: 'Kom i gang med ChatGPT: En begynderguide',
    slug: 'kom-i-gang-med-chatgpt',
    intro: 'Lær de grundlæggende funktioner i ChatGPT og få tips til at skrive bedre prompts fra dag ét.',
    content: `# Kom i gang med ChatGPT

Denne guide hjælper dig med at komme i gang med ChatGPT og få mest muligt ud af værktøjet.

## Opret en konto

1. Gå til chat.openai.com
2. Klik på "Sign up"
3. Opret konto med email eller Google/Microsoft

## Din første samtale

Start med at skrive en besked i tekstfeltet. Prøv for eksempel:

\`\`\`
Forklar hvad kunstig intelligens er på en enkel måde
\`\`\`

## Tips til bedre prompts

### Vær specifik
I stedet for: "Skriv om hunde"
Skriv: "Skriv 5 tips til førstegangs-hundeejere der overvejer en labrador"

### Giv kontekst
Fortæl ChatGPT hvem du er og hvad du skal bruge svaret til.

### Bed om format
Specificer om du vil have punktform, afsnit, tabel osv.

## Gratis vs Plus

- **Gratis**: Adgang til GPT-3.5, begrænset ved spidsbelastning
- **Plus ($20/md)**: Adgang til GPT-4, hurtigere svar, prioriteret adgang`,
    type: 'guide',
    category: 'Kom i gang',
    tags: ['ChatGPT', 'Begynder', 'Guide', 'Prompts'],
    difficulty: 'begynder',
    featuredImageUrl: null,
    featuredImageAlt: null,
    faq: [
      { question: 'Er ChatGPT gratis?', answer: 'Ja, der findes en gratis version med GPT-3.5. Plus koster $20/måned.' },
      { question: 'Kan ChatGPT tale dansk?', answer: 'Ja, ChatGPT forstår og skriver dansk, selvom den er bedst på engelsk.' }
    ],
    metaTitle: 'Kom i gang med ChatGPT | Learnai.nu',
    metaDescription: 'Begynderguide til ChatGPT. Lær at oprette konto, skrive prompts og få mest ud af AI-assistenten.',
    published: true,
    publishedAt: now,
    author: 'Learnai Redaktion',
    viewCount: 234,
    locale: 'da',
    translationOf: null,
    createdAt: now,
    updatedAt: now,
  },
];

// ============================================
// PROMPT CATEGORIES
// ============================================
const promptCategories = [
  {
    slug: 'skrivning',
    name: 'Skrivning',
    description: 'Prompts til tekstforfatning, redigering og kreativ skrivning',
    icon: 'PenTool',
    color: '#6366f1',
    sortOrder: 1,
    locale: 'da',
  },
  {
    slug: 'kodning',
    name: 'Kodning',
    description: 'Prompts til programmering, debugging og kodeforklaring',
    icon: 'Code',
    color: '#10b981',
    sortOrder: 2,
    locale: 'da',
  },
  {
    slug: 'marketing',
    name: 'Marketing',
    description: 'Prompts til markedsføring, sociale medier og annoncering',
    icon: 'TrendingUp',
    color: '#f59e0b',
    sortOrder: 3,
    locale: 'da',
  },
  {
    slug: 'analyse',
    name: 'Analyse',
    description: 'Prompts til dataanalyse, research og opsummering',
    icon: 'BarChart',
    color: '#ec4899',
    sortOrder: 4,
    locale: 'da',
  },
];

// ============================================
// PROMPTS
// ============================================
const prompts = [
  {
    title: 'Blogindlæg generator',
    slug: 'blogindlaeg-generator',
    description: 'Generer et struktureret blogindlæg med introduktion, hovedpunkter og konklusion.',
    promptText: `Skriv et blogindlæg om [EMNE].

Målgruppe: [MÅLGRUPPE]
Tone: [TONE - f.eks. professionel, afslappet, inspirerende]
Længde: ca. [ANTAL] ord

Strukturer indlægget med:
1. En fængende overskrift
2. En engagerende introduktion med en hook
3. 3-5 hovedpunkter med underoverskrifter
4. Praktiske eksempler eller tips
5. En konklusion med en call-to-action

Brug korte afsnit og inkluder bullet points hvor relevant.`,
    aiTool: 'ChatGPT',
    categorySlug: 'skrivning',
    useCase: 'Content marketing, blogging',
    tags: ['blog', 'content', 'skrivning', 'marketing'],
    difficulty: 'begynder',
    variables: [
      { name: 'EMNE', description: 'Emnet for blogindlægget' },
      { name: 'MÅLGRUPPE', description: 'Hvem skal læse indlægget' },
      { name: 'TONE', description: 'Ønsket tonefald' },
      { name: 'ANTAL', description: 'Cirka antal ord' },
    ],
    tips: 'Vær så specifik som muligt med emnet. Jo mere kontekst du giver, jo bedre bliver resultatet.',
    exampleOutput: null,
    copyCount: 47,
    viewCount: 189,
    locale: 'da',
    translationOf: null,
    published: true,
    featured: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    title: 'Kode reviewer',
    slug: 'kode-reviewer',
    description: 'Få en grundig code review med forslag til forbedringer.',
    promptText: `Gennemgå følgende kode og giv en detaljeret code review:

\`\`\`[SPROG]
[KODE]
\`\`\`

Analyser koden for:
1. **Bugs og fejl**: Potentielle fejl eller edge cases
2. **Ydelse**: Muligheder for optimering
3. **Læsbarhed**: Navngivning, struktur, kommentarer
4. **Best practices**: Overholdelse af [SPROG] konventioner
5. **Sikkerhed**: Potentielle sikkerhedsproblemer

For hvert punkt, forklar problemet og giv et konkret løsningsforslag med kode.`,
    aiTool: 'Claude',
    categorySlug: 'kodning',
    useCase: 'Softwareudvikling, code review',
    tags: ['kode', 'review', 'debugging', 'udvikling'],
    difficulty: 'øvet',
    variables: [
      { name: 'SPROG', description: 'Programmeringssprog (f.eks. Python, JavaScript)' },
      { name: 'KODE', description: 'Koden der skal gennemgås' },
    ],
    tips: 'Inkluder kontekst om hvad koden skal gøre. Det hjælper med at identificere logiske fejl.',
    exampleOutput: null,
    copyCount: 32,
    viewCount: 156,
    locale: 'da',
    translationOf: null,
    published: true,
    featured: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    title: 'LinkedIn opslag',
    slug: 'linkedin-opslag',
    description: 'Skab engagerende LinkedIn opslag der tiltrækker opmærksomhed.',
    promptText: `Skriv et LinkedIn opslag om [EMNE].

Kontekst: [KONTEKST - f.eks. jeg er marketingchef, jeg har lige afsluttet et projekt]
Mål: [MÅL - f.eks. dele læring, promovere event, starte diskussion]

Krav:
- Start med en stærk hook (første linje er vigtigst)
- Hold det personligt og autentisk
- Inkluder 1-2 konkrete indsigter eller tal
- Slut med et spørgsmål eller call-to-action
- Brug linjeskift for læsbarhed
- Tilføj 3-5 relevante hashtags
- Max 1300 tegn`,
    aiTool: 'ChatGPT',
    categorySlug: 'marketing',
    useCase: 'Social media, personal branding',
    tags: ['LinkedIn', 'social media', 'networking', 'marketing'],
    difficulty: 'begynder',
    variables: [
      { name: 'EMNE', description: 'Hvad opslaget skal handle om' },
      { name: 'KONTEKST', description: 'Din baggrund/situation' },
      { name: 'MÅL', description: 'Hvad vil du opnå med opslaget' },
    ],
    tips: 'De bedste LinkedIn opslag er personlige og deler ærlige erfaringer eller læringer.',
    exampleOutput: null,
    copyCount: 89,
    viewCount: 312,
    locale: 'da',
    translationOf: null,
    published: true,
    featured: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    title: 'Mødereferat opsummering',
    slug: 'moedereferat-opsummering',
    description: 'Transformer dine mødenoter til et struktureret referat.',
    promptText: `Opret et struktureret mødereferat baseret på følgende noter:

[NOTER]

Formatér referatet med:
1. **Mødeinformation**
   - Dato: [DATO]
   - Deltagere: [DELTAGERE]
   - Formål: [udled fra noter]

2. **Nøglepunkter diskuteret**
   - Liste de vigtigste emner

3. **Beslutninger truffet**
   - Konkrete beslutninger med begrundelse

4. **Handlingspunkter**
   | Opgave | Ansvarlig | Deadline |
   |--------|-----------|----------|

5. **Næste skridt**
   - Hvad sker der nu?

Hold det koncist og handlingsorienteret.`,
    aiTool: 'Alle',
    categorySlug: 'analyse',
    useCase: 'Projektledelse, dokumentation',
    tags: ['møde', 'referat', 'opsummering', 'produktivitet'],
    difficulty: 'begynder',
    variables: [
      { name: 'NOTER', description: 'Dine rå mødenoter' },
      { name: 'DATO', description: 'Dato for mødet' },
      { name: 'DELTAGERE', description: 'Hvem deltog i mødet' },
    ],
    tips: 'Jo mere detaljerede dine noter er, jo bedre bliver referatet. Inkluder hvem der sagde hvad.',
    exampleOutput: null,
    copyCount: 156,
    viewCount: 423,
    locale: 'da',
    translationOf: null,
    published: true,
    featured: false,
    createdAt: now,
    updatedAt: now,
  },
];

// ============================================
// COURSES
// ============================================
const courses = [
  {
    title: 'AI Grundkursus for Erhvervslivet',
    slug: 'ai-grundkursus-erhverv',
    shortDescription: 'Lær de fundamentale AI-koncepter og hvordan du anvender dem i din virksomhed.',
    fullDescription: `Dette kursus giver dig en solid forståelse af kunstig intelligens og maskinlæring, med fokus på praktisk anvendelse i erhvervslivet.

## Hvad du lærer
- Grundlæggende AI og ML koncepter
- Generativ AI og store sprogmodeller
- Use cases på tværs af brancher
- Etiske overvejelser og ansvarlig AI

## Format
Kurset består af 6 moduler med video, læsestof og praktiske øvelser. Du kan gennemføre det i dit eget tempo.`,
    category: 'Grundlæggende AI',
    industries: ['Alle brancher'],
    level: 'begynder',
    price: 2495,
    priceCurrency: 'DKK',
    priceNote: 'ekskl. moms',
    isFree: false,
    duration: '8 timer',
    format: 'online',
    provider: 'Learnai Academy',
    providerUrl: 'https://learnai.nu',
    externalUrl: 'https://learnai.nu/kurser/ai-grundkursus',
    benefits: [
      'Forstå AI-terminologi og koncepter',
      'Identificer AI-muligheder i din virksomhed',
      'Evaluer AI-løsninger og leverandører',
      'Certifikat ved gennemførelse'
    ],
    certificate: true,
    imageUrl: null,
    imageAlt: null,
    locale: 'da',
    translationOf: null,
    published: true,
    featured: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    title: 'Prompt Engineering Masterclass',
    slug: 'prompt-engineering-masterclass',
    shortDescription: 'Bliv ekspert i at skrive effektive prompts til ChatGPT, Claude og andre AI-modeller.',
    fullDescription: `Lær avancerede teknikker til at få bedre resultater fra AI-sprogmodeller gennem effektiv prompt engineering.

## Hvad du lærer
- Prompt patterns og frameworks
- Few-shot og chain-of-thought prompting
- Systemprompter og kontekststyring
- Fejlfinding og iteration

## For hvem
Kurset er for dig der allerede bruger AI-værktøjer og vil tage det til næste niveau.`,
    category: 'Prompt Engineering',
    industries: ['Marketing', 'IT', 'Konsulentbranchen'],
    level: 'øvet',
    price: 3995,
    priceCurrency: 'DKK',
    priceNote: 'ekskl. moms',
    isFree: false,
    duration: '12 timer',
    format: 'online',
    provider: 'AI Skills Lab',
    providerUrl: 'https://aiskillslab.dk',
    externalUrl: 'https://aiskillslab.dk/prompt-masterclass',
    benefits: [
      'Mestre avancerede prompt teknikker',
      '50+ færdige prompt templates',
      'Feedback på dine egne prompts',
      'Adgang til community'
    ],
    certificate: true,
    imageUrl: null,
    imageAlt: null,
    locale: 'da',
    translationOf: null,
    published: true,
    featured: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    title: 'Gratis intro til AI',
    slug: 'gratis-intro-til-ai',
    shortDescription: 'En gratis introduktion til AI for alle - ingen forudsætninger krævet.',
    fullDescription: `Start din AI-rejse med dette gratis introduktionskursus. På kun 2 timer får du et overblik over hvad AI er, og hvordan det påvirker vores hverdag.

## Indhold
- Hvad er AI egentlig?
- AI i dagligdagen
- ChatGPT demo
- Næste skridt i din læring`,
    category: 'Grundlæggende AI',
    industries: ['Alle brancher'],
    level: 'begynder',
    price: null,
    priceCurrency: 'DKK',
    priceNote: null,
    isFree: true,
    duration: '2 timer',
    format: 'online',
    provider: 'Learnai Academy',
    providerUrl: 'https://learnai.nu',
    externalUrl: 'https://learnai.nu/kurser/gratis-intro',
    benefits: [
      'Forstå AI basics',
      'Se AI i aktion',
      'Ingen tilmelding krævet'
    ],
    certificate: false,
    imageUrl: null,
    imageAlt: null,
    locale: 'da',
    translationOf: null,
    published: true,
    featured: false,
    createdAt: now,
    updatedAt: now,
  },
];

// ============================================
// EVENTS
// ============================================
const events = [
  {
    title: 'AI Summit Copenhagen 2025',
    slug: 'ai-summit-copenhagen-2025',
    shortDescription: 'Nordens største AI-konference samler 500+ deltagere til en dag fyldt med inspirerende talks og networking.',
    fullDescription: `# AI Summit Copenhagen 2025

Velkommen til årets største AI-event i Norden. Vi samler de skarpeste hjerner inden for AI til en dag med indsigt, inspiration og networking.

## Program highlights
- Keynote: "AI i 2025 og fremad"
- Paneldebat: Ansvarlig AI i praksis
- 12 breakout sessions
- Startup pitch competition
- Networking lounge

## Hvem deltager?
Konferencen samler CTOs, AI-ledere, udviklere og beslutningstagere fra hele Skandinavien.`,
    eventDate: futureDate(45),
    timeStart: '09:00',
    timeEnd: '17:00',
    timezone: 'Europe/Copenhagen',
    eventType: 'konference',
    locationType: 'fysisk',
    locationName: 'Bella Center',
    locationAddress: 'Center Boulevard 5',
    locationCity: 'København',
    locationCountry: 'Danmark',
    onlineUrl: null,
    benefits: [
      'Hør fra +20 eksperter',
      'Netværk med 500+ AI-professionelle',
      'Frokost og forfriskninger inkluderet',
      'Adgang til alle slides efterfølgende'
    ],
    price: 2995,
    priceCurrency: 'DKK',
    priceNote: 'Early bird pris',
    isFree: false,
    spotsTotal: 500,
    spotsLeft: 127,
    registrationUrl: 'https://aisummit.dk/tilmelding',
    registrationDeadline: futureDate(30),
    organizer: 'AI Danmark',
    organizerUrl: 'https://aidanmark.dk',
    speakers: [
      {
        name: 'Maria Jensen',
        title: 'Chief AI Officer',
        company: 'Novo Nordisk',
        bioDa: 'Maria leder AI-strategien hos Novo Nordisk med fokus på drug discovery.',
        bioEn: 'Maria leads AI strategy at Novo Nordisk focusing on drug discovery.',
        imageUrl: null,
      },
      {
        name: 'Thomas Nielsen',
        title: 'Professor i Machine Learning',
        company: 'DTU',
        bioDa: 'Thomas forsker i deep learning og har publiceret over 100 papers.',
        bioEn: 'Thomas researches deep learning and has published over 100 papers.',
        imageUrl: null,
      }
    ],
    level: 'alle',
    imageUrl: null,
    imageAlt: null,
    locale: 'da',
    translationOf: null,
    published: true,
    featured: true,
  },
  {
    title: 'Webinar: ChatGPT for Begyndere',
    slug: 'webinar-chatgpt-begyndere',
    shortDescription: 'Gratis webinar hvor du lærer at komme i gang med ChatGPT på 45 minutter.',
    fullDescription: `# Gratis webinar: ChatGPT for begyndere

Er du nysgerrig på ChatGPT men ved ikke hvor du skal starte? Dette webinar er for dig.

## Du lærer
- Hvad ChatGPT kan (og ikke kan)
- Sådan skriver du gode prompts
- Praktiske eksempler du kan bruge i morgen
- Svar på dine spørgsmål

## Format
45 min præsentation + 15 min Q&A`,
    eventDate: futureDate(14),
    timeStart: '12:00',
    timeEnd: '13:00',
    timezone: 'Europe/Copenhagen',
    eventType: 'webinar',
    locationType: 'online',
    locationName: null,
    locationAddress: null,
    locationCity: null,
    locationCountry: null,
    onlineUrl: 'https://zoom.us/j/123456789',
    benefits: [
      'Lær basics på 45 minutter',
      'Stil spørgsmål live',
      'Få optagelsen bagefter'
    ],
    price: null,
    priceCurrency: 'DKK',
    priceNote: null,
    isFree: true,
    spotsTotal: null,
    spotsLeft: null,
    registrationUrl: 'https://learnai.nu/webinar-signup',
    registrationDeadline: futureDate(13),
    organizer: 'Learnai.nu',
    organizerUrl: 'https://learnai.nu',
    speakers: [
      {
        name: 'Anders Pedersen',
        title: 'AI Konsulent',
        company: 'Learnai.nu',
        bioDa: 'Anders har hjulpet 100+ virksomheder med at komme i gang med AI.',
        bioEn: 'Anders has helped 100+ companies get started with AI.',
        imageUrl: null,
      }
    ],
    level: 'begynder',
    imageUrl: null,
    imageAlt: null,
    locale: 'da',
    translationOf: null,
    published: true,
    featured: true,
  },
  {
    title: 'AI Workshop: Byg din egen chatbot',
    slug: 'workshop-byg-chatbot',
    shortDescription: 'Hands-on workshop hvor du bygger en fungerende chatbot med ChatGPT API.',
    fullDescription: `# Workshop: Byg din egen chatbot

I denne praktiske workshop bygger du en fungerende chatbot fra bunden ved hjælp af ChatGPT API.

## Forudsætninger
- Grundlæggende programmeringserfaring
- Medbragt laptop

## Du lærer
- OpenAI API basics
- Prompt engineering til chatbots
- Kontekststyring og hukommelse
- Best practices for produktion`,
    eventDate: futureDate(21),
    timeStart: '09:00',
    timeEnd: '16:00',
    timezone: 'Europe/Copenhagen',
    eventType: 'workshop',
    locationType: 'fysisk',
    locationName: 'Tech Collective',
    locationAddress: 'Nørrebrogade 45',
    locationCity: 'København',
    locationCountry: 'Danmark',
    onlineUrl: null,
    benefits: [
      'Byg en fungerende chatbot',
      'Kode du kan tage med hjem',
      'Frokost inkluderet',
      'Max 20 deltagere'
    ],
    price: 1995,
    priceCurrency: 'DKK',
    priceNote: 'ekskl. moms',
    isFree: false,
    spotsTotal: 20,
    spotsLeft: 8,
    registrationUrl: 'https://techcollective.dk/workshop',
    registrationDeadline: futureDate(18),
    organizer: 'Tech Collective',
    organizerUrl: 'https://techcollective.dk',
    speakers: [],
    level: 'øvet',
    imageUrl: null,
    imageAlt: null,
    locale: 'da',
    translationOf: null,
    published: true,
    featured: false,
  },
];

// ============================================
// RESOURCES
// ============================================
const resources = [
  {
    title: 'Lex Fridman Podcast',
    slug: 'lex-fridman-podcast',
    description: 'Dybdegående samtaler med verdens førende AI-forskere, tech-ledere og tænkere.',
    resourceType: 'podcast',
    externalUrl: 'https://lexfridman.com/podcast',
    podcastPlatform: 'Alle platforme',
    podcastHost: 'Lex Fridman',
    podcastFrequency: 'Ugentligt',
    spotifyUrl: 'https://open.spotify.com/show/2MAi0BvDc6GTFvKFPXnkCL',
    appleUrl: 'https://podcasts.apple.com/podcast/lex-fridman-podcast/id1434243584',
    bookAuthor: null,
    bookIsbn: null,
    bookPublisher: null,
    bookYear: null,
    bookPages: null,
    amazonUrl: null,
    saxoUrl: null,
    youtubeChannel: null,
    youtubeHandle: null,
    youtubeSubscriberCount: null,
    youtubeVideoCount: null,
    contentLanguage: 'Engelsk',
    topics: ['AI Research', 'Machine Learning', 'Tech', 'Filosofi'],
    targetAudience: 'AI-entusiaster og tech-interesserede',
    imageUrl: null,
    imageAlt: null,
    rating: 5,
    recommendationNote: 'Den bedste podcast til dybdegående AI-samtaler. Episoderne med Andrej Karpathy og Sam Altman er must-listens.',
    locale: 'da',
    translationOf: null,
    published: true,
    featured: true,
  },
  {
    title: 'Praktisk AI Podcast',
    slug: 'praktisk-ai-podcast',
    description: 'Dansk podcast om praktisk anvendelse af AI i virksomheder.',
    resourceType: 'podcast',
    externalUrl: 'https://praktiskai.dk',
    podcastPlatform: 'Spotify, Apple',
    podcastHost: 'Morten & Søren',
    podcastFrequency: 'Hver anden uge',
    spotifyUrl: 'https://open.spotify.com/show/praktiskai',
    appleUrl: 'https://podcasts.apple.com/podcast/praktisk-ai',
    bookAuthor: null,
    bookIsbn: null,
    bookPublisher: null,
    bookYear: null,
    bookPages: null,
    amazonUrl: null,
    saxoUrl: null,
    youtubeChannel: null,
    youtubeHandle: null,
    youtubeSubscriberCount: null,
    youtubeVideoCount: null,
    contentLanguage: 'Dansk',
    topics: ['AI i praksis', 'Virksomheder', 'Cases'],
    targetAudience: 'Danske erhvervsfolk',
    imageUrl: null,
    imageAlt: null,
    rating: 4,
    recommendationNote: 'Perfekt til dig der vil høre om AI på dansk med fokus på danske virksomheder.',
    locale: 'da',
    translationOf: null,
    published: true,
    featured: true,
  },
  {
    title: 'AI 2041: Ten Visions for Our Future',
    slug: 'ai-2041',
    description: 'Kai-Fu Lee og Chen Qiufan kombinerer sci-fi fortællinger med AI-ekspertise.',
    resourceType: 'bog',
    externalUrl: 'https://ai2041.com',
    podcastPlatform: null,
    podcastHost: null,
    podcastFrequency: null,
    spotifyUrl: null,
    appleUrl: null,
    bookAuthor: 'Kai-Fu Lee & Chen Qiufan',
    bookIsbn: '978-0593238295',
    bookPublisher: 'Currency',
    bookYear: 2021,
    bookPages: 496,
    amazonUrl: 'https://amazon.com/dp/0593238295',
    saxoUrl: 'https://saxo.com/ai-2041',
    youtubeChannel: null,
    youtubeHandle: null,
    youtubeSubscriberCount: null,
    youtubeVideoCount: null,
    contentLanguage: 'Engelsk',
    topics: ['AI Fremtid', 'Sci-fi', 'Teknologi'],
    targetAudience: 'Alle interesserede i AI\'s fremtid',
    imageUrl: null,
    imageAlt: null,
    rating: 5,
    recommendationNote: 'En unik kombination af science fiction og fakta der gør AI\'s muligheder håndgribelige.',
    locale: 'da',
    translationOf: null,
    published: true,
    featured: true,
  },
  {
    title: 'Menneske og maskine',
    slug: 'menneske-og-maskine',
    description: 'Dansk bog om AI\'s indflydelse på arbejdsmarkedet og samfundet.',
    resourceType: 'bog',
    externalUrl: 'https://gyldendal.dk/menneske-og-maskine',
    podcastPlatform: null,
    podcastHost: null,
    podcastFrequency: null,
    spotifyUrl: null,
    appleUrl: null,
    bookAuthor: 'Thomas Bolander',
    bookIsbn: '978-8702123456',
    bookPublisher: 'Gyldendal',
    bookYear: 2023,
    bookPages: 256,
    amazonUrl: null,
    saxoUrl: 'https://saxo.com/menneske-og-maskine',
    youtubeChannel: null,
    youtubeHandle: null,
    youtubeSubscriberCount: null,
    youtubeVideoCount: null,
    contentLanguage: 'Dansk',
    topics: ['AI og samfund', 'Arbejdsmarked', 'Etik'],
    targetAudience: 'Danske læsere interesseret i AI\'s samfundsmæssige påvirkning',
    imageUrl: null,
    imageAlt: null,
    rating: 4,
    recommendationNote: 'En velskrevet dansk bog der tager de vigtige diskussioner om AI og fremtidens arbejde.',
    locale: 'da',
    translationOf: null,
    published: true,
    featured: false,
  },
  {
    title: '3Blue1Brown',
    slug: '3blue1brown',
    description: 'Fantastiske visuelle forklaringer af matematik og machine learning koncepter.',
    resourceType: 'youtube',
    externalUrl: 'https://youtube.com/@3blue1brown',
    podcastPlatform: null,
    podcastHost: null,
    podcastFrequency: null,
    spotifyUrl: null,
    appleUrl: null,
    bookAuthor: null,
    bookIsbn: null,
    bookPublisher: null,
    bookYear: null,
    bookPages: null,
    amazonUrl: null,
    saxoUrl: null,
    youtubeChannel: '3Blue1Brown',
    youtubeHandle: '@3blue1brown',
    youtubeSubscriberCount: '6M+',
    youtubeVideoCount: 150,
    contentLanguage: 'Engelsk',
    topics: ['Matematik', 'Neural Networks', 'Visualisering'],
    targetAudience: 'Alle der vil forstå matematikken bag AI',
    imageUrl: null,
    imageAlt: null,
    rating: 5,
    recommendationNote: 'De bedste visualiseringer af hvordan neural networks faktisk virker. Serien om deep learning er guld værd.',
    locale: 'da',
    translationOf: null,
    published: true,
    featured: true,
  },
  {
    title: 'Andrej Karpathy',
    slug: 'andrej-karpathy',
    description: 'Tidligere Tesla AI Director deler dyb viden om neural networks og AI.',
    resourceType: 'youtube',
    externalUrl: 'https://youtube.com/@AndrejKarpathy',
    podcastPlatform: null,
    podcastHost: null,
    podcastFrequency: null,
    spotifyUrl: null,
    appleUrl: null,
    bookAuthor: null,
    bookIsbn: null,
    bookPublisher: null,
    bookYear: null,
    bookPages: null,
    amazonUrl: null,
    saxoUrl: null,
    youtubeChannel: 'Andrej Karpathy',
    youtubeHandle: '@AndrejKarpathy',
    youtubeSubscriberCount: '500K+',
    youtubeVideoCount: 20,
    contentLanguage: 'Engelsk',
    topics: ['Neural Networks', 'LLM', 'Deep Learning', 'Tutorials'],
    targetAudience: 'Udviklere og AI-praktikere',
    imageUrl: null,
    imageAlt: null,
    rating: 5,
    recommendationNote: 'Hans "Let\'s build GPT from scratch" er den bedste forklaring af transformers der findes.',
    locale: 'da',
    translationOf: null,
    published: true,
    featured: true,
  },
];

// ============================================
// SEED FUNCTION
// ============================================
async function seed() {
  console.log('🌱 Starting seed...\n');

  try {
    // Seed articles
    console.log('📰 Seeding articles...');
    for (const article of articles) {
      await addDoc(collection(db, 'articles'), article);
      console.log(`  ✓ ${article.title}`);
    }

    // Seed prompt categories
    console.log('\n📁 Seeding prompt categories...');
    for (const category of promptCategories) {
      await addDoc(collection(db, 'promptCategories'), category);
      console.log(`  ✓ ${category.name}`);
    }

    // Seed prompts
    console.log('\n✨ Seeding prompts...');
    for (const prompt of prompts) {
      await addDoc(collection(db, 'prompts'), prompt);
      console.log(`  ✓ ${prompt.title}`);
    }

    // Seed courses
    console.log('\n📚 Seeding courses...');
    for (const course of courses) {
      await addDoc(collection(db, 'courses'), course);
      console.log(`  ✓ ${course.title}`);
    }

    // Seed events
    console.log('\n📅 Seeding events...');
    for (const event of events) {
      await addDoc(collection(db, 'events'), event);
      console.log(`  ✓ ${event.title}`);
    }

    // Seed resources
    console.log('\n🎧 Seeding resources...');
    for (const resource of resources) {
      await addDoc(collection(db, 'resources'), resource);
      console.log(`  ✓ ${resource.title}`);
    }

    console.log('\n✅ Seed completed successfully!');
    console.log('\nData added:');
    console.log(`  - ${articles.length} articles`);
    console.log(`  - ${promptCategories.length} prompt categories`);
    console.log(`  - ${prompts.length} prompts`);
    console.log(`  - ${courses.length} courses`);
    console.log(`  - ${events.length} events`);
    console.log(`  - ${resources.length} resources`);

  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }

  process.exit(0);
}

seed();
