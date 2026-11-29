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

## Como funciona e próximos passos
Veja [FLUXO.md](FLUXO.md).
