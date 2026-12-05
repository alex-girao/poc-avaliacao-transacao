import type { Timestamp } from 'firebase/firestore';

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const hora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
const dataHora = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

export const formatBRL = (v: number) => brl.format(v);

export const formatHora = (t: Timestamp | null | undefined) => (t ? hora.format(t.toDate()) : '—');

export const formatDataHora = (t: Timestamp | null | undefined) =>
  t ? dataHora.format(t.toDate()) : '—';
