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

| Arquivo | Onde aparece |
|---|---|
| `perfil.png` | símbolo de perfil dela (topo e login) |
| `peonias.jpg` | foto do login |
| `devocional.jpg` | fundo do widget e da página Devocional (Jesus com as ovelhas) |
| `leitura.jpg` | fundo do widget de livros (moça lendo na janela) |
| `petalas.jpg` | reserva da página Nós |
| `dama-vagabundo.png` | topo do Gênio da Lâmpada |
| `selo-login.jpg` | selo "Me & You" na divisa do login |
| `selo-bela.jpg`, `selo-dumbo.jpg`, `selo-aristogatas.jpg` | fileira de selos acima dele |
| `nos-1.jpg` … `nos-6.jpg` | fotos de vocês na página Nós (1 casal sorrindo, 2 careta, 3 praia, 4 cachorro no sofá, 5 cachorro, 6 foto tremida) |
| `selos/selo-1.png` … `selo-6.png` | figurinhas recortadas (fundo transparente) dos atalhos em selo |

Se um arquivo faltar, o painel mostra um degradê, um desenho ou um bloco liso no lugar, sem quebrar.

## Como funciona e próximos passos
Veja [FLUXO.md](FLUXO.md).
