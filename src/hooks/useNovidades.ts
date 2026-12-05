import { useEffect, useRef, useState } from 'react';

const DURACAO_DESTAQUE_MS = 2000;

/**
 * Detecta ids que apareceram depois da primeira carga (transações que
 * "chegaram" com o painel aberto). Cada id fica marcado como novo por ~2s,
 * tempo da faixa amarela de destaque, com timer próprio.
 */
export function useNovidades(ids: string[], pronto: boolean): Set<string> {
  const conhecidos = useRef<Set<string> | null>(null);
  const timers = useRef<number[]>([]);
  const [novos, setNovos] = useState<Set<string>>(() => new Set());
  const chave = ids.join('|');

  useEffect(() => {
    if (!pronto) return;
    if (conhecidos.current === null) {
      conhecidos.current = new Set(ids);
      return;
    }
    const vistos = conhecidos.current;
    const chegaram = ids.filter((id) => !vistos.has(id));
    if (chegaram.length === 0) return;
    chegaram.forEach((id) => vistos.add(id));
    setNovos((prev) => new Set([...prev, ...chegaram]));
    const t = window.setTimeout(() => {
      setNovos((prev) => {
        const s = new Set(prev);
        chegaram.forEach((id) => s.delete(id));
        return s;
      });
    }, DURACAO_DESTAQUE_MS);
    timers.current.push(t);
    // ids muda de identidade a cada snapshot; a chave estável é o conteúdo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pronto, chave]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  return novos;
}
