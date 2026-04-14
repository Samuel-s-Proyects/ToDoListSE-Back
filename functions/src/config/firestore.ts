import { getFirestore, Firestore } from "firebase-admin/firestore";
import { initializeApp, getApps } from "firebase-admin/app";

let firestoreInstance: Firestore | null = null;

function ensureAppInitialized(): void {
  if (getApps().length === 0) {
    initializeApp();
  }
}

export function getFirestoreClient(): Firestore {
  if (firestoreInstance) return firestoreInstance;

  ensureAppInitialized();
  firestoreInstance = getFirestore();
  return firestoreInstance;
}
