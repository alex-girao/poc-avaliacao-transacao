import { useLayoutEffect, useRef } from 'react';

/**
 * Animação FLIP para listas: quando itens mudam de posição (por exemplo,
 * um card novo entra no topo), os demais deslizam até o novo lugar em vez
 * de saltar. Anima apenas transform, para manter a fluidez no iPad.
 *
 * Uso: `const registrar = useFlip(dependencia, desativado)` e
 * `<li ref={registrar(id)}>`.
 */
export function useFlip(chave: unknown, desativado: boolean) {
  const elementos = useRef(new Map<string, HTMLElement>());
  const posicoes = useRef(new Map<string, number>());
  const callbacks = useRef(new Map<string, (el: HTMLElement | null) => void>());

  useLayoutEffect(() => {
    const novas = new Map<string, number>();
    elementos.current.forEach((el, id) => {
      // offsetTop ignora a rolagem da lista e transforms em andamento.
      novas.set(id, el.offsetTop);
    });

    if (!desativado) {
      novas.forEach((topo, id) => {
        const anterior = posicoes.current.get(id);
        if (anterior === undefined) return; // item novo: animação própria via CSS
        const delta = anterior - topo;
        if (Math.abs(delta) < 1) return;
        const el = elementos.current.get(id)!;
        el.style.transition = 'none';
        el.style.transform = `translateY(${delta}px)`;
        // Força o reflow antes de liberar a transição.
        void el.offsetHeight;
        el.style.transition = 'transform 300ms ease-out';
        el.style.transform = '';
      });
    }
    posicoes.current = novas;
  }, [chave, desativado]);

  return (id: string) => {
    let cb = callbacks.current.get(id);
    if (!cb) {
      cb = (el: HTMLElement | null) => {
        if (el) elementos.current.set(id, el);
        else {
          elementos.current.delete(id);
          callbacks.current.delete(id);
        }
      };
      callbacks.current.set(id, cb);
    }
    return cb;
  };
}
