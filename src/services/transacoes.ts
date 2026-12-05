import { addDoc, collection, doc, runTransaction, Timestamp } from 'firebase/firestore';
import { getDb } from '../firebase';
import { transacaoFicticia } from '../lib/fakeData';
import { MSG_SALDO_INSUFICIENTE } from '../config';
import type { RegiaoId, StatusTransacao } from '../types';

export class ErroNegocio extends Error {}

export async function gerarTransacao(): Promise<void> {
  const db = getDb();
  await addDoc(collection(db, 'transacoes'), {
    ...transacaoFicticia(),
    data: Timestamp.now(),
    status: 'pendente' satisfies StatusTransacao,
    regiaoDebitada: null,
    responsavel: null,
    decididaEm: null,
  });
}

const DECIDIVEIS: StatusTransacao[] = ['pendente', 'delegada'];

/**
 * Aprova e debita numa única transação atômica: lê a transação e a conta,
 * valida status e saldo, debita e atualiza o status juntos.
 */
export async function aprovarTransacao(transacaoId: string, regiao: RegiaoId): Promise<void> {
  const db = getDb();
  const tRef = doc(db, 'transacoes', transacaoId);
  const cRef = doc(db, 'contas', regiao);

  await runTransaction(db, async (tx) => {
    const [tSnap, cSnap] = await Promise.all([tx.get(tRef), tx.get(cRef)]);
    if (!tSnap.exists()) throw new ErroNegocio('Transação não encontrada.');
    if (!cSnap.exists()) throw new ErroNegocio('Conta não encontrada.');

    const status = tSnap.get('status') as StatusTransacao;
    if (!DECIDIVEIS.includes(status)) {
      throw new ErroNegocio(`Esta transação já foi ${status}.`);
    }

    const valor = Number(tSnap.get('valor'));
    const saldo = Number(cSnap.get('saldo'));
    // Compara em centavos para evitar erro de ponto flutuante.
    const saldoCent = Math.round(saldo * 100);
    const valorCent = Math.round(valor * 100);
    if (saldoCent < valorCent) throw new ErroNegocio(MSG_SALDO_INSUFICIENTE);

    tx.update(cRef, { saldo: (saldoCent - valorCent) / 100 });
    tx.update(tRef, {
      status: 'aprovada' satisfies StatusTransacao,
      regiaoDebitada: regiao,
      decididaEm: Timestamp.now(),
    });
  });
}

/** Muda o status de uma transação ainda não decidida, validando dentro de uma transação. */
async function decidir(transacaoId: string, campos: Record<string, unknown>): Promise<void> {
  const db = getDb();
  const tRef = doc(db, 'transacoes', transacaoId);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(tRef);
    if (!snap.exists()) throw new ErroNegocio('Transação não encontrada.');
    const status = snap.get('status') as StatusTransacao;
    if (!DECIDIVEIS.includes(status)) throw new ErroNegocio(`Esta transação já foi ${status}.`);
    tx.update(tRef, { ...campos, decididaEm: Timestamp.now() });
  });
}

export function rejeitarTransacao(transacaoId: string): Promise<void> {
  return decidir(transacaoId, { status: 'rejeitada' satisfies StatusTransacao });
}

export function delegarTransacao(transacaoId: string, funcionarioId: string): Promise<void> {
  return decidir(transacaoId, {
    status: 'delegada' satisfies StatusTransacao,
    responsavel: funcionarioId,
  });
}
