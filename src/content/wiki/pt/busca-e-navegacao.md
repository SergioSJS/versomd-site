---
title: "Busca e Navegação"
description: "Buscar, abrir pelo nome, trocar texto em todas as notas, backlinks e favoritos."
order: 9
group: organize
slug: "busca-e-navegacao"
twin: "search-and-navigation"
source: "demo-vault/09 - Busca e Navegação.md"
updated: "2026-10-01"
---
Achar uma nota, um trecho ou um comando, trocar texto em todas as notas de uma vez, e voltar de onde você veio.

---

## Os Três Atalhos que Valem Ouro

| Atalho | Abre | Para |
| :--- | :--- | :--- |
| `⌘ K` | **Buscar nas notas** | achar notas pelo nome e pelo que está escrito nelas |
| `⌘ P` | **Abrir…** | ir a uma nota ou arquivo pelo nome |
| `⌘ ⇧ P` | **Comandos** | qualquer coisa que o Verso faz, pelo nome |

---

## Buscar nas Notas (`⌘K`)

A busca acha primeiro as notas cujo **nome do arquivo** tem as palavras, e depois as que têm **todas** as palavras no texto, como palavras inteiras — sem ligar para maiúsculas e acentos. `Enter` abre o primeiro resultado; o **×** no fim do campo limpa a busca (no celular, onde não há `Esc`). Quatro filtros afinam a busca:

- `tag:projeto` — as notas com a tag `#projeto` (e as tags dentro dela, como `#projeto/alpha`);
- `path:projetos` — as notas cujo caminho contém `projetos`;
- `file:Alpha` — as notas cujo nome contém `Alpha`;
- `type:personagem` — as notas cujo `type:` é `personagem` (veja [Notas Tipadas](/wiki/notas-tipadas/)).

Experimente: `tag:projeto interface`, ou `path:Diário tarefas`.

---

## Localizar e Substituir em Todas as Notas (`⌘⇧H`)

Com o foco fora do editor (na lista de arquivos, por exemplo), `⌘⇧H` abre **Localizar e substituir no cofre…** — também na faixa da esquerda e na paleta.

1. Preencha **Localizar** e **Substituir por**; marque **Diferenciar maiúsculas** ou **Expressão regular** se precisar.
2. O botão ✓ (**Ver mudanças**) mostra, nota por nota, o que vai mudar. Nada foi gravado ainda.
3. **Aplicar** grava; **Deixar como está** desiste.

Dentro de uma nota sendo editada, `⌘⇧H` é o **Destaque** da barra de formatação; para trocar texto só nela, use `⌘F` (veja [Escrevendo no Editor](/wiki/escrevendo-no-editor/)).

---

## Voltar e Avançar

Cada painel lembra por onde passou: **‹** e **›** no canto de cima, à esquerda, da janela, ao lado do botão dos arquivos — valem para o painel em foco: com a tela dividida, clique num painel para andar nele —, `⌘[` e `⌘]`, ou os botões de voltar e avançar do mouse. No celular, o **⋯** do painel tem Voltar e Avançar, e no Android o **Voltar** do sistema também volta pelo painel, depois de fechar o que estiver aberto. Quando não há para onde ir, a seta fica apagada.

---

## O Painel da Direita

`⌘⌥→`, ou o botão no canto de cima, à direita, da janela, abre o painel com seis abas:

- **Estrutura** — os títulos da nota aberta;
- **Links** — quem aponta para ela (os **Backlinks**, e as **Menções sem link**) e, embaixo, para onde ela aponta (os **Links de saída**);
- **Tags** — as tags do cofre;
- **Favoritos** — as notas marcadas com a estrela;
- **Focos** — as raízes nomeadas da árvore de arquivos;
- **Calendário** — as notas com data, os eventos e as notas diárias (veja [Notas Diárias, Calendário e Templates](/wiki/notas-diarias-calendario-e-templates/)).

Numa mesa, o painel ganha também **Mesa** e **Música**. Uma aba se oculta e muda de lugar pelo botão direito — veja [Abas, Painéis, Espaços de Trabalho e Janelas](/wiki/abas-paineis-espacos-de-trabalho-e-janelas/).

A **estrela** ao lado do título de uma nota a põe nos favoritos. Acima do título, o caminho da nota mostra as pastas em que ela está: um clique abre a pasta.

---

Anterior: [Abrir um Arquivo Avulso](/wiki/abrir-um-arquivo-avulso/) · Próxima: [Abas, Painéis, Espaços de Trabalho e Janelas](/wiki/abas-paineis-espacos-de-trabalho-e-janelas/) · [Página Inicial](/wiki/bem-vindo-ao-verso/) · Tour do Verso
