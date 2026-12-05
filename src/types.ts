import type { Timestamp } from 'firebase/firestore';

export type RegiaoId = 'brasil' | 'north-europe' | 'dtc';

export const REGIOES: { id: RegiaoId; nome: string }[] = [
  { id: 'brasil', nome: 'Brasil' },
  { id: 'north-europe', nome: 'North Europe' },
  { id: 'dtc', nome: 'DTC' },
];

export function nomeRegiao(id: RegiaoId | null | undefined): string {
  return REGIOES.find((r) => r.id === id)?.nome ?? '—';
}

export interface Conta {
  id: RegiaoId;
  nome: string;
  saldo: number;
}

export interface Funcionario {
  id: string;
  nome: string;
  cargo: string;
}

export type StatusTransacao = 'pendente' | 'aprovada' | 'rejeitada' | 'delegada';

export interface Transacao {
  id: string;
  descricao: string;
  valor: number;
  data: Timestamp;
  cliente: string;
  bancoOrigem: string;
  regiaoSugerida: RegiaoId;
  aprovadorSugerido: string; // id do funcionário
  status: StatusTransacao;
  regiaoDebitada: RegiaoId | null;
  responsavel: string | null; // id do funcionário, quando delegada
  decididaEm: Timestamp | null;
}
