/*
 * Aba "Ciclo" · O Diário de Nós, caderno dela
 * Mesma cara da página Nós (classes .nos-*); o que é só daqui começa com .cc-
 *
 * Os textos estão em js/ciclo-textos.js e as contas em js/ciclo-motor.js.
 * O que ela anota fica só no aparelho (Dados.estado.ciclo). Para passar para outro
 * aparelho existe um código, gerado e colado aqui dentro. Nada é enviado sozinho.
 */
window.Ciclo = (function () {
  'use strict';
  var T = window.CicloTextos, K = window.CicloMotor;
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  var SUBS = [['', 'Capa'], ['calendario', 'Calendário'], ['graficos', 'Gráficos'], ['consultorio', 'Consultório'], ['biblioteca', 'Biblioteca'], ['vi', 'Para o Vi'], ['ajustes', 'Ajustes']];
  var FOTOS = {
    menstrual: ['img/cervo.webp', 'Correspondente no local confirma: dormir também é política editorial.'],
    folicular: ['img/lirios-luz.webp', 'Lírios flagrados desabrochando. Qualquer semelhança é intencional.'],
    ovulacao: ['img/lirio.webp', 'Lírio em seu melhor dia. Ele também dura pouco. Fotografe.'],
    lutea: ['img/leitura.webp', 'Leitora em seu habitat. Não perturbar, a não ser com biscoito.'],
    tpm: ['img/petalas.webp', 'Pétala caída continua sendo flor. Nota da redação.'],
    atraso: ['img/vitral.webp', 'Sala de espera. O vitral não tem pressa, por que você teria?'],
    '': ['img/peonias.webp', 'Peônias. A redação conhece a leitora que tem.']
  };
  var RAPIDOS = {
    menstrual: ['cl', 'cf', 'cb', 'dc', 'cs', 'fr', 'ch', 'rb'], folicular: ['ee', 'fo', 'fe', 'an', 'cn', 'sb', 'mc', 'xd'],
    ovulacao: ['cn', 'fe', 'ap', 'an', 'sl', 'do', 'pb', 'ee'], lutea: ['cs', 'ss', 'ic', 'vd', 'so', 'ca', 'sq', 'xo'],
    tpm: ['ch', 'se', 'ir', 'dc', 'cs', 'cc', 'cr', 'as'], atraso: ['as', 'le', 'lv', 'cs', 'gn', 'ss', 'cl', 'ca'], '': ['fe', 'ca', 'cs', 'dc', 'cl', 'se', 'sb', 'fm']
  };

  var M = null, raiz = null, c = null, m = null, sub = '', sel = '';
  var mesRef = '', visao = 'mes', edicao = null, passo = 0, rascunho = {}, folhaDia = '', busca = '', quiz = null, exame = null, historia = null, contas = {}, colado = null, faseVi = '';

  /* =========================================================
     MIUDEZAS
     ========================================================= */
  function $(s, el) { return (el || raiz).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || raiz).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (x) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[x]; }); }
  function linhas(s) { return esc(s).replace(/\n/g, '<br>'); }
  function nd(s) { var n = K.dt(s).getDate(); return n === 1 ? '1º' : String(n); }
  function dm(s) { return nd(s) + ' de ' + MESES[K.dt(s).getMonth()]; }
  function dmc(s) { return K.dt(s).getDate() + ' ' + MESES[K.dt(s).getMonth()].slice(0, 3); }
  function dma(s) { return s.slice(8) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4); }
  function semana(s) { return SEMANA[K.dt(s).getDay()]; }
  function faixa(a, b, liga) { return a === b ? dm(a) : (a.slice(0, 7) === b.slice(0, 7) ? nd(a) : dm(a)) + (liga || ' a ') + dm(b); }
  function dias(n) { return n + (n === 1 ? '\u00a0dia' : '\u00a0dias'); }
  function quando(d) { var n = K.dif(m.hoje, d); return n === 0 ? 'hoje' : n === 1 ? 'amanhã' : n === -1 ? 'ontem' : n > 1 && n < 7 ? semana(d) : dm(d); }
  function virgula(n) { return String(n).replace('.', ','); }
  function maiuscula(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function lista(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; }
  function nome(k) { return K.SINTOMAS[k] ? K.SINTOMAS[k][0] : k; }
  function chave(st) { return st.tpm ? 'tpm' : st.fase; }
  function vi() { return c && c.papel === 'vi'; }

  function btn(acao, texto, classe, mais) { return '<button class="btn ' + (classe || 'btn--sem-beam') + '" type="button" data-cc="' + acao + '"' + (mais || '') + '>' + texto + '</button>'; }
  function rubrica(t, s, lado) { return '<header class="cc-rubrica"><h3>' + t + '</h3>' + (s ? '<p>' + s + '</p>' : '') + (lado || '') + '</header>'; }
  function fonte(l) {
    l = (l || []).filter(function (k) { return T.FONTES[k]; });
    return l.length ? '<p class="cc-fonte">' + (l.length > 1 ? 'Fontes' : 'Fonte') + ': ' + l.map(function (k) {
      return '<a href="' + esc(T.FONTES[k][1]) + '" target="_blank" rel="noopener noreferrer">' + esc(T.FONTES[k][0].split(':')[0]) + '</a>';
    }).join(' · ') + '</p>' : '';
  }
  function chip(acao, k, ligado, texto) { return '<button class="cc-chip" type="button" data-cc="' + acao + ':' + k + '" aria-pressed="' + !!ligado + '">' + esc(texto || nome(k)) + '</button>'; }

  function guarda(nota) {
    M.dados.ciclo = c;
    var ok = M.salvar();
    m = K.motor(c, K.iso(new Date()));
    if (!ok) M.toast('Sem espaço no aparelho para salvar'); else if (nota) M.toast(nota);
  }
  function pinta(entra) { // redesenha a página sem perder o lugar nem o foco
    if (!raiz) return;
    var a = document.activeElement, foco = a && raiz.contains(a) && a.dataset ? a.dataset.cc : '';
    raiz.dataset.ccSub = sub || 'capa';
    $('.cc-corpo').classList.toggle('entra', !!entra);
    $('.cc-corpo').innerHTML = corpo();
    var menuNovo = document.createElement('div'); menuNovo.innerHTML = menu();
    var velho = $('.cc-menu'); if (velho && c) velho.replaceWith(menuNovo.firstChild); else if (velho) velho.remove();
    if (foco) { var alvo = $$('[data-cc]').filter(function (x) { return x.dataset.cc === foco; })[0]; if (alvo) alvo.focus({ preventScroll: true }); }
  }
  function abre(titulo, html, classe) {
    var el = M.modal(titulo, html);
    el.classList.add('cc-modal'); if (classe) el.classList.add(classe);
    ouvir(el); return el;
  }
  function ouvir(el) {
    el.addEventListener('click', aoTocar); el.addEventListener('input', aoEscrever); el.addEventListener('change', aoEscrever);
    el.addEventListener('mouseover', dica); el.addEventListener('focusin', dica); el.addEventListener('mouseout', semDica); el.addEventListener('focusout', semDica);
  }
  function copiar(texto, nota) {
    function reserva() {
      var t = document.createElement('textarea'); t.value = texto; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* sem cópia */ }
      t.remove(); M.toast(ok ? nota : 'Não deu para copiar sozinho. Selecione o texto e copie.');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(function () { M.toast(nota); }, reserva); else reserva();
  }
  // abre a folha de compartilhar do celular: ela escolhe para quem. O texto não passa por endereço de site
  function mandar(texto, nota) {
    if (navigator.share) navigator.share({ text: texto }).catch(function (e) { if (e && e.name !== 'AbortError') copiar(texto, nota); });
    else copiar(texto, nota);
  }

  /* dica que aparece ao passar o mouse ou focar nos gráficos */
  function dica(ev) {
    var a = ev.target.closest && ev.target.closest('[data-dica]'); if (!a) return;
    var d = document.querySelector('.cc-dica') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'cc-dica' }));
    d.textContent = a.dataset.dica;
    var r = a.getBoundingClientRect(), w = d.offsetWidth;
    d.style.left = K.limita(r.left + r.width / 2 - w / 2, 8, window.innerWidth - w - 8) + 'px';
    d.style.top = (r.top > 60 ? r.top - d.offsetHeight - 8 : r.bottom + 8) + 'px';
  }
  function semDica() { var d = document.querySelector('.cc-dica'); if (d) d.remove(); }

  /* =========================================================
     MOLDURA
     ========================================================= */
  function topo() {
    var hoje = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    return '<header class="nos-barra"><span>Florianópolis, SC</span><span>O Diário de <i>Nós</i> · ' + (vi() ? 'exemplar do Vi' : 'caderno dela') + '</span><span>' + esc(hoje) + '</span></header>' +
      '<div class="nos-faixa cc-faixa" aria-label="Ciclo"><span>Ciclo</span></div>' +
      '<p class="nos-linha-fina">' + (vi() ? 'Exemplar do correspondente. Aqui ele lê e aprende. Quem escreve a história é ela.' : 'Este caderno tem uma dona. Ela escreve, ela apaga, ela decide quem lê.') + '</p>';
  }
  function menu() {
    return '<nav class="cc-menu" aria-label="Cadernos do Ciclo">' + SUBS.map(function (s) {
      return '<button type="button" data-cc="ir:' + s[0] + '"' + (s[0] === sub ? ' aria-current="page"' : '') + '>' + s[1] + '</button>';
    }).join('') + '</nav>';
  }
  function rodape() {
    return '<footer class="nos-rodape">' +
      '<div class="nos-selo-postal" aria-hidden="true"><span class="nos-sol">✺</span><small>NOME</small> Nick<br><small>ASSUNTO</small> ela mesma</div>' +
      '<p>O que está escrito aqui fica neste aparelho e só sai se for enviado por alguém. As previsões são contas, não promessas: não evitam gravidez e não fazem diagnóstico. Dor forte, dúvida ou susto: gineco.</p>' +
    '</footer>';
  }
  function corpo() {
    if (!c) return estreia();
    if (sub === 'calendario') return calendario();
    if (sub === 'graficos') return graficos();
    if (sub === 'consultorio') return consultorio();
    if (sub === 'biblioteca') return biblioteca();
    if (sub === 'vi') return paraOVi();
    if (sub === 'ajustes') return ajustes();
    return capa();
  }

  /* =========================================================
     ESTREIA · tudo dá para pular
     ========================================================= */
  function estreia() {
    var r = rascunho, h = K.iso(new Date()), t, x, b, conta = passo > 0 && passo < 5 ? '<p class="cc-passo">' + passo + ' de 4 · dá para pular tudo</p>' : '';
    if (passo === 0) {
      t = 'Um caderno só seu'; x = 'Menstruação, TPM, sintomas, previsão e avisos com ciência por trás. Nada é obrigatório, tudo dá para apagar.';
      b = btn('est:ela', 'É o meu aparelho', 'btn--cheio') + btn('est:vi', 'É o aparelho do Vi') + btn('colar', 'Tenho um código');
    } else if (passo === 1) {
      t = 'Quando começou a última?'; x = 'O primeiro dia de sangue de verdade. Se for mais ou menos, vale mais ou menos.';
      b = campo('data', 'Primeiro dia', '<input type="date" max="' + h + '" value="' + esc(r.i || '') + '" data-cc-campo="est-i"/>') + btn('est:prox', 'Continuar', 'btn--cheio') + btn('est:pula', 'Não lembro');
    } else if (passo === 2) {
      t = 'Quantos dias ela fica?'; x = 'Contando do primeiro ao último, com os dias fraquinhos. De 2 a 8 é o comum.';
      b = contador('est-d', r.d || 5, 'dias') + btn('est:prox', 'Continuar', 'btn--cheio') + btn('est:pula', 'Não sei');
    } else if (passo === 3) {
      t = 'De quanto em quanto tempo ela vem?'; x = 'Do primeiro dia de uma ao primeiro dia da outra. Sem ideia? Deixe 28 e o caderno corrige sozinho com o tempo.';
      b = contador('est-c', r.c || 28, 'dias') + btn('est:prox', 'Continuar', 'btn--cheio') + btn('est:pula', 'Não sei');
    } else {
      t = 'O que você quer daqui?'; x = 'Dá para mudar depois, em Ajustes.';
      b = '<div class="cc-opcoes">' + Object.keys(T.OBJETIVOS).map(function (k) {
        return '<button type="button" class="cc-opcao" data-cc="est-obj:' + k + '" aria-pressed="' + ((r.o || 'acompanhar') === k) + '"><b>' + T.OBJETIVOS[k][0] + '</b><span>' + T.OBJETIVOS[k][1] + '</span></button>';
      }).join('') + '</div>' + btn('est:fim', 'Abrir o caderno', 'btn--cheio');
    }
    if (passo === 'vi') {
      t = 'Entre, Vi. Devagar'; x = 'Se ela já mandou um código, cole aqui. Se não, dá para começar pela data que ela contou, ou só ler a sua página.';
      b = btn('colar', 'Colar o código dela', 'btn--cheio') + btn('est:vidata', 'Preencher a data') + btn('est:viler', 'Só ler, por enquanto');
    }
    return '<section class="cc-estreia">' + foto('') +
      '<div class="diario-cupom cc-cupom"><span class="nos-selo">Edição de estreia</span><h2>' + t + '</h2><p>' + x + '</p><div class="cc-cupom__acoes">' + b + '</div>' + conta + '</div>' +
      '<div class="nos-materia"><h3>O que mora aqui</h3><ul class="cc-indice"><li><b>Capa</b>em que dia do ciclo você está e o que vem</li><li><b>Calendário</b>menstruação, TPM, dias férteis</li><li><b>Gráficos</b>o seu normal, medido por você</li><li><b>Consultório</b>perguntas sem vergonha</li><li><b>Biblioteca</b>leitura e quatro calculadoras</li><li><b>Para o Vi</b>o dever de casa dele</li></ul>' +
      '<p>Os lembretes nascem desligados. Quando ligados, saem com nome discreto.</p></div></section>';
  }
  function campo(tipo, rotulo, entrada) { return '<label class="cc-campo"><span>' + rotulo + '</span>' + entrada + '</label>'; }
  function contador(id, v, un) {
    return '<div class="cc-conta" data-cc-conta="' + id + '"><button type="button" data-cc="conta:' + id + ':-1" aria-label="Menos">−</button><output aria-live="polite"><b>' + virgula(v) + '</b> ' + un + '</output><button type="button" data-cc="conta:' + id + ':1" aria-label="Mais">+</button></div>';
  }
  function nasce(papel) {
    c = K.novo(papel); var r = rascunho;
    if (r.i && K.ehData(r.i) && r.i <= K.iso(new Date())) c.regras = [{ i: r.i, f: '' }];
    if (r.d) c.config.duracao = r.d; if (r.c) c.config.ciclo = r.c; if (r.o) c.config.objetivo = r.o;
    if (r.i && r.d) { var f = K.mais(r.i, r.d - 1); if (f < K.iso(new Date())) c.regras[0].f = f; }
    guarda(); passo = 0; rascunho = {}; sel = m.hoje;
    sub = papel === 'vi' ? 'vi' : ''; endereco(); moldura();
  }
  function moldura() { // troca de papel ou estreia: a moldura também muda
    raiz.innerHTML = topo() + (c ? menu() : '') + '<div class="cc-corpo">' + corpo() + '</div>' + rodape();
    raiz.dataset.ccSub = sub || 'capa';
  }
  function endereco() { try { history.replaceState(history.state, '', '#/ciclo' + (sub ? '/' + sub : '')); } catch (e) { /* sem histórico */ } }

  /* =========================================================
     CAPA
     ========================================================= */
  function marca(d, x) { // a cor do dia: [classe, o que é]
    x = x || m.dia(d);
    if (x.fase === 'menstrual') {
      if (x.previsto || d > m.hoje) return ['mp', 'menstruação prevista'];
      var r = m.regras.filter(function (q) { return q.i === x.ini; })[0];
      return r && !r.f && d > r.i ? ['ms', 'menstruação, sem fim anotado'] : ['m', 'menstruação'];
    }
    if (x.fase === 'atraso') return ['a', 'atraso'];
    if (x.fase && d === x.ov) return ['o', 'ovulação prevista'];
    if (x.fase && x.fertil) return ['f', 'dia fértil'];
    if (x.tpm) return ['t', 'TPM'];
    return ['n', x.fase ? T.FASES[x.fase].curto : ''];
  }
  function tira() {
    var d0 = K.mais(sel, -K.dt(sel).getDay()), h = '';
    for (var i = 0; i < 7; i++) {
      var d = K.mais(d0, i), k = marca(d), nota = c.dias[d];
      h += '<button type="button" class="cc-dia ' + k[0] + (d === m.hoje ? ' hoje' : '') + (nota ? ' nota' : '') + '" data-cc="dia:' + d + '" aria-pressed="' + (d === sel) + '" aria-label="' + semana(d) + ', ' + dm(d) + (k[1] ? ', ' + k[1] : '') + (d === m.hoje ? ', hoje' : '') + '"><small>' + (d === m.hoje ? 'hoje' : SEM[i]) + '</small><b>' + K.dt(d).getDate() + '</b><i></i></button>';
    }
    return '<div class="cc-tira"><button type="button" class="cc-seta" data-cc="pula:-7" aria-label="Semana anterior">‹</button><div class="cc-tira__dias">' + h + '</div><button type="button" class="cc-seta" data-cc="pula:7" aria-label="Próxima semana">›</button></div>';
  }
  function centro(st) { // [linha de cima, número, linha de baixo]
    if (!st.fase) return m.parado ? ['Faz tempo', '…', 'a última anotada foi em ' + dm(m.ult.i)] : ['Sem data', '?', 'registre a primeira'];
    if (st.fase === 'menstrual' && st.previsto) return st.d === m.hoje ? ['Prevista para', 'hoje', 'com margem de ' + dias(m.margem)] : ['Menstruação', st.n + 'º', 'dia previsto'];
    if (st.fase === 'menstrual') return ['Menstruação', st.n + 'º', 'dia'];
    if (st.fase === 'atraso') { var n = st.k + 0; return n ? ['Atraso de', n, n === 1 ? 'dia' : 'dias'] : ['Prevista para', 'hoje', 'com margem de ' + dias(m.margem)]; }
    if (st.d === st.ov) return ['Ovulação', 'hoje', 'estimada'];
    if (st.faltaOv > 0) return ['Ovulação em', st.faltaOv, st.faltaOv === 1 ? 'dia' : 'dias'];
    return ['Menstruação em', st.faltam, st.faltam === 1 ? 'dia' : 'dias'];
  }
  function roda(st) {
    var N = !st.fase ? c.config.ciclo : st.fase === 'atraso' ? K.dif(st.ini, m.hoje) + 1 : st.tam, s = '', i;
    N = K.limita(N, 15, 75);
    var p = 2 * Math.PI / N, larg = Math.min(15, 2 * Math.PI * 142 / N - 5).toFixed(1);
    function xy(r, a) { return (200 + r * Math.cos(a)).toFixed(1) + ' ' + (200 + r * Math.sin(a)).toFixed(1); }
    for (i = 0; i < N; i++) {
      var d = st.fase ? K.mais(st.ini, i) : '', a = -Math.PI / 2 + p * i, k = d ? marca(d)[0] : 'n', fora = d && d === sel ? 184 : 170;
      s += '<g class="cc-petala ' + k + (d > m.hoje ? ' fut' : '') + (d === sel ? ' sel' : '') + '"' + (d ? ' data-cc="dia:' + d + '"' : '') + '>' +
        '<path class="alvo" d="M' + xy(112, a - p / 2) + 'L' + xy(199, a - p / 2) + 'A199 199 0 0 1 ' + xy(199, a + p / 2) + 'L' + xy(112, a + p / 2) + 'Z"/>' +
        '<path class="risco" stroke-width="' + larg + '" d="M' + xy(138, a) + 'L' + xy(fora, a) + '"/>' +
        (k === 'o' ? '<circle class="furo" cx="' + xy(154, a).split(' ')[0] + '" cy="' + xy(154, a).split(' ')[1] + '" r="' + Math.min(3.4, larg / 3).toFixed(1) + '"/>' : '') +
        (d === m.hoje ? '<circle class="agora" cx="' + xy(d === sel ? 196 : 186, a).split(' ')[0] + '" cy="' + xy(d === sel ? 196 : 186, a).split(' ')[1] + '" r="3"/>' : '') + '</g>';
      if (i % 7 === 0 && N - i > 2) s += '<text x="' + xy(120, a).split(' ')[0] + '" y="' + (Number(xy(120, a).split(' ')[1]) + 4) + '" text-anchor="middle">' + (i + 1) + '</text>';
    }
    var t = centro(st), espera = st.fase === 'atraso' || (st.previsto && st.d === m.hoje);   // no dia previsto o ciclo antigo ainda corre, até ela confirmar
    var pe = st.fase ? 'dia ' + (espera ? K.dif(m.ult.i, st.d) + 1 : st.n) + ' do ciclo<br>' + (espera ? 'à espera' : st.tpm ? 'dias de TPM' : T.FASES[st.fase].curto) : '';
    return '<div class="cc-roda"><svg viewBox="0 0 400 400" aria-hidden="true">' + s + '</svg><div class="cc-roda__centro" aria-live="polite"><small>' + t[0] + '</small><b' + (String(t[1]).length > 3 ? ' class="palavra"' : '') + '>' + t[1] + '</b><span>' + t[2] + '</span><em>' + pe + '</em></div></div>' +
      '<ul class="cc-legenda"><li class="m">menstruação</li><li class="f">dias férteis</li><li class="t">TPM</li></ul>';
  }
  function acoes() {
    var h = m.dia(m.hoje), agora = h.fase === 'menstrual' && !h.previsto, b;
    if (agora && !m.ult.f) b = btn('acabou', 'Marcar o último dia', 'btn--cheio') + btn('editar', 'Editar menstruação');
    else if (agora) b = btn('anotar:' + m.hoje, 'Anotar o dia', 'btn--cheio') + btn('editar', 'Editar menstruação');
    else b = btn('veio', 'Registrar menstruação', 'btn--cheio') + (sel <= m.hoje ? btn('anotar:' + sel, sel === m.hoje ? '+ Anotar o dia' : '+ Anotar ' + dm(sel)) : '');
    return '<div class="cc-acoes">' + b + '</div>';
  }
  function manchete(st) {
    var k = chave(st), l = T.MANCHETES[k], x;
    if (!l) x = m.parado ? ['Redação fechada', 'Faz tempo que esta página não recebe notícias', 'A última menstruação anotada foi em ' + dm(m.ult.i) + '. Sem data nova, a redação prefere não inventar previsão. Registre a mais recente e o jornal volta às bancas.'] :
      ['Edição de estreia', 'A notícia começa no dia em que você anotar', 'Toque em Registrar menstruação quando ela chegar, ou marque no calendário os dias passados de que você lembra. Com uma data já sai a primeira previsão. Com duas, ela melhora.'];
    else if (st.d === m.hoje && ((st.previsto && st.fase === 'menstrual') || (st.fase === 'atraso' && !st.k))) x = ['Previsão', 'O calendário aposta em hoje', 'A margem é de ' + dias(m.margem) + ' para mais ou para menos. Se ela chegar, toque em Registrar menstruação. Se não chegar, siga a vida com um absorvente na bolsa.'];
    else if (k === 'atraso') x = l[st.k <= 3 ? 0 : st.k <= 7 ? 1 : 2];
    else if (k === 'tpm') x = st.faltam === 1 ? l[l.length - 1] : l[st.k % (l.length - 1)];
    else if (k === 'menstrual' || k === 'ovulacao') x = l[Math.min(st.k, l.length - 1)];
    else x = l[st.k % l.length];
    var quem = st.d === m.hoje ? 'Da redação, com base em uma única fonte: ' + (vi() ? 'ela' : 'você') : st.d > m.hoje ? 'Edição antecipada de ' + semana(st.d) + ', ' + dm(st.d) : 'Edição de arquivo: ' + semana(st.d) + ', ' + dm(st.d);
    return '<div class="nos-manchete cc-manchete"><span class="nos-selo">' + x[0] + '</span><h2>' + x[1] + '</h2><p>' + x[2] + '</p><p class="nos-byline">' + quem + '</p></div>';
  }
  function foto(k, ar) {
    var f = FOTOS[k] || FOTOS[''];
    return '<figure class="nos-foto cc-foto" style="--ar:' + (ar || '3/4') + '"><img src="' + f[0] + '" alt="" loading="lazy" onerror="this.remove()"/><figcaption>' + f[1] + '</figcaption></figure>';
  }
  function rapido(st) {
    if (sel > m.hoje) return '<section class="cc-rapido"><p class="cc-vago">Esse dia ainda não chegou. A redação só anota o que já aconteceu.</p></section>';
    var x = c.dias[sel] || {}, s = x.s || [], l = RAPIDOS[chave(st)] || RAPIDOS[''];
    l = l.concat(s.filter(function (k) { return l.indexOf(k) < 0; }));
    return '<section class="cc-rapido">' + rubrica(sel === m.hoje ? (vi() ? 'Como ela está hoje?' : 'Como você está hoje?') : 'Como foi em ' + dm(sel) + '?', 'Um toque anota. Outro toque desfaz.') +
      '<div class="cc-chips">' + l.map(function (k) { return chip('rapido', k, s.indexOf(k) >= 0); }).join('') + btn('anotar:' + sel, 'Ver tudo', 'btn--cheio') + '</div></section>';
  }

  /* ---------- stories ---------- */
  function eco(st) { // o que ela anotou neste mesmo ponto do ciclo passado
    if (!st.fase) return null;
    var perto = st.faltam > 0 && st.faltam <= 10;
    for (var i = m.ciclos.length - 1; i >= 0; i--) {
      var q = m.ciclos[i]; if (q.i >= st.ini || !q.prox) continue;
      var d = perto ? K.mais(q.prox, -st.faltam) : K.mais(q.i, st.n - 1);
      for (var j = 0; j < 3; j++) {
        var e = K.mais(d, [0, -1, 1][j]), x = c.dias[e];
        if (x && x.s && x.s.length && e < m.hoje) return ['No ' + (vi() ? 'caderno dela' : 'seu caderno'), 'Neste ponto do ciclo passado', ['Em ' + dm(e) + (perto ? ', a ' + dias(K.dif(e, q.prox)) + ' da menstruação' : ', no dia ' + (K.dif(q.i, e) + 1) + ' do ciclo') + ', ficou anotado: <b>' + lista(x.s.slice(0, 6).map(function (k) { return nome(k).toLowerCase(); })) + '</b>.', 'Se hoje estiver parecido, não é coincidência. É padrão, e padrão dá para preparar.'], []];
      }
    }
    return null;
  }
  function asHistorias(st) {
    var l = T.STORIES[chave(st)] || T.BIBLIOTECA.slice(0, 5).map(function (b) { return [b.c, b.t, b.p.slice(0, 2), b.f]; }), e = eco(st);
    return e ? [e].concat(l) : l;
  }
  function stories(st) {
    return '<section class="cc-stories">' + rubrica('Stories do dia', st.fase ? 'Leitura de um minuto, escolhida pela sua fase.' : 'Leitura de um minuto, para começar.') + '<div class="cc-fita">' + asHistorias(st).map(function (s, i) {
      return '<button type="button" class="cc-cartaz t' + (i % 5) + '" data-cc="story:' + i + '"><small>' + s[0] + '</small><b>' + s[1] + '</b><i>' + (i + 1) + '</i></button>';
    }).join('') + '</div></section>';
  }
  function visor(i) {
    var l = asHistorias(m.dia(sel)), v = document.querySelector('.cc-visor');
    if (i < 0) i = 0;
    if (i >= l.length) { fechaVisor(); return; }
    if (!v) {
      historia = { volta: document.activeElement };
      v = document.createElement('div'); v.setAttribute('data-lenis-prevent', '');
      v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'Stories do dia');
      document.body.appendChild(v); ouvir(v);
      v.addEventListener('pointerdown', function (e) { historia.x = e.clientX; historia.y = e.clientY; });
      v.addEventListener('pointerup', function (e) {
        var dx = e.clientX - historia.x, dy = e.clientY - historia.y;
        if (Math.abs(dy) > 90 && dy > Math.abs(dx)) fechaVisor(); else if (Math.abs(dx) > 50) { historia.arrasto = Date.now(); visor(historia.i + (dx < 0 ? 1 : -1)); }
      });
      document.addEventListener('keydown', teclaVisor);
    }
    historia.i = i; var s = l[i];
    v.className = 'nos cc-visor t' + (i % 5);
    v.innerHTML = '<div class="cc-visor__folha"><div class="cc-visor__barras">' + l.map(function (_, n) { return '<i' + (n <= i ? ' class="ok"' : '') + '></i>'; }).join('') + '</div>' +
      '<button type="button" class="cc-visor__x" data-cc="visor:x" aria-label="Fechar">✕</button>' +
      '<button type="button" class="cc-visor__lado esq" data-cc="visor:-1" aria-label="Anterior"></button><button type="button" class="cc-visor__lado dir" data-cc="visor:1" aria-label="Próximo"></button>' +
      '<div class="cc-visor__texto"><small>' + s[0] + '</small><h2>' + s[1] + '</h2>' + s[2].map(function (p) { return '<p>' + p + '</p>'; }).join('') + fonte(s[3]) + '</div>' +
      '<span class="cc-visor__n" aria-hidden="true">' + (i + 1) + '</span></div>';
    $('.dir', v).focus({ preventScroll: true });
  }
  function teclaVisor(e) { if (e.key === 'Escape') fechaVisor(); else if (e.key === 'ArrowRight') visor(historia.i + 1); else if (e.key === 'ArrowLeft') visor(historia.i - 1); }
  function fechaVisor() {
    var v = document.querySelector('.cc-visor'); if (!v) return;
    v.remove(); document.removeEventListener('keydown', teclaVisor);
    if (historia && historia.volta && document.contains(historia.volta)) historia.volta.focus({ preventScroll: true });
    historia = null;
  }

  function numeros() {
    var h = m.dia(m.hoje), l;
    if (!h.fase) l = [['?', 'dia do ciclo'], ['?', 'dias para a próxima'], [c.config.ciclo, 'dias de ciclo, por enquanto'], [c.config.duracao, 'dias de menstruação, por enquanto']];
    else l = [[h.n, 'dia do ciclo, hoje'],
      h.fase === 'atraso' ? [h.k, h.k === 1 ? 'dia de atraso' : 'dias de atraso'] : [K.dif(m.hoje, m.proxima), 'dias para a próxima'],
      [m.media, m.tams.length ? 'dias de ciclo, na média' : 'dias de ciclo, por enquanto'], [m.dur, m.sangues.length ? 'dias de menstruação, na média' : 'dias de menstruação, por enquanto']];
    return '<section class="nos-numeros cc-numeros">' + l.map(function (x) { return '<div><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('') + '</section>';
  }

  /* ---------- previsão do tempo ---------- */
  var NUVEM = '<path d="M7 17.5h10a3.8 3.8 0 0 0 .5-7.55A5.6 5.6 0 0 0 6.7 11 3.3 3.3 0 0 0 7 17.5Z"/>';
  function raios(cx, cy, a, b) { var s = ''; for (var i = 0; i < 8; i++) { var t = i * Math.PI / 4; s += 'M' + (cx + a * Math.cos(t)).toFixed(1) + ' ' + (cy + a * Math.sin(t)).toFixed(1) + 'L' + (cx + b * Math.cos(t)).toFixed(1) + ' ' + (cy + b * Math.sin(t)).toFixed(1); } return '<path d="' + s + '"/>'; }
  var CEU = {
    sol: '<circle cx="12" cy="12" r="4.2"/>' + raios(12, 12, 6.8, 9), solforte: '<circle class="cheio" cx="12" cy="12" r="5"/>' + raios(12, 12, 7.6, 11),
    solnuvem: '<circle cx="8.5" cy="8.5" r="2.8"/>' + raios(8.5, 8.5, 4.6, 6.2) + '<path class="tapa" d="M9 19.5h8.6a3.4 3.4 0 0 0 .4-6.75 5 5 0 0 0-9.6.9A3 3 0 0 0 9 19.5Z"/>',
    nuvem: NUVEM, garoa: '<g transform="translate(0 -3)">' + NUVEM + '</g><path d="M9 17.6v1.6M12.5 19v1.6M16 17.6v1.6"/>', chuva: '<g transform="translate(0 -3)">' + NUVEM + '</g><path d="M9 17l-1.4 4M13 17l-1.4 4M17 17l-1.4 4"/>'
  };
  function tempo() {
    if (!m.tem) return '';
    var h = '';
    for (var i = 0; i < 7; i++) {
      var d = K.mais(m.hoje, i), x = m.dia(d), l = T.TEMPO[chave(x)] || T.TEMPO.atraso, t = l[chave(x) !== 'tpm' ? x.k % l.length : x.faltam === 1 ? l.length - 1 : x.k % (l.length - 1)], k = marca(d, x);
      h += '<li class="' + k[0] + '"><small>' + (i ? SEM[K.dt(d).getDay()] + ' ' + K.dt(d).getDate() : 'hoje') + '</small><svg viewBox="0 0 24 24" aria-hidden="true">' + CEU[t[0]] + '</svg><b>' + t[1] + '</b><span>' + (k[1] || '') + '</span></li>';
    }
    return '<section class="cc-tempo">' + rubrica('Previsão do tempo', 'Sete dias, do lado de dentro. Sujeita a mudança, como toda previsão.') + '<ol>' + h + '</ol></section>';
  }

  /* ---------- avisos com ciência ---------- */
  function avisos() {
    var l = [], h = m.dia(m.hoje), p = m.proximas(1)[0], dela = vi();
    function poe(o, s, t, x, f, a) { l.push({ o: o, s: s, t: t, x: x, f: f, a: a || '' }); }
    function tem(d, ks) { var x = c.dias[d]; return !!(x && x.s && x.s.some(function (k) { return ks.indexOf(k) >= 0; })); }
    function emCiclos(ks, a, b) { return m.regras.filter(function (r) { for (var k = a; k <= b; k++) if (tem(K.mais(r.i, k), ks)) return true; return false; }).length; }
    function ultimos(n, teste) { var q = 0; for (var k = 0; k < n; k++) { var d = K.mais(m.hoje, -k); if (teste(d)) q++; } return q; }

    if (ultimos(45, function (d) { return tem(d, ['gp']); }) && !m.pausa) poe(1, 'Importante', 'Teste positivo anotado', 'Resultado positivo quase sempre está certo. O próximo passo é uma consulta para confirmar e começar o acompanhamento. Um passo de cada vez, com alguém do lado.', ['nhsTeste']);
    var pesados = ultimos(14, function (d) { return tem(d, ['tr', 'as', 'ds']); });
    if (pesados >= 10) poe(2, 'Cuidado', 'Duas semanas pesadas', 'Tristeza, ansiedade ou desânimo apareceram em ' + pesados + ' dos últimos 14 dias. Isso pede conversa com alguém de confiança e com uma profissional. Se apertar, o CVV atende de graça no 188, a qualquer hora.', ['cvv']);
    if (m.ult) {
      var corre = (m.ult.f ? K.dif(m.ult.i, m.ult.f) : m.aberta ? K.dif(m.ult.i, m.hoje) : 0) + 1, fortes = 0;
      for (var k = 0; k < 15; k++) { var q = c.dias[K.mais(m.ult.i, k)]; if (q && q.f === 4) fortes++; }
      if (corre > 8 && m.ult.f) poe(3, 'Saúde', 'A última passou de 8 dias', 'O esperado é até 8 dias de sangramento. Passou disso, vale falar com a gineco, ainda mais se o fluxo estiver forte.', ['figo']);
      else if (corre > 8) poe(3, 'Serviço', 'Ela já foi embora?', 'Falta anotar o último dia da menstruação que começou em ' + dm(m.ult.i) + '. Se ela ainda não acabou, passou dos 8 dias esperados, e aí vale falar com a gineco.', ['figo'], btn('acabou', 'Marcar o último dia'));
      else if (!m.ult.f && K.dif(m.ult.i, m.hoje) >= m.dur) poe(4, 'Serviço', 'Ela já foi embora?', 'Falta anotar o último dia da menstruação que começou em ' + dm(m.ult.i) + '. Com ele, a previsão das próximas fica melhor.', [], btn('acabou', 'Marcar o último dia'));
      if (fortes >= 3) poe(3, 'Saúde', 'Fluxo intenso por ' + fortes + ' dias', 'Encher um absorvente quase toda hora, por mais de duas horas seguidas, é caso de atendimento. Se é assim todo mês, peça um exame de ferro.', ['cdc'], btn('exame:fluxo', 'Fazer o teste do fluxo'));
    }
    if (ultimos(60, function (d) { return c.dias[d] && c.dias[d].f >= 2 && !K.daRegra(c, d); })) poe(4, 'Saúde', 'Sangue fora de hora', 'Há fluxo anotado fora da menstruação. Uma vez pode acontecer. Se repetir, conte para a gineco: sangrar entre as menstruações não entra na lista do normal.', ['figo']);
    var colicas = emCiclos(['cf'], -1, 5);
    if (colicas >= 2) poe(4, 'Saúde', 'Cólica forte em ' + colicas + ' ciclos', 'Dor que volta forte todo mês tem investigação e tem tratamento. Leve o relatório da aba Gráficos para a consulta.', ['oms', 'colica'], btn('exame:endo', 'Sete perguntas sobre dor'));
    if (ultimos(60, function (d) { return tem(d, ['df', 'db']); }) >= 2) poe(4, 'Saúde', 'Dor fora do lugar', 'Dor fora da menstruação, ou para ir ao banheiro, apareceu mais de uma vez. É o tipo de detalhe que ajuda a gineco a investigar.', ['oms'], btn('exame:endo', 'Sete perguntas sobre dor'));
    if (ultimos(14, function (d) { return tem(d, ['sx']); })) poe(4, 'Saúde', 'Secreção diferente', 'Mudança de cor, cheiro ou coceira costuma ter tratamento simples. Não tente adivinhar o remédio: marque a consulta.', ['nhsSecrecao']);
    var foraN = m.tams.slice(-6).filter(function (n) { return n < 24 || n > 38; });
    if (foraN.length) poe(5, 'Saúde', foraN.length > 1 ? foraN.length + ' ciclos fora da faixa' : 'Um ciclo de ' + dias(foraN[0]), 'A faixa esperada vai de 24 a 38 dias. ' + (foraN.length > 1 ? 'Fora dela mais de uma vez, vale conversar com a gineco.' : 'Um fora da curva acontece com todo mundo. Dois já merecem conversa.'), ['figo']);
    if (m.varia > 9) poe(5, 'Saúde', 'Os ciclos variaram ' + dias(m.varia), 'Dos 18 aos 25 anos, até 9 dias de diferença é esperado. Acima disso, com frequência, a gineco pode procurar o motivo.', ['figo'], btn('exame:sop', 'Seis perguntas sobre ciclo'));
    if (m.tem) {
      if (!h.tpm && p.tpm[0] <= m.hoje) p = m.proximas(2)[1];      // no dia previsto, a TPM da vez já ficou para trás
      var faltaTpm = K.dif(m.hoje, p.tpm[0]);
      if (h.tpm) poe(6, 'TPM', 'Estes são dias de TPM', 'Previstos até ' + dm(p.tpm[1]) + '. Sono, movimento leve, comer pouco e várias vezes. O que parecer definitivo hoje pode esperar até a semana que vem.', ['nhsTpm', 'tpm']);
      else if (h.fase !== 'atraso') poe(6, 'TPM', faltaTpm <= 4 ? 'TPM a partir de ' + quando(p.tpm[0]) : 'Próximos dias de TPM: ' + faixa(p.tpm[0], p.tpm[1]), 'A conta usa os ' + m.tpm + ' dias antes da menstruação, ' + (c.config.tpm ? 'como está em Ajustes' : m.tpmNotas ? 'pelo que as anotações mostram' : 'que é onde a medicina procura os sintomas') + '. Boa semana para não marcar prova, mudança nem franja.', ['tpm']);
      if (h.fase !== 'atraso' && h.fase !== 'menstrual') {
        var de = K.dif(m.hoje, m.de);
        poe(de <= 3 ? 5.5 : 7, 'Previsão', de <= 3 ? 'Ela deve chegar entre ' + faixa(m.de < m.hoje ? m.hoje : m.de, m.ate, ' e ') : 'Próxima menstruação: ' + faixa(m.de, m.ate), 'O dia mais provável é ' + semana(m.prevista) + ', ' + dm(m.prevista) + '. Conta feita com ' + (m.tams.length > 1 ? 'os últimos ' + Math.min(6, m.tams.length) + ' ciclos, que deram ' + m.media + ' dias em média' : m.tams.length ? 'o único ciclo completo até agora, de ' + m.media + ' dias' : 'os ' + m.media + ' dias informados') + '. O corpo não assina contrato.' + (de <= 3 ? ' Absorvente na bolsa desde já.' : ''), ['bull']);
        if (h.fertil) poe(6.5, 'Ciência', 'Dias férteis até ' + quando(K.mais(h.ov, 1)), 'Ovulação estimada para ' + quando(h.ov) + '. É estimativa: a tabelinha falha para até 24 em cada 100 mulheres por ano, então não serve de proteção.', ['tabelinha', 'wilcox']);
        else if (h.faltaOv > 0) poe(8, 'Ciência', 'Dias férteis: ' + faixa(p.fertil[0], p.fertil[1]), 'Ovulação estimada para ' + dm(p.ov) + '. Serve para conhecer o corpo. Para evitar ou planejar gravidez, a conversa é com a médica.', ['wilcox', 'tabelinha']);
      }
    }
    if (emCiclos(['dc', 'ex'], -3, 3) >= 2) poe(7.5, 'Padrão', 'A dor de cabeça tem calendário', 'Ela apareceu perto da menstruação em mais de um ciclo. Água, sono e comer nos horários ajudam. Se atrapalha o dia, mostre o gráfico para a médica.', ['nhsTpm']);
    var g = {
      menstrual: ['Bolsa quente funciona', 'Em 22 estudos, calor na barriga aliviou a cólica quase como anti-inflamatório. Morna, por cima da roupa, e sem dormir com ela ligada.', ['calor']],
      folicular: ['Acabou e o cansaço ficou?', 'Fluxo forte pode baixar o ferro do corpo. Cansaço que não passa, fraqueza e falta de ar são motivo para pedir um exame de sangue simples.', ['cdc']],
      ovulacao: ['O sinal da ovulação', 'Secreção transparente e elástica costuma aparecer perto dela. Uma pequena fisgada de um lado da barriga também.', ['tabelinha']],
      lutea: ['Quarto mais fresco hoje', 'Depois da ovulação o corpo fica de 0,3 a 0,7 grau mais quente. Janela aberta e lençol leve ajudam a dormir.', ['calorCorpo']],
      tpm: ['Comer pouco, várias vezes', 'O serviço de saúde britânico sugere refeições menores a cada duas ou três horas. Exercício e sono também estão na lista. Álcool, não.', ['nhsTpm']],
      atraso: ['O que mais atrasa', 'Estresse, viagem, doença, treino pesado e mudança de peso. Três menstruações seguidas sem aparecer pedem consulta.', ['nhs']]
    }[chave(h)];
    if (g) poe(9, 'Ciência', g[0], g[1], g[2]);
    if (m.tams.length < 2 && !m.pausa) poe(10, 'Serviço', 'A previsão melhora com o tempo', m.tams.length ? 'Já existe um ciclo completo. Com o segundo, a margem de erro diminui.' : 'Com dois ciclos completos ela passa a usar os números ' + (dela ? 'dela' : 'seus') + '. Dá para marcar menstruações antigas no calendário.', [], btn('editar', 'Marcar dias passados'));
    l.sort(function (a, b) { return a.o - b.o; });
    if (!l.length) return '';
    var g2 = {                                                     // completam a última linha de três colunas
      menstrual: ['Mexer ajuda de verdade', 'Entre os cuidados sem remédio, exercício foi o que mais reduziu a cólica. Vale caminhada, alongamento ou dançar na cozinha.', ['mover']],
      folicular: ['A parte que muda de tamanho', 'Quando um ciclo sai mais longo que o outro, quase sempre foi esta metade que esticou. A de depois da ovulação varia bem menos.', ['bull']],
      ovulacao: ['O desejo tem hormônio', 'Num estudo com medidas diárias, o desejo subiu junto com o estradiol, no meio do ciclo, e caiu com a progesterona.', ['desejo']],
      lutea: ['Cálcio divide a mesa', 'Médicos de família dos Estados Unidos citam de 1.000 a 1.200 mg por dia para a TPM. O serviço britânico acha a prova fraca. Antes de comprar o pote, pergunte à médica.', ['tpm', 'nhsTpm']],
      tpm: ['Casal também trata TPM', 'Num estudo australiano, conversar em casal com orientação diminuiu o sofrimento, e 84% das mulheres sentiram que o parceiro passou a entender melhor.', ['casal']],
      atraso: ['O teste já vale', 'Se houver chance de gravidez, o teste funciona desde o primeiro dia de atraso, em qualquer hora do dia.', ['nhsTeste']]
    }[chave(h)] || ['Regular não é igual', 'Ciclo regular é o que varia pouco, não o que repete o número. Uns dias a mais ou a menos fazem parte.', ['figo']];
    [g2, ['A média do mundo é 29', 'Em mais de 600 mil ciclos acompanhados por aplicativo, a média foi de 29 dias. Vinte e oito é costume de calendário, não regra.', ['bull']]].forEach(function (x) { if (l.length % 3) poe(11, 'Ciência', x[0], x[1], x[2]); });
    return '<section class="cc-avisos">' + rubrica('Avisos da redação', 'Com a ciência ao lado, para conferir.') + '<div class="cc-tres">' + l.slice(0, 6).map(function (a) {
      return '<div class="nos-materia"><span class="cc-etiqueta">' + a.s + '</span><h3>' + a.t + '</h3><p>' + a.x + '</p>' + a.a + fonte(a.f) + '</div>';
    }).join('') + '</div></section>';
  }
  /* o que a medicina espera, ao lado do que ela anotou */
  function regrasDoCorpo() {
    var l = [], t = m.tams.slice(-6), fora = 0, col = 0, mede = 0;
    function poe(o, deve, seu, ok) { l.push('<tr><th scope="row">' + o + '</th><td><small>esperado</small>' + deve + '</td><td class="seu"><small>' + (vi() ? 'o dela' : 'o seu') + '</small>' + (ok === null ? '<i>falta anotar</i>' : seu) + '</td><td class="' + (ok === null ? '' : ok ? 'ok' : 'olho') + '">' + (ok === null ? '' : ok ? '✓ dentro' : '! vale conversar') + '</td></tr>'); }
    Object.keys(c.dias).forEach(function (d) { if (K.dif(d, m.hoje) <= 90 && d <= m.hoje && c.dias[d].f >= 2 && !K.daRegra(c, d)) fora++; });
    m.regras.slice(-3).forEach(function (r) { var n = 0; for (var k = -1; k < 8; k++) { var x = c.dias[K.mais(r.i, k)]; if (x) mede = 1; if (x && x.s && (x.s.indexOf('cl') >= 0 || x.s.indexOf('cf') >= 0)) n++; } col = Math.max(col, n); });
    poe('Tamanho do ciclo', '24 a 38 dias', m.media + ' dias, na média', t.length ? t.every(function (n) { return n >= 24 && n <= 38; }) : null);
    poe('Diferença entre os ciclos', 'até 9 dias', dias(m.varia), t.length > 1 ? m.varia <= 9 : null);
    poe('Dias de menstruação', 'até 8 dias', dias(m.dur) + ', na média', m.sangues.length ? m.sangues.slice(-6).every(function (n) { return n <= 8; }) : null);
    poe('Dias de cólica', 'até 3, no começo', col ? 'até ' + dias(col) : 'nenhuma anotada', mede ? col <= 3 : null);
    poe('Sangue fora de hora', 'nenhum', fora ? dias(fora) + ' nos últimos três meses' : 'nenhum anotado', m.ult ? !fora : null);
    return '<section class="cc-normal">' + rubrica('Como deve ser', 'A régua da medicina, ao lado do que ' + (vi() ? 'ela' : 'você') + ' anotou.') + '<table><tbody>' + l.join('') + '</tbody></table>' + fonte(['figo', 'colica']) + '</section>';
  }
  function recado(st) {
    var f = st.fase === 'atraso' ? 'lutea' : st.fase, r = f && c.recados[f];
    if (r) return '<blockquote class="nos-citacao cc-citacao">“' + linhas(r) + '”<cite>Vi, para os dias em que ' + (vi() ? 'ela' : 'você') + ' precisa se sentir ' + T.FASES[f].sentir + '</cite></blockquote>';
    return '<blockquote class="nos-citacao cc-citacao">O corpo não está atrapalhando a agenda. Ele é a agenda.<cite>Editorial desta edição, aprovado por unanimidade de uma pessoa</cite></blockquote>';
  }
  function palavra() {
    var h = m.dia(m.hoje), f = h.fase === 'atraso' ? 'lutea' : h.fase || 'lutea';
    return '<div class="nos-materia cc-palavra"><h3>Uma palavra resolve</h3><p>Sem jeito de explicar? Mande só a palavra do dia. O Vi tem um manual inteiro sobre ela.</p><div class="cc-chips">' + K.FASES.map(function (k) {
      return '<button type="button" class="cc-chip" data-cc="palavra:' + k + '"' + (k === f ? ' data-hoje' : '') + '>' + maiuscula(T.FASES[k].sentir) + '</button>';
    }).join('') + '</div><p class="cc-miudo">Abre o seu compartilhar com uma frase curta. Não fala de menstruação. Você escolhe para quem vai.</p></div>';
  }
  function classificados() {
    return '<section class="nos-colunas">' +
      '<div class="nos-classificados"><h3>Classificados</h3>' +
        '<p><b>VENDE-SE</b> calça branca, pouco uso. Nenhum uso do dia 1 ao dia 5.</p>' +
        '<p><b>PERDEU-SE</b> paciência, por volta do dia 24. Quem achar, devolver com chocolate.</p>' +
        '<p><b>ALUGA-SE</b> bolsa de água quente com namorado incluso. Ele esquenta, segura e não opina.</p>' +
        '<p><b>AVISO</b> à população: a frase “é só cólica” foi retirada de circulação.</p></div>' +
      (vi() ? '<div class="nos-materia"><h3>Ela é a fonte</h3><p>Previsão ajuda, mas quem sabe como ela está é ela. Se o caderno disser uma coisa e ela disser outra, o caderno está errado. Publique-se a errata.</p></div>' : palavra()) +
      '<div class="nos-materia nos-fe"><span class="nos-estrela" aria-hidden="true">✦</span><h3>Obra assinada</h3><p>Davi escreveu que foi feito de um modo assombroso e maravilhoso (Salmo 139:14). Ele não sabia nada de hormônio. Quem fez, sabia.</p>' +
        '<h3 style="margin-top:22px">Horóscopo</h3><p>Seção cancelada. Esta redação não acredita em signo. Acredita em estrogênio, que pelo menos aparece em exame.</p></div></section>';
  }
  function capa() {
    var st = m.dia(sel), o = c.config.objetivo;
    if (o === 'gravidez') return gestacao();
    return tira() + '<section class="cc-capa"><div class="cc-capa__roda">' + roda(st) + acoes() + '</div>' + manchete(st) + foto(chave(st)) + '</section>' +
      rapido(st) + stories(st) + numeros() + (o === 'engravidar' ? engravidar() : o === 'perimenopausa' ? perimenopausa() : '') + tempo() + avisos() + regrasDoCorpo() + recado(st) + classificados();
  }

  /* ---------- os outros objetivos ---------- */
  function engravidar() {
    var p = m.proximas(1)[0], h = m.dia(m.hoje);
    return '<section class="nos-dois cc-modo"><div class="nos-materia"><span class="cc-etiqueta">Meu objetivo</span><h3>Tentando engravidar</h3>' +
      (p ? '<p>' + (h.faltaOv >= -1 ? 'Os melhores dias deste ciclo vão de <b>' + faixa(p.fertil[0], p.ov) + '</b>.' : 'A janela deste ciclo já passou. A próxima deve começar em <b>' + dm(m.proximas(2)[1].fertil[0]) + '</b>.') + ' Por tentativa, a chance vai de 10%, cinco dias antes, a 33%, no dia da ovulação.</p>' : '<p>Registre a última menstruação para ver os melhores dias.</p>') +
      '<p>Mesmo com tudo certo, é comum levar alguns meses. Não é falha de ninguém.</p>' + fonte(['chance', 'folico']) + '</div>' +
      '<div class="nos-classificados"><h3>Lista de preparo</h3>' + T.PREPARO.map(function (x) { return '<p>' + x + '</p>'; }).join('') + '</div></section>';
  }
  function gestacao() {
    var base = c.config.dum || (m.ult && m.ult.i) || '', cp = '<div class="cc-linha-form">' + campo('data', 'Primeiro dia da última menstruação', '<input type="date" max="' + m.hoje + '" value="' + base + '" data-cc-campo="dum"/>') + '</div>', s = '';
    if (base) {
      var n = K.dif(base, m.hoje), w = Math.floor(n / 7), dpp = K.mais(base, 280);
      s = '<section class="nos-tres cc-gesta">' + foto('ovulacao') + '<div class="nos-manchete"><span class="nos-selo">Edição especial</span><h2>' + (w > 42 ? 'Confira a data da última menstruação' : w < 4 ? 'As primeiras semanas' : 'Semana ' + w) + '</h2><p>' + (w > 42 ? 'Pela data abaixo, a conta passou de 42 semanas.' : (T.SEMANAS[w] ? 'Do tamanho de ' + T.SEMANAS[w] + ', mais ou menos. ' : '') + w + ' semanas e ' + dias(n % 7) + '. ' + (w < 14 ? 'Primeiro' : w < 28 ? 'Segundo' : 'Terceiro') + ' trimestre.') + '</p><p class="nos-byline">Data provável: ' + dm(dpp) + ' de ' + dpp.slice(0, 4) + '. O ultrassom pode corrigir.</p></div>' +
        '<div class="nos-materia"><h3>Ligue já se houver</h3><p>Sangramento, dor forte na barriga, febre, inchaço súbito no rosto ou nas mãos, dor de cabeça que não passa, visão embaçada ou bebê mexendo menos.</p><h3 style="margin-top:22px">Enquanto isso</h3><p>Ácido fólico, consultas em dia, nada de álcool. O resto é fila de gente querendo pôr a mão na barriga.</p></div></section>' +
        '<section class="nos-numeros cc-numeros"><div><b>' + w + '</b><span>semanas</span></div><div><b>' + Math.max(0, K.dif(m.hoje, dpp)) + '</b><span>dias até a data provável</span></div><div><b>' + (w < 14 ? 1 : w < 28 ? 2 : 3) + 'º</b><span>trimestre</span></div><div><b>280</b><span>dias na conta padrão</span></div></section>';
    }
    return s + '<section class="cc-modo">' + rubrica('Gravidez, semana a semana', 'As previsões de menstruação estão em pausa. Este caderno não substitui o pré-natal.') + cp + btn('anotar:' + m.hoje, '+ Anotar o dia') + ' ' + btn('ir:ajustes', 'Mudar o objetivo') + '</section>';
  }
  function perimenopausa() {
    var hj = c.peri[m.hoje] || [], ks = Object.keys(c.peri).filter(function (d) { return K.dif(d, m.hoje) < 30; });
    return '<section class="cc-modo">' + rubrica('Placar da perimenopausa', 'Marque o que apareceu hoje. ' + (ks.length ? 'Média dos últimos 30 dias: ' + virgula(Math.round(K.media(ks.map(function (d) { return c.peri[d].length; })) * 10) / 10) + ' de ' + T.PERI.length + '.' : 'Some alguns dias e leve o placar para a consulta.')) +
      '<div class="cc-chips">' + T.PERI.map(function (t, i) { return chip('peri', i, hj.indexOf(i) >= 0, t); }).join('') + '</div></section>';
  }

  /* =========================================================
     CALENDÁRIO
     ========================================================= */
  function calendario() {
    if (!mesRef) mesRef = sel.slice(0, 7);
    var a = +mesRef.slice(0, 4), q = +mesRef.slice(5, 7) - 1, ano = visao === 'ano';
    return '<section class="cc-cal' + (edicao ? ' editando' : '') + '"><div class="cc-cal__folha">' +
      '<header class="cc-cal__topo"><button type="button" class="cc-seta" data-cc="mes:-1" aria-label="' + (ano ? 'Ano' : 'Mês') + ' anterior">‹</button><h3 aria-live="polite">' + (ano ? a : MESES[q] + ' <i>' + a + '</i>') + '</h3><button type="button" class="cc-seta" data-cc="mes:1" aria-label="Próximo ' + (ano ? 'ano' : 'mês') + '">›</button>' +
        (edicao ? '' : '<span class="cc-duplo"><button type="button" data-cc="visao:mes" aria-pressed="' + !ano + '">Mês</button><button type="button" data-cc="visao:ano" aria-pressed="' + ano + '">Ano</button></span>') + '</header>' +
      (ano ? '<div class="cc-ano">' + MESES.map(function (n, i) { return '<button type="button" class="cc-mini" data-cc="abremes:' + a + '-' + (i < 9 ? '0' : '') + (i + 1) + '"><b>' + n + '</b><span>' + grade(a, i, true) + '</span></button>'; }).join('') + '</div>' : '<div class="cc-grade">' + SEM.map(function (s) { return '<small>' + s + '</small>'; }).join('') + grade(a, q) + '</div>') +
      (edicao ? '' : '<ul class="cc-legenda cc-legenda--cal"><li class="m">menstruação</li><li class="mp">prevista</li><li class="f">férteis</li><li class="o">ovulação</li><li class="t">TPM</li><li class="nota">anotações</li></ul>') +
      (edicao ? '<div class="cc-barra"><p>Toque nos dias em que houve menstruação.</p>' + btn('edita:nao', 'Cancelar') + btn('edita:sim', 'Salvar', 'btn--cheio') + '</div>' :
        '<div class="cc-acoes">' + btn('editar', 'Editar menstruação', 'btn--cheio') + btn('hoje', 'Ir para hoje') + '</div>') +
      '</div><aside class="cc-cal__dia"><div>' + cartao(sel) + '</div>' + (ano ? '' : noMes(a, q)) + '</aside></section>' + proximas();
  }
  function noMes(a, q) { // o mês em quatro linhas
    var g = { m: [], t: [], f: [], o: [] }, notas = 0, n = new Date(a, q + 1, 0).getDate();
    function poe(w, d) { var u = g[w][g[w].length - 1]; if (u && u[1] === K.mais(d, -1)) u[1] = d; else g[w].push([d, d]); }
    for (var i = 1; i <= n; i++) {
      var d = K.iso(new Date(a, q, i)), k = marca(d)[0], w = { m: 'm', ms: 'm', mp: 'm', t: 't', f: 'f', o: 'f' }[k];
      if (c.dias[d]) notas++; if (w) poe(w, d); if (k === 'o') poe('o', d);
    }
    var l = [['Menstruação', 'm'], ['TPM', 't'], ['Dias férteis', 'f'], ['Ovulação', 'o']].filter(function (x) { return g[x[1]].length; }).map(function (x) {
      return '<div><dt>' + x[0] + '</dt><dd>' + lista(g[x[1]].map(function (p) { return p[0] === p[1] ? 'dia ' + nd(p[0]) : nd(p[0]) + ' a ' + nd(p[1]); })) + '</dd></div>';
    });
    if (notas) l.push('<div><dt>Anotações</dt><dd>em ' + dias(notas) + '</dd></div>');
    return l.length ? '<div class="cc-nomes"><h3>Em ' + MESES[q] + '</h3><dl class="cc-dados">' + l.join('') + '</dl></div>' : '';
  }
  function grade(a, q, mini) {
    var p = new Date(a, q, 1), n = new Date(a, q + 1, 0).getDate(), h = '';
    for (var v = 0; v < p.getDay(); v++) h += '<i></i>';
    for (var i = 1; i <= n; i++) {
      var d = K.iso(new Date(a, q, i)), k = marca(d);
      if (mini) { h += '<i class="' + k[0] + (d === m.hoje ? ' hoje' : '') + '"></i>'; continue; }
      if (edicao) { h += '<button type="button" class="cc-cel ed" data-cc="tocar:' + d + '" aria-pressed="' + !!edicao[d] + '"' + (d > m.hoje ? ' disabled' : '') + ' aria-label="' + dm(d) + '">' + i + '</button>'; continue; }
      h += '<button type="button" class="cc-cel ' + k[0] + (d === m.hoje ? ' hoje' : '') + (c.dias[d] ? ' nota' : '') + '" data-cc="ver:' + d + '" aria-pressed="' + (d === sel) + '" aria-label="' + dm(d) + (k[1] ? ', ' + k[1] : '') + (c.dias[d] ? ', com anotações' : '') + '">' + i + '</button>';
    }
    return h;
  }
  function resumoDia(x) { // o que está anotado, por assunto
    var l = [];
    if (x.f) l.push(['Fluxo', T.FLUXO[x.f]]);
    T.CATEGORIAS.forEach(function (g) { var q = (x.s || []).filter(function (k) { return K.SINTOMAS[k][1] === g.id; }); if (q.length) l.push([g.nome, lista(q.map(function (k) { return nome(k).toLowerCase(); }))]); });
    T.NUMEROS.forEach(function (n) { if (x[n.id]) l.push([n.nome, virgula(x[n.id]) + ' ' + n.un]); });
    if (x.n) l.push(['Nota', linhas(x.n)]);
    return l;
  }
  function cartao(d) {
    var x = m.dia(d), k = marca(d, x), nota = c.dias[d], h = '<span class="cc-etiqueta">' + (d === m.hoje ? 'Hoje' : d > m.hoje ? 'Previsão' : 'Arquivo') + '</span><h3>' + maiuscula(semana(d)) + ', ' + dm(d) + '</h3>';
    if (x.fase) {
      h += '<p class="cc-cal__fase"><i class="' + k[0] + '"></i>Dia ' + x.n + ' do ciclo · ' + (k[0] === 'n' ? T.FASES[x.fase].curto : k[1]) + '</p>';
      if (d > m.hoje) h += '<p>' + (x.previsto && x.fase === 'menstrual' ? 'Estimativa, com margem de ' + dias(m.margem) + ' para cada lado.' : x.tpm ? 'Um dos dias em que a TPM costuma aparecer.' : x.fertil ? 'Dentro da janela fértil estimada.' : 'Sem nada marcado para este dia.') + '</p>';
    } else h += '<p>' + (m.ult && d < m.regras[0].i ? 'Antes da primeira menstruação anotada.' : 'Sem previsão para este dia.') + '</p>';
    if (nota) h += '<dl class="cc-dados">' + resumoDia(nota).map(function (l) { return '<div><dt>' + l[0] + '</dt><dd>' + l[1] + '</dd></div>'; }).join('') + '</dl>';
    else if (d <= m.hoje) h += '<p class="cc-vago">Nada anotado.</p>';
    if (d <= m.hoje) {
      var r = K.daRegra(c, d);
      h += '<div class="cc-acoes cc-acoes--pe">' + btn('anotar:' + d, nota ? 'Mudar anotações' : 'Anotar este dia', 'btn--cheio') +
        (r ? (r.f !== d ? btn('acabou-em:' + d, 'Foi o último dia') : '') : btn('veio-em:' + d, 'Começou neste dia')) + '</div>';
    }
    return h;
  }
  function proximas() {
    var l = m.proximas(3);
    if (!l.length) return '';
    return '<section class="cc-proximas">' + rubrica('As próximas três', 'Quanto mais longe a data, mais solta a previsão.') + '<div class="cc-rola"><table><thead><tr><th>Dias férteis</th><th>TPM</th><th>Menstruação</th></tr></thead><tbody>' + l.map(function (p) {      // na ordem do calendário; o que já passou não entra
      function cel(k, a, b) { return b < m.hoje ? '<td class="foi">já passou</td>' : '<td class="' + k + '"><i class="' + k + '"></i>' + faixa(a, b) + '</td>'; }
      return '<tr>' + cel('f', p.fertil[0], p.fertil[1]) + cel('t', p.tpm[0], p.tpm[1]) + cel('m', p.i, p.f) + '</tr>';
    }).join('') + '</tbody></table></div></section>';
  }

  /* =========================================================
     ANOTAR · a folha do dia
     ========================================================= */
  function folha(d) {
    folhaDia = d; busca = '';
    abre('Anotar', '<div class="cc-folha">' + folhaHtml() + '</div>', 'cc-modal--folha');
  }
  function folhaHtml() {
    var d = folhaDia, x = c.dias[d] || {}, s = x.s || [], r = K.daRegra(c, d), b = busca.trim().toLowerCase();
    function bate(t) { return !b || semAcento(t).indexOf(semAcento(b)) >= 0; }
    var h = '<div class="cc-folha__dia"><button type="button" class="cc-seta" data-cc="folha:-1" aria-label="Dia anterior">‹</button><b>' + (d === m.hoje ? 'Hoje, ' : '') + semana(d) + ', ' + dm(d) + '</b><button type="button" class="cc-seta" data-cc="folha:1" aria-label="Próximo dia"' + (d >= m.hoje ? ' disabled' : '') + '>›</button></div>' +
      '<label class="cc-busca"><span>Procurar</span><input type="search" value="' + esc(busca) + '" placeholder="cólica, sono, chocolate" data-cc-campo="busca" autocomplete="off"/></label>';
    var atalhos = [['fluxo', 'Fluxo']].concat(T.CATEGORIAS.filter(function (g) { return c.config.off.indexOf(g.id) < 0; }).map(function (g) { return [g.id, g.nome]; }), [['numeros', 'Números'], ['nota', 'Nota']]);
    if (!b) h += '<nav class="cc-pulos" aria-label="Ir para">' + atalhos.map(function (a) { return '<button type="button" data-cc="pular:' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</nav>';
    if (bate('Fluxo escape leve médio intenso sangue')) h += '<section class="cc-grupo" data-grupo="fluxo"><h4>Fluxo</h4><div class="cc-fluxo">' + [1, 2, 3, 4].map(function (n) {
      return '<button type="button" data-cc="fluxo:' + n + '" aria-pressed="' + (x.f === n) + '"><i>' + '<u></u>'.repeat(n) + '</i>' + T.FLUXO[n] + '</button>';
    }).join('') + '</div>' + (x.f >= 2 && !r ? '<p class="cc-pergunta">Este dia não está marcado como menstruação. É menstruação? ' + btn('marcar-regra', 'É, marcar') + '</p>' : r ? '<p class="cc-miudo">' + (r.i === d ? 'Primeiro dia da menstruação.' : r.f === d ? 'Último dia da menstruação.' : 'Dia ' + (K.dif(r.i, d) + 1) + ' da menstruação.') + '</p>' : '') + '</section>';
    T.CATEGORIAS.forEach(function (g) {
      var tem = g.itens.some(function (i) { return s.indexOf(i[0]) >= 0; });
      if (c.config.off.indexOf(g.id) >= 0 && !tem && !b) return;
      var it = g.itens.filter(function (i) { return bate(g.nome) || bate(i[1]); });
      if (it.length) h += '<section class="cc-grupo" data-grupo="' + g.id + '"><h4>' + g.nome + '</h4><div class="cc-chips">' + it.map(function (i) { return chip('chip', i[0], s.indexOf(i[0]) >= 0); }).join('') + '</div></section>';
    });
    if (!b) {
      h += '<section class="cc-grupo" data-grupo="numeros"><h4>Números</h4><div class="cc-numerinhos">' + T.NUMEROS.map(function (n) {
        return '<div><span>' + n.nome + '</span><div class="cc-conta"><button type="button" data-cc="num:' + n.id + ':-1" aria-label="Menos ' + n.nome + '">−</button><output>' + (x[n.id] ? '<b>' + virgula(x[n.id]) + '</b> ' + n.un : n.un) + '</output><button type="button" data-cc="num:' + n.id + ':1" aria-label="Mais ' + n.nome + '">+</button></div></div>';
      }).join('') + '</div></section>' +
      '<section class="cc-grupo" data-grupo="nota"><h4>Nota</h4><textarea data-cc-campo="nota" rows="3" placeholder="' + (vi() ? 'Só para você.' : 'Só para você. Nem o código para o Vi leva esta parte.') + '">' + esc(x.n || '') + '</textarea></section>';
    } else if (h.indexOf('cc-grupo') < 0) h += '<p class="cc-vago">Nada com esse nome. Tente outra palavra ou escreva na nota.</p>';
    return h + '<div class="cc-folha__pe"><span class="cc-miudo">Salva sozinho.</span><button class="btn btn--cheio" type="button" data-acao="fechar-modal">Pronto</button></div>';
  }
  function semAcento(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function repintaFolha() {
    var f = document.querySelector('.cc-folha'); if (!f) return;
    var caixa = f.closest('.modal__caixa'), y = caixa.scrollTop, p = f.querySelector('.cc-pulos'), px = p ? p.scrollLeft : 0, a = document.activeElement, foco = a && a.dataset ? (a.dataset.cc || a.dataset.ccCampo) : '';
    f.innerHTML = folhaHtml(); caixa.scrollTop = y; p = f.querySelector('.cc-pulos'); if (p) p.scrollLeft = px;
    var n = foco && $$('[data-cc],[data-cc-campo]', f).filter(function (e) { return (e.dataset.cc || e.dataset.ccCampo) === foco; })[0];
    if (n) { n.focus({ preventScroll: true }); if (n.type === 'search') n.setSelectionRange(n.value.length, n.value.length); }
  }
  function mexe(d, faz) { // muda as anotações de um dia
    var x = Object.assign({}, c.dias[d] || {}); x.s = (x.s || []).slice();
    faz(x);
    x = K.limpaDia(x); if (x) c.dias[d] = x; else delete c.dias[d];
    guarda();
  }
  function alterna(d, k) { mexe(d, function (x) { var i = x.s.indexOf(k); if (i >= 0) x.s.splice(i, 1); else x.s.push(k); }); }

  /* registrar o começo e o fim */
  function perguntaDia(titulo, texto, acao, extra) {
    var h = m.hoje;
    abre(titulo, '<p>' + texto + '</p><div class="cc-pilha">' + btn(acao + ':' + h, 'Hoje, ' + semana(h), 'btn--cheio') + btn(acao + ':' + K.mais(h, -1), 'Ontem, ' + semana(K.mais(h, -1))) + btn(acao + ':' + K.mais(h, -2), maiuscula(semana(K.mais(h, -2))) + ', ' + dm(K.mais(h, -2))) + '</div>' +
      '<div class="cc-linha-form">' + campo('data', 'Outro dia', '<input type="date" max="' + h + '" data-cc-campo="outro"/>') + btn(acao + ':outro', 'Marcar') + '</div>' + (extra || ''));
  }
  function veioEm(d, forcar) {
    var r = K.comecar(c, d, forcar);
    if (r.perto) { abre('Só ' + dias(r.perto) + ' desde a última', '<p>A anterior começou em ' + dm(K.mais(d, -r.perto)) + '. É menstruação mesmo, ou foi um sangramento fora de hora?</p><div class="cc-pilha">' + btn('veio-sim:' + d, 'É menstruação', 'btn--cheio') + btn('veio-escape:' + d, 'Foi um escape') + '</div><p class="cc-miudo">Se for menstruação com menos de 24 dias de intervalo e isso se repetir, vale contar para a gineco.</p>'); return; }
    M.fecharModal(); sel = d; mesRef = d.slice(0, 7);
    guarda(r.ja ? 'Esse dia já estava marcado' : r.puxou ? 'Começo ajustado para ' + dm(d) : vi() ? 'Anotado aqui. Agora, a bolsa de água quente' : 'Registrado. Hoje a louça é do Vi'); pinta();
  }
  function acabouEm(d) {
    M.fecharModal();
    if (!K.terminar(c, d)) { M.toast('Marque antes o dia em que ela começou'); return; }
    guarda('Último dia anotado: ' + dm(d)); pinta();
  }

  /* =========================================================
     GRÁFICOS
     ========================================================= */
  function sintomasDe(diasAtras) {
    var q = {};
    Object.keys(c.dias).forEach(function (d) { if (d <= m.hoje && K.dif(d, m.hoje) <= diasAtras) (c.dias[d].s || []).forEach(function (k) { q[k] = (q[k] || 0) + 1; }); });
    return Object.keys(q).map(function (k) { return [k, q[k]]; }).sort(function (a, b) { return b[1] - a[1] || (nome(a[0]) < nome(b[0]) ? -1 : 1); });
  }
  function historico() {
    var l = m.ciclos.slice(-12), tam = l.map(function (x) { return x.tam || (m.tem ? Math.max(m.media, K.dif(x.i, m.hoje) + 1) : K.dif(x.i, m.hoje) + 1); }), escala = Math.max.apply(null, tam.concat([30]));
    escala = Math.min(escala, 60);
    return '<section class="cc-hist">' + rubrica('Histórico dos ciclos', 'Cada linha vai do primeiro dia de uma menstruação à véspera da outra.') +
      '<ul class="cc-legenda"><li class="m">menstruação</li><li class="ms">fim não anotado</li><li class="f">dias férteis estimados</li><li class="t">dias antes da próxima</li></ul><ol>' +
      l.map(function (x, i) {
        var n = Math.min(tam[i], 60), s = '', d0 = null, atual = !x.prox;
        for (var k = 0; k <= n; k++) {
          var d = K.mais(x.i, k), y = k < n ? m.dia(d) : null, w = k < n ? marca(d, y)[0] : '';
          if (w === 'o') w = 'f'; if (atual && w === 'mp') w = 'ms';
          if (!d0 || d0.w !== w) { if (d0 && d0.w && d0.w !== 'n') s += '<i class="' + d0.w + (atual && K.mais(x.i, d0.k) > m.hoje ? ' fut' : '') + '" style="left:' + (d0.k / n * 100).toFixed(2) + '%;width:calc(' + ((k - d0.k) / n * 100).toFixed(2) + '% - 2px)"></i>'; d0 = { w: w, k: k }; }
        }
        var dica = dm(x.i) + (x.prox ? ' a ' + dm(K.mais(x.prox, -1)) : ', em andamento') + (x.tam ? ': ciclo de ' + dias(x.tam) : '') + (x.sangue ? ', ' + dias(x.sangue) + ' de menstruação' : ', último dia da menstruação não anotado') + (x.e ? '. Começo aproximado' : '');
        return '<li tabindex="0" data-dica="' + esc(dica) + '" aria-label="' + esc(dica) + '"><span>' + dmc(x.i) + (x.e ? ' *' : '') + '</span><div><div class="cc-hist__barra" style="width:' + (n / escala * 100).toFixed(1) + '%">' + s + '</div></div><b>' + (x.tam ? x.tam + ' <small>dias</small>' : '<small>dia</small> ' + (K.dif(x.i, m.hoje) + 1)) + '</b></li>';
      }).reverse().join('') + '</ol>' + (l.some(function (x) { return x.e; }) ? '<p class="cc-miudo">* começo aproximado.</p>' : '') + '</section>';
  }
  function regua(titulo, texto, valores, a, b, de, ate, med, un, f) { // um ponto por ciclo, sobre a faixa esperada
    function px(v) { return (K.limita((v - a) / (b - a), 0, 1) * 100).toFixed(2); }
    var pilha = {}, marcas = '';
    for (var v = a; v <= b; v += (b - a) > 20 ? 5 : 2) marcas += '<small style="left:' + px(v) + '%">' + v + '</small>';
    return '<div class="nos-materia cc-regua-bloco"><h3>' + titulo + '</h3><p>' + texto + '</p><div class="cc-regua"><i class="faixa" style="left:' + px(de) + '%;width:' + (px(ate) - px(de)) + '%"></i><em style="left:' + ((+px(de) + +px(ate)) / 2) + '%">esperado: ' + de + ' a ' + ate + '</em>' +
      valores.map(function (n) { pilha[n] = (pilha[n] || 0) + 1; return '<span tabindex="0" data-dica="' + n + ' ' + un + '" style="left:' + px(n) + '%;--p:' + (pilha[n] - 1) + '"></span>'; }).join('') +
      (med ? '<u style="left:' + px(med) + '%"><b>média ' + med + '</b></u>' : '') + '<div class="cc-regua__eixo">' + marcas + '</div></div>' + fonte(f) + '</div>';
  }
  function mapa() { // o que aparece em cada dia, contando da menstruação
    var q = {}, A = -10, B = 5, ciclos = 0;
    m.regras.forEach(function (r) {
      var usou = false;
      for (var k = A; k <= B; k++) { var x = c.dias[K.mais(r.i, k)]; if (!x || !x.s) continue; usou = true; x.s.forEach(function (s) { (q[s] = q[s] || { n: 0, d: {} }).n++; q[s].d[k] = (q[s].d[k] || 0) + 1; }); }
      if (usou) ciclos++;
    });
    var l = Object.keys(q).filter(function (k) { return ['fe', 'adois', 'rotina', 'movimento', 'cuidado', 'testes', 'pilula'].indexOf(K.SINTOMAS[k][1]) < 0; }).sort(function (a, b) { return q[b].n - q[a].n; }).slice(0, 8);
    if (l.length < 2) return '';
    var cab = '', k;
    for (k = A; k <= B; k++) cab += '<th scope="col"' + (k === 0 ? ' class="um"' : '') + '>' + (k < 0 ? k : 'd' + (k + 1)) + '</th>';
    return '<section class="cc-mapa">' + rubrica(vi() ? 'O mapa da TPM dela' : 'O mapa da sua TPM', 'O que aparece antes e durante. Quanto maior a bolinha, em mais ciclos se repetiu.') + '<div class="cc-rola"><table><thead><tr><td></td>' + cab + '</tr></thead><tbody>' + l.map(function (s) {
      var h = '<tr><th scope="row">' + nome(s) + '</th>';
      for (var k = A; k <= B; k++) { var n = q[s].d[k] || 0, q2 = k < 0 ? dias(-k) + ' antes' : 'dia ' + (k + 1); h += '<td' + (k === 0 ? ' class="um"' : '') + '>' + (n ? '<i tabindex="0" style="--t:' + Math.min(3, n) + '" data-dica="' + nome(s) + ', ' + q2 + ': ' + n + (n === 1 ? ' vez' : ' vezes') + '"></i>' : '') + '</td>'; }
      return h + '</tr>';
    }).join('') + '</tbody></table></div><p class="cc-miudo">Feito com ' + ciclos + (ciclos === 1 ? ' ciclo anotado. Com dois ou três dá para confiar no desenho.' : ' ciclos anotados.') + '</p></section>';
  }
  function linha(n) { // água, sono, temperatura e peso: últimos 45 dias, quando houver pelo menos quatro anotações
    var ds = Object.keys(c.dias).filter(function (d) { return c.dias[d][n.id] && d <= m.hoje && K.dif(d, m.hoje) <= 45; }).sort();
    if (ds.length < 4) return '';
    var v = ds.map(function (d) { return c.dias[d][n.id]; }), a = Math.min.apply(null, v), b = Math.max.apply(null, v), fol = Math.max((b - a) * .15, n.passo * 2); a -= fol; b += fol;
    var t0 = ds[0], t = Math.max(1, K.dif(t0, ds[ds.length - 1]));
    function X(d) { return 10 + K.dif(t0, d) / t * 440; } function Y(y) { return 124 - (y - a) / (b - a) * 112; }
    return '<div class="nos-materia cc-linha-bloco"><h3>' + n.nome + '</h3><p>' + ds.length + ' anotações. Última: <b>' + virgula(v[v.length - 1]) + ' ' + n.un + '</b>, em ' + dm(ds[ds.length - 1]) + '.</p><svg viewBox="0 0 460 134" role="img" aria-label="' + n.nome + ', de ' + virgula(Math.min.apply(null, v)) + ' a ' + virgula(Math.max.apply(null, v)) + ' ' + n.un + '"><path class="eixo" d="M10 130H450"/><path class="traco" d="' + ds.map(function (d, i) { return (i && K.dif(ds[i - 1], d) <= 7 ? 'L' : 'M') + X(d).toFixed(1) + ' ' + Y(v[i]).toFixed(1); }).join('') + '"/>' +
      ds.map(function (d, i) { return '<g tabindex="0" data-dica="' + dm(d) + ': ' + virgula(v[i]) + ' ' + n.un + '"><circle class="alvo" cx="' + X(d).toFixed(1) + '" cy="' + Y(v[i]).toFixed(1) + '" r="16"/><circle class="ponto" cx="' + X(d).toFixed(1) + '" cy="' + Y(v[i]).toFixed(1) + '" r="5.4"/></g>'; }).join('') +
      '</svg><p class="cc-pontas"><span>' + dmc(t0) + '</span><span>' + dmc(ds[ds.length - 1]) + '</span></p></div>';
  }
  function graficos() {
    if (!m.regras.length) return '<section class="cc-vazio"><span class="nos-selo">Sem notícias</span><h2>Os gráficos precisam de um começo</h2><p>Marque a última menstruação e, se lembrar, as anteriores. Com duas, já dá para comparar. Com três, a redação começa a ficar esperta.</p>' + btn('editar', 'Marcar no calendário', 'btn--cheio') + '</section>';
    var mais = sintomasDe(90).slice(0, 8), topoN = mais.length ? mais[0][1] : 1, ln = T.NUMEROS.map(linha).join('');
    return historico() + '<section class="nos-dois cc-duas">' +
        regua('Tamanho do ciclo', m.tams.length ? 'Cada ponto é um ciclo. ' + (m.tams.length > 1 ? 'Diferença entre o mais curto e o mais longo: ' + dias(m.varia) + '. Até 9 está bom.' : 'Com o próximo dá para comparar.') : 'O primeiro ponto aparece quando a próxima menstruação começar.', m.tams.slice(-12), 15, 45, 24, 38, m.tams.length ? m.media : 0, 'dias', ['figo', 'bull']) +
        regua('Dias de menstruação', m.sangues.length ? 'Cada ponto é uma menstruação com começo e fim anotados.' : 'Anote o último dia de cada menstruação para ver aqui.', m.sangues.slice(-12), 0, 14, 2, 8, m.sangues.length ? m.dur : 0, 'dias', ['figo', 'nhs']) + '</section>' +
      mapa() +
      (mais.length ? '<section class="cc-top">' + rubrica('O que mais aparece', 'Dias anotados nos últimos três meses.') + '<ol>' + mais.map(function (x) { return '<li><span>' + nome(x[0]) + '</span><div><i style="width:' + (x[1] / topoN * 100) + '%"></i></div><b>' + x[1] + '</b></li>'; }).join('') + '</ol></section>' :
        '<section class="cc-top">' + rubrica('O que mais aparece', 'Ainda sem sintomas anotados. Um toque por dia já desenha o mapa da TPM.') + btn('anotar:' + m.hoje, '+ Anotar o dia') + '</section>') +
      (ln ? '<section class="cc-duas nos-dois">' + ln + '</section>' : '') +
      '<section class="cc-relato"><div class="nos-materia"><span class="cc-etiqueta">Para a consulta</span><h3>Relatório para a gineco</h3><p>Uma folha com datas, médias, sintomas e o que perguntar. Para copiar, imprimir ou mandar. Sem nota pessoal.</p></div>' + btn('relatorio', 'Montar o relatório', 'btn--cheio') + '</section>';
  }
  function relatorio() {
    var l = [], s = sintomasDe(120).slice(0, 10), antes = {}, alerta = [];
    m.regras.forEach(function (r) { for (var k = 1; k <= 7; k++) { var x = c.dias[K.mais(r.i, -k)]; (x && x.s || []).forEach(function (q) { if (K.SINAIS_TPM.indexOf(q) >= 0) antes[q] = (antes[q] || 0) + 1; }); } });
    l.push(['Relatório do ciclo', 'Feito em ' + dma(m.hoje) + '. As datas foram anotadas por ela no próprio caderno.']);
    if (m.ult) l.push(['Última menstruação', dma(m.ult.i) + (m.ult.f ? ' a ' + dma(m.ult.f) + ' (' + dias(K.dif(m.ult.i, m.ult.f) + 1) + ')' : ', último dia não anotado')]);
    l.push(['Ciclos', m.tams.length ? m.tams.length + ' completos. Média de ' + m.media + ' dias' + (m.tams.length > 1 ? ', de ' + m.min + ' a ' + m.max : '') + '.' : 'Ainda sem ciclo completo anotado.']);
    if (m.sangues.length) l.push(['Sangramento', 'Média de ' + dias(m.dur) + '.']);
    l.push(['Datas', m.ciclos.slice(-12).map(function (x) { return dma(x.i) + (x.f ? ' a ' + dma(x.f) : '') + (x.tam ? ' · ciclo de ' + x.tam : '') + (x.e ? ' · data aproximada' : ''); }).join('\n')]);
    if (s.length) l.push(['Sintomas mais anotados (120 dias)', s.map(function (x) { return nome(x[0]) + ' (' + x[1] + ')'; }).join(', ')]);
    var a = Object.keys(antes).sort(function (x, y) { return antes[y] - antes[x]; }).slice(0, 6);
    if (a.length) l.push(['Na semana antes da menstruação', a.map(nome).join(', ')]);
    if (m.tams.some(function (n) { return n < 24 || n > 38; })) alerta.push('ciclo fora de 24 a 38 dias');
    if (m.varia > 9) alerta.push('variação de ' + dias(m.varia));
    if (m.sangues.some(function (n) { return n > 8; })) alerta.push('sangramento por mais de 8 dias');
    if (s.some(function (x) { return x[0] === 'cf'; })) alerta.push('cólica forte');
    if (s.some(function (x) { return x[0] === 'df'; })) alerta.push('dor fora da menstruação');
    if (alerta.length) l.push(['Para conversar', maiuscula(lista(alerta)) + '.']);
    l.push(['Perguntas', 'Meu ciclo está dentro do normal?\nO que posso tomar para a cólica, quanto e de quantas em quantas horas?\nPreciso de algum exame?\nDe quanto em quanto tempo devo voltar?']);
    return l;
  }
  function relatorioTexto() { return relatorio().map(function (x) { return x[0].toUpperCase() + '\n' + x[1]; }).join('\n\n'); }

  /* =========================================================
     CONSULTÓRIO
     ========================================================= */
  function dela() { return { tem: m.tem, atraso: m.atraso, entre: m.tem ? faixa(m.de, m.ate, ' e ') : '', ciclos: m.tams.slice(-6).length, min: m.min, max: m.max, varia: m.varia }; }
  function cartas() {
    var b = semAcento(busca).split(/\s+/).filter(function (p) { return p.length > 2; }), n = dela();
    var l = T.CARTAS.map(function (q) { var r = typeof q.r === 'function' ? q.r(n) : q.r, t = semAcento(q.p + ' ' + r); return { p: q.p, r: r, f: q.f, v: b.reduce(function (s, p) { return s + (semAcento(q.p).indexOf(p) >= 0 ? 3 : t.indexOf(p) >= 0 ? 1 : 0); }, 0) }; });
    if (b.length) l = l.filter(function (x) { return x.v > 0; }).sort(function (x, y) { return y.v - x.v; });
    if (!l.length) return '<p class="cc-vago">Essa a redação não sabe responder. Anote e leve para a gineco: é o tipo de pergunta que ela gosta.</p>';
    return l.map(function (x, i) { return '<details' + (b.length && !i ? ' open' : '') + '><summary>' + x.p + '</summary><div>' + x.r + fonte(x.f) + '</div></details>'; }).join('');
  }
  function consultorio() {
    return '<section class="cc-consulta"><div class="cc-consulta__cartas">' + rubrica('Cartas à redação', 'Pergunte o que quiser. Aqui ninguém fica vermelho.') +
        '<label class="cc-busca cc-busca--grande"><span>Sua pergunta</span><input type="search" value="' + esc(busca) + '" placeholder="atrasou, cólica, mar, secreção" data-cc-campo="carta" autocomplete="off"/></label><div class="cc-cartas">' + cartas() + '</div></div>' +
      '<aside><div class="nos-materia"><span class="cc-etiqueta">Procure ajuda hoje</span><h3>Sem esperar a consulta</h3><p>Absorvente cheio quase toda hora, por mais de duas horas seguidas. Dor forte e súbita na barriga. Desmaio. Febre com dor na pelve. Sangramento com teste de gravidez positivo.</p><p>SAMU: 192.</p>' + fonte(['cdc']) + '</div>' +
      '<div class="nos-materia"><span class="cc-etiqueta">Testes rápidos</span><h3>Será que é?</h3><p>Perguntas de sim ou não. Não dão diagnóstico. Dizem se vale marcar consulta e o que contar nela.</p><ul class="cc-exames">' + T.CHECAGENS.map(function (q) { return '<li><button type="button" data-cc="exame:' + q.id + '"><b>' + q.nome + '</b><span>' + q.chamada + '</span></button></li>'; }).join('') + '</ul></div></aside></section>';
  }
  function exameHtml() {
    var q = exame.q, i = exame.r.length;
    if (i < q.qs.length) return '<div class="cc-exame"><div class="cc-visor__barras">' + q.qs.map(function (_, n) { return '<i' + (n <= i ? ' class="ok"' : '') + '></i>'; }).join('') + '</div><p class="cc-passo">Pergunta ' + (i + 1) + ' de ' + q.qs.length + '</p><h2>' + q.qs[i] + '</h2><div class="cc-pilha cc-pilha--dois">' + btn('resp:1', 'Sim', 'btn--cheio') + btn('resp:0', 'Não', 'btn--cheio') + '</div>' + (i ? btn('resp:volta', 'Voltar uma') : '') + '</div>';
    var s = q.qs.filter(function (_, n) { return exame.r[n]; }), n = s.length, t = n >= q.alto ? ['Vale marcar consulta', 'Você marcou ' + n + ' sinais de ' + q.qs.length + '. Isso não é diagnóstico. É um bom motivo para conversar com a gineco e um ótimo começo de conversa.'] : n >= q.medio ? ['Fique de olho', 'Apareceu ' + (n === 1 ? 'um sinal' : n + ' sinais') + '. Anote por dois ciclos. Se continuar, ou se incomodar, marque a consulta.'] : ['Nada chamou atenção', 'Pelas respostas, está tranquilo. Se algo incomoda mesmo assim, o incômodo vale mais que o teste.'];
    return '<div class="cc-exame"><span class="nos-selo">Resultado</span><h2>' + t[0] + '</h2><p>' + t[1] + '</p>' + (n ? '<p><b>Para contar na consulta:</b></p><ul>' + s.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' + btn('exame-copia', 'Copiar os sinais', 'btn--cheio') : '') + btn('exame:' + q.id, 'Refazer') + fonte(q.f) + '</div>';
  }

  /* =========================================================
     BIBLIOTECA E CALCULADORAS
     ========================================================= */
  function resumo(p) { var t = p.slice(0, 2).join(' ').replace(/<\/li>/g, ' ').replace(/<[^>]+>/g, ''); return t.length > 124 ? t.slice(0, 120).replace(/[\s,.;:]+\S*$/, '') + '…' : t; }
  function biblioteca() {
    var a = T.BIBLIOTECA;
    return '<section class="cc-livros">' + rubrica('Biblioteca', 'Curta, com fonte, sem susto.') +
      '<button type="button" class="nos-materia cc-artigo cc-artigo--capa" data-cc="artigo:' + a[0].id + '"><span class="cc-artigo__foto"></span><span><span class="cc-etiqueta">Comece por aqui</span><h3>' + a[0].t + '</h3><p>' + a[0].p[0].replace(/<[^>]+>/g, '') + '</p><u>Ler os quatro</u></span></button>' +
      '<div class="cc-tres">' + a.slice(1).map(function (x) {
      return '<button type="button" class="nos-materia cc-artigo" data-cc="artigo:' + x.id + '"><span class="cc-etiqueta">' + x.c + '</span><h3>' + x.t + '</h3><p>' + resumo(x.p) + '</p><u>Ler</u></button>';
    }).join('') + '</div></section>' +
    '<section class="cc-calc">' + rubrica('Calculadoras', 'Quatro contas que todo mundo faz nos dedos.') + '<div class="cc-caixas">' +
      caixa('ciclo', 'Próxima menstruação e ovulação', campo('d', 'Primeiro dia da última', entradaData('ciclo-d', m.ult ? m.ult.i : '')) + campo('n', 'Tamanho do ciclo', entradaNum('ciclo-n', m.media, 15, 60))) +
      caixa('teste', 'Quando fazer o teste', campo('d', 'Data prevista da menstruação', entradaData('teste-d', m.tem ? m.prevista : '', true))) +
      caixa('parto', 'Data provável do parto', campo('d', 'Primeiro dia da última menstruação', entradaData('parto-d', '')) + campo('n', 'Tamanho do ciclo', entradaNum('parto-n', 28, 20, 45))) +
      caixa('hcg', 'Subida do beta hCG', '<div class="cc-par">' + campo('n', 'Primeiro valor', entradaNum('hcg-a', '', 1, 500000)) + campo('n', 'Segundo valor', entradaNum('hcg-b', '', 1, 500000)) + '</div>' + campo('n', 'Horas entre os dois exames', entradaNum('hcg-h', 48, 12, 240))) + '</div></section>';
  }
  function entradaData(id, v, futuro) { var k = contas[id] != null ? contas[id] : v; contas[id] = k; return '<input type="date"' + (futuro ? '' : ' max="' + m.hoje + '"') + ' value="' + esc(k) + '" data-cc-campo="calc" data-cc-id="' + id + '"/>'; }
  function entradaNum(id, v, a, b) { var k = contas[id] != null ? contas[id] : v; contas[id] = k; return '<input type="number" inputmode="decimal" min="' + a + '" max="' + b + '" value="' + esc(k) + '" data-cc-campo="calc" data-cc-id="' + id + '"/>'; }
  function caixa(id, t, campos) { return '<div class="cc-caixa"><h3>' + t + '</h3>' + campos + '<div class="cc-saida" data-cc-saida="' + id + '" aria-live="polite">' + conta(id) + '</div></div>'; }
  function conta(id) {
    function D(k) { return K.ehData(contas[k]) ? contas[k] : ''; } function N(k, a, b) { var n = parseFloat(String(contas[k]).replace(',', '.')); return n >= a && n <= b ? n : 0; }
    var d, n, x;
    if (id === 'ciclo') {
      d = D('ciclo-d'); n = Math.round(N('ciclo-n', 15, 60)); if (!d || !n) return '<p class="cc-vago">Preencha os dois campos.</p>';
      while (K.mais(d, n) < m.hoje) d = K.mais(d, n);
      x = K.mais(d, n); return '<p><b>' + maiuscula(semana(x)) + ', ' + dm(x) + '</b></p><p>Ovulação por volta de ' + dm(K.mais(x, -14)) + '. Dias férteis: ' + faixa(K.mais(x, -19), K.mais(x, -13)) + '. Depois dela, ' + dm(K.mais(x, n)) + ' e ' + dm(K.mais(x, 2 * n)) + '.</p>' + fonte(['bull', 'wilcox']);
    }
    if (id === 'teste') {
      d = D('teste-d'); if (!d) return '<p class="cc-vago">Escolha a data prevista.</p>';
      return '<p><b>A partir de ' + dm(d) + '</b></p><p>O primeiro dia de atraso já dá resultado confiável, em qualquer hora. Sem data certa: 21 dias depois da relação. Se der negativo e ela não vier, repita em alguns dias.</p>' + fonte(['nhsTeste']);
    }
    if (id === 'parto') {
      d = D('parto-d'); n = Math.round(N('parto-n', 20, 45)); if (!d || !n) return '<p class="cc-vago">Preencha os dois campos.</p>';
      x = K.mais(d, 280 + n - 28); var w = K.dif(K.mais(d, n - 28), m.hoje);
      return '<p><b>' + dm(x) + ' de ' + x.slice(0, 4) + '</b></p><p>' + (w >= 0 && w <= 301 ? 'Hoje seriam ' + Math.floor(w / 7) + ' semanas e ' + dias(w % 7) + '. ' : '') + 'Poucos bebês respeitam a data. O ultrassom do começo é mais preciso que esta conta.</p>';
    }
    var a = N('hcg-a', 1, 500000), b = N('hcg-b', 1, 500000), h = N('hcg-h', 12, 240);
    if (!a || !b || !h) return '<p class="cc-vago">Preencha os três campos.</p>';
    var s = Math.round((Math.pow(b / a, 48 / h) - 1) * 100), min = a < 1500 ? 49 : a <= 3000 ? 40 : 33;
    return '<p><b>' + (s >= 0 ? '+' : '−') + Math.abs(s) + '% em 48 horas</b></p><p>' + (s > 0 ? 'Dobra a cada ' + Math.round(h * Math.LN2 / Math.log(b / a)) + ' horas. ' : '') + 'Com esse valor inicial, quase toda gravidez que segue bem sobe pelo menos ' + min + '% em dois dias. ' + (s >= min ? 'Este número está dentro.' : 'Este ficou abaixo, o que pede avaliação logo, sem conclusão por conta própria.') + ' Quem interpreta é a médica, junto com o ultrassom.</p>' + fonte(['hcg']);
  }

  /* =========================================================
     PARA O VI
     ========================================================= */
  function missao(f) { var l = T.VI[f].missoes, d = K.dt(m.hoje); return l[(Math.floor(d.getTime() / 864e5) + l.length) % l.length]; }
  function paraOVi() {
    var h = m.dia(m.hoje), hj = h.fase === 'atraso' ? 'lutea' : h.fase, f = faseVi || hj || 'menstrual', v = T.VI[f], pr = m.mudancas(45).slice(1, 6);
    function col(t, l, classe) { return '<div class="nos-materia ' + (classe || '') + '"><h3>' + t + '</h3><ul class="cc-itens">' + l.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>'; }
    var feitas = Object.keys(c.missoes).filter(function (d) { return d.slice(0, 7) === m.hoje.slice(0, 7); }).length;
    return '<section class="cc-sentir"><p class="cc-sentir__abre">Ela precisa se sentir:</p><ol>' + K.FASES.map(function (k) {
        return '<li><button type="button" data-cc="fasevi:' + k + '" aria-pressed="' + (k === f) + '"' + (k === hj ? ' data-hoje' : '') + '><span>' + T.FASES[k].nome + (k === hj ? ' <i>hoje</i>' : '') + '</span><b>' + T.FASES[k].sentir + '</b></button></li>';
      }).join('') + '</ol></section>' +
      '<section class="cc-vihoje"><div class="cc-vihoje__frase"><span class="nos-selo">' + (f === hj ? 'Hoje' + (h.fase === 'atraso' || h.previsto ? ', à espera da menstruação' : ', dia ' + h.n + ' do ciclo dela') : T.FASES[f].nome) + '</span><h2>' + v.frase + '</h2></div>' +
        '<div class="nos-materia nos-materia--capitular"><h3>O que está acontecendo</h3><p><span class="nos-capitular">' + v.corpo.charAt(0) + '</span>' + v.corpo.slice(1) + '</p>' + (f === 'lutea' && f === hj && h.tpm ? '<p><b>' + T.VI_TPM + '</b></p>' : '') + '<p class="cc-miudo">' + T.VI_REGRA + '</p>' + fonte({ menstrual: ['colica', 'calor'], folicular: ['bull', 'treino'], ovulacao: ['desejo', 'wilcox'], lutea: ['tpm', 'casal'] }[f]) + '</div></section>' +
      '<section class="nos-colunas">' + col('Faça', v.faca) + col('Diga', v.diga.map(function (x) { return '“' + x + '”'; }), 'cc-diga') + col('Evite', v.evite, 'cc-evite') + '</section>' +
      '<section class="nos-numeros cc-missao"><div><span class="cc-etiqueta">Missão de hoje</span><b>' + missao(hj || f) + '</b><span>' + (feitas ? feitas + (feitas === 1 ? ' missão cumprida' : ' missões cumpridas') + ' neste mês. Ninguém está contando. Só o jornal.' : 'Pequena de propósito. Amanhã tem outra.') + '</span></div><div>' + btn('missao', c.missoes[m.hoje] ? 'Feita ✓' : 'Marcar como feita', c.missoes[m.hoje] ? 'btn--sem-beam' : 'btn--cheio') + '</div></section>' +
      (pr.length ? '<section class="cc-agenda">' + rubrica('Quando o cuidado muda', 'Datas estimadas. Ela pode mudar de ideia sem aviso, e está no direito.') + '<ol>' + pr.map(function (x) {
        var k = x.fase || 'lutea'; return '<li class="' + ({ menstrual: 'm', ovulacao: 'f' }[k] || (x.tpm ? 't' : 'n')) + '"><small>' + semana(x.d) + '</small><b>' + dm(x.d) + '</b><span>' + (x.tpm ? 'TPM: segura, em dobro' : T.FASES[k].nome + ': ' + T.FASES[k].sentir) + '</span></li>';
      }).join('') + '</ol></section>' : '<section class="cc-agenda">' + rubrica('Quando o cuidado muda', m.parado ? 'A última data anotada já ficou antiga. Com uma nova, o calendário volta.' : 'Com a data da última menstruação, aparece aqui o dia em que cada fase começa.') + '</section>') +
      '<section class="nos-dois cc-recados"><div class="nos-materia"><h3>Recados que chegam na fase certa</h3><p>Escreva um para cada momento. Ele aparece na capa do caderno dela quando a fase chegar. ' + (vi() ? 'Depois, mande o código dos recados para ela colar.' : 'Neste aparelho, já fica valendo.') + '</p>' + K.FASES.map(function (k) {
          return '<label class="cc-campo"><span>' + T.FASES[k].nome + ', para ela se sentir ' + T.FASES[k].sentir + '</span><textarea rows="2" maxlength="600" data-cc-campo="recado" data-cc-id="' + k + '" placeholder="Com as suas palavras">' + esc(c.recados[k] || '') + '</textarea></label>';
        }).join('') + btn('codigo:recados', 'Mandar os recados para ela', 'btn--cheio') + '</div>' +
        '<div><div class="nos-materia"><h3>Verdade ou mentira</h3><div class="cc-quiz">' + quizHtml() + '</div></div>' +
        '<div class="nos-materia"><h3>Caderneta do Vi</h3><p>O que ela contou, o que funcionou, o que não repetir. Fica só neste aparelho' + (vi() ? '' : ', então cuidado com quem o usa') + '.</p><div class="cc-linha-form"><label class="cc-campo"><span>Nota de hoje</span><input type="text" maxlength="400" data-cc-campo="notavi" placeholder="Ex.: chá de camomila aprovado"/></label>' + btn('notavi', 'Guardar') + '</div><ul class="cc-notas">' + c.notas.slice(-6).reverse().map(function (n) { return '<li><small>' + dmc(n.d) + '</small><span>' + esc(n.t) + '</span><button type="button" data-cc="notavi-x:' + c.notas.indexOf(n) + '" aria-label="Apagar nota">✕</button></li>'; }).join('') + '</ul></div></div></section>' +
      '<section class="cc-lembrevi">' + rubrica('Avise-me quando mudar', 'Um lembrete discreto no seu calendário, no dia em que cada fase começar. No título vai só a palavra: “Hoje: segura”.', btn('ics-vi', 'Pôr no meu calendário')) + '</section>' +
      '<blockquote class="nos-citacao cc-citacao">Na dúvida entre explicar e abraçar, abrace. Explicação amanhã ainda serve.<cite>Manual do correspondente, artigo primeiro e único</cite></blockquote>';
  }
  function quizHtml() {
    quiz = quiz || { i: 0, ok: 0, r: null };
    var q = T.QUIZ[quiz.i];
    if (!q) return '<p><b>' + quiz.ok + ' de ' + T.QUIZ.length + '.</b> ' + (quiz.ok >= 9 ? 'Aprovado com louvor. O diploma é ela não precisar explicar.' : quiz.ok >= 6 ? 'Passou de ano. Recuperação só em chocolate.' : 'Ficou de recuperação. O material está todo nesta página.') + '</p>' + btn('quiz:zero', 'Fazer de novo');
    return '<p class="cc-passo">' + (quiz.i + 1) + ' de ' + T.QUIZ.length + '</p><p class="cc-quiz__q">' + q[0] + '</p>' + (quiz.r === null ? '<div class="cc-pilha cc-pilha--dois">' + btn('quiz:1', 'Verdade', 'btn--cheio') + btn('quiz:0', 'Mentira', 'btn--cheio') + '</div>' :
      '<p><b>' + (quiz.r ? 'Acertou.' : 'Errou.') + '</b> ' + q[2] + '</p>' + fonte([q[3]]) + btn('quiz:mais', quiz.i + 1 < T.QUIZ.length ? 'Próxima' : 'Ver o resultado', 'btn--cheio'));
  }

  /* =========================================================
     AJUSTES
     ========================================================= */
  function liga(acao, ligado, t, s) { return '<li><button type="button" class="cc-liga" role="switch" aria-checked="' + !!ligado + '" data-cc="' + acao + '"><span><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span><i></i></button></li>'; }
  function ajustes() {
    var g = c.config;
    return '<section class="cc-ajustes"><div>' +
        '<div class="nos-materia"><h3>Tamanhos</h3><p>Valem enquanto não há ciclos anotados. Depois, o caderno usa os seus números' + (m.tams.length ? ' (hoje: ' + m.media + ' de ciclo, ' + m.dur + ' de menstruação)' : '') + '.</p><div class="cc-numerinhos"><div><span>Ciclo</span>' + contador('ciclo', g.ciclo, 'dias') + '</div><div><span>Menstruação</span>' + contador('duracao', g.duracao, 'dias') + '</div><div><span>Dias de TPM</span>' + contador('tpm', g.tpm || m.tpm, 'dias') + '</div></div>' + (g.tpm ? '<p class="cc-miudo">TPM fixada em ' + dias(g.tpm) + '. ' + btn('tpmauto', 'Deixar automático') + '</p>' : '<p class="cc-miudo">TPM no automático: ' + (m.tpmNotas ? 'pelas anotações, ela começa uns ' + dias(m.tpmNotas) + ' antes.' : 'cinco dias, até as anotações mostrarem outra coisa.') + '</p>') + '</div>' +
        '<div class="nos-materia"><h3>Meu objetivo</h3><div class="cc-opcoes">' + Object.keys(T.OBJETIVOS).map(function (k) { return '<button type="button" class="cc-opcao" data-cc="objetivo:' + k + '" aria-pressed="' + (g.objetivo === k) + '"><b>' + T.OBJETIVOS[k][0] + '</b><span>' + T.OBJETIVOS[k][1] + '</span></button>'; }).join('') + '</div></div>' +
        '<div class="nos-materia"><h3>O que dá para anotar</h3><p>Desligue o que não interessa. O que já foi anotado não se perde.</p><ul class="cc-ligas cc-ligas--duas">' + T.CATEGORIAS.map(function (q) { return liga('cat:' + q.id, g.off.indexOf(q.id) < 0, q.nome); }).join('') + '</ul></div>' +
      '</div><div>' +
        '<div class="nos-materia"><h3>Lembretes</h3><p>Todos desligados até você ligar. Saem como um arquivo para o Calendário do celular, porque site não manda notificação sozinho. Se a previsão mudar, gere de novo.</p><ul class="cc-ligas">' + Object.keys(T.LEMBRETES).map(function (k) { return liga('aviso:' + k, g.avisos[k], T.LEMBRETES[k][0], T.LEMBRETES[k][2]); }).join('') + liga('discreto', g.discreto, 'Título discreto', 'No calendário aparece “Lembrete da Nick”, não o assunto.') + '</ul>' + btn('ics', 'Pôr no calendário', 'btn--cheio') + '</div>' +
        (vi() ? '' : '<div class="nos-materia"><h3>Dividir com o Vi</h3><p>Só se você quiser, e só o que você quiser. Ele recebe um código, cola no aparelho dele e vê a página dele no ritmo certo. Notas pessoais e peso nunca vão.</p><div class="cc-pilha">' + btn('codigo:fases', 'Só as fases e a previsão', 'btn--cheio') + btn('codigo:dias', 'Fases e como eu tenho estado') + '</div><p class="cc-miudo">Quem tem o código consegue ler as datas. Ele não se atualiza sozinho: quando quiser contar mais, mande outro. Quando não quiser, não mande.</p></div>') +
        '<div class="nos-materia"><h3>Trocar de aparelho</h3><p>O código completo leva tudo para outro celular' + (vi() ? ' seu' : ' ou para o computador') + '. Trate como senha.</p><div class="cc-pilha">' + btn('codigo:copia', 'Gerar o código completo') + btn('colar', 'Colar um código') + '</div></div>' +
        '<div class="nos-materia"><h3>Este aparelho</h3><p>É ' + (vi() ? 'do Vi. O caderno abre na página dele.' : 'da Nick. O caderno abre na capa.') + '</p><div class="cc-pilha">' + btn('papel', vi() ? 'Na verdade, é dela' : 'Na verdade, é do Vi') + btn('apagar', 'Apagar tudo daqui') + '</div></div>' +
      '</div></section>';
  }
  function baixar(nome, texto) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texto], { type: 'text/calendar;charset=utf-8' })); a.download = nome;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  function lembretes() {
    var g = c.config, e = [], q = g.discreto ? 1 : 0, L = T.LEMBRETES;
    var cod = { vem: 'a', tpm: 'b', ovula: 'c', anotar: 'd', agua: 'e', gineco: 'f' };   // no arquivo vai só a letra; o número fixo faz o calendário trocar o antigo pelo novo
    function poe(k, d, x, n) { if (d >= m.hoje) e.push(Object.assign({ id: 'nick-' + cod[k] + (n || 0), d: d, t: L[k][q] }, x || {})); }
    m.proximas(4).forEach(function (p, i) { if (g.avisos.vem) poe('vem', K.mais(p.i, -2), null, i + 1); if (g.avisos.tpm) poe('tpm', p.tpm[0], null, i + 1); if (g.avisos.ovula) poe('ovula', p.ov, null, i + 1); });
    if (g.avisos.anotar) poe('anotar', m.hoje, { h: '21:00', rep: 90 });
    if (g.avisos.agua) ['10:00', '14:00', '17:00'].forEach(function (h, i) { poe('agua', m.hoje, { h: h, rep: 60 }, i + 1); });
    if (g.avisos.gineco) poe('gineco', K.mais(m.hoje, 7), { ano: 1 });
    if (!e.length) { M.toast(Object.keys(g.avisos).length ? 'Falta uma data de menstruação para calcular' : 'Ligue pelo menos um lembrete'); return; }
    baixar('lembretes-da-nick.ics', K.ics(e, new Date())); M.toast(e.length + (e.length === 1 ? ' lembrete pronto' : ' lembretes prontos') + ' para o Calendário');
  }
  function lembretesVi() {
    var l = m.mudancas(90).filter(function (x) { return x.d > m.hoje; });
    if (!l.length) { M.toast('Falta a data da última menstruação dela'); return; }
    baixar('lembretes-do-vi.ics', K.ics(l.map(function (x, i) { return { id: 'vi-' + (i + 1), d: x.d, t: T.LEMBRETES_VI[x.tpm ? 'tpm' : x.fase || 'lutea'][1] }; }), new Date())); M.toast(l.length + ' lembretes prontos para o Calendário');
  }

  /* ---------- códigos ---------- */
  var CODIGOS = {
    copia: ['O caderno inteiro', 'Leva datas, sintomas, notas e ajustes. Mande só para você. No outro aparelho: Ciclo, “Tenho um código”, colar.'],
    fases: ['Só as fases', 'O Vi recebe a última data, as médias e a previsão. Nenhum sintoma, nenhuma nota.'],
    dias: ['Fases e sintomas', 'O Vi recebe as datas e os sintomas dos últimos três meses. Notas, peso e temperatura ficam com você.'],
    recados: ['Recados para ela', 'Leva os quatro recados. Ela cola em Ciclo, Ajustes, “Colar um código”.']
  };
  function mostraCodigo(t) {
    if (t === 'recados' && !Object.keys(c.recados).length) { M.toast('Escreva pelo menos um recado antes'); return; }
    var x = K.gerar(c, t, m.hoje);
    abre(CODIGOS[t][0], '<p>' + CODIGOS[t][1] + '</p><textarea class="cc-codigo" readonly rows="6" aria-label="Código">' + x + '</textarea><div class="cc-pilha cc-pilha--dois">' + btn('mandar', 'Mandar', 'btn--cheio') + btn('copiar', 'Copiar') + '</div>');
  }
  function colarCodigo() {
    colado = null;
    abre('Colar um código', '<p>Cole a mensagem inteira, se for mais fácil. A redação encontra o código no meio do texto.</p><textarea class="cc-codigo" rows="6" data-cc-campo="codigo" placeholder="ciclo1:…" aria-label="Código recebido" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea><div class="cc-colado" aria-live="polite"></div>');
  }
  function leCodigo(texto) {
    var s = document.querySelector('.cc-colado'); if (!s) return;
    var r = K.ler(texto); colado = r.erro ? null : r;
    if (r.erro) { s.innerHTML = texto.trim() ? '<p class="cc-vago">' + (r.erro === 'cortado' ? 'O código chegou cortado ou com letra trocada. Copie de novo, do começo ao fim.' : 'Ainda não achei um código aí. Ele começa com “ciclo1”.') + '</p>' : ''; return; }
    var d = r.dados, n = d.regras.length, q = Object.keys(d.dias).length, rec = Object.keys(d.recados).length, l = [];
    if (n) l.push(n === 1 ? 'uma menstruação, de ' + dm(d.regras[0].i) : n + ' menstruações, de ' + dm(d.regras[0].i) + ' a ' + dm(d.regras[n - 1].i));
    if (q) l.push(q + (q === 1 ? ' dia anotado' : ' dias anotados')); if (rec) l.push(rec + (rec === 1 ? ' recado' : ' recados')); if (d.notas.length) l.push(d.notas.length + ' notas');
    s.innerHTML = '<p>Chegou: <b>' + (lista(l) || 'só ajustes') + '</b>.</p><div class="cc-pilha">' +
      (r.tipo === 'recados' ? btn('aplica:recados', 'Guardar os recados', 'btn--cheio') : c && (c.regras.length || Object.keys(c.dias).length) ? btn('aplica:junta', 'Juntar com o que já existe', 'btn--cheio') + btn('aplica:troca', 'Trocar tudo pelo código') : btn('aplica:troca', 'Abrir o caderno', 'btn--cheio')) + '</div>';
  }
  function aplica(modo) {
    if (!colado) return;
    var d = colado.dados, eraVi = vi(), novo = !c;
    if (modo === 'recados') { if (!c) c = K.novo('ela'); Object.keys(d.recados).forEach(function (k) { c.recados[k] = d.recados[k]; }); }
    else if (modo === 'junta') {
      var ja = {}; d.regras.forEach(function (r) { ja[r.i] = 1; });
      c.regras = d.regras.concat(c.regras.filter(function (r) { return !ja[r.i]; }));
      Object.keys(d.dias).forEach(function (k) { c.dias[k] = Object.assign({}, c.dias[k] || {}, d.dias[k]); });
      Object.keys(d.recados).forEach(function (k) { c.recados[k] = d.recados[k]; });
      if (colado.tipo !== 'copia') { c.config.ciclo = d.config.ciclo; c.config.duracao = d.config.duracao; c.config.tpm = d.config.tpm; }
      d.notas.forEach(function (n) { if (!c.notas.some(function (x) { return x.d === n.d && x.t === n.t; })) c.notas.push(n); });
      c = K.arruma(c);
    } else {
      var guarda1 = c && colado.tipo !== 'copia' ? { recados: c.recados, notas: c.notas, missoes: c.missoes } : null;
      c = d; if (guarda1) { c.recados = guarda1.recados; c.notas = guarda1.notas; c.missoes = guarda1.missoes; }
    }
    colado = null; M.fecharModal(); guarda('Pronto, o caderno está atualizado'); sel = m.hoje; mesRef = ''; passo = 0;
    if (novo || eraVi !== vi()) sub = vi() ? 'vi' : '';
    endereco(); moldura();
  }

  /* =========================================================
     TOQUES
     ========================================================= */
  var ACOES = {
    ir: function (x) { sub = x; edicao = null; busca = ''; faseVi = ''; if (x !== 'calendario') mesRef = ''; endereco(); pinta(true); subir(); },
    dia: function (x) { sel = x; pinta(); }, pula: function (x) { sel = K.mais(sel, +x); pinta(); },
    hoje: function () { sel = m.hoje; mesRef = sel.slice(0, 7); visao = 'mes'; pinta(); },
    ver: function (x) { sel = x; pinta(); if (window.matchMedia('(max-width: 760px)').matches) { var q = $('.cc-cal__dia'), r = q.getBoundingClientRect(); if (r.top > window.innerHeight * 0.72) q.scrollIntoView({ block: 'center', behavior: 'smooth' }); } },
    mes: function (x) { var p = mesRef.split('-'), d = visao === 'ano' ? new Date(+p[0] + +x, +p[1] - 1, 1) : new Date(+p[0], +p[1] - 1 + +x, 1); mesRef = K.iso(d).slice(0, 7); pinta(); },
    visao: function (x) { visao = x; pinta(); }, abremes: function (x) { mesRef = x; visao = 'mes'; pinta(); },
    editar: function () { edicao = K.diasMarcados(c, m.hoje, m.dur); visao = 'mes'; if (sub !== 'calendario') { sub = 'calendario'; mesRef = (m.ult ? m.ult.i : m.hoje).slice(0, 7); endereco(); pinta(); subir(); } else pinta(); },
    tocar: function (x) { if (edicao[x]) delete edicao[x]; else edicao[x] = 1; pinta(); },
    edita: function (x) { if (x === 'sim') { K.deDias(c, edicao); edicao = null; guarda('Menstruação atualizada'); } else edicao = null; pinta(); },
    veio: function () { perguntaDia('Quando começou?', 'Vale o primeiro dia de sangue de verdade. Escape, aquele pouquinho que mancha, não conta.', 'veio-em'); },
    'veio-em': function (x) { x = x === 'outro' ? outro() : x; if (x) veioEm(x); }, 'veio-sim': function (x) { veioEm(x, true); },
    'veio-escape': function (x) { M.fecharModal(); mexe(x, function (d) { d.f = 1; }); M.toast('Anotado como escape'); pinta(); },
    acabou: function () { perguntaDia('Qual foi o último dia?', 'Conta o último em que ainda apareceu alguma coisa.', 'acabou-em', '<div class="cc-pilha"><button class="btn btn--sem-beam" type="button" data-acao="fechar-modal">Ainda não acabou</button></div>'); },
    'acabou-em': function (x) { x = x === 'outro' ? outro() : x; if (x) acabouEm(x); },
    anotar: function (x) { folha(x || m.hoje); }, folha: function (x) { var d = K.mais(folhaDia, +x); if (d <= m.hoje) { folhaDia = d; repintaFolha(); } },
    pular: function (x) { var g = document.querySelector('.cc-folha [data-grupo="' + x + '"]'); if (g) g.scrollIntoView({ block: 'start', behavior: 'smooth' }); },
    chip: function (x) { alterna(folhaDia, x); repintaFolha(); pinta(); }, rapido: function (x) { alterna(sel, x); pinta(); },
    fluxo: function (x) { mexe(folhaDia, function (d) { d.f = d.f === +x ? 0 : +x; }); repintaFolha(); pinta(); },
    'marcar-regra': function () { var md = K.diasMarcados(c, m.hoje, m.dur); md[folhaDia] = 1; K.deDias(c, md); guarda('Marcado como menstruação'); repintaFolha(); pinta(); },
    num: function (x) {
      var p = x.split(':'), n = T.NUMEROS.filter(function (q) { return q.id === p[0]; })[0];
      mexe(folhaDia, function (d) { var v = d[n.id]; if (!v) { var ant = Object.keys(c.dias).filter(function (k) { return k < folhaDia && c.dias[k][n.id]; }).sort().pop(); v = n.id === 'a' ? (+p[1] > 0 ? 1 : 0) : ant ? c.dias[ant][n.id] : n.base; } else v = v + p[1] * n.passo; d[n.id] = v < n.min || v > n.max ? 0 : v; }); repintaFolha(); pinta();
    },
    story: function (x) { visor(+x); },
    visor: function (x) { if (historia && historia.arrasto && Date.now() - historia.arrasto < 400) return; if (x === 'x') fechaVisor(); else visor(historia.i + +x); },
    palavra: function (x) { mandar({ menstrual: 'Vi, hoje eu preciso me sentir acolhida 🤍', folicular: 'Vi, hoje eu preciso me sentir viva 🤍', ovulacao: 'Vi, hoje eu preciso me sentir desejada 🤍', lutea: 'Vi, hoje eu preciso me sentir segura 🤍' }[x], 'Frase copiada. É só colar para o Vi'); },
    peri: function (x) { var l = (c.peri[m.hoje] || []).slice(), i = l.indexOf(+x); if (i >= 0) l.splice(i, 1); else l.push(+x); if (l.length) c.peri[m.hoje] = l; else delete c.peri[m.hoje]; guarda(); pinta(); },
    exame: function (x) { exame = { q: T.CHECAGENS.filter(function (q) { return q.id === x; })[0], r: [] }; abre(exame.q.nome, exameHtml()); },
    resp: function (x) { if (x === 'volta') exame.r.pop(); else exame.r.push(+x); document.querySelector('.cc-exame').outerHTML = exameHtml(); },
    'exame-copia': function () { copiar(exame.q.nome + '\n' + exame.q.qs.filter(function (_, n) { return exame.r[n]; }).map(function (s) { return '· ' + s; }).join('\n'), 'Copiado para levar à consulta'); },
    artigo: function (x) { var a = T.BIBLIOTECA.filter(function (q) { return q.id === x; })[0]; abre(a.c, '<div class="cc-leitura"><h2>' + a.t + '</h2>' + a.p.map(function (p) { return '<p>' + p + '</p>'; }).join('') + fonte(a.f) + '</div>'); },
    relatorio: function () { abre('Para a consulta', '<div class="cc-relatorio">' + relatorio().map(function (x) { return '<div><h4>' + x[0] + '</h4><p>' + linhas(x[1]) + '</p></div>'; }).join('') + '</div><div class="cc-pilha cc-pilha--tres">' + btn('rel:mandar', 'Mandar', 'btn--cheio') + btn('rel:copiar', 'Copiar') + btn('rel:imprimir', 'Imprimir') + '</div>', 'cc-modal--folha'); },
    rel: function (x) { if (x === 'imprimir') { var solta = function () { document.body.classList.remove('cc-imprime'); }; document.body.classList.add('cc-imprime'); window.addEventListener('afterprint', solta, { once: true }); setTimeout(solta, 60000); window.print(); }   // no iPhone a folha só é lida depois que a janela abre
      else (x === 'mandar' ? mandar : copiar)(relatorioTexto(), 'Relatório copiado'); },
    fasevi: function (x) { faseVi = x; pinta(); }, missao: function () { if (c.missoes[m.hoje]) delete c.missoes[m.hoje]; else c.missoes[m.hoje] = 1; guarda(c.missoes[m.hoje] ? 'Missão cumprida' : ''); pinta(); },
    quiz: function (x) { if (x === 'zero') quiz = null; else if (x === 'mais') { quiz.i++; quiz.r = null; } else { quiz.r = (T.QUIZ[quiz.i][1] === (x === '1')); if (quiz.r) quiz.ok++; } $('.cc-quiz').innerHTML = quizHtml(); },
    notavi: function () { var i = $('[data-cc-campo="notavi"]'), t = i.value.trim(); if (!t) { i.focus(); return; } c.notas.push({ d: m.hoje, t: t }); guarda('Guardado'); pinta(); },
    'notavi-x': function (x) { c.notas.splice(+x, 1); guarda('Nota apagada'); pinta(); },
    cat: function (x) { var i = c.config.off.indexOf(x); if (i >= 0) c.config.off.splice(i, 1); else c.config.off.push(x); guarda(); pinta(); },
    aviso: function (x) { if (c.config.avisos[x]) delete c.config.avisos[x]; else c.config.avisos[x] = 1; guarda(); pinta(); },
    discreto: function () { c.config.discreto = !c.config.discreto; guarda(); pinta(); }, tpmauto: function () { c.config.tpm = 0; guarda(); pinta(); },
    objetivo: function (x) { c.config.objetivo = x; guarda('Objetivo: ' + T.OBJETIVOS[x][0].toLowerCase()); pinta(); },
    conta: function (x) {
      var p = x.split(':'), n = +p[1], lim = { 'est-d': [1, 15, 5, 'd'], 'est-c': [15, 60, 28, 'c'], ciclo: [15, 60], duracao: [1, 15], tpm: [1, 14] }[p[0]];
      if (lim[3]) { rascunho[lim[3]] = K.limita((rascunho[lim[3]] || lim[2]) + n, lim[0], lim[1]); $('.cc-conta output b').textContent = rascunho[lim[3]]; return; }
      c.config[p[0]] = K.limita((p[0] === 'tpm' ? c.config.tpm || m.tpm : c.config[p[0]]) + n, lim[0], lim[1]); guarda(); pinta();
    },
    ics: lembretes, 'ics-vi': lembretesVi,
    codigo: mostraCodigo, colar: colarCodigo, aplica: aplica,
    mandar: function () { mandar(document.querySelector('.cc-codigo').value, 'Código copiado. É só colar na conversa'); }, copiar: function () { copiar(document.querySelector('.cc-codigo').value, 'Código copiado'); },
    papel: function () { c.papel = vi() ? 'ela' : 'vi'; guarda('Agora este aparelho é ' + (vi() ? 'do Vi' : 'dela')); moldura(); },
    apagar: function () { abre('Apagar tudo daqui?', '<p>Somem as datas, os sintomas, as notas e os recados deste aparelho. Não dá para desfazer. Se quiser guardar uma cópia, gere antes o código completo.</p><div class="cc-pilha">' + btn('apagar-sim', 'Apagar tudo', 'btn--cheio') + '<button class="btn btn--sem-beam" type="button" data-acao="fechar-modal">Deixar como está</button></div>'); },
    'apagar-sim': function () { M.fecharModal(); c = null; m = null; M.dados.ciclo = null; M.salvar(); sub = ''; passo = 0; rascunho = {}; endereco(); moldura(); M.toast('Caderno em branco'); window.scrollTo(0, 0); },
    est: function (x) {
      if (x === 'ela') passo = 1; else if (x === 'vi') passo = 'vi'; else if (x === 'vidata') { rascunho.vi = 1; passo = 1; } else if (x === 'viler') { nasce('vi'); return; }
      else if (x === 'fim') { nasce('ela'); return; }
      else { if (x === 'pula') delete rascunho[{ 1: 'i', 2: 'd', 3: 'c' }[passo]]; else if (passo === 2) rascunho.d = rascunho.d || 5; else if (passo === 3) rascunho.c = rascunho.c || 28; else if (passo === 1 && !rascunho.i) { M.toast('Escolha a data ou toque em Não lembro'); return; } passo++; if (rascunho.vi && passo > 3) { nasce('vi'); return; } }
      $('.cc-corpo').innerHTML = corpo();
    },
    'est-obj': function (x) { rascunho.o = x; $('.cc-corpo').innerHTML = corpo(); }
  };
  function outro() { var i = document.querySelector('.cc-modal [data-cc-campo="outro"]'), d = i && i.value; if (!K.ehData(d) || d > m.hoje) { M.toast('Escolha a data'); if (i) i.focus(); return ''; } return d; }
  function subir() { // volta ao começo do caderno; o cabeçalho do jornal só reaparece se ela rolar até ele
    var n = $('.cc-menu'), a = $('[aria-current]', n), y = Math.round(window.scrollY + $('.nos-linha-fina').getBoundingClientRect().bottom);
    if (a) n.scrollLeft = a.offsetLeft - 16;
    if (window.scrollY > y || n.getBoundingClientRect().top > window.innerHeight * 0.5) window.scrollTo(0, y);
  }
  function aoTocar(ev) {
    var b = ev.target.closest('[data-cc]'); if (!b || b.disabled) return;
    var t = b.dataset.cc, i = t.indexOf(':'), a = i < 0 ? t : t.slice(0, i), x = i < 0 ? '' : t.slice(i + 1);
    semDica(); if (ACOES[a]) ACOES[a](x, b);
  }
  function aoEscrever(ev) {
    var e = ev.target, k = e.dataset && e.dataset.ccCampo; if (!k) return;
    if (k === 'est-i') rascunho.i = e.value;
    else if (k === 'dum') { if (ev.type === 'change') { c.config.dum = K.ehData(e.value) && e.value <= m.hoje ? e.value : ''; guarda(); pinta(); } }
    else if (k === 'busca') { if (ev.type === 'input') { busca = e.value; repintaFolha(); } }
    else if (k === 'carta') { if (ev.type === 'input') { busca = e.value; $('.cc-cartas').innerHTML = cartas(); } }
    else if (k === 'nota') { mexe(folhaDia, function (d) { d.n = e.value; }); if (ev.type === 'change') pinta(); }
    else if (k === 'calc') { contas[e.dataset.ccId] = e.value; var id = e.dataset.ccId.split('-')[0]; $('[data-cc-saida="' + id + '"]').innerHTML = conta(id); }
    else if (k === 'recado') { if (e.value.trim()) c.recados[e.dataset.ccId] = e.value; else delete c.recados[e.dataset.ccId]; guarda(); if (ev.type === 'change') M.toast('Recado guardado'); }
    else if (k === 'codigo') { if (ev.type === 'input') leCodigo(e.value); }
  }

  /* =========================================================
     ENTRADA
     ========================================================= */
  function render(mundo, s) {
    M = mundo; c = K.arruma(mundo.dados.ciclo); m = c ? K.motor(c, K.iso(new Date())) : null;
    sub = SUBS.some(function (x) { return x[0] === (s || ''); }) ? s || '' : '';
    if (!mundo.semEntrada || !sel) { sel = K.iso(new Date()); mesRef = ''; visao = 'mes'; edicao = null; busca = ''; faseVi = ''; quiz = null; contas = {}; passo = 0; rascunho = {}; if (c && c.papel === 'vi' && !s) sub = 'vi'; }
    return '<article class="nos cc" data-cc-sub="' + (sub || 'capa') + '">' + topo() + (c ? menu() : '') + '<div class="cc-corpo">' + corpo() + '</div>' + rodape() + '</article>';
  }
  function iniciar(el, mundo) {
    if (!el) return;
    raiz = el; M = mundo; ouvir(el);
    if (c && sub) endereco();
    var a = $('.cc-menu [aria-current]'); if (a) a.parentNode.scrollLeft = a.offsetLeft - 16;
  }
  function sair() { fechaVisor(); semDica(); }

  return { render: render, iniciar: iniciar, sair: sair };
})();
