// One-off migration (#8): copies the signed-in user's documents from the global `finances`
// collection to `users/{uid}/finances`. The `years` collection is dropped (D6): the years now come
// from the finances themselves.
//
// Usage:
//   set -a && source .env.production.local && set +a
//   MIGRATION_EMAIL=you@example.com MIGRATION_PASSWORD=your-password \
//     node scripts/migrate-user-data.ts --dry-run
//
// Run with --dry-run first, then without the flag to write. Run it before publishing the new
// firestore.rules, which no longer allow reading `finances`. The old documents are kept.

import { deleteApp, initializeApp } from 'firebase/app'
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth'
import {
  collection,
  doc,
  getDocs,
  getFirestore,
  query,
  serverTimestamp,
  Timestamp,
  where,
  writeBatch
} from 'firebase/firestore'

const REQUIRED_ENV = [
  'VITE_API_KEY',
  'VITE_AUTH_DOMAIN',
  'VITE_PROJECT_ID',
  'VITE_APP_ID',
  'MIGRATION_EMAIL',
  'MIGRATION_PASSWORD'
]

const missingEnv = REQUIRED_ENV.filter((key) => (process.env[key] ?? '') === '')
if (missingEnv.length > 0)
  throw new Error(`Missing environment variables: ${missingEnv.join(', ')}`)

const BATCH_CHUNK_SIZE = 500

const isDryRun = process.argv.includes('--dry-run')

const app = initializeApp({
  apiKey: process.env.VITE_API_KEY,
  authDomain: process.env.VITE_AUTH_DOMAIN,
  projectId: process.env.VITE_PROJECT_ID,
  storageBucket: process.env.VITE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_APP_ID
})
const auth = getAuth(app)
const firestore = getFirestore(app)

// The old timestamps are UTC strings (YYYY-MM-DDTHH:mm:ss)
const toTimestamp = (
  value: unknown
): Timestamp | ReturnType<typeof serverTimestamp> =>
  typeof value === 'string'
    ? Timestamp.fromDate(new Date(`${value}Z`))
    : serverTimestamp()

const { user } = await signInWithEmailAndPassword(
  auth,
  process.env.MIGRATION_EMAIL!,
  process.env.MIGRATION_PASSWORD!
)

const { docs } = await getDocs(
  query(collection(firestore, 'finances'), where('userRef', '==', user.uid))
)

console.log(`${docs.length} finances found for ${user.uid}`)

const chunks = Array.from(
  { length: Math.ceil(docs.length / BATCH_CHUNK_SIZE) },
  (_, index) =>
    docs.slice(index * BATCH_CHUNK_SIZE, (index + 1) * BATCH_CHUNK_SIZE)
)

if (!isDryRun) {
  for (const snapshots of chunks) {
    const batch = writeBatch(firestore)
    for (const snapshot of snapshots) {
      const { createdAt, updatedAt, ...data } = snapshot.data()
      delete data.userRef
      batch.set(doc(firestore, `users/${user.uid}/finances`, snapshot.id), {
        ...data,
        id: snapshot.id,
        createdAt: toTimestamp(createdAt),
        updatedAt: toTimestamp(updatedAt)
      })
    }
    await batch.commit()
  }
  console.log(`${docs.length} finances copied to users/${user.uid}/finances`)
}

await auth.signOut()
// Open Firebase connections would keep the Node process alive
await deleteApp(app)
