# Learnai.nu - AI Videns Platform

## Projekt Oversigt

**Projekt:** Learnai.nu - dansk/engelsk AI vidensplatform  
**Tagline:** "The Power of the Prompt - News & Knowledge"  
**Stack:** Next.js 14, TypeScript, Tailwind CSS, Firebase/Firestore, next-intl

## Quick Start

```bash
npm install
npm run dev
```

## Teknisk Stack

| Teknologi | Formål |
|-----------|--------|
| Next.js 14 | App Router, SSR/SSG |
| TypeScript | Type safety |
| Tailwind CSS | Styling med custom design system |
| Firebase | Firestore database, Auth, Hosting |
| next-intl | i18n (dansk/engelsk) |

## Mappestruktur

```
learnai-claude-code/
├── CLAUDE.md              # Denne fil - projektinstruktioner
├── docs/                  # Detaljeret dokumentation
│   ├── 01-BASIS-SETUP.md
│   ├── 02-ARTIKEL-SYSTEM.md
│   ├── 03-PROMPTBIBLIOTEK.md
│   ├── 04-KURSUSBIBLIOTEK.md
│   ├── 05-EVENT-OVERSIGT.md
│   └── 06-RESSOURCER.md
├── app/                   # Next.js App Router
│   └── [locale]/          # Locale-baseret routing
├── components/            # React komponenter
├── lib/                   # Utilities og services
│   ├── firebase.ts        # Firebase client config
│   ├── firebase-admin.ts  # Firebase Admin SDK
│   └── services/          # Data access layer
└── messages/              # i18n oversættelser
    ├── da.json
    └── en.json
```

## Vigtige Konventioner

### Kodekonventioner
- **Felter:** camelCase (Firestore standard)
- **Komponenter:** PascalCase
- **Filer:** kebab-case
- **TypeScript:** Strict mode, interfaces over types

### Design System
- **Baggrund:** `#1a1f2e` (bg-primary)
- **Kort:** `#252b3d` (bg-card)
- **Accent:** `#6366f1` (accent-primary)
- **Tekst:** `#F9FAFB` (heading), `#D1D5DB` (body)
- **Spacing:** 8px grid system

### i18n
- Default locale: `da` (dansk)
- Sekundær: `en` (engelsk)
- URL-struktur: `/da/nyheder`, `/en/news`

## Firestore Collections

| Collection | Beskrivelse |
|------------|-------------|
| `articles` | Nyheder, viden, guides |
| `prompts` | Promptbibliotek |
| `promptCategories` | Prompt kategorier |
| `courses` | Kursusbibliotek |
| `events` | Event kalender |
| `resources` | Podcasts, bøger, YouTube |
| `locales` | Sprogindstillinger |
| `siteSettings` | Site konfiguration |

## Arbejdsflow

Når du arbejder på dette projekt:

1. **Læs relevant dokumentation** i `/docs/` før du starter
2. **Respekter design systemet** - brug de definerede farver og spacing
3. **Husk i18n** - alle tekster skal være i begge sprog
4. **Tilgængelighed** - fokus states, ARIA labels, semantic HTML
5. **Firestore indexes** - tilføj nødvendige composite indexes

## Kommandoer

```bash
# Development
npm run dev

# Build
npm run build

# Firebase deploy
firebase deploy

# Type check
npm run type-check

# Lint
npm run lint
```

## Environment Variables

Opret `.env.local`:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
FIREBASE_SERVICE_ACCOUNT_KEY=
```

## Dokumentation

Se `/docs/` mappen for detaljeret dokumentation af hvert modul:

1. **01-BASIS-SETUP.md** - Projektsetup, design system, i18n, Firebase config
2. **02-ARTIKEL-SYSTEM.md** - Artikler (nyheder, viden, guides)
3. **03-PROMPTBIBLIOTEK.md** - Prompt library med copy funktion
4. **04-KURSUSBIBLIOTEK.md** - Kursus library med filtrering
5. **05-EVENT-OVERSIGT.md** - Event kalender med spots indicator
6. **06-RESSOURCER.md** - Podcasts, bøger, YouTube kanaler

## Prioriterede Features

Ved nye features, prioriter i denne rækkefølge:
1. Funktionalitet
2. Tilgængelighed (a11y)
3. Performance
4. Visuelt polish
