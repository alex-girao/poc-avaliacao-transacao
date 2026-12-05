import { useEffect, useState } from 'react';
import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { getDb } from '../firebase';
import { LIMITE_TRANSACOES } from '../config';
import type { Conta, Funcionario, Transacao } from '../types';
import { REGIOES } from '../types';

export interface Dados {
  contas: Conta[];
  funcionarios: Funcionario[];
  transacoes: Transacao[];
  carregando: boolean;
  erro: string | null;
}

/** Escuta contas, funcionários e transações em tempo real (onSnapshot). */
export function useDados(): Dados {
  const [contas, setContas] = useState<Conta[] | null>(null);
  const [funcionarios, setFuncionarios] = useState<Funcionario[] | null>(null);
  const [transacoes, setTransacoes] = useState<Transacao[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    const db = getDb();
    const onErro = (e: Error) => setErro(e.message);

    const unsubContas = onSnapshot(
      collection(db, 'contas'),
      (snap) => {
        const porId = new Map(snap.docs.map((d) => [d.id, d.data()]));
        // Ordem fixa: Brasil, North Europe, DTC.
        setContas(
          REGIOES.filter((r) => porId.has(r.id)).map((r) => {
            const d = porId.get(r.id)!;
            return { id: r.id, nome: String(d.nome ?? r.nome), saldo: Number(d.saldo ?? 0) };
          }),
        );
      },
      onErro,
    );

    const unsubFunc = onSnapshot(
      collection(db, 'funcionarios'),
      (snap) => {
        const lista = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Funcionario);
        lista.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
        setFuncionarios(lista);
      },
      onErro,
    );

    // Volume baixo: escuta as mais recentes e filtra por status no cliente,
    // o que dispensa índices compostos no Firestore.
    const unsubTx = onSnapshot(
      query(collection(db, 'transacoes'), orderBy('data', 'desc'), limit(LIMITE_TRANSACOES)),
      (snap) => setTransacoes(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Transacao)),
      onErro,
    );

    return () => {
      unsubContas();
      unsubFunc();
      unsubTx();
    };
  }, []);

  return {
    contas: contas ?? [],
    funcionarios: funcionarios ?? [],
    transacoes: transacoes ?? [],
    carregando: contas === null || funcionarios === null || transacoes === null,
    erro,
  };
}
