// src/services/firebase.js
// Auth and Storage, for the signed-in area. Config lives in firebaseApp.js.
import app from './firebaseApp';
import { db } from './firestore';
import {
  getAuth,
  GoogleAuthProvider,
  connectAuthEmulator,
} from 'firebase/auth';
import {
  getStorage,
  connectStorageEmulator,
} from 'firebase/storage';

// Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Firestore
export { db };

// Storage
export const storage = getStorage(app);

// ─── OPTIONAL: Connect to local emulators during development ──
// Uncomment these when running firebase emulators locally:
//
// if (import.meta.env.DEV) {
//   connectAuthEmulator(auth, 'http://localhost:9099');
//   connectFirestoreEmulator(db, 'localhost', 8080);
//   connectStorageEmulator(storage, 'localhost', 9199);
// }

export default app;
