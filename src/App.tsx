import { useEffect, useMemo, useState } from 'react';
import { BalanceCards } from './components/BalanceCards';
import { Header } from './components/Header';
import { TransactionDetail } from './components/TransactionDetail';
import { TransactionQueue, type Aba } from './components/TransactionQueue';
import { getDb } from './firebase';
import { useDados } from './hooks/useDados';
import { useGerador } from './hooks/useGerador';
import { useNovidades } from './hooks/useNovidades';
import { useReducedMotion } from './hooks/useReducedMotion';
import { seedSeNecessario } from './lib/seed';
import { gerarTransacao } from './services/transacoes';
import type { Transacao } from './types';

function filtrar(transacoes: Transacao[], aba: Aba): Transacao[] {
  switch (aba) {
    case 'pendentes':
      return transacoes.filter((t) => t.status === 'pendente');
    case 'delegadas':
      return transacoes.filter((t) => t.status === 'delegada');
    case 'concluidas':
      return transacoes.filter((t) => t.status === 'aprovada' || t.status === 'rejeitada');
  }
}

export default function App() {
  const [seedOk, setSeedOk] = useState(false);
  const [erroSeed, setErroSeed] = useState<string | null>(null);

  useEffect(() => {
    seedSeNecessario(getDb())
      .then(() => setSeedOk(true))
      .catch((e: Error) => setErroSeed(e.message));
  }, []);

  if (erroSeed) {
    return (
      <div className="tela-aviso">
        <h1>Não foi possível conectar ao Firestore</h1>
        <p>{erroSeed}</p>
        <p>Confira o arquivo .env, se o Firestore foi criado no projeto e se as regras foram publicadas.</p>
      </div>
    );
  }
  if (!seedOk) return <div className="tela-aviso">Conectando…</div>;
  return <Painel />;
}

function Painel() {
  const { contas, funcionarios, transacoes, carregando, erro } = useDados();
  const [aba, setAba] = useState<Aba>('pendentes');
  const [selecionadaId, setSelecionadaId] = useState<string | null>(null);
  const [gerando, setGerando] = useState(false);
  const [erroGerar, setErroGerar] = useState<string | null>(null);
  const reduzMovimento = useReducedMotion();
  const proximaEm = useGerador(true);

  const ids = useMemo(() => transacoes.map((t) => t.id), [transacoes]);
  const novos = useNovidades(ids, !carregando);

  const contagem = useMemo(
    () => ({
      pendentes: filtrar(transacoes, 'pendentes').length,
      delegadas: filtrar(transacoes, 'delegadas').length,
      concluidas: filtrar(transacoes, 'concluidas').length,
    }),
    [transacoes],
  );
  const itens = useMemo(() => filtrar(transacoes, aba), [transacoes, aba]);
  const selecionada = transacoes.find((t) => t.id === selecionadaId) ?? null;

  const onGerar = async () => {
    setGerando(true);
    setErroGerar(null);
    try {
      await gerarTransacao();
      setAba('pendentes');
    } catch (e) {
      console.error(e);
      setErroGerar('Não foi possível gerar a transação.');
    } finally {
      setGerando(false);
    }
  };

  return (
    <div className={`app${reduzMovimento ? ' app--reduzido' : ''}`}>
      <Header proximaEm={proximaEm} gerando={gerando} onGerar={onGerar} />
      {(erro || erroGerar) && (
        <p className="faixa-erro" role="alert">
          {erro ?? erroGerar}
        </p>
      )}
      <BalanceCards contas={contas} />
      <main className={`principal${selecionada ? ' principal--com-detalhe' : ''}`}>
        <TransactionQueue
          aba={aba}
          onAba={setAba}
          contagem={contagem}
          itens={itens}
          novos={novos}
          selecionadaId={selecionadaId}
          onSelecionar={setSelecionadaId}
          reduzMovimento={reduzMovimento}
          carregando={carregando}
        />
        <TransactionDetail
          transacao={selecionada}
          contas={contas}
          funcionarios={funcionarios}
          onFechar={() => setSelecionadaId(null)}
        />
      </main>
    </div>
  );
}
