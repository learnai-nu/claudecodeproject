import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  doc,
  increment,
  updateDoc,
  QueryDocumentSnapshot
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { Prompt, PromptCategory } from '@/lib/types';
import { Locale } from '@/i18n.config';

function docToPrompt(docSnapshot: QueryDocumentSnapshot): Prompt {
  const data = docSnapshot.data();
  return {
    id: docSnapshot.id,
    title: data.title,
    slug: data.slug,
    description: data.description,
    promptText: data.promptText,
    aiTool: data.aiTool,
    categorySlug: data.categorySlug,
    useCase: data.useCase,
    tags: data.tags || [],
    difficulty: data.difficulty,
    variables: data.variables || [],
    tips: data.tips,
    exampleOutput: data.exampleOutput,
    copyCount: data.copyCount || 0,
    viewCount: data.viewCount || 0,
    locale: data.locale,
    translationOf: data.translationOf,
    published: data.published,
    featured: data.featured,
    createdAt: data.createdAt?.toDate(),
    updatedAt: data.updatedAt?.toDate(),
  };
}

function docToCategory(docSnapshot: QueryDocumentSnapshot): PromptCategory {
  const data = docSnapshot.data();
  return {
    id: docSnapshot.id,
    slug: data.slug,
    name: data.name,
    description: data.description,
    icon: data.icon,
    color: data.color,
    sortOrder: data.sortOrder,
    locale: data.locale,
  };
}

// Get prompts with filtering
export async function getPrompts(
  locale: Locale,
  options: {
    category?: string;
    aiTool?: string;
    difficulty?: string;
    search?: string;
    limit?: number;
  } = {}
): Promise<Prompt[]> {
  if (!isFirebaseConfigured || !db) return [];
  const promptsRef = collection(db, 'prompts');

  const constraints: Parameters<typeof query>[1][] = [
    where('locale', '==', locale),
    where('published', '==', true),
  ];

  if (options.category) {
    constraints.push(where('categorySlug', '==', options.category));
  }

  if (options.aiTool) {
    constraints.push(where('aiTool', '==', options.aiTool));
  }

  if (options.difficulty) {
    constraints.push(where('difficulty', '==', options.difficulty));
  }

  constraints.push(orderBy('copyCount', 'desc'));
  constraints.push(limit(options.limit || 50));

  const q = query(promptsRef, ...constraints);
  const snapshot = await getDocs(q);

  let prompts = snapshot.docs.map(docToPrompt);

  // Client-side search (Firestore doesn't support full-text search)
  if (options.search) {
    const searchLower = options.search.toLowerCase();
    prompts = prompts.filter(p =>
      p.title.toLowerCase().includes(searchLower) ||
      p.description.toLowerCase().includes(searchLower) ||
      p.tags.some(t => t.toLowerCase().includes(searchLower))
    );
  }

  return prompts;
}

// Get featured prompts
export async function getFeaturedPrompts(locale: Locale): Promise<Prompt[]> {
  if (!isFirebaseConfigured || !db) return [];
  const promptsRef = collection(db, 'prompts');
  const q = query(
    promptsRef,
    where('locale', '==', locale),
    where('published', '==', true),
    where('featured', '==', true),
    limit(6)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map(docToPrompt);
}

// Get categories
export async function getPromptCategories(locale: Locale): Promise<PromptCategory[]> {
  if (!isFirebaseConfigured || !db) return [];
  const categoriesRef = collection(db, 'promptCategories');
  const q = query(
    categoriesRef,
    where('locale', '==', locale),
    orderBy('sortOrder', 'asc')
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map(docToCategory);
}

// Get prompt by slug
export async function getPromptBySlug(locale: Locale, slug: string): Promise<Prompt | null> {
  if (!isFirebaseConfigured || !db) return null;
  const promptsRef = collection(db, 'prompts');
  const q = query(
    promptsRef,
    where('slug', '==', slug),
    where('locale', '==', locale),
    where('published', '==', true),
    limit(1)
  );

  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;

  return docToPrompt(snapshot.docs[0]);
}

// Get related prompts
export async function getRelatedPrompts(
  locale: Locale,
  prompt: Prompt,
  count: number = 3
): Promise<Prompt[]> {
  if (!isFirebaseConfigured || !db) return [];
  const promptsRef = collection(db, 'prompts');

  // Try to find prompts with same category
  const q = query(
    promptsRef,
    where('locale', '==', locale),
    where('categorySlug', '==', prompt.categorySlug),
    where('published', '==', true),
    orderBy('copyCount', 'desc'),
    limit(count + 1)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs
    .map(docToPrompt)
    .filter(p => p.id !== prompt.id)
    .slice(0, count);
}

// Increment copy count
export async function incrementCopyCount(promptId: string): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  const promptRef = doc(db, 'prompts', promptId);
  await updateDoc(promptRef, {
    copyCount: increment(1)
  });
}

// Increment view count
export async function incrementViewCount(promptId: string): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  const promptRef = doc(db, 'prompts', promptId);
  await updateDoc(promptRef, {
    viewCount: increment(1)
  });
}
