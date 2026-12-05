import type { Funcionario, RegiaoId } from '../types';
import { REGIOES } from '../types';

export const FUNCIONARIOS_SEED: Funcionario[] = [
  { id: 'f1', nome: 'Mariana Duarte', cargo: 'Gerente Financeira' },
  { id: 'f2', nome: 'Rafael Monteiro', cargo: 'Analista de Tesouraria' },
  { id: 'f3', nome: 'Camila Rezende', cargo: 'Coordenadora de Contas a Pagar' },
  { id: 'f4', nome: 'Lucas Fontana', cargo: 'Controller' },
  { id: 'f5', nome: 'Beatriz Nogueira', cargo: 'Analista Financeira Sênior' },
  { id: 'f6', nome: 'Thiago Albuquerque', cargo: 'Diretor Financeiro' },
  { id: 'f7', nome: 'Juliana Prado', cargo: 'Especialista em Compliance' },
];

const DESCRICOES = [
  'Pagamento de fornecedor de malte',
  'Frete rodoviário de distribuição',
  'Compra de garrafas e embalagens',
  'Manutenção de linha de envase',
  'Campanha de marketing regional',
  'Reembolso de despesas de viagem',
  'Serviço de consultoria tributária',
  'Licenças de software corporativo',
  'Aluguel de centro de distribuição',
  'Compra de lúpulo importado',
  'Energia elétrica da unidade fabril',
  'Patrocínio de evento esportivo',
  'Serviço de limpeza industrial',
  'Locação de empilhadeiras',
  'Treinamento de equipe comercial',
];

const CLIENTES = [
  'Distribuidora Horizonte Ltda.',
  'Mercado Bom Preço S.A.',
  'Bar e Lanchonete Estrela',
  'Logística Atlântico Ltda.',
  'Nordic Beverages AB',
  'Rede Supermercados Vale Verde',
  'Embalagens Sul Brasil S.A.',
  'Agro Cevada do Cerrado',
  'Hamburg Trade GmbH',
  'Empório Central Comércio',
  'Transportadora Rota Norte',
  'Copenhagen Drinks ApS',
];

const BANCOS = [
  'Banco do Brasil',
  'Itaú Unibanco',
  'Bradesco',
  'Santander',
  'Caixa Econômica Federal',
  'Nubank',
  'Banco Inter',
  'BTG Pactual',
  'Banco Aurora (fictício)',
  'Banco Meridiano (fictício)',
];

export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Valor com centavos, entre min e max (inclusive). */
export function randValor(min: number, max: number): number {
  return randInt(min * 100, max * 100) / 100;
}

export function transacaoFicticia() {
  const regiao: RegiaoId = pick(REGIOES).id;
  return {
    descricao: pick(DESCRICOES),
    valor: randValor(100, 20_000),
    cliente: pick(CLIENTES),
    bancoOrigem: pick(BANCOS),
    regiaoSugerida: regiao,
    aprovadorSugerido: pick(FUNCIONARIOS_SEED).id,
  };
}
