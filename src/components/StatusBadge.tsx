import type { StatusTransacao } from '../types';

const ROTULO: Record<StatusTransacao, string> = {
  pendente: 'Pendente',
  aprovada: 'Aprovada',
  rejeitada: 'Rejeitada',
  delegada: 'Delegada',
};

export function StatusBadge({ status }: { status: StatusTransacao }) {
  return <span className={`badge badge--${status}`}>{ROTULO[status]}</span>;
}
