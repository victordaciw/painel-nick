# Planner da Nick

Painel pessoal da Nicolly: faculdade, semana, tarefas, livros, devocional, listas, Gênio da Lâmpada e Nós.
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
python3 scripts/webp.py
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
| atalhos em selo do início | fotos do próprio painel (vocês, Jesus com as ovelhas, lawYER, leitura, peônias, Elle) |

Se um arquivo faltar, o painel mostra um degradê, um desenho ou um bloco liso no lugar, sem quebrar.

## Tipografia e espaçamento

Os tamanhos de letra são variáveis no começo de `css/style.css` (`--t-legenda` 11 px até `--t-gigante` 95 px): texto em 11 · 13 · 15 · 17 e títulos na razão 1,25 (20 · 25 · 31 · 39 · 49 · 61). Espaços de 12 px para cima usam múltiplos de 4 e 8. O logo e a página Nós (tokens do jornal) têm tamanhos próprios.

## Revista em movimento

A página "A Era da Dra. Nicolly" usa GSAP 3.15.1 (ScrollTrigger e SplitText) e Lenis 1.3.30, baixados do jsDelivr só quando a revista abre, com verificação de integridade (SRI). Para trocar de versão, mude o número e o hash `sha256-…` de cada arquivo em `js/diva-movimento.js` (os hashes estão em `https://data.jsdelivr.com/v1/packages/npm/gsap@VERSÃO?structure=flat`). Sem internet ou com "reduzir movimento" ligado, a revista funciona sem esses efeitos.

## Como funciona e próximos passos
Veja [FLUXO.md](FLUXO.md).
