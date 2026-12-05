/**
 * Seed de contas (bolsões) e funcionários.
 * Uso: npm run seed   (lê a configuração do Firebase do arquivo .env)
 *
 * Só sorteia os saldos na primeira execução. Para refazer do zero, apague
 * as coleções contas, funcionarios e o documento controle/seed no console.
 * O app também executa este mesmo seed automaticamente ao abrir.
 */
import { initializeApp } from 'firebase/app';
import { connectFirestoreEmulator, getFirestore, terminate } from 'firebase/firestore';
import { seedSeNecessario } from '../src/lib/seed';

const env = process.env;
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

const emulador = env.VITE_FIRESTORE_EMULATOR;

if (!config.projectId || (!emulador && !config.apiKey)) {
  console.error('Configuração ausente. Copie .env.example para .env e preencha.');
  process.exit(1);
}

const db = getFirestore(initializeApp(config));
if (emulador) {
  const [host, porta] = emulador.split(':');
  connectFirestoreEmulator(db, host, Number(porta));
}
const aplicado = await seedSeNecessario(db);
console.log(
  aplicado
    ? 'Seed aplicado: 3 contas e funcionários criados.'
    : 'Seed já existia (controle/seed). Nada foi alterado.',
);
await terminate(db);
process.exit(0);
