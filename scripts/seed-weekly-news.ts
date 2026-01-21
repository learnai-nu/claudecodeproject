import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, Timestamp, query, where, getDocs } from 'firebase/firestore';
import * as fs from 'fs';
import * as path from 'path';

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

// Map markdown categories to article types and categories
const categoryMapping: Record<string, { type: 'nyhed' | 'viden' | 'guide'; category: string }> = {
  'Headlines & Launches': { type: 'nyhed', category: 'Produktlanceringer' },
  'Deep Dives & Analysis': { type: 'viden', category: 'Analyse' },
  'Marketing': { type: 'viden', category: 'Marketing' },
  'Business': { type: 'nyhed', category: 'Forretning' },
  'Education': { type: 'nyhed', category: 'Uddannelse' },
  'Miscellaneous': { type: 'nyhed', category: 'Diverse' },
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[æ]/g, 'ae')
    .replace(/[ø]/g, 'oe')
    .replace(/[å]/g, 'aa')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 80);
}

interface ParsedStory {
  title: string;
  content: string;
  category: string;
  type: 'nyhed' | 'viden' | 'guide';
}

function parseMarkdownFile(filePath: string): ParsedStory[] {
  const content = fs.readFileSync(filePath, 'utf-8');
  const stories: ParsedStory[] = [];

  // Split by ## (main categories)
  const sections = content.split(/^## /m).slice(1);

  for (const section of sections) {
    const lines = section.split('\n');
    const sectionTitle = lines[0].trim();

    // Skip if no category mapping
    const mapping = categoryMapping[sectionTitle];
    if (!mapping) continue;

    // Find all ### (story titles)
    const sectionContent = lines.slice(1).join('\n');
    const storyMatches = sectionContent.split(/^### /m).slice(1);

    for (const storyBlock of storyMatches) {
      const storyLines = storyBlock.split('\n');
      const title = storyLines[0].trim();
      const storyContent = storyLines.slice(1).join('\n').trim();

      // Skip if empty or just "*Ingen væsentlige nyheder*"
      if (!storyContent || storyContent.includes('Ingen væsentlige nyheder')) {
        continue;
      }

      stories.push({
        title,
        content: storyContent,
        category: mapping.category,
        type: mapping.type,
      });
    }
  }

  return stories;
}

function getWeekDate(weekNumber: number, year: number = 2026): Date {
  // Get the first day of the year
  const firstDay = new Date(year, 0, 1);
  // Find the first Monday
  const dayOfWeek = firstDay.getDay();
  const daysToFirstMonday = dayOfWeek === 0 ? 1 : (dayOfWeek === 1 ? 0 : 8 - dayOfWeek);
  const firstMonday = new Date(year, 0, 1 + daysToFirstMonday);
  // Add weeks
  const weekDate = new Date(firstMonday);
  weekDate.setDate(firstMonday.getDate() + (weekNumber - 1) * 7);
  return weekDate;
}

async function seedWeeklyNews() {
  console.log('🗞️ Seeding weekly news from markdown files...\n');

  const newsDir = '/Users/jespergunrisschneider/Desktop/OMG CLAUDE/News';
  const files = [
    { file: 'Uge1_opsummering.md', week: 1 },
    { file: 'Uge2_opsummering.md', week: 2 },
  ];

  let totalStories = 0;
  const now = new Date();

  for (const { file, week } of files) {
    const filePath = path.join(newsDir, file);

    if (!fs.existsSync(filePath)) {
      console.log(`⚠️ File not found: ${file}`);
      continue;
    }

    console.log(`📄 Processing ${file}...`);
    const stories = parseMarkdownFile(filePath);

    const publishedAt = getWeekDate(week);

    for (const story of stories) {
      const slug = `uge${week}-${slugify(story.title)}`;

      // Check if article already exists
      const existingQuery = query(
        collection(db, 'articles'),
        where('slug', '==', slug)
      );
      const existingDocs = await getDocs(existingQuery);

      if (!existingDocs.empty) {
        console.log(`  ⏭️ Skipping (exists): ${story.title.substring(0, 50)}...`);
        continue;
      }

      const article = {
        title: story.title,
        slug: slug,
        intro: story.content.substring(0, 200) + (story.content.length > 200 ? '...' : ''),
        content: story.content,
        type: story.type,
        category: story.category,
        tags: ['AI', 'Tech', `Uge ${week}`],
        difficulty: 'begynder',
        featuredImageUrl: null,
        featuredImageAlt: null,
        faq: [],
        metaTitle: null,
        metaDescription: null,
        published: true,
        publishedAt: Timestamp.fromDate(publishedAt),
        author: 'LearnAI Redaktion',
        viewCount: 0,
        locale: 'da',
        translationOf: null,
        createdAt: Timestamp.fromDate(now),
        updatedAt: Timestamp.fromDate(now),
      };

      await addDoc(collection(db, 'articles'), article);
      console.log(`  ✅ ${story.title.substring(0, 60)}...`);
      totalStories++;
    }

    console.log(`  → ${stories.length} stories from Uge ${week}\n`);
  }

  console.log(`\n🎉 Done! Seeded ${totalStories} news articles.`);
  process.exit(0);
}

seedWeeklyNews().catch((error) => {
  console.error('❌ Error:', error);
  process.exit(1);
});
