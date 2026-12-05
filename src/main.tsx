import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { firebaseConfigurado } from './firebase';
import './styles.css';

function SemConfiguracao() {
  return (
    <div className="tela-aviso">
      <h1>Firebase não configurado</h1>
      <p>
        Copie <code>.env.example</code> para <code>.env</code>, preencha com a configuração do app
        Web do seu projeto Firebase e reinicie o servidor. Veja o README.
      </p>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>{firebaseConfigurado ? <App /> : <SemConfiguracao />}</StrictMode>,
);
