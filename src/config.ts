/** Nome exibido no topo do painel. Troque aqui para alterar em todo o app. */
export const APP_NAME = 'ABI Ambev - EBEX';

/** Intervalo do gerador automático de transações (em ms). */
export const GERADOR_INTERVALO_MIN_MS = 60_000; // 1 minuto
export const GERADOR_INTERVALO_MAX_MS = 240_000; // 4 minutos

/** Quantas transações o painel escuta em tempo real (as mais recentes). */
export const LIMITE_TRANSACOES = 300;

export const MSG_SALDO_INSUFICIENTE =
  'Saldo insuficiente nesta região. Escolha outra região para debitar.';
