import { formatBRL } from '../lib/format';
import type { Conta } from '../types';

export function BalanceCards({ contas }: { contas: Conta[] }) {
  return (
    <section className="saldos" aria-label="Saldos dos bolsões">
      {contas.map((c) => (
        <div key={c.id} className="saldo">
          <span className="saldo__nome">{c.nome}</span>
          <span className="saldo__valor">{formatBRL(c.saldo)}</span>
        </div>
      ))}
    </section>
  );
}
