# Painel de Transações ABI Ambev - EBEX

Especificação e prompt de implementação para o Claude Code. Projeto de validação (POC) com dados fictícios.

## Contexto

O cliente quer um painel onde transações financeiras chegam em tempo real. O usuário pode aprovar, rejeitar ou delegar cada transação a um funcionário. Quando ele aprova, o valor é debitado de uma das três contas (bolsões). O volume é baixo, na casa das dezenas de transações por dia.

## Versão express (entrega até amanhã, 12h)

O prazo é curto, então a primeira entrega cobre só o essencial. O layout vai direto para o Claude Code, sem passar pelo Claude Design, seguindo a estrutura da seção Layout e animação.

Entra na versão express:

- Fila de transações em tempo real com a animação de chegada
- Detalhe da transação
- Aprovar (com troca de região), rejeitar e delegar
- Três bolsões com débito atômico e bloqueio por saldo insuficiente
- Botão visível "Gerar transação"
- Layout responsivo funcionando no iPad

Fica para depois:

- Trava contra geração duplicada com várias abas abertas
- Histórico detalhado de eventos por transação (manter só o status final e o responsável)
- Passagem pelo Claude Design

## Stack

- Front-end apenas (sem backend próprio).
- Firebase no plano gratuito (Spark): Firestore como banco de dados com listeners em tempo real (onSnapshot) e Firebase Hosting para publicar.
- Não usar Cloud Functions nem Cloud Run, porque exigem o plano Blaze.
- Sugestão: React + Vite + TypeScript com o SDK modular do Firebase. Build target compatível com Safari 15+.
- Repositório: https://github.com/alex-girao

## Identidade visual

- Nome exibido no topo: **ABI Ambev - EBEX**, definido numa constante única para facilitar trocas.
- Paleta baseada em preto e amarelo, com alto contraste.

## Dispositivo alvo e compatibilidade

- Dispositivo principal: iPad 8ª geração (iPadOS 17/18), no Safari e no Chrome. No iPad, ambos usam WebKit.
- Layout responsivo: prioridade para o iPad na horizontal, mas funcionando no celular e no desktop.
- Áreas de toque com no mínimo 44x44 px.
- Nenhuma interação pode depender de hover.
- Altura de tela: usar 100dvh com fallback para 100vh e evitar problemas com a barra do Safari.
- Evitar APIs de JavaScript muito recentes sem checar o suporte no Safari 15+, ou usar polyfills.
- Testar no Safari para iOS/iPadOS (ou no simulador).

## Contas (bolsões)

- Três contas: **Brasil**, **North Europe** e **DTC**.
- Saldo inicial de cada conta sorteado entre R$ 300 e R$ 100.000, apenas na primeira inicialização (seed).
- Cards com o saldo atualizado em tempo real no topo do painel.

## Gerador de transações (simulador no front)

- Enquanto o painel estiver aberto, gera uma nova transação em intervalos aleatórios de 1 a 4 minutos. Após cada geração, sorteia o próximo intervalo.
- Grava a transação no Firestore com status `pendente`.
- Limitação conhecida: só gera transações com a tela aberta.
- Para evitar duplicação com várias abas abertas, usar um lock simples (por exemplo, documento de controle com timestamp do último gerador ativo) ou um gerador só por aba ativa.
- Obrigatório para a demo: botão visível "Gerar transação" que cria uma transação na hora.

### Campos da transação

- descricao: texto fictício
- valor: entre R$ 100 e R$ 20.000
- data: data/hora do dia atual
- cliente: nome fictício
- bancoOrigem: nome de banco fictício ou real
- regiaoSugerida: Brasil, North Europe ou DTC
- aprovadorSugerido: referência a um funcionário fictício
- status: pendente, aprovada, rejeitada ou delegada
- regiaoDebitada: preenchida ao aprovar
- responsavel: funcionário, se delegada
- historico: lista de eventos (ação, quem, quando)

## Funcionários fictícios

- Coleção com cerca de 5 a 8 funcionários com nome e cargo, criada no seed.

## Fluxo da tela

1. O painel fica em repouso, mostrando a fila de transações pendentes em tempo real.
2. Quando uma transação chega, ela aparece na fila com um destaque visual sutil.
3. Ao tocar numa transação, abre o detalhe com descrição, valor, data, cliente, banco de origem, região sugerida e aprovador sugerido.
4. Ações disponíveis:
   - **Aprovar**: o usuário pode trocar a região a ser debitada antes de confirmar.
   - **Rejeitar**.
   - **Delegar**: selecionar um funcionário fictício.
5. Ter uma área de histórico ou abas para consultar transações já decididas.

## Layout e animação

O layout será desenhado primeiro no Claude Design e depois implementado.

- Estrutura proposta: três cards de saldo no topo, fila de transações na lateral esquerda e detalhe da transação selecionada à direita.
- A fila funciona como uma pilha: a transação mais recente fica no topo e as mais antigas descem.
- Chegada de uma transação: o card desliza suavemente do topo com fade-in (cerca de 300 ms, easing ease-out) e os demais cards descem sem saltos.
- Destaque de novidade: uma faixa amarela na lateral do card acende e se apaga em cerca de 2 segundos.
- Tom sério: sem bounce, sem efeito elástico.
- Performance: animar apenas transform e opacity, para manter a fluidez no iPad 8ª geração.
- Respeitar prefers-reduced-motion, trocando a animação por um fade simples.

## Regra de débito

- A aprovação e o débito acontecem numa transação atómica do Firestore (runTransaction): lê o saldo, valida, debita e atualiza o status juntos.
- Se o saldo da região escolhida for insuficiente, bloquear a aprovação e mostrar o aviso: "Saldo insuficiente nesta região. Escolha outra região para debitar."
- Saldo nunca fica negativo.

## Modelo do Firestore

- `contas/{id}`: nome, saldo
- `funcionarios/{id}`: nome, cargo
- `transacoes/{id}`: campos listados acima
- `controle/gerador`: dados do lock do simulador

## Fora do escopo por enquanto

- Autenticação real (usar regras de segurança abertas só para a POC e documentar o risco).
- Backend próprio e notificações push nativas.

## Entregáveis esperados do Claude Code

- Projeto com estrutura organizada e README explicando setup do Firebase, seed e deploy no Hosting.
- Script de seed para contas e funcionários.
- Layout responsivo testado no iPad.
