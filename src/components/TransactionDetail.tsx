import { useState } from 'react';
import { MSG_SALDO_INSUFICIENTE } from '../config';
import { formatBRL, formatDataHora } from '../lib/format';
import {
  aprovarTransacao,
  delegarTransacao,
  ErroNegocio,
  rejeitarTransacao,
} from '../services/transacoes';
import { nomeRegiao, type Conta, type Funcionario, type RegiaoId, type Transacao } from '../types';
import { StatusBadge } from './StatusBadge';

interface Props {
  transacao: Transacao | null;
  contas: Conta[];
  funcionarios: Funcionario[];
  onFechar: () => void;
}

type Modo = null | 'aprovar' | 'rejeitar' | 'delegar';

export function TransactionDetail({ transacao, contas, funcionarios, onFechar }: Props) {
  if (!transacao) {
    return (
      <section className="detalhe detalhe--vazio" aria-label="Detalhe da transação">
        <p>Toque numa transação da fila para ver os detalhes.</p>
      </section>
    );
  }
  // key: ao trocar de transação, o formulário de ação recomeça do zero.
  return (
    <DetalheConteudo
      key={transacao.id}
      t={transacao}
      contas={contas}
      funcionarios={funcionarios}
      onFechar={onFechar}
    />
  );
}

function DetalheConteudo({
  t,
  contas,
  funcionarios,
  onFechar,
}: {
  t: Transacao;
  contas: Conta[];
  funcionarios: Funcionario[];
  onFechar: () => void;
}) {
  const [modo, setModo] = useState<Modo>(null);
  const [regiao, setRegiao] = useState<RegiaoId>(t.regiaoSugerida);
  const [funcionarioId, setFuncionarioId] = useState<string>(t.aprovadorSugerido);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const nomeFunc = (id: string | null) => {
    if (!id) return '—';
    const f = funcionarios.find((x) => x.id === id);
    return f ? `${f.nome} (${f.cargo})` : id;
  };

  const decidivel = t.status === 'pendente' || t.status === 'delegada';
  const contaEscolhida = contas.find((c) => c.id === regiao);
  const saldoInsuficiente =
    contaEscolhida !== undefined &&
    Math.round(contaEscolhida.saldo * 100) < Math.round(t.valor * 100);

  const executar = async (acao: () => Promise<void>) => {
    setOcupado(true);
    setErro(null);
    try {
      await acao();
      setModo(null);
    } catch (e) {
      setErro(
        e instanceof ErroNegocio
          ? e.message
          : 'Não foi possível concluir a operação. Verifique a conexão e tente novamente.',
      );
      if (!(e instanceof ErroNegocio)) console.error(e);
    } finally {
      setOcupado(false);
    }
  };

  const escolherModo = (m: Modo) => {
    setErro(null);
    setModo(m);
  };

  return (
    <section className="detalhe" aria-label="Detalhe da transação">
      <div className="detalhe__topo">
        <button type="button" className="btn btn--fantasma detalhe__voltar" onClick={onFechar}>
          ← Voltar
        </button>
        <StatusBadge status={t.status} />
      </div>

      <div className="detalhe__corpo">
        <h2 className="detalhe__descricao">{t.descricao}</h2>
        <p className="detalhe__valor">{formatBRL(t.valor)}</p>

        <dl className="campos">
          <div>
            <dt>Data</dt>
            <dd>{formatDataHora(t.data)}</dd>
          </div>
          <div>
            <dt>Cliente</dt>
            <dd>{t.cliente}</dd>
          </div>
          <div>
            <dt>Banco de origem</dt>
            <dd>{t.bancoOrigem}</dd>
          </div>
          <div>
            <dt>Região sugerida</dt>
            <dd>{nomeRegiao(t.regiaoSugerida)}</dd>
          </div>
          <div>
            <dt>Aprovador sugerido</dt>
            <dd>{nomeFunc(t.aprovadorSugerido)}</dd>
          </div>
          {t.responsavel && (
            <div>
              <dt>Responsável (delegada)</dt>
              <dd>{nomeFunc(t.responsavel)}</dd>
            </div>
          )}
          {t.regiaoDebitada && (
            <div>
              <dt>Região debitada</dt>
              <dd>{nomeRegiao(t.regiaoDebitada)}</dd>
            </div>
          )}
          {t.decididaEm && (
            <div>
              <dt>Última decisão</dt>
              <dd>{formatDataHora(t.decididaEm)}</dd>
            </div>
          )}
        </dl>

        {decidivel && modo === 'aprovar' && (
          <fieldset className="painel-acao" disabled={ocupado}>
            <legend>Debitar de qual região?</legend>
            <div className="opcoes">
              {contas.map((c) => {
                const insuf = Math.round(c.saldo * 100) < Math.round(t.valor * 100);
                return (
                  <label
                    key={c.id}
                    className={`opcao${regiao === c.id ? ' opcao--ativa' : ''}${insuf ? ' opcao--insuficiente' : ''}`}
                  >
                    <input
                      type="radio"
                      name="regiao"
                      value={c.id}
                      checked={regiao === c.id}
                      onChange={() => {
                        setRegiao(c.id);
                        setErro(null);
                      }}
                    />
                    <span className="opcao__nome">
                      {c.nome}
                      {c.id === t.regiaoSugerida && <span className="tag tag--sugerida">sugerida</span>}
                    </span>
                    <span className="opcao__saldo">{formatBRL(c.saldo)}</span>
                  </label>
                );
              })}
            </div>
            {saldoInsuficiente && (
              <p className="aviso" role="alert">
                {MSG_SALDO_INSUFICIENTE}
              </p>
            )}
            <div className="painel-acao__botoes">
              <button type="button" className="btn btn--fantasma" onClick={() => escolherModo(null)}>
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn--primario"
                disabled={saldoInsuficiente || ocupado}
                onClick={() => executar(() => aprovarTransacao(t.id, regiao))}
              >
                {ocupado ? 'Aprovando…' : `Confirmar e debitar ${nomeRegiao(regiao)}`}
              </button>
            </div>
          </fieldset>
        )}

        {decidivel && modo === 'rejeitar' && (
          <div className="painel-acao">
            <p className="painel-acao__titulo">Rejeitar esta transação?</p>
            <div className="painel-acao__botoes">
              <button type="button" className="btn btn--fantasma" onClick={() => escolherModo(null)}>
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn--perigo"
                disabled={ocupado}
                onClick={() => executar(() => rejeitarTransacao(t.id))}
              >
                {ocupado ? 'Rejeitando…' : 'Confirmar rejeição'}
              </button>
            </div>
          </div>
        )}

        {decidivel && modo === 'delegar' && (
          <fieldset className="painel-acao" disabled={ocupado}>
            <legend>Delegar para</legend>
            <div className="opcoes">
              {funcionarios.map((f) => (
                <label key={f.id} className={`opcao${funcionarioId === f.id ? ' opcao--ativa' : ''}`}>
                  <input
                    type="radio"
                    name="funcionario"
                    value={f.id}
                    checked={funcionarioId === f.id}
                    onChange={() => setFuncionarioId(f.id)}
                  />
                  <span className="opcao__nome">
                    {f.nome}
                    {f.id === t.aprovadorSugerido && <span className="tag tag--sugerida">sugerido</span>}
                  </span>
                  <span className="opcao__saldo">{f.cargo}</span>
                </label>
              ))}
            </div>
            <div className="painel-acao__botoes">
              <button type="button" className="btn btn--fantasma" onClick={() => escolherModo(null)}>
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn--primario"
                disabled={ocupado}
                onClick={() => executar(() => delegarTransacao(t.id, funcionarioId))}
              >
                {ocupado ? 'Delegando…' : 'Confirmar delegação'}
              </button>
            </div>
          </fieldset>
        )}

        {erro && !(saldoInsuficiente && erro === MSG_SALDO_INSUFICIENTE) && (
          <p className="aviso" role="alert">
            {erro}
          </p>
        )}
      </div>

      {decidivel && modo === null && (
        <div className="detalhe__acoes">
          <button type="button" className="btn btn--primario" onClick={() => escolherModo('aprovar')}>
            Aprovar
          </button>
          <button type="button" className="btn btn--perigo" onClick={() => escolherModo('rejeitar')}>
            Rejeitar
          </button>
          <button type="button" className="btn btn--secundario" onClick={() => escolherModo('delegar')}>
            {t.status === 'delegada' ? 'Delegar de novo' : 'Delegar'}
          </button>
        </div>
      )}
    </section>
  );
}
