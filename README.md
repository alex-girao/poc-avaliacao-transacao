# Painel de Transações — ABI Ambev - EBEX (POC)

Painel onde transações financeiras **fictícias** chegam em tempo real. Para cada uma, o usuário pode **aprovar** (escolhendo de qual bolsão debitar), **rejeitar** ou **delegar** a um funcionário. Três contas (Brasil, North Europe e DTC) têm saldo atualizado ao vivo.

Esta é a **versão express**: só front-end, com Firebase no plano gratuito (Spark), Firestore com `onSnapshot` e Firebase Hosting. Não usa Cloud Functions.

## Stack

- React 19 + Vite + TypeScript, build com alvo `safari15`
- Firebase JS SDK modular (Firestore)
- Firebase Hosting

## Rodar localmente sem projeto Firebase (emulador)

Útil para testar ou demonstrar sem criar nada na nuvem. Requer Java 11+ e o Firebase CLI (`npm i -g firebase-tools`).

```bash
npm install
npm run emulador        # terminal 1: Firestore local em 127.0.0.1:8080
npm run dev:emulador    # terminal 2: app em http://localhost:5173
```

Os dados do emulador somem quando ele é encerrado. A configuração usada fica em `.env.emulador`.

## Configurar o projeto Firebase

1. No [Console do Firebase](https://console.firebase.google.com), crie um projeto (o plano Spark basta).
2. Em **Build > Firestore Database**, crie o banco (modo produção, região de sua preferência, por exemplo `southamerica-east1`).
3. Em **Configurações do projeto > Seus apps**, adicione um app **Web** e copie o objeto de configuração.
4. Copie `.env.example` para `.env` e preencha os valores `VITE_FIREBASE_*`.
5. Instale o CLI e vincule o projeto:

   ```bash
   npm i -g firebase-tools
   firebase login
   firebase use --add          # escolha o projeto; isso cria o .firebaserc
   ```

6. Publique as regras do Firestore (necessário antes do primeiro uso):

   ```bash
   firebase deploy --only firestore:rules
   ```

7. Rode o app:

   ```bash
   npm install
   npm run dev                 # http://localhost:5173 (também acessível na rede local)
   ```

## Seed (contas e funcionários)

O seed cria as três contas com saldo sorteado entre R$ 300 e R$ 100.000 e sete funcionários fictícios. Ele roda **apenas uma vez**: usa o documento `controle/seed` como marcador, dentro de uma transação do Firestore, então execuções simultâneas não sorteiam saldos duas vezes.

Há duas formas, e qualquer uma basta:

- **Automática:** o app executa o seed ao abrir, se ainda não houver dados.
- **Manual:** `npm run seed` (lê o `.env`).

Para refazer do zero, apague no console as coleções `contas`, `funcionarios`, `transacoes` e o documento `controle/seed`.

## Deploy no Firebase Hosting

```bash
npm run deploy    # build + firebase deploy --only hosting,firestore:rules
```

O CLI mostra a URL publicada (`https://SEU-PROJETO.web.app`). Abra no iPad pelo Safari ou pelo Chrome.

## Como funciona

### Gerador de transações (simulador no front)

- Com o painel aberto, gera uma transação em intervalos aleatórios de 1 a 4 minutos, sorteando o próximo intervalo após cada geração. O cabeçalho mostra a contagem até a próxima.
- O botão **Gerar transação** cria uma na hora (para a demo).
- **Limitação conhecida:** só gera com a tela aberta.
- **Várias abas:** a trava entre abas ficou para depois. Como mitigação simples, uma aba em segundo plano não gera transações. Duas abas visíveis ao mesmo tempo (por exemplo, iPad e notebook) geram em dobro.

### Regra de débito

A aprovação usa `runTransaction` do Firestore: lê a transação e a conta, confere se a transação ainda está pendente ou delegada, valida o saldo (em centavos, para evitar erro de ponto flutuante), debita e atualiza o status de uma vez. Se o saldo não cobre o valor, nada é gravado e aparece o aviso:

> Saldo insuficiente nesta região. Escolha outra região para debitar.

A interface já bloqueia o botão de confirmar quando o saldo exibido é insuficiente, e a transação do Firestore valida de novo no servidor. Assim, duas aprovações simultâneas nunca deixam o saldo negativo. As regras do Firestore também recusam saldo negativo.

### Status

| Status | Significado | Aba |
| --- | --- | --- |
| `pendente` | Recém-chegada, aguardando decisão | Pendentes |
| `delegada` | Atribuída a um funcionário (`responsavel`). Ainda pode ser aprovada, rejeitada ou delegada de novo | Delegadas |
| `aprovada` | Debitada da `regiaoDebitada` | Decididas |
| `rejeitada` | Recusada | Decididas |

## Modelo do Firestore

| Caminho | Campos |
| --- | --- |
| `contas/{brasil, north-europe, dtc}` | `nome`, `saldo` |
| `funcionarios/{f1…f7}` | `nome`, `cargo` |
| `transacoes/{id}` | `descricao`, `valor`, `data`, `cliente`, `bancoOrigem`, `regiaoSugerida`, `aprovadorSugerido` (id do funcionário), `status`, `regiaoDebitada`, `responsavel` (id do funcionário), `decididaEm` |
| `controle/seed` | Marcador de seed já aplicado |

O painel escuta as 300 transações mais recentes (ordenadas por `data`) e separa por status no cliente. Com o volume previsto (dezenas por dia), isso dispensa índices compostos.

**Diferença em relação à especificação:** o campo `historico` (lista de eventos) não existe na versão express. Ficam registrados só o status final, o `responsavel` e a data da última decisão (`decididaEm`).

## iPad e compatibilidade

- Layout pensado para o iPad 8ª geração na horizontal: saldos no topo, fila à esquerda e detalhe à direita. No iPad em retrato continua com duas colunas. No celular, a fila ocupa a tela e o detalhe abre por cima, com botão Voltar.
- Altura com `100dvh` e fallback para `100vh`. Margens respeitam `safe-area-inset`.
- Áreas de toque com no mínimo 44 x 44 px. Nenhuma interação depende de hover.
- Animações usam só `transform` e `opacity`. Um card novo desliza do topo com fade-in (300 ms, ease-out), os outros descem suavemente (técnica FLIP), e uma faixa amarela na lateral acende e apaga em cerca de 2 s. Com `prefers-reduced-motion`, a entrada vira só um fade.
- Testado com o WebKit do Playwright (motor do Safari) nos tamanhos do iPad em horizontal e retrato e do iPhone. Antes da demo, vale conferir num iPad de verdade.

## Riscos de segurança (POC)

As regras do Firestore (`firestore.rules`) são **abertas**: qualquer pessoa com a configuração do app (que fica visível no JavaScript publicado) pode ler e alterar transações, contas e funcionários. A única proteção é impedir saldo negativo e exclusão de contas e transações. **Isso só é aceitável com dados fictícios.** Para uso real, é preciso pelo menos Firebase Authentication, regras por usuário e mover a aprovação e o débito para um backend confiável.

## Estrutura

```
src/
  config.ts               nome do app (APP_NAME), intervalos, mensagens
  types.ts                tipos e regiões
  firebase.ts             inicialização (projeto real ou emulador)
  lib/                    seed, dados fictícios, formatação
  services/transacoes.ts  gerar, aprovar (runTransaction), rejeitar, delegar
  hooks/                  dados em tempo real, gerador, destaque de novidades, FLIP
  components/             cabeçalho, saldos, fila, detalhe
scripts/seed.ts           seed via linha de comando
firestore.rules           regras (abertas, POC)
```

Para trocar o nome exibido no topo, altere `APP_NAME` em `src/config.ts`.
