import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, deleteDoc, doc } from 'firebase/firestore';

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

async function cleanupDuplicates() {
  console.log('🧹 Cleaning up duplicate articles...\n');

  const articlesRef = collection(db, 'articles');
  const snapshot = await getDocs(articlesRef);

  const seenSlugs = new Map<string, string>(); // slug -> first doc id
  const duplicateIds: string[] = [];

  snapshot.docs.forEach((docSnapshot) => {
    const data = docSnapshot.data();
    const slug = data.slug;

    if (seenSlugs.has(slug)) {
      // This is a duplicate
      duplicateIds.push(docSnapshot.id);
    } else {
      // First occurrence
      seenSlugs.set(slug, docSnapshot.id);
    }
  });

  console.log(`Found ${duplicateIds.length} duplicates out of ${snapshot.docs.length} total articles.\n`);

  if (duplicateIds.length === 0) {
    console.log('✅ No duplicates found!');
    process.exit(0);
  }

  console.log('Deleting duplicates...');
  let deleted = 0;

  for (const docId of duplicateIds) {
    await deleteDoc(doc(db, 'articles', docId));
    deleted++;
    if (deleted % 10 === 0) {
      console.log(`  Deleted ${deleted}/${duplicateIds.length}...`);
    }
  }

  console.log(`\n🎉 Done! Deleted ${deleted} duplicate articles.`);
  console.log(`Remaining articles: ${snapshot.docs.length - deleted}`);
  process.exit(0);
}

cleanupDuplicates().catch((error) => {
  console.error('❌ Error:', error);
  process.exit(1);
});
