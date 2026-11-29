/*
 * "A Era da Dra. Nicolly" · revista de moda, fé e direito, feita pelo Vi.
 * Tom: bonita, inteligente, engraçada e, no fim, emocionante.
 * Cada imagem de img/facul/ aparece uma vez, inteira, onde conversa com o texto.
 */
window.Diva = (function () {
  'use strict';

  var CHAVE = 'nick-diva-v1';
  function estado() { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } }
  function salvar(s) { localStorage.setItem(CHAVE, JSON.stringify(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function f(nome) { return 'img/facul/' + nome + '.webp'; }

  var MANIFESTO = [
    'Eu leio a doutrina. A doutrina não me lê.',
    'Estudo a matéria do semestre inteiro num fim de semana, porque eu posso, não porque eu deva.',
    'Sei exatamente quanto são 75% de frequência. Calculei mais vezes do que admito.',
    'Quando a faculdade só me vê em dia de prova, é porque eu estava ocupada sendo brilhante em outro lugar.',
    'A OAB não me assusta. Tenho salvos todos os vídeos do velhinho que xinga a OAB, e isso é preparo emocional.',
    'Direito Comercial e Maquiavel na mesma semana? Diga apenas onde assino.',
    'Não vou ganhar como vendedora de loja. Vou ser a advogada que a loja contrata.'
  ];

  var PROVAS = [
    { img: 'diva-academica', w: 1400, h: 932, titulo: 'Era da diva acadêmica: ativada', parecer: 'Modo ativado por tempo indeterminado. Efeito colateral conhecido: professores começam a citar a aluna.' },
    { img: 'degree', w: 1400, h: 1396, titulo: 'Let’s get this degree', parecer: 'A mão na testa é etapa oficial do processo de aprendizagem. Todo grande jurista passou por ela. Prossiga.' },
    { img: 'beauty-brains', w: 1400, h: 1050, titulo: 'Beauty and brains', parecer: 'Acumulação de cargos permitida. Jurisprudência pacífica: dá para ser as duas coisas, e você é a prova dos autos.' },
    { img: 'vogue', w: 755, h: 1400, titulo: 'Leitura obrigatória', parecer: 'A redação esclarece: ao lado da revista, na bolsa da Dra., sempre cabe um Vade Mecum. Prioridades são prioridades.' }
  ];

  var SUMULAS = [
    ['Súmula nº 1', 'A Nick tem razão. Nos casos em que não tem, aplica-se a Súmula nº 1.'],
    ['Súmula nº 2', 'Áudio de mais de três minutos equivale a sustentação oral e deve ser ouvido até o fim, sem acelerar.'],
    ['Súmula nº 3', 'Frase que começa com “amor” tem efeito suspensivo sobre qualquer discussão em andamento.'],
    ['Súmula nº 4', 'Sushi e chocolate são bens de primeira necessidade em semana de prova. Impenhoráveis.'],
    ['Súmula nº 5', 'O Vi responde solidariamente pelo TCC, na forma de café, revisão de ABNT e incentivo.'],
    ['Súmula nº 6', 'Na dúvida entre dormir e estudar, decide-se a favor do sono: Deus dá o sono aos seus amados (Sl 127.2), e jurista descansada também é jurista.']
  ];

  var METAS_PADRAO = ['Passar na OAB de primeira', 'Fechar o semestre com média alta', 'Entregar o TCC com orgulho', 'Conseguir o estágio dos sonhos', 'Colar grau vestida de rosa', 'Ser a primeira advogada da família'];

  function contagemOab(st) {
    if (!st.oab) return '<p class="diva-oab__vazio">Quando sair a data da sua OAB, coloca aqui embaixo e a contagem começa.</p>';
    var p = st.oab.split('-'), alvo = new Date(+p[0], +p[1] - 1, +p[2]), h = new Date(); h.setHours(0, 0, 0, 0);
    var d = Math.round((alvo - h) / 864e5);
    if (d < 0) return '<p class="diva-oab__vazio">A data já passou. Se foi aprovada: parabéns, Dra.! Se não: nova data, mesma fé, bora de novo.</p>';
    return '<div class="diva-oab__numero" data-contar="' + d + '">0</div><div class="diva-oab__rot">' + (d === 1 ? 'dia' : 'dias') + ' até a OAB · ' + alvo.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) + '</div>';
  }

  function foto(nome, classe, legenda) {
    return '<figure class="diva-foto ' + (classe || '') + '"><img src="' + f(nome) + '" alt="" loading="lazy" />' + (legenda ? '<figcaption>' + legenda + '</figcaption>' : '') + '</figure>';
  }

  function render() {
    var st = estado();
    var metas = st.metas || METAS_PADRAO.map(function (t) { return { t: t, ok: false }; });
    var feitas = metas.filter(function (m) { return m.ok; }).length;
    var hojeTxt = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

    return '<article class="diva">' +

      /* 1. CAPA */
      '<header class="diva-capa">' +
        '<div class="diva-capa__texto revela">' +
          '<a class="diva-voltar" href="#/faculdade">← Faculdade</a>' +
          '<span class="diva-edicao">Edição especial · Volume I · Florianópolis</span>' +
          '<h1>A Era da <em>Dra. Nicolly</em></h1>' +
          '<p>Moda, fé e jurisprudência. Revista de uma leitora só, tiragem de um exemplar, nenhum anúncio e um editor completamente parcial.</p>' +
          '<span class="diva-rola">role devagar ↓</span>' +
        '</div>' +
        '<div class="diva-capa__foto revela" data-parallax>' + foto('elle-tribunal', '', 'Rosa no tribunal: o dress code não proíbe, a redação conferiu.') + '</div>' +
      '</header>' +

      /* 2. CARTA DO EDITOR */
      '<section class="diva-carta-editor revela">' +
        '<span class="diva-kicker">Carta do editor</span>' +
        '<p class="diva-capitular"><span>T</span>oda revista séria começa declarando os seus conflitos de interesse. Aqui vai o meu: eu sou apaixonado pela personagem principal. Mesmo assim, prometo rigor jornalístico. Tudo o que está nestas páginas foi apurado em fontes primárias: o seu jeito de estudar o semestre inteiro num fim de semana, a sua calculadora de 75% de frequência e a sua fé, que é a parte mais firme de você.</p>' +
        '<p>Boa leitura, Dra.</p>' +
        '<p class="diva-assina-editor">Vi<small>editor-chefe e leitor número dois</small></p>' +
      '</section>' +

      /* 3. MANIFESTO sobre a colagem */
      '<section class="diva-manifesto">' +
        '<div class="diva-manifesto__foto">' + foto('colagem-aprovado') + '</div>' +
        '<div class="diva-manifesto__texto">' +
          '<span class="diva-kicker revela">Manifesto</span>' +
          '<h2 class="revela">Eu, Nicolly Kiemy, declaro:</h2>' +
          '<ol>' + MANIFESTO.map(function (m) { return '<li class="revela">' + esc(m) + '</li>'; }).join('') + '</ol>' +
          '<p class="diva-nota revela"><b>Nota da redação.</b> Na colagem está escrito <i>manifestation</i>. Por aqui a gente não manifesta: a gente ora, estuda e confia, nessa ordem, às vezes chorando um pouquinho. Funciona melhor.</p>' +
        '</div>' +
      '</section>' +

      /* 4. A TEIA DE ANACÁRSIS (o lawYER) */
      '<section class="diva-teia">' +
        '<div class="diva-teia__foto revela">' + foto('lawyer') + '</div>' +
        '<div class="diva-teia__texto">' +
          '<span class="diva-kicker revela">Filosofia do direito, versão de bolso</span>' +
          '<h2 class="revela">A teia de Anacársis</h2>' +
          '<div class="diva-colunas">' +
            '<p class="revela">Por volta de 590 a.C., um sábio estrangeiro chamado Anacársis viu Sólon escrevendo as leis de Atenas e fez uma crítica que nunca envelheceu: a lei escrita é como uma teia de aranha. Prende os pequenos e os fracos; os ricos e os poderosos passam rasgando. É a frase que está ali, no canto da imagem.</p>' +
            '<p class="revela">Vinte e seis séculos depois, a teia continua a mesma. O que muda é quem fica de pé ao lado dela. Lei nenhuma se defende sozinha: precisa de gente que conheça cada fio, que não se impressione com quem é grande e não esqueça de quem é pequeno.</p>' +
            '<p class="revela">O profeta Miqueias resumiu o currículo inteiro numa linha: praticar a justiça, amar a misericórdia e andar humildemente com Deus (Mq 6.8). É o curso de Direito mais antigo que existe, e você já está matriculada.</p>' +
          '</div>' +
          '<blockquote class="diva-destaque revela">A Justiça é cega. A Dra. Nicolly, não: ela enxerga até prazo escondido em nota de rodapé.</blockquote>' +
        '</div>' +
      '</section>' +

      /* 5. PROVAS DOCUMENTAIS (memes inteiros que viram) */
      '<section class="diva-provas">' +
        '<span class="diva-kicker revela">Galeria</span><h2 class="revela">Provas documentais</h2>' +
        '<p class="diva-sub revela">Toque em cada uma para ler o parecer da redação.</p>' +
        '<div class="diva-provas__grade">' + PROVAS.map(function (m, i) {
          return '<button class="diva-cartao revela" type="button" data-carta style="--ar:' + m.w + '/' + m.h + ';--gira:' + (i % 2 ? 1.4 : -1.4) + 'deg">' +
            '<span class="diva-cartao__frente"><img src="' + f(m.img) + '" alt="' + esc(m.titulo) + '" loading="lazy" /><span class="diva-cartao__titulo">' + esc(m.titulo) + '</span><span class="diva-cartao__dica">toque para virar</span></span>' +
            '<span class="diva-cartao__verso"><span class="diva-cartao__selo">Parecer nº ' + (i + 1) + '</span><span class="diva-cartao__texto">' + esc(m.parecer) + '</span><small>Redação da Era da Dra. Nicolly · toque para voltar</small></span>' +
          '</button>';
        }).join('') + '</div>' +
      '</section>' +

      /* 6. ORQUÍDEA NÃO TEM PRESSA */
      '<section class="diva-orquidea">' +
        '<div class="revela">' + foto('orquideas') + '</div>' +
        '<div class="diva-orquidea__texto">' +
          '<span class="diva-kicker revela">Botânica aplicada ao Direito</span>' +
          '<h2 class="revela">Orquídea não tem pressa</h2>' +
          '<p class="revela">Uma orquídea pode passar anos só fazendo raiz antes de dar a primeira flor. Ninguém olha para ela e diz que está atrasada. Diz que é orquídea.</p>' +
          '<p class="revela">Cinco anos de faculdade, OAB, estágio e prazos não são atraso. São raiz. E quando você florescer, vai ser daquele jeito que faz as pessoas pararem na frente da vitrine sem saber explicar por quê.</p>' +
        '</div>' +
      '</section>' +

      /* 7. SÚMULAS DO VI */
      '<section class="diva-sumulas">' +
        '<span class="diva-kicker revela">Jurisprudência do casal</span><h2 class="revela">Súmulas vinculantes do Vi</h2>' +
        '<div class="diva-sumulas__grade">' + SUMULAS.map(function (s) {
          return '<div class="diva-sumula revela"><b>' + s[0] + '</b><p>' + esc(s[1]) + '</p></div>';
        }).join('') + '</div>' +
      '</section>' +

      /* 8. OAB + PEDIDOS E PROPÓSITOS */
      '<section class="diva-painel">' +
        '<div class="diva-oab revela" style="background-image:linear-gradient(180deg, rgba(252,239,242,.86), rgba(255,252,250,.95)), url(\'' + f('orquidea') + '\')">' +
          '<span class="diva-kicker">Contagem regressiva</span>' + contagemOab(st) +
          '<form class="diva-oab__form" data-diva-oab><label class="campo"><span class="campo__rotulo">Data da prova da OAB</span><input type="date" name="oab" value="' + esc(st.oab || '') + '"/></label><button class="btn btn--peq btn--cheio" type="submit">Salvar</button></form>' +
        '</div>' +
        '<div class="diva-metas revela">' +
          '<span class="diva-kicker">Pedidos e propósitos</span>' +
          '<h3>' + feitas + ' de ' + metas.length + ' já alcançados</h3>' +
          '<div class="diva-metas__barra"><i style="width:' + (metas.length ? feitas / metas.length * 100 : 0) + '%"></i></div>' +
          '<ul>' + metas.map(function (m, i) {
            return '<li><label><input class="check" type="checkbox" data-meta="' + i + '"' + (m.ok ? ' checked' : '') + ' /><span class="' + (m.ok ? 'feita' : '') + '">' + esc(m.t) + '</span></label>' +
              '<button class="item__acao" type="button" data-meta-tirar="' + i + '" aria-label="Remover">×</button></li>';
          }).join('') + '</ul>' +
          '<form class="diva-metas__nova" data-diva-meta><input name="t" placeholder="Pedir mais um…" required autocomplete="off"/><button class="btn btn--peq" type="submit">+</button></form>' +
          '<p class="diva-metas__nota">Não é <i>manifestation</i>: é pedido a Deus com plano de estudo.</p>' +
        '</div>' +
      '</section>' +

      /* 9. SUSTENTAÇÃO ORAL DO VI */
      '<section class="diva-sustentacao">' +
        '<div class="diva-sustentacao__foto revela">' + foto('elle-primeira', '', 'Para quem vai ser a primeira advogada da família.') + '</div>' +
        '<div class="diva-peticao revela">' +
          '<span class="diva-kicker">Tribuna livre</span>' +
          '<h2>Sustentação oral do Vi</h2>' +
          '<p><b>Excelentíssima Senhora Doutora Nicolly Kiemy,</b></p>' +
          '<p>Ocupo esta tribuna com o devido respeito e nenhuma imparcialidade.</p>' +
          '<h4>Dos fatos</h4><p>Em 4 de setembro de 2026, às 00h13, este requerente afirmou que Vossa Excelência era, de longe, a donzela mais linda de Florianópolis. Desde então, a prova só se acumulou nos autos.</p>' +
          '<h4>Do direito</h4><p>Não existe lei que obrigue alguém a acreditar em si mesma. Por isso, este requerente se oferece para acreditar por dois, nos dias em que for preciso.</p>' +
          '<h4>Dos pedidos</h4><ol type="a">' +
            '<li>que Vossa Excelência descanse quando estiver cansada, mesmo com prazo;</li>' +
            '<li>que lembre que nota não define valor, porque o seu valor já foi definido na cruz;</li>' +
            '<li>que coma alguma coisa entre uma aula e outra;</li>' +
            '<li>que, ao se tornar a primeira advogada da família, não esqueça de quem carregou os livros.</li>' +
          '</ol>' +
          '<p>Termos em que pede deferimento.</p>' +
          '<p class="diva-peticao__assin">Florianópolis, ' + esc(hojeTxt) + '.<span>Vi</span><small>OAB/Coração nº 1</small></p>' +
        '</div>' +
      '</section>' +

      /* 10. CERTIDÃO */
      '<section class="diva-final">' +
        '<div class="diva-final__foto revela">' + foto('blindada') + '</div>' +
        '<div class="diva-certidao revela">' +
          '<span class="diva-certidao__brasao">✦</span>' +
          '<h2>Certidão de Blindagem</h2>' +
          '<p>Certifico, para os devidos fins, que <b>Nicolly Kiemy</b>, estudante de Direito, filha de Deus e futura doutora, encontra-se <b>blindada</b> contra prazos impossíveis, provas surpresa, professor que não responde e-mail e qualquer mal que tente prevalecer.</p>' +
          '<p>Esta certidão não expira, dispensa autenticação e vale em todas as instâncias.</p>' +
          '<div class="diva-certidao__assin"><span>Florianópolis, ' + esc(hojeTxt) + '</span><span class="diva-certidao__vi">Vi</span><small>Escrivão oficial do coração dela</small></div>' +
        '</div>' +
      '</section>' +

      '<footer class="diva-rodape">' + foto('orquidea') + '<p>A Era da Dra. Nicolly · edição única · impressa com amor pelo seu Vi.<a href="#/faculdade">Voltar para a Faculdade →</a></p></footer>' +
    '</article>';
  }

  /* animações: revelar ao rolar, contador da OAB e leve parallax na capa */
  var observador = null, rolagem = null;
  function iniciar(raiz) {
    if (!raiz) return;
    if (observador) observador.disconnect();
    var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var itens = raiz.querySelectorAll('.revela');
    if (!('IntersectionObserver' in window) || reduz) {
      itens.forEach(function (el) { el.classList.add('visivel'); });
    } else {
      observador = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visivel'); observador.unobserve(e.target); } });
      }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
      itens.forEach(function (el, i) { el.style.setProperty('--atraso', (i % 5) * 80 + 'ms'); observador.observe(el); });
    }
    var c = raiz.querySelector('[data-contar]');
    if (c) {
      var alvo = +c.dataset.contar, t0 = performance.now();
      (function passo(t) { var k = Math.min(1, (t - t0) / 1300); c.textContent = Math.round(alvo * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(passo); })(t0);
    }
    if (rolagem) window.removeEventListener('scroll', rolagem);
    var px = raiz.querySelector('[data-parallax]');
    if (px && !reduz) {
      var pend = 0;
      rolagem = function () {
        if (pend) return;
        pend = requestAnimationFrame(function () { pend = 0; if (!document.body.contains(px)) return; px.style.setProperty('--py', Math.min(window.scrollY, 900) * -0.12 + 'px'); });
      };
      window.addEventListener('scroll', rolagem, { passive: true });
    }
  }

  function chuvaDePetalas() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (var i = 0; i < 28; i++) {
      var p = document.createElement('span');
      p.className = 'petala';
      p.style.left = Math.random() * 100 + 'vw';
      p.style.setProperty('--dur', (2.6 + Math.random() * 2.2) + 's');
      p.style.setProperty('--x', (Math.random() * 140 - 70) + 'px');
      p.style.animationDelay = Math.random() * .7 + 's';
      document.body.appendChild(p);
      setTimeout(function (el) { el.remove(); }.bind(null, p), 5600);
    }
  }

  function clique(t) {
    var carta = t.closest('[data-carta]');
    if (carta) { carta.classList.toggle('virada'); return true; }
    var tirar = t.closest('[data-meta-tirar]');
    if (tirar) {
      var st = estado(); st.metas = st.metas || METAS_PADRAO.map(function (x) { return { t: x, ok: false }; });
      st.metas.splice(+tirar.dataset.metaTirar, 1); salvar(st); return 'redesenhar';
    }
    return false;
  }
  function mudou(t) {
    if (t.dataset.meta === undefined) return false;
    var st = estado(); st.metas = st.metas || METAS_PADRAO.map(function (x) { return { t: x, ok: false }; });
    st.metas[+t.dataset.meta].ok = t.checked; salvar(st);
    if (t.checked) chuvaDePetalas();
    return 'redesenhar';
  }
  function enviou(form) {
    var st = estado();
    if (form.hasAttribute('data-diva-oab')) { st.oab = form.oab.value; salvar(st); return 'redesenhar'; }
    if (form.hasAttribute('data-diva-meta')) {
      st.metas = st.metas || METAS_PADRAO.map(function (x) { return { t: x, ok: false }; });
      st.metas.push({ t: form.t.value.trim(), ok: false }); salvar(st); return 'redesenhar';
    }
    return false;
  }

  return { render: render, iniciar: iniciar, clique: clique, mudou: mudou, enviou: enviou };
})();
