# Painel da Carteira Hidráulica

Página estática (um único `index.html`) para acompanhar e editar o quadro **Carteira Hidráulica** do Trello: quadro por etapa, resumo, grade e lembretes.

- **Sem dados neste repositório.** A página fala direto com a API oficial do Trello (`api.trello.com`) no navegador de quem abre, com chave e token guardados só naquele navegador (localStorage). Não há servidor nem scripts ou fontes externas.
- **Token:** a página envia chave e token sempre no cabeçalho `Authorization`, nunca no endereço. O token não expira. Para cancelar o acesso, revogue no Trello.
- **Edição:** criar tarefa, registrar andamento, mover de etapa (arrastando o cartão ou pelo painel da tarefa), lembrete, aguardando, prioridade, plataforma, em andamento, referências, checklist, concluir e arquivar. Antes de gravar a descrição, a página relê o cartão para não apagar mudanças feitas em outro lugar.
- **Prazo nas checks:** um item do checklist pode ter prazo próprio, gravado no fim do texto do item como `@dd/mm` (ou `@dd/mm/aa`), por exemplo `Enviar RC para aprovação @05/12`. No painel da tarefa, toque em **data** ao lado do item para escolher o dia, ou no **×** para tirar o prazo; o novo item também pode sair com data. Sem ano, vale o ano atual, e uma data que já passou há mais de 60 dias conta como do ano seguinte. O prazo fica com borda vermelha quando vencido e laranja quando vence hoje. Na frente do cartão aparece o nome da check quando é ela que puxa o prazo.
- **Cartão:** título, código, plataforma, aguardando e prazo. Atrasada, a que vence hoje e a próxima da fila ficam maiores e mostram também a última anotação. A faixa à esquerda é vermelha na atrasada, laranja na que vence hoje, amarela na que vence no próximo dia útil e verde na próxima da fila. O resto aparece ao passar o mouse e no painel da tarefa.
- **Grupos na etapa:** cada coluna separa Atrasadas, Vencem hoje, Vencem amanhã, Fazer primeiro, Próximos 7 dias, Depois e Sem lembrete (Na fila, em Tarefas pendentes), com a contagem. As de Depois ficam mais apagadas.
- **Recolher etapa:** a seta no cabeçalho recolhe a etapa em uma tira com o nome e as contagens, e o navegador lembra a escolha. Dá para soltar um cartão na tira. Com busca ou filtro ligado, a etapa recolhida abre se tiver resultado.
- **A check puxa a tarefa:** no quadro, cada tarefa usa o prazo mais cedo entre o lembrete e a check aberta mais próxima. As colunas são ordenadas por esse prazo (em Tarefas pendentes, as urgentes continuam primeiro), e a contagem de atrasadas, os filtros "atrasadas", "vencem hoje" e "próx. 7 dias" e as barras do Resumo contam também as checks. Só muda a exibição: o lembrete e a posição do cartão no Trello não são alterados.
- **Foco do dia e Etapas:** o botão no começo da faixa de filtros alterna o Quadro entre os dois modos, e o navegador lembra a escolha. Etapas é o quadro em colunas. Foco do dia agrupa as tarefas abertas pelo que fazer: Atrasadas, Vencem hoje, Iniciar agora (Tarefas pendentes), Sem lembrete, Próximos 7 dias e Em espera. Os dois últimos começam recolhidos; clique no título para abrir ou recolher. Com busca ou filtro ligado, todos os grupos abrem, e a busca mostra também as concluídas. Em cada grupo, a prioridade vem antes da data.
- **Cobrado:** nas atrasadas e nas que vencem hoje, o botão grava `dd/mm - Cobrado <quem>, volta em dd/mm` no histórico e empurra 7 dias o que já venceu ou vence hoje: o lembrete, a check ou os dois (sábado e domingo passam para segunda). Lembrete futuro não muda. O aviso traz **Desfazer**. O número de dias é a constante `COB_DIAS`.
- **Anexos:** no painel da tarefa, **Anexar arquivo** (até 10 MB, limite do Trello grátis) ou **Anexar link** (para arquivos maiores, ex.: Google Drive). O arquivo fica no próprio cartão do Trello; para abrir um arquivo enviado é preciso estar logado no Trello.
- **Anexos em Prompts e Bloco de notas:** ao escrever um prompt ou uma nota, **Anexar arquivo** guarda os arquivos e envia ao salvar; no prompt ou nota salvos, o bloco **Anexos** lista, anexa arquivo ou link e apaga. A lista mostra um clipe com a quantidade, e **Copiar nota** acrescenta os nomes dos anexos ao texto copiado.
- **Código da tarefa:** cada cartão mostra um código `T` + o número que o Trello dá ao cartão no quadro, com 3 dígitos (por exemplo `T079`). O número é fixo: não muda ao renomear ou mover e não se repete. Clique no código, no cartão ou no painel da tarefa, para copiar e citar no chat. A busca aceita o código (`T079` ou `T79`), e a lista de tarefas de **Registrar na carteira**, na aba Prompts, também.
- A descrição do cartão segue o formato da carteira: `**Aguardando:**`, `**Refs:**`, `**Prioridade:**`, `**Criada em:**` e o histórico abaixo de `**Histórico**`, com a linha mais recente no topo (`dd/mm - texto`).
- **Etiquetas:** a vermelha marca urgente e a amarela marca em andamento. As outras funcionam como plataforma e aparecem com o nome dado a elas no Trello; sem nome, aparecem pela cor. Nenhum nome fica neste repositório.
- Atualiza sozinha a cada 5 minutos com a aba aberta, ao voltar para a aba, ou pelo botão **Atualizar** (atalho `R`). Atalhos: `/` busca, `N` nova tarefa.

## Aba Prompts

A pasta `prompts/` é a página de prompts, aberta pela aba **Prompts** da Carteira. Ela não guarda dados: o prompt e o resultado ficam no quadro privado **Prompts** do Trello.

- Usa a mesma conexão da Carteira. Em navegador novo, conecte a Carteira uma vez e volte para a aba.
- O prompt fica na descrição do cartão, com número no título (`P012 - Título`).
- O resultado fica nos comentários. Resultado longo vai em partes, com `[parte 1/3]` na primeira linha, e a página junta tudo.
- **Rodar IOS** deixa o cartão no topo de **A rodar**. Depois, use o ícone **Rodar prompt** no iPhone, que abre um chat novo com `roda`. Esse comando pega o primeiro cartão de **A rodar**. Para escolher outro, mande `roda o P012`. `roda tudo` roda a fila inteira.
- **Rodar Claude** move o cartão para **Rodando**. Uma regra de automação do Trello aciona a tarefa agendada do Claude, que roda na nuvem e grava o resultado no cartão, sem celular. A rodada fica na aba Code do app do Claude, não no chat. O token dessa tarefa fica só na regra do Trello, nunca neste repositório.
- A sessão grava `[exec] inicio` ao começar e `[exec] erro: motivo` se não concluir, movendo o cartão para **Erro**. A página não mostra esses comentários como resultado. Sem início em 5 minutos, ou sem novidade em 30, ela avisa e oferece **Voltar para A rodar**.
- Pergunta sobre um resultado fica em comentário com `[pergunta]` na primeira linha. O cartão volta para o topo de **A rodar**, e as duas opções de rodar ficam disponíveis.
- **Registrar na carteira**, no resultado, grava uma linha `dd/mm - texto` no histórico da tarefa escolhida, sem usar o Claude e sem mexer em etapa, lembrete ou prioridade. A página relê a tarefa antes de gravar.
- **Modelo**, em Novo prompt, coloca no texto os campos para preencher de GM, PQS, nota SAP, PATEC ou pesquisa de componente. O texto já escrito é mantido.
- **Cancelar** apaga a pergunta pendente ou desfaz **Rodar de novo**, e o cartão volta para **Pronto** sem perder os resultados.
- Resultado incompleto fica com os botões de copiar desligados. Se nada novo chegar em 10 minutos, a página avisa que a sessão pode ter parado.
- Atualiza a cada 30 segundos com a aba visível, a cada 10 segundos enquanto houver cartão em **Rodando** e a cada 2 minutos com a aba escondida. A quantidade de resultados novos aparece no título da aba. Atalhos: `N` novo prompt, `R` atualizar, `/` busca, `Ctrl+Enter` salvar.

## Bloco de notas

A pasta `notas/` é o Bloco de notas, aberto pela aba **Bloco de notas**. Serve para levar um texto do laptop até o chat do Claude: a nota escrita aqui aparece no artefato **Carteira Hidráulica**, no app do Claude, com um botão **Copiar**.

- As notas ficam no quadro **Prompts** do Trello, nas listas **Notas** (para copiar) e **Notas copiadas**. A aba Prompts ignora essas listas.
- A nota fica na descrição do cartão, com número no título (`N023 - primeira linha`).
- No app do Claude, **Copiar** coloca `[N023]` na primeira linha do texto e move o cartão para **Notas copiadas**. Esse código faz o Claude gravar a resposta na mesma nota, como comentário.
- A resposta aparece aqui, com os botões de copiar para Word ou Outlook. Resposta longa chega em partes (`[parte 1/3]`), e a página junta tudo.
- **Continuar esta nota**, abaixo da resposta, guarda o texto atual em um comentário com `[nota]` na primeira linha, troca a descrição pela continuação e devolve o cartão para **Notas**, com o mesmo código. A página mostra as perguntas e respostas anteriores em **Histórico desta nota**.
- **Voltar para a fila** devolve uma nota copiada para o app do Claude. **Arquivar** tira a nota da lista (dá para restaurar no Trello).
- Atualiza a cada 30 segundos com a aba visível e a cada 2 minutos com a aba escondida. Atalhos: `N` nova nota, `R` atualizar, `/` busca, `Ctrl+Enter` salvar.
- **Painel de notas no Quadro:** a mesma página, compacta (`notas/?painel=1`), fica à direita do quadro, com a caixa de escrever no topo e as notas da mais recente para a mais antiga (código, data, texto, **Copiar** e a situação da resposta). As colunas têm largura fixa (300 px) e o painel ocupa o espaço que sobra, entre 340 e 640 px. Em tela larga (2300 px ou mais) o painel fica fixo e o botão **Notas** recolhe. Em tela mais estreita, o botão **Notas** abre o painel por cima do quadro.

## Primeiro acesso em cada navegador

1. Em <https://trello.com/power-ups/admin>, crie um app e gere a **Chave de API** em *Autenticação do Trello*.
2. Cole a chave na página, clique em **Gerar token**, permita o acesso (leitura e escrita) e cole o token.
3. Para revogar: Trello → Configurações → Aplicativos, ou **Desconectar este navegador** na página.
