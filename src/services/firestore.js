// Firestore for the public pages. Import it dynamically: the library is large and
// a visitor needs it only near the reviews or when submitting the quiz.
import { addDoc, collection, getFirestore, onSnapshot, orderBy, query, serverTimestamp, where } from 'firebase/firestore';
import app from './firebaseApp';

export const db = getFirestore(app);

export const saveQuizResult = (data) =>
  addDoc(collection(db, 'quizResults'), { ...data, createdAt: serverTimestamp() });

export const watchPublishedTestimonials = (onDocs, onError) =>
  onSnapshot(
    query(collection(db, 'testimonials'), where('status', '==', 'published'), orderBy('createdAt', 'desc')),
    (snap) => onDocs(snap.docs.map((d) => d.data())),
    onError,
  );
