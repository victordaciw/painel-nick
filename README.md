# Planner da Nick

Painel pessoal da Nicolly: faculdade, semana, tarefas, livros, devocional, listas, Gênio da Lâmpada, Nós, Ciclo e o Vision Board 2027.
Site estático (HTML + CSS + JS, sem build), instalável no iPhone como app (PWA).

## Endereço

https://victordaciw.github.io/painel-nick/

No iPhone: abra no Safari → Compartilhar → **Adicionar à Tela de Início**. Vira um app com o ícone do "N".

## Rodar no computador (desenvolvimento)

```bash
cd ~/painel-nick && python3 -m http.server 8770
```

## Imagens (coloque na pasta `img/` com estes nomes)

O painel carrega a versão `.webp` de cada foto (cerca de 65% mais leve que o .jpg). Trocou ou acrescentou uma foto? Coloque o `.jpg`/`.png` em `img/` e rode:

```bash
/usr/bin/python3 scripts/webp.py
```

| Arquivo | Onde aparece |
|---|---|
| `perfil.png` | símbolo de perfil dela, a Dama (topo e login) |
| `vale.jpg` | foto do login (`peonias.jpg` de reserva) |
| `devocional.jpg` | fundo do widget e da página Devocional (Jesus com as ovelhas) |
| `leitura.jpg` | fundo do widget de livros (moça lendo na janela) |
| `petalas.jpg` | reserva da página Nós |
| `dama-vagabundo.jpg` | topo do Gênio da Lâmpada |
| `selo-login.png` | selo "Me & You" (Dama e o Vagabundo) na divisa do login |
| `selo-aristogatas.png`, `selo-dumbo.png`, `selo-bela.png` | fileira de selos acima dele |
| `nos-1.jpg` … `nos-6.jpg` | fotos de vocês na página Nós (1 casal sorrindo, 2 careta, 3 praia, 4 cachorro no sofá, 5 cachorro, 6 foto tremida) |
| `nos-vision-*.webp` | fotos do Vision Board (`-p` é a do quadro, sem `-p` é a grande, `nos-vision-selo` é o selo do início) |
| atalhos em selo do início | fotos do próprio painel (vocês, Jesus com as ovelhas, lawYER, leitura, peônias, Elle) |

Se um arquivo faltar, o painel mostra um degradê, um desenho ou um bloco liso no lugar, sem quebrar.

## Tipografia e espaçamento

Os tamanhos de letra são variáveis no começo de `css/style.css` (`--t-legenda` 11 px até `--t-gigante` 95 px): texto em 11 · 13 · 15 · 17 e títulos na razão 1,25 (20 · 25 · 31 · 39 · 49 · 61). Espaços de 12 px para cima usam múltiplos de 4 e 8. O logo e a página Nós (tokens do jornal) têm tamanhos próprios.

## Revista em movimento

A página "A Era da Dra. Nicolly" usa GSAP 3.15.1 (ScrollTrigger e SplitText) e Lenis 1.3.30, baixados do jsDelivr só quando a revista abre, com verificação de integridade (SRI). Para trocar de versão, mude o número e o hash `sha256-…` de cada arquivo em `js/diva-movimento.js` (os hashes estão em `https://data.jsdelivr.com/v1/packages/npm/gsap@VERSÃO?structure=flat`). Sem internet ou com "reduzir movimento" ligado, a revista funciona sem esses efeitos.

## Vision Board 2027

Uma colagem em que as fotos se encaixam borda com borda e nenhuma é cortada (`js/vision.js` e `css/vision.css`). Tocar numa foto abre o sonho; o que está na Lista fica marcado nos dois lugares. A Nick cola as fotos dela pelo próprio app: elas ficam só no aparelho dela e entram sozinhas no meio do quadro.

Para colar uma foto nova para todo mundo ver:

```bash
node scripts/vision.mjs ~/Downloads/praia.jpg praia
```

O comando prepara a imagem e mostra a linha para pôr em `SONHOS`, em `js/vision.js`. Escreva o título e o texto (e `item` se for da Lista, `data` se já tiver dia, `r` para a frase em cima da foto) e refaça o encaixe:

```bash
node scripts/vision.mjs
```

São três encaixes: celular, tablet e computador. Os papéis com frase ficam em `PAPEIS` (o texto em `js/vision.js`, o tamanho em `scripts/vision.mjs`), e o que deve ficar longe do quê está em `GRUPOS`.

## Ciclo

O caderno de menstruação e TPM, no papel do Diário de Nós: capa com a roda do dia, calendário, gráficos, consultório, biblioteca, a página do Vi e ajustes.

**Nada dela mora neste repositório.** Ele é público. Datas, sintomas e notas ficam só no aparelho (`nick-dados-v1`, chave `ciclo`). Não ponha dado de ninguém em código, teste, commit ou neste arquivo. Para testar, use datas inventadas.

| Arquivo | O que tem |
|---|---|
| `js/ciclo-textos.js` | textos, listas de sintomas e `FONTES`. Toda afirmação de saúde aponta para uma fonte |
| `js/ciclo-motor.js` | as contas (médias, previsão, TPM, lembretes) e os códigos. Não mexe na tela |
| `js/ciclo.js` | as telas |
| `css/ciclo.css` | o estilo, em cima do que já existe em `.nos` |

- **Previsão:** média dos últimos seis ciclos, com mais peso para os recentes, e margem pela variação. Ovulação estimada 14 dias antes da próxima. TPM pelo que foi anotado em dois ciclos, pelo número em Ajustes ou, na falta dos dois, cinco dias. Não serve como contraceptivo nem como diagnóstico.
- **De um aparelho para outro:** Ajustes, "Gerar o código completo". No outro, Ciclo, "Tenho um código". No iPhone o app da Tela de Início e o Safari guardam dados separados, então cole dentro do app.
- **O que o Vi vê:** ela escolhe. "Só as fases" leva datas e previsão. "Fases e como eu tenho estado" leva também os sintomas. Nota, peso e temperatura não saem.
- **Lembretes:** saem como arquivo para o Calendário, com título discreto. Site estático não manda notificação sozinho.
- **Senha:** a aba fica fora da senha do Diário. Sem os dados do aparelho, só existe texto geral ali.

## O Diário de Nós com senha

As abas Nós, Lista e Vision Board podem ficar cifradas no site. Uma senha só abre as três, e cada aparelho pode lembrar dela. Sem a senha, os arquivos publicados (`nos/edicao.json` e `nos/*.bin`, AES-GCM 256) são ilegíveis.

```bash
node scripts/diario.mjs
```

- **Primeira vez:** pede a senha, cifra textos e fotos, confere abrindo de novo, tira as versões abertas do site e publica.
- **Depois:** os textos e as fotos passam a morar em `privado/` (só no Mac, fora do git). Para mudar um texto, pôr um item na Lista ou trocar uma foto, edite `privado/nos.js`, `privado/lista.js`, `privado/vision.js` ou `privado/fotos/` e rode o mesmo comando. Ele não pede a senha. Foto nova no Vision Board: `scripts/vision.mjs` já trabalha em `privado/`, e este comando publica.
- `node scripts/diario.mjs senha` troca a senha (todos os aparelhos pedem a nova).
- `node scripts/diario.mjs abrir` recupera `privado/` a partir do site, com a senha (Mac novo, por exemplo).
- `node scripts/diario.mjs livre` tira a senha.

A senha não fica salva em lugar nenhum: se for esquecida, dá para trocar (com `privado/` neste Mac), mas não para descobrir.

## Como funciona e próximos passos
Veja [FLUXO.md](FLUXO.md).
