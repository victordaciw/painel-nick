# Planner da Nick · como tudo funciona e se conecta

Este documento junta o que os três agentes de pesquisa levantaram (portais da faculdade, WhatsApp e plataforma/app) num fluxo só, do começo ao fim.

## Hoje (etapa 1, pronta)

```
 Nick (navegador ou iPhone)
   │
   ├─ Painel (HTML + CSS + JS, sem build)
   │    ├─ Início · Faculdade · Semana · Tarefas · Livros · Devocional · Listas · Gênio · Nós
   │    ├─ Dados salvos NO APARELHO (localStorage), com backup/restauração em JSON
   │    ├─ Cofre de senhas criptografado no aparelho (AES-GCM, senha-mestra)
   │    └─ Importa calendário .ics do AVA → vira "Prazos" (sem duplicar)
   │
   └─ WhatsApp (manual): botões abrem a conversa com a mensagem pronta
        ├─ lembrete de prazo e resumo do dia → número dela
        └─ pedido do Gênio da Lâmpada → número do Vi
```

Limite desta etapa: computador e iPhone **não compartilham** os dados, e nada é enviado sozinho no horário.

## Próxima etapa: sincronizar, lembrar sozinho e virar app

```
 iPhone (app instalado / PWA)  ─┐
                                 ├─► Supabase (Postgres + Auth + Storage + RLS)
 Navegador do computador ───────┘        │
                                         ├─ pg_cron (a cada minuto)
                                         │     └─► Edge Function "enviar-lembretes"
                                         │            ├─► WhatsApp Cloud API (Meta) → WhatsApp dela
                                         │            └─► Web Push (plano B, de graça)
                                         ├─ Edge Function "sincronizar-portais" (a cada 1–6 h)
                                         │     └─ busca os links .ics do AVA → atualiza "prazos"
                                         └─ Edge Function "webhook-whatsapp"
                                               └─ guarda quando ela responde (janela de 24 h, "pare")
```

### 1. Plataforma (agente "plataforma, sync e app")
- **Supabase** como backend: login dela por código de 6 dígitos no e-mail, cada tabela com RLS por usuária e arquivos num bucket privado.
- O front continua em JS puro. Só a camada `Dados` do `js/app.js` muda para ler e gravar no Supabase, com o localStorage como cache offline.
- **Hospedagem:** Cloudflare Pages (grátis). Quem protege os dados é o login + RLS, não o endereço.
- **App:** já é uma PWA (manifest, ícone e service worker prontos). No iPhone: Safari → Compartilhar → "Adicionar à Tela de Início". Capacitor, ou seja App Store, só se faltar algo concreto (US$ 99/ano).
- **Cuidado:** o projeto grátis do Supabase pausa depois de ~7 dias sem uso. O uso diário dela já evita isso.

### 2. Faculdade (agente "portais")
| Camada | O que traz | Como |
|---|---|---|
| 1. iCal (sem senha) | prazos, provas, entregas | link/arquivo .ics do Moodle, Canvas, Blackboard/Ulife. Já funciona por arquivo |
| 2. Token/OAuth dela | tarefas, status de entrega e às vezes notas do AVA | Google Classroom, Microsoft Graph (Teams), token do Canvas/Moodle, guardados só no servidor |
| 3. Importação | boletim, notas, documentos | colar a tabela do portal (já funciona), PDF/print, links |

**Não** vamos automatizar o login com a senha dela no portal: quebra com captcha/MFA, viola os termos de uso e cria risco de LGPD.
**Falta saber:** qual é a faculdade e qual AVA ela usa, para testar se o portal tem link de calendário.

### 3. WhatsApp (agente "lembretes")
- **Canal:** API oficial do WhatsApp (Meta Cloud API), categoria *utility*, com templates aprovados (`lembrete_prazo`, `resumo_dia`). Custo estimado: US$ 0–5/mês no volume dela.
- **Exige:** conta Meta Business, um **número dedicado** (chip novo, sem WhatsApp) e cartão cadastrado.
- **Agendador:** `pg_cron` do Supabase chama a função a cada minuto. GitHub Actions e Vercel Cron foram descartados por imprecisão de horário.
- **Plano B grátis:** Web Push da PWA (iOS 16.4+, com o app na tela de início).
- **Evitar** APIs não oficiais (Z-API, Evolution/Baileys) por risco de banimento do número.

### Tabelas (Supabase)
`prazos`, `aulas`, `trabalhos`, `documentos`, `disciplinas`, `eventos`, `tarefas`, `livros` (+ histórico de leitura), `devocionais`, `listas` + `lista_itens`, `desejos`, `cofre` (só texto cifrado), `lembretes` (texto, enviar_em, enviado_em, canal), `push_subs`, `fontes_ics`.
Todas com `user_id default auth.uid()` e política `user_id = auth.uid()`.

## Decisões que precisam de você
1. Qual faculdade e qual AVA/portal ela usa.
2. Criar a conta no Supabase e na Meta, e comprar o chip do número dedicado do WhatsApp.
3. Onde publicar (Cloudflare Pages recomendado) e se o código vai para o seu GitHub (repositório privado).
