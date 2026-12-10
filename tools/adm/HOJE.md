# Aba Hoje do painel /adm (pedido do Vila em 09/12/2026)

O painel deve abrir direto numa aba **Hoje**, com as tarefas do dia e um calendário. A aba é a primeira da lista e a primeira da barra do celular (`experiencia()` na `casca.html`).

As telas do painel ficam nas fontes cifradas (`fonte.cofre.json`). Só a sessão que trabalha com a senha do painel consegue mexer nelas, então esta aba é montada pela conversa do Mercado Apple, ou pela tarefa que atualiza o painel. O modelo pronto é a aba Hoje do painel da Lotérica, em `lotoavenida/adm/index.html` (função `hoje()`): ela tem o mesmo visual e mostra os mesmos 4 números no topo.

## Tarefas do dia

Cada tarefa tem uma caixinha de marcar, guardada no aparelho com a chave `mab_hoje:AAAA-MM-DD`, que recomeça a cada dia. A lista sai das abas da planilha "Mercado Apple Brasil · Gestão da Loja":

- **Orçamentos**: linha com "Retorno em" igual a hoje ou já vencido, e com Etapa diferente de Fechou ou Perdido. A tarefa é "Retornar <Cliente>", e embaixo vão Interesse, Valor passado e Próximo passo.
- **Orçamentos com Etapa Fechou e venda ainda andando**: mostra a etapa que falta na sequência recibo → planilha → compra → entrega → foto.
- **Entregas**: Status diferente de Entregue. A tarefa é "Entregar <Produto> a <Cliente>", com quantos dias corridos já passaram desde "Pago em".
- **A receber e estoque**: Tipo "A receber", Status diferente de Pago e "Data / prazo" até hoje. A tarefa é "Cobrar <Quem>: <Valor>", com a Obs. embaixo.
- **Despesas**: o que vence hoje ou está vencido, quando a aba tiver data de vencimento.
- **Rotina fixa**, sempre no fim da lista:
  - bom dia (placar e pendências)
  - lista de fornecedor (zip)
  - orçamentos novos registrados
  - comprovantes lançados
  - fechado o dia

## Números do topo

- Retornos de hoje
- Entregas pendentes
- A receber até hoje
- Vendas do mês, com quanto falta para a meta (se o painel já calcula)

## Calendário do mês

Começa no domingo e tem botões de mês anterior, Hoje e próximo. Cada dia mostra pontos:

- **Azul**: retorno de orçamento
- **Verde**: entrega prevista
- **Vermelho**: conta a pagar
- **Âmbar**: valor a receber

Ao tocar no dia, abre a lista daquele dia. Embaixo do calendário vai a lista "Próximos 7 dias".

## Regras

- Datas da planilha no formato `dd/mm/aaaa`. Se a data estiver vazia ou não der para ler, a linha não entra no calendário.
- O código da aba fica num `try/catch`. Se der erro, o painel abre na Visão geral como antes.
- Nada de dado novo fora do cofre: a aba usa só os leitores que o painel já tem, mais Orçamentos, Entregas e "A receber e estoque", se ainda não forem lidos.
