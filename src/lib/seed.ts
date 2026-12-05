import { doc, runTransaction, serverTimestamp, type Firestore } from 'firebase/firestore';
import { FUNCIONARIOS_SEED, randValor } from './fakeData';
import { REGIOES } from '../types';

/**
 * Cria contas (com saldo sorteado entre R$ 300 e R$ 100.000) e funcionários
 * apenas na primeira inicialização. Roda numa transação do Firestore usando
 * `controle/seed` como marcador, então chamadas simultâneas (várias abas, ou
 * o script de seed junto com o app) não sorteiam os saldos duas vezes.
 *
 * Retorna true se o seed foi aplicado agora, false se já existia.
 */
export async function seedSeNecessario(db: Firestore): Promise<boolean> {
  const marcadorRef = doc(db, 'controle', 'seed');
  return runTransaction(db, async (tx) => {
    const marcador = await tx.get(marcadorRef);
    if (marcador.exists()) return false;

    for (const r of REGIOES) {
      tx.set(doc(db, 'contas', r.id), { nome: r.nome, saldo: randValor(300, 100_000) });
    }
    for (const f of FUNCIONARIOS_SEED) {
      tx.set(doc(db, 'funcionarios', f.id), { nome: f.nome, cargo: f.cargo });
    }
    tx.set(marcadorRef, { criadoEm: serverTimestamp() });
    return true;
  });
}
