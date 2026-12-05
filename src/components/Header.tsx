import { useEffect, useState } from 'react';
import { APP_NAME } from '../config';

interface Props {
  proximaEm: number | null;
  gerando: boolean;
  onGerar: () => void;
}

function Contagem({ alvo }: { alvo: number }) {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setAgora(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const s = Math.max(0, Math.round((alvo - agora) / 1000));
  const mm = Math.floor(s / 60);
  const ss = String(s % 60).padStart(2, '0');
  return (
    <span className="header__prox" aria-live="off">
      Próxima automática em {mm}:{ss}
    </span>
  );
}

export function Header({ proximaEm, gerando, onGerar }: Props) {
  return (
    <header className="header">
      <div className="header__marca">
        <span className="header__logo" aria-hidden="true" />
        <h1>{APP_NAME}</h1>
      </div>
      <div className="header__acoes">
        {proximaEm !== null && <Contagem alvo={proximaEm} />}
        <button type="button" className="btn btn--primario" onClick={onGerar} disabled={gerando}>
          {gerando ? 'Gerando…' : 'Gerar transação'}
        </button>
      </div>
    </header>
  );
}
