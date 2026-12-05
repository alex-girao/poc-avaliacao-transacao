import { useEffect, useState } from 'react';
import { GERADOR_INTERVALO_MAX_MS, GERADOR_INTERVALO_MIN_MS } from '../config';
import { randInt } from '../lib/fakeData';
import { gerarTransacao } from '../services/transacoes';

/**
 * Simulador: enquanto o painel está aberto, gera uma transação em intervalos
 * aleatórios de 1 a 4 minutos, sorteando o próximo intervalo após cada geração.
 *
 * Versão express: sem lock entre abas. Como mitigação simples, uma aba em
 * segundo plano não gera (só reagenda). Retorna o horário previsto da próxima.
 */
export function useGerador(ativo: boolean): number | null {
  const [proximaEm, setProximaEm] = useState<number | null>(null);

  useEffect(() => {
    if (!ativo) return;
    let timer: number | undefined;
    let cancelado = false;

    const agendar = () => {
      const espera = randInt(GERADOR_INTERVALO_MIN_MS, GERADOR_INTERVALO_MAX_MS);
      setProximaEm(Date.now() + espera);
      timer = window.setTimeout(async () => {
        if (cancelado) return;
        if (document.visibilityState === 'visible') {
          try {
            await gerarTransacao();
          } catch (e) {
            console.error('Falha ao gerar transação automática', e);
          }
        }
        if (!cancelado) agendar();
      }, espera);
    };

    agendar();
    return () => {
      cancelado = true;
      window.clearTimeout(timer);
      setProximaEm(null);
    };
  }, [ativo]);

  return proximaEm;
}
