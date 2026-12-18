# Painel da loja em /adm

`mercadoapplebrasil.com.br/adm` abre o painel da loja com senha. É uma página estática: as telas, as contas e os dados vão cifrados dentro do `adm/index.html` e só abrem com a senha.

## Como funciona

- Mesma tecnologia do `/adm` da Lotérica da Avenida: Web Crypto, chave tirada da senha com PBKDF2-SHA256 (600 000 voltas) e AES-256-GCM. A senha não fica guardada em lugar nenhum do site.
- Uma camada a mais: o conteúdo é cifrado com uma chave pública (RSA-OAEP 3072, em `chave.json`), e só a chave privada fica presa à senha. Por isso os dados podem ser atualizados sem ninguém saber a senha.
- Em texto aberto ficam só a tela de senha, o estilo e o d3 mínimo (`d3-mini.js`).
- `noindex` na página, `Disallow: /adm/` no `robots.txt`, e o painel trava sozinho depois de 10 minutos em segundo plano.
- Os números são um retrato: o topo do painel mostra de quando são, e fica laranja depois de 2 dias.

## Atualizar os dados

1. Fontes: `SENHA_ADM='…' node tools/adm/montar.mjs --extrair /tmp/adm-fonte` devolve `index.html`, `app.js`, `draw.js` e `ui.js` da cópia cifrada em `fonte.cofre.json` (regravada a cada montagem). A senha está na planilha Coisas Importantes do Vila. Estas fontes são as mais completas: o painel nos artefatos do Claude não tem as abas Portfólio, Fornecedores e Gestão antiga nem as fichas de cliente.
2. Dados: para cada leitor do painel (o script lista todos; `precos` é a aba Preços do dia da planilha Gestão da Loja, A1:J), faça a mesma chamada de conector que o dataset do painel faz (`datasets/<leitor>`) e salve a resposta crua em `/tmp/adm-dados/<leitor>.json`. Google Sheets: `{"range", "values"}` com os valores formatados. Planilha do Claude: a resposta do `readCells`.
3. `node tools/adm/montar.mjs --fonte /tmp/adm-fonte --dados /tmp/adm-dados`
4. Confira e publique o `adm/index.html` e o `tools/adm/fonte.cofre.json`.

A navegação de celular (barra embaixo, lista de seções, busca de clientes) fica na `casca.html`.

Dados e fontes em texto puro nunca entram no repositório: o script recusa pastas dentro dele, e o `.gitignore` bloqueia `tools/adm/dados/` e `tools/adm/fonte/`.

## Trocar a senha

`SENHA_ADM='nova senha' node tools/adm/montar.mjs --nova-chave`, depois monte a página de novo (passo 3). A senha antiga deixa de abrir a página nova, mas continua abrindo as versões antigas que ficam no histórico do Git (o repositório é público): por isso a senha precisa ser longa e aleatória desde o começo, 5 palavras ou 20 caracteres no mínimo.

## Conferir

`SENHA_ADM='…' node tools/adm/montar.mjs --verificar` abre a página com a senha e confirma que uma senha errada não abre.

## Robô diário (16/12/2026)

`.github/workflows/painel.yml` roda todo dia às 6h23 e às 17h47 de Brasília (e pelo botão Run workflow): `tools/adm/robo.mjs` busca as abas Vendas, Despesas, A receber e estoque, Orçamentos e Preços do dia no Apps Script "Robô das listas · Gestão da Loja" (só leitura, com chave) e remonta o painel com `--manter`. Sem IA.

- Segredos do repositório: `SENHA_ADM` (senha do painel) e `GESTAO_URL` (endereço do Apps Script). Quem coloca é o Vila.
- `--manter`: leitor sem arquivo novo fica com as linhas do painel que está no ar. É o caso dos quatro leitores do Controle de Dívidas (Reserva Pierre, aplicações, antigas e cotas), que o robô não alcança: esses só mudam quando uma conversa do Claude traz os dados e monta.
- Se uma aba vier vazia ou a planilha recusar, o robô para sem alterar nada.
- A barra de baixo e o atalho Listas ficam na `casca.html`.

## Listas (robô das listas de fornecedor)

- Página: `adm/listas/index.html`. Dentro do painel abre por cima (iframe `?embed=1`), sem pedir a senha do painel de novo.
- Worker `robo-listas` (Cloudflare): segredos `ANTHROPIC_API_KEY` e `SENHA_LISTAS`, variável `GESTAO_URL`, travas `TRAVA_IP` (40 pedidos/min) e `TRAVA_ERRO` (5 senhas erradas/min). A chave que ele manda ao Apps Script sai da `ANTHROPIC_API_KEY`: trocar a `SENHA_LISTAS` não desliga a planilha.
- A página guarda neste aparelho o que a IA já leu (12 dias) e o último resultado; num zip novo, só as mensagens novas vão pra IA.
- "Gravar na planilha" (só com lista do dia): Carros-chefe (coluna do dia, menor do mês, variação), Compras · vendas fechadas (menor de hoje, fornecedor, coluna do dia, ganho/perda, menor desde a venda, melhor dia) e Preços do dia (uma linha por item rastreado nos últimos 14 dias).
- Cópia do código do Worker no Drive: `robo-listas-worker.js`.
