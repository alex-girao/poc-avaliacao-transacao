import { useFlip } from '../hooks/useFlip';
import { formatBRL, formatHora } from '../lib/format';
import { nomeRegiao, type Transacao } from '../types';
import { StatusBadge } from './StatusBadge';

export type Aba = 'pendentes' | 'delegadas' | 'concluidas';

const ABAS: { id: Aba; rotulo: string }[] = [
  { id: 'pendentes', rotulo: 'Pendentes' },
  { id: 'delegadas', rotulo: 'Delegadas' },
  { id: 'concluidas', rotulo: 'Decididas' },
];

interface Props {
  aba: Aba;
  onAba: (a: Aba) => void;
  contagem: Record<Aba, number>;
  itens: Transacao[];
  novos: Set<string>;
  selecionadaId: string | null;
  onSelecionar: (id: string) => void;
  reduzMovimento: boolean;
  carregando: boolean;
}

const VAZIO: Record<Aba, string> = {
  pendentes: 'Nenhuma transação pendente. Novas transações aparecem aqui em tempo real.',
  delegadas: 'Nenhuma transação delegada.',
  concluidas: 'Nenhuma transação decidida ainda.',
};

export function TransactionQueue(props: Props) {
  const { aba, onAba, contagem, itens, novos, selecionadaId, onSelecionar } = props;
  const registrar = useFlip(aba + '|' + itens.map((t) => t.id).join(','), props.reduzMovimento);

  return (
    <section className="fila" aria-label="Fila de transações">
      <div className="abas" role="tablist">
        {ABAS.map((a) => (
          <button
            key={a.id}
            type="button"
            role="tab"
            aria-selected={aba === a.id}
            className={`aba${aba === a.id ? ' aba--ativa' : ''}`}
            onClick={() => onAba(a.id)}
          >
            {a.rotulo}
            <span className="aba__contagem">{contagem[a.id]}</span>
          </button>
        ))}
      </div>

      <ul className="fila__lista">
        {props.carregando && <li className="fila__vazio">Carregando…</li>}
        {!props.carregando && itens.length === 0 && <li className="fila__vazio">{VAZIO[aba]}</li>}
        {itens.map((t) => (
          <li key={t.id} ref={registrar(t.id)} className="fila__item">
            <button
              type="button"
              className={
                'card' +
                (novos.has(t.id) ? ' card--novo' : '') +
                (selecionadaId === t.id ? ' card--selecionado' : '')
              }
              onClick={() => onSelecionar(t.id)}
              aria-current={selecionadaId === t.id ? 'true' : undefined}
            >
              <span className="card__linha">
                <span className="card__descricao">{t.descricao}</span>
                <span className="card__valor">{formatBRL(t.valor)}</span>
              </span>
              <span className="card__linha card__linha--meta">
                <span className="card__cliente">{t.cliente}</span>
                <span className="card__hora">{formatHora(t.data)}</span>
              </span>
              <span className="card__linha card__linha--meta">
                <span className="tag">{nomeRegiao(t.regiaoDebitada ?? t.regiaoSugerida)}</span>
                {t.status !== 'pendente' && <StatusBadge status={t.status} />}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
