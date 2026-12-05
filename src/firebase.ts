import { initializeApp } from 'firebase/app';
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

/** Ex.: "127.0.0.1:8080" para usar o emulador local do Firestore. */
const emulador = import.meta.env.VITE_FIRESTORE_EMULATOR as string | undefined;

export const firebaseConfigurado = Boolean(
  config.projectId && (emulador || (config.apiKey && config.appId)),
);

function criarDb(): Firestore | null {
  if (!firebaseConfigurado) return null;
  const db = getFirestore(initializeApp(config));
  if (emulador) {
    const [host, porta] = emulador.split(':');
    connectFirestoreEmulator(db, host, Number(porta));
  }
  return db;
}

export const db = criarDb();

export function getDb(): Firestore {
  if (!db) throw new Error('Firebase não configurado. Preencha o arquivo .env.');
  return db;
}
