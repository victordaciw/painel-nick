/* Painel da Nick · lógica da interface
 * Dados: salvos no aparelho (localStorage) por enquanto. Toda leitura e gravação
 * passa por Dados.* para que, na etapa de sincronização (Supabase), só esta camada mude.
 */
(function () {
  'use strict';

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* =========================================================
     DADOS
     ========================================================= */
  var CHAVE = 'nick-dados-v1';
  var PADRAO = {
    prazos: [], aulas: [], trabalhos: [], documentos: [], disciplinas: [],
    eventos: [], tarefas: [], livros: [], devocionais: [], listas: [], desejos: [], biblioteca: [], lidos: [], listaNos: {}, vision: { vividos: {}, palavra: '', meus: [] },
    ciclo: null, // só neste aparelho (js/ciclo.js)
    cofre: null,
    config: { whatsapp: '', whatsappVi: '', emailVi: ['victordaciw', 'gmail.com'].join('@'), googleClientId: '', mediaMinima: 7, freqMinima: 75, linksIcs: [] }
  };

  var Dados = {
    estado: null,
    carregar: function () {
      var s = null;
      try { s = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) { /* recomeça */ }
      var base = JSON.parse(JSON.stringify(PADRAO));
      if (s && typeof s === 'object') Object.keys(base).forEach(function (k) { if (s[k] !== undefined) base[k] = s[k]; });
      base.config = Object.assign({}, PADRAO.config, base.config || {});
      this.estado = base;
    },
    salvar: function () { localStorage.setItem(CHAVE, JSON.stringify(this.estado)); },
    lista: function (col) { return this.estado[col] || []; },
    pegar: function (col, id) { return this.lista(col).filter(function (x) { return x.id === id; })[0] || null; },
    gravar: function (col, item) {
      var l = this.lista(col);
      if (item.id) { var i = l.findIndex(function (x) { return x.id === item.id; }); if (i >= 0) l[i] = item; else l.push(item); }
      else { item.id = novoId(); item.criadoEm = new Date().toISOString(); l.push(item); }
      this.estado[col] = l; this.salvar(); return item;
    },
    apagar: function (col, id) { this.estado[col] = this.lista(col).filter(function (x) { return x.id !== id; }); this.salvar(); }
  };

  function novoId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  /* =========================================================
     UTILIDADES
     ========================================================= */
  var diasSemana = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  var diasCurto = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  var meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var num = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // capas salvas antes (img/....jpg ou .png) passam a usar a versão .webp, mais leve
  function leve(s) { return /^img\/[\w\/-]+\.(jpe?g|png)$/i.test(s || '') && s.indexOf('icone-') < 0 ? s.replace(/\.(jpe?g|png)$/i, '.webp') : s; }
  function dois(n) { return String(n).padStart(2, '0'); }
  function iso(d) { return d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate()); }
  function hoje() { return iso(new Date()); }
  function dataDe(s) { var p = (s || '').split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function somaDias(s, n) { var d = dataDe(s); d.setDate(d.getDate() + n); return iso(d); }
  function diasAte(s) { return Math.round((dataDe(s) - dataDe(hoje())) / 864e5); }
  function dataBonita(s) { var d = dataDe(s); return d.getDate() + ' de ' + meses[d.getMonth()]; }
  function quando(s) {
    var n = diasAte(s);
    if (n === 0) return 'hoje'; if (n === 1) return 'amanhã'; if (n === -1) return 'ontem';
    if (n < 0) return 'há ' + (-n) + ' dias';
    if (n < 7) return diasSemana[dataDe(s).getDay()].toLowerCase();
    return dataDe(s).getDate() + '/' + dois(dataDe(s).getMonth() + 1);
  }
  function inicioSemana(s) { var d = dataDe(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); } // segunda
  function numero(v) { if (v === '' || v == null) return null; var n = Number(String(v).replace(',', '.')); return isFinite(n) ? n : null; }

  function toast(msg) {
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2400);
  }

  function ico(p) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; }
  var I = {
    casa: ico('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>'),
    livro: ico('<path d="M4 19.5V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2Z"/><path d="M8 7h8"/>'),
    cap: ico('<path d="m2 9 10-5 10 5-10 5Z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>'),
    cal: ico('<rect x="3" y="4.5" width="18" height="16" rx="3"/><path d="M3 9.5h18M8 3v3M16 3v3"/>'),
    check: ico('<path d="m5 12 4.5 4.5L19 7"/>'),
    lista: ico('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>'),
    coracao: ico('<path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5c-2.2 4.6-9.2 9-9.2 9Z"/>'),
    mais: ico('<path d="M12 5v14M5 12h14"/>'),
    voltar: ico('<path d="m12 19-7-7 7-7M19 12H5"/>'),
    fechar: ico('<path d="M18 6 6 18M6 6l12 12"/>'),
    lixo: ico('<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'),
    zap: ico('<path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.6-4.2A8.5 8.5 0 1 1 20.5 11.6Z"/>'),
    cadeado: ico('<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>'),
    olho: ico('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'),
    copiar: ico('<rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/>'),
    link: ico('<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4L11.5 6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.5-1.4"/>'),
    info: ico('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.5"/>'),
    pontos: ico('<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>')
  };

  /* =========================================================
     TEMA E SESSÃO
     ========================================================= */
  function alternarTema() {
    var novo = document.documentElement.getAttribute('data-theme') === 'dia' ? 'noite' : 'dia';
    document.documentElement.setAttribute('data-theme', novo);
    localStorage.setItem('nick-tema', novo);
  }
  var seloTocado = null, emTransicao = false;
  var semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
  function podeTransicao() { return !!document.startViewTransition && !semMovimento.matches; }
  function logado() { return localStorage.getItem('nick-sessao') === '1'; }
  function entrar() { localStorage.setItem('nick-sessao', '1'); rota(); }
  function sair() { localStorage.removeItem('nick-sessao'); fecharCofre(); Diario.trancar(); $('#conteudo').innerHTML = ''; location.hash = ''; rota(); }

  /* =========================================================
     WHATSAPP (agora: abre a conversa com a mensagem pronta;
     depois: envio automático pelo servidor — ver FLUXO.md)
     ========================================================= */
  function linkWhats(texto) {
    var n = (Dados.estado.config.whatsapp || '').replace(/\D/g, '');
    if (n && n.length <= 11) n = '55' + n;
    return 'https://wa.me/' + n + '?text=' + encodeURIComponent(texto);
  }
  function textoDesejo(dz) {
    return 'Pedido ao gênio da lâmpada:\n\n✨ ' + dz.titulo + (dz.detalhes ? '\n\n' + dz.detalhes : '') +
      '\n\nTipo: ' + (dz.categoria || 'Aleatório') + (dz.quando ? '\nPra quando: ' + dataBonita(dz.quando) + ' (' + quando(dz.quando) + ')' : '') +
      '\n\nCom amor, sua Nick 🤍';
  }
  function enviarEmailVi(dz) {
    var para = (Dados.estado.config.emailVi || '').trim();
    if (!para) { toast('Cadastre o e-mail do Vi em Ajustes'); location.hash = '#/ajustes'; return; }
    var assunto = '🪔 Gênio da Lâmpada: ' + dz.titulo;
    location.href = 'mailto:' + encodeURIComponent(para) + '?subject=' + encodeURIComponent(assunto) + '&body=' + encodeURIComponent(textoDesejo(dz));
  }
  function abrirWhatsVi(texto) {
    var n = (Dados.estado.config.whatsappVi || '').replace(/\D/g, '');
    if (n && n.length <= 11) n = '55' + n;
    // sem número salvo: o WhatsApp abre com a mensagem pronta e ela escolhe o contato
    window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
  }
  function abrirWhats(texto) {
    // sem número salvo, linkWhats() gera wa.me/?text=…: o WhatsApp abre com a mensagem pronta e ela escolhe o contato
    window.open(linkWhats(texto), '_blank', 'noopener');
  }
  function resumoDoDia() {
    var t = Dados.lista('tarefas').filter(function (x) { return x.data === hoje() && !x.feita; });
    var p = Dados.lista('prazos').filter(function (x) { return !x.feito && diasAte(x.data) >= 0 && diasAte(x.data) <= 3; });
    var aulas = aulasDoDia(hoje());
    var linhas = ['🌷 Bom dia, Nick! Seu dia:'];
    if (aulas.length) { linhas.push('', '📚 Aulas:'); aulas.forEach(function (a) { linhas.push('• ' + (a.inicio || '') + ' ' + a.disciplina); }); }
    if (t.length) { linhas.push('', '✅ Tarefas:'); t.forEach(function (x) { linhas.push('• ' + x.texto); }); }
    if (p.length) { linhas.push('', '⏰ Prazos chegando:'); p.forEach(function (x) { linhas.push('• ' + x.titulo + ' (' + quando(x.data) + ')'); }); }
    if (!aulas.length && !t.length && !p.length) linhas.push('', 'Dia livre. Aproveita com Deus 🤍');
    return linhas.join('\n');
  }

  /* =========================================================
     ESQUEMAS DOS FORMULÁRIOS
     ========================================================= */
  var CORES = [['rosa', 'Rosa'], ['azul', 'Azul'], ['marrom', 'Marrom'], ['verde', 'Verde']];
  function cor(c) { return { rosa: 'var(--rosa-forte)', azul: 'var(--azul)', marrom: 'var(--marrom)', verde: 'var(--verde)' }[c] || 'var(--rosa-forte)'; }

  var ESQUEMAS = {
    prazos: { nome: 'prazo', campos: [
      { k: 'titulo', r: 'O que é', req: 1, ph: 'Ex.: Prova de Constitucional' },
      { k: 'disciplina', r: 'Disciplina', t: 'disciplina' },
      [{ k: 'tipo', r: 'Tipo', t: 'select', op: ['Prova', 'Trabalho', 'Entrega', 'Leitura', 'Seminário', 'Outro'] },
       { k: 'data', r: 'Data', t: 'date', req: 1 }],
      { k: 'hora', r: 'Hora (opcional)', t: 'time' },
      { k: 'notas', r: 'Observações', t: 'textarea' }] },
    aulas: { nome: 'aula', campos: [
      { k: 'disciplina', r: 'Disciplina', t: 'disciplina', req: 1 },
      { k: 'dia', r: 'Dia da semana', t: 'select', op: [['1', 'Segunda'], ['2', 'Terça'], ['3', 'Quarta'], ['4', 'Quinta'], ['5', 'Sexta'], ['6', 'Sábado'], ['0', 'Domingo']], req: 1 },
      [{ k: 'inicio', r: 'Começa', t: 'time' }, { k: 'fim', r: 'Termina', t: 'time' }],
      [{ k: 'sala', r: 'Sala' }, { k: 'professor', r: 'Professor(a)' }],
      { k: 'cor', r: 'Cor', t: 'select', op: CORES }] },
    trabalhos: { nome: 'trabalho', campos: [
      { k: 'titulo', r: 'Trabalho', req: 1 },
      { k: 'disciplina', r: 'Disciplina', t: 'disciplina' },
      [{ k: 'entrega', r: 'Entrega', t: 'date' }, { k: 'status', r: 'Status', t: 'select', op: ['A fazer', 'Fazendo', 'Entregue'] }],
      { k: 'grupo', r: 'Grupo (opcional)', ph: 'Nomes do grupo' },
      { k: 'link', r: 'Link (Drive, Docs...)', t: 'url' },
      { k: 'notas', r: 'Anotações', t: 'textarea' }] },
    documentos: { nome: 'documento', campos: [
      { k: 'nome', r: 'Nome', req: 1, ph: 'Ex.: Resumo de Penal I' },
      [{ k: 'disciplina', r: 'Disciplina', t: 'disciplina' }, { k: 'tipo', r: 'Tipo', t: 'select', op: ['PDF', 'Resumo', 'Lei', 'Doutrina', 'Jurisprudência', 'Slides', 'Outro'] }],
      { k: 'link', r: 'Link do arquivo', t: 'url', ph: 'Cole o link do Drive, iCloud, portal...' },
      { k: 'notas', r: 'Anotações', t: 'textarea' }] },
    disciplinas: { nome: 'disciplina', campos: [
      { k: 'nome', r: 'Disciplina', req: 1 },
      { k: 'professor', r: 'Professor(a)' },
      [{ k: 'n1', r: 'Nota 1', t: 'nota' }, { k: 'n2', r: 'Nota 2', t: 'nota' }],
      [{ k: 'n3', r: 'Nota 3', t: 'nota' }, { k: 'n4', r: 'Nota 4', t: 'nota' }],
      [{ k: 'aulasTotais', r: 'Total de aulas', t: 'number' }, { k: 'faltas', r: 'Faltas', t: 'number' }]] },
    eventos: { nome: 'compromisso', campos: [
      { k: 'titulo', r: 'Compromisso', req: 1 },
      { k: 'data', r: 'Data', t: 'date', req: 1 },
      [{ k: 'inicio', r: 'Começa', t: 'time' }, { k: 'fim', r: 'Termina', t: 'time' }],
      [{ k: 'local', r: 'Onde' }, { k: 'cor', r: 'Cor', t: 'select', op: CORES }],
      { k: 'notas', r: 'Anotações', t: 'textarea' }] },
    livros: { nome: 'livro', campos: [
      { k: 'titulo', r: 'Título', req: 1 },
      { k: 'autor', r: 'Autor(a)' },
      [{ k: 'paginas', r: 'Total de páginas', t: 'number', req: 1 }, { k: 'status', r: 'Status', t: 'select', op: ['Lendo', 'Quero ler', 'Lido'] }],
      { k: 'capa', r: 'Link da capa (opcional)', t: 'url' }] },
    desejos: { nome: 'desejo', campos: [
      { k: 'titulo', r: 'Meu desejo é…', req: 1, ph: 'Ex.: um jantar com espaguete à luz de velas' },
      { k: 'detalhes', r: 'Detalhes para o gênio', t: 'textarea', ph: 'Capricha nos detalhes, o gênio é literal' },
      [{ k: 'categoria', r: 'Tipo de desejo', t: 'select', op: ['Mimo', 'Encontro', 'Comida', 'Passeio', 'Ajuda', 'Aleatório'] },
       { k: 'quando', r: 'Pra quando? (opcional)', t: 'date' }]] },
    devocionais: { nome: 'devocional', campos: [
      { k: 'titulo', r: 'Título (opcional)', ph: 'Ex.: Ele está no barco' },
      [{ k: 'data', r: 'Data', t: 'date', req: 1 }, { k: 'livro', r: 'Livro', t: 'livro', ph: 'Ex.: Salmos' }],
      [{ k: 'capitulo', r: 'Capítulo', t: 'number' }, { k: 'versiculo', r: 'Versículo(s)', ph: 'Ex.: 1-5' }],
      { k: 'texto', r: 'O que Deus falou comigo', t: 'textarea', req: 1, ph: 'Escreve com calma…' },
      { k: 'oracao', r: 'Minha oração', t: 'textarea' },
      { k: 'gratidao', r: 'Sou grata por…' }] }
  };

  var LIVROS_BIBLIA = ['Gênesis', 'Êxodo', 'Levítico', 'Números', 'Deuteronômio', 'Josué', 'Juízes', 'Rute', '1 Samuel', '2 Samuel', '1 Reis', '2 Reis', '1 Crônicas', '2 Crônicas', 'Esdras', 'Neemias', 'Ester', 'Jó', 'Salmos', 'Provérbios', 'Eclesiastes', 'Cânticos', 'Isaías', 'Jeremias', 'Lamentações', 'Ezequiel', 'Daniel', 'Oseias', 'Joel', 'Amós', 'Obadias', 'Jonas', 'Miqueias', 'Naum', 'Habacuque', 'Sofonias', 'Ageu', 'Zacarias', 'Malaquias', 'Mateus', 'Marcos', 'Lucas', 'João', 'Atos', 'Romanos', '1 Coríntios', '2 Coríntios', 'Gálatas', 'Efésios', 'Filipenses', 'Colossenses', '1 Tessalonicenses', '2 Tessalonicenses', '1 Timóteo', '2 Timóteo', 'Tito', 'Filemom', 'Hebreus', 'Tiago', '1 Pedro', '2 Pedro', '1 João', '2 João', '3 João', 'Judas', 'Apocalipse'];
  function referencia(d) {
    if (d.livro) return d.livro + (d.capitulo ? ' ' + d.capitulo + (d.versiculo ? ':' + d.versiculo : '') : '');
    return d.passagem || '';
  }

  function nomesDisciplinas() {
    var s = {};
    Dados.lista('disciplinas').forEach(function (d) { if (d.nome) s[d.nome] = 1; });
    Dados.lista('aulas').forEach(function (a) { if (a.disciplina) s[a.disciplina] = 1; });
    return Object.keys(s).sort();
  }

  function campoHtml(c, v) {
    var id = 'c-' + c.k, val = v == null ? '' : v, req = c.req ? ' required' : '';
    var ph = c.ph ? ' placeholder="' + esc(c.ph) + '"' : '';
    var entrada;
    if (c.t === 'textarea') entrada = '<textarea id="' + id + '" name="' + c.k + '"' + ph + req + '>' + esc(val) + '</textarea>';
    else if (c.t === 'select') entrada = '<select id="' + id + '" name="' + c.k + '"' + req + '>' + c.op.map(function (o) {
      var ov = Array.isArray(o) ? o[0] : o, or = Array.isArray(o) ? o[1] : o;
      return '<option value="' + esc(ov) + '"' + (String(ov) === String(val) ? ' selected' : '') + '>' + esc(or) + '</option>';
    }).join('') + '</select>';
    else if (c.t === 'livro') entrada = '<input id="' + id + '" name="' + c.k + '" list="lista-livros" value="' + esc(val) + '"' + ph + req + ' autocomplete="off" />' +
      '<datalist id="lista-livros">' + LIVROS_BIBLIA.map(function (l) { return '<option value="' + l + '">'; }).join('') + '</datalist>';
    else if (c.t === 'disciplina') entrada = '<input id="' + id + '" name="' + c.k + '" list="lista-disciplinas" value="' + esc(val) + '"' + ph + req + ' autocomplete="off" />';
    else if (c.t === 'nota') entrada = '<input id="' + id + '" name="' + c.k + '" type="number" step="0.1" min="0" max="10" inputmode="decimal" value="' + esc(val) + '"' + req + ' />';
    else {
      var tipo = { date: 'date', time: 'time', number: 'number', url: 'url' }[c.t] || 'text';
      var extra = c.t === 'number' ? ' inputmode="numeric" min="0"' : '';
      entrada = '<input id="' + id + '" name="' + c.k + '" type="' + tipo + '" value="' + esc(val) + '"' + ph + req + extra + ' />';
    }
    return '<label class="campo" for="' + id + '"><span class="campo__rotulo">' + esc(c.r) + (c.req ? ' *' : '') + '</span>' + entrada + '</label>';
  }

  /* =========================================================
     MODAL GENÉRICO
     ========================================================= */
  function fecharModal() { var m = $('.modal'); if (m) m.remove(); }
  function modal(titulo, corpo) {
    fecharModal();
    var el = document.createElement('div');
    el.className = 'modal';
    el.setAttribute('data-lenis-prevent', '');
    el.innerHTML = '<div class="modal__caixa" role="dialog" aria-modal="true" aria-label="' + esc(titulo) + '">' +
      '<div class="modal__topo"><h2 class="modal__titulo">' + esc(titulo) + '</h2>' +
      '<button class="btn btn--icone btn--sem-beam" type="button" data-acao="fechar-modal" aria-label="Fechar">' + I.fechar + '</button></div>' +
      corpo + '</div>';
    document.body.appendChild(el);
    var primeiro = el.querySelector('input, textarea, select');
    if (primeiro && window.matchMedia('(min-width: 761px)').matches) primeiro.focus();
    return el;
  }

  function editar(col, id, padrao) {
    var esq = ESQUEMAS[col];
    var item = id ? Dados.pegar(col, id) : Object.assign({}, padrao || {});
    var campos = esq.campos.map(function (c) {
      if (Array.isArray(c)) return '<div class="form__par">' + c.map(function (x) { return campoHtml(x, item[x.k]); }).join('') + '</div>';
      return campoHtml(c, item[c.k]);
    }).join('');
    modal((id ? 'Editar ' : 'Novo ') + esq.nome,
      '<form class="form" data-form="' + col + '" data-id="' + (id || '') + '" autocomplete="off">' + campos +
      '<datalist id="lista-disciplinas">' + nomesDisciplinas().map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist>' +
      '<div class="form__acoes">' +
      (id ? '<button class="btn btn--sem-beam" type="button" data-apagar="' + col + ':' + id + '">' + I.lixo + 'Apagar</button>' : '<span></span>') +
      '<button class="btn btn--cheio" type="submit">Salvar</button></div></form>');
  }

  function salvarForm(form) {
    var col = form.dataset.form, id = form.dataset.id;
    var item = id ? Object.assign({}, Dados.pegar(col, id)) : {};
    $$('[name]', form).forEach(function (el) { item[el.name] = el.value.trim(); });
    if (id) item.id = id;
    if (col === 'livros') { item.paginas = Math.max(1, Math.round(numero(item.paginas) || 1)); item.historico = item.historico || []; }
    var salvo = Dados.gravar(col, item);
    fecharModal(); rota(true); toast('Salvo 🤍');
    if (col === 'desejos' && !id) {
      modal('Enviar pro Vi agora?', '<p class="pag__sub" style="margin:0 0 14px">O seu e-mail vai abrir com o pedido pronto, endereçado a ' + esc(Dados.estado.config.emailVi || 'o Vi') + '. É só tocar em enviar.</p>' +
        '<div class="form__acoes"><button class="btn btn--sem-beam" type="button" data-acao="fechar-modal">Depois</button>' +
        '<button class="btn btn--cheio" type="button" data-desejo-email="' + salvo.id + '">✉︎ Enviar por e-mail</button></div>');
    }
  }

  /* =========================================================
     CÁLCULOS
     ========================================================= */
  function aulasDoDia(data) {
    var dia = String(dataDe(data).getDay());
    return Dados.lista('aulas').filter(function (a) { return String(a.dia) === dia; })
      .sort(function (a, b) { return (a.inicio || '').localeCompare(b.inicio || ''); });
  }
  function proximosPrazos(dias) {
    return Dados.lista('prazos').filter(function (p) { var n = diasAte(p.data); return !p.feito && n >= 0 && n <= dias; })
      .sort(function (a, b) { return (a.data + (a.hora || '')).localeCompare(b.data + (b.hora || '')); });
  }
  function prazosAtrasados() { return Dados.lista('prazos').filter(function (p) { return !p.feito && diasAte(p.data) < 0; }); }
  function media(d) {
    var ns = ['n1', 'n2', 'n3', 'n4'].map(function (k) { return numero(d[k]); }).filter(function (n) { return n !== null; });
    return ns.length ? ns.reduce(function (a, b) { return a + b; }, 0) / ns.length : null;
  }
  function frequencia(d) {
    var t = numero(d.aulasTotais), f = numero(d.faltas) || 0;
    return t ? Math.max(0, 100 - f / t * 100) : null;
  }
  function progressoLivro(l) {
    var lidas = (l.historico || []).reduce(function (a, h) { return a + (+h.paginas || 0); }, 0);
    lidas = Math.min(l.paginas || 1, lidas);
    return { lidas: lidas, pct: lidas / (l.paginas || 1), faltam: (l.paginas || 1) - lidas };
  }
  function livroAtual() {
    var ls = Dados.lista('livros');
    return ls.filter(function (l) { return l.status === 'Lendo'; }).slice(-1)[0] || ls.filter(function (l) { return l.status !== 'Lido'; })[0] || null;
  }
  function eventosDoDia(data) {
    var itens = [];
    aulasDoDia(data).forEach(function (a) { itens.push({ tipo: 'aula', id: a.id, hora: a.inicio || '', fim: a.fim || '', titulo: a.disciplina, sub: a.sala ? 'Sala ' + a.sala : 'Aula', cor: cor(a.cor || 'azul') }); });
    Dados.lista('eventos').filter(function (e) { return e.data === data; }).forEach(function (e) { itens.push({ tipo: 'evento', id: e.id, hora: e.inicio || '', fim: e.fim || '', titulo: e.titulo, sub: (e.fonte === 'google' ? 'Google · ' : '') + (e.local || ''), cor: cor(e.cor) }); });
    Dados.lista('prazos').filter(function (p) { return p.data === data && !p.feito; }).forEach(function (p) { itens.push({ tipo: 'prazo', id: p.id, hora: p.hora || '', titulo: p.titulo, sub: (p.tipo || 'Prazo') + (p.disciplina ? ' · ' + p.disciplina : ''), cor: 'var(--marrom)' }); });
    return itens.sort(function (a, b) { return (a.hora || '99').localeCompare(b.hora || '99'); });
  }

  /* gráfico de pizza do livro */
  function fatia(cx, cy, r, a0, a1) {
    var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    return 'M' + cx + ' ' + cy + ' L' + x0.toFixed(2) + ' ' + y0.toFixed(2) + ' A' + r + ' ' + r + ' 0 ' + ((a1 - a0) > Math.PI ? 1 : 0) + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2) + ' Z';
  }
  function pizza(p, rotulo) {
    var c = 52, r = 50, ini = -Math.PI / 2, meio = ini + p * 2 * Math.PI, svg;
    if (p <= 0 || p >= 1) svg = '<circle cx="52" cy="52" r="50" fill="' + (p >= 1 ? 'var(--rosa-forte)' : 'var(--vazio)') + '"/>';
    else svg = '<path d="' + fatia(c, c, r, ini, meio) + '" fill="var(--rosa-forte)" stroke="var(--cartao)" stroke-width="2"/>' +
      '<path d="' + fatia(c, c, r, meio, ini + 2 * Math.PI) + '" fill="var(--vazio)" stroke="var(--cartao)" stroke-width="2"/>';
    return '<svg class="pizza" viewBox="0 0 104 104" role="img" aria-label="' + esc(rotulo) + '">' + svg + '</svg>';
  }

  /* =========================================================
     INÍCIO (widgets)
     ========================================================= */
  function cartao(rota, titulo, corpo, classe, foto) {
    return '<article class="cartao ' + (classe || '') + (foto ? ' cartao--foto' : '') + '" data-rota="' + rota + '" tabindex="0">' +
      (foto ? '<div class="cartao__foto" aria-hidden="true" style="background-image:' + foto + '"></div>' : '') +
      '<div class="cartao__topo"><h2 class="cartao__titulo">' + titulo + '</h2><a class="cartao__ver" href="#/' + rota + '">Abrir →</a></div>' +
      corpo + '</article>';
  }

  function telaInicio() {
    var d = new Date(), h = d.getHours();
    var ola = h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    var tarefasHoje = Dados.lista('tarefas').filter(function (t) { return t.data === hoje(); });
    var pend = tarefasHoje.filter(function (t) { return !t.feita; });
    var prazos7 = proximosPrazos(7), atrasados = prazosAtrasados();
    var livro = livroAtual(), pl = livro ? progressoLivro(livro) : null;

    // tarefas
    var wTarefas = '<ul class="mini">' + (tarefasHoje.length ? tarefasHoje.slice(0, 6).map(function (t) {
      return '<li><input class="check" type="checkbox" data-tarefa="' + t.id + '"' + (t.feita ? ' checked' : '') + ' aria-label="Concluir"/><span class="' + (t.feita ? 'feita' : '') + '">' + esc(t.texto) + '</span></li>';
    }).join('') : '<li class="vazio">Nenhuma tarefa pra hoje. Que tal anotar uma?</li>') + '</ul>';

    // prazos
    var wPrazos = '<ul class="mini">' + atrasados.slice(0, 2).map(function (p) {
      return '<li><span class="ponto" style="--cor:var(--perigo)"></span><span>' + esc(p.titulo) + '</span><span class="meta"><span class="etiqueta etiqueta--alerta">atrasado</span></span></li>';
    }).join('') + (prazos7.length ? prazos7.slice(0, 5).map(function (p) {
      return '<li><span class="ponto" style="--cor:' + (diasAte(p.data) <= 1 ? 'var(--rosa-forte)' : 'var(--azul)') + '"></span><span>' + esc(p.titulo) +
        (p.disciplina ? ' <small style="color:var(--tinta-3)">· ' + esc(p.disciplina) + '</small>' : '') + '</span><span class="meta">' + quando(p.data) + (p.hora ? ' · ' + p.hora : '') + '</span></li>';
    }).join('') : (atrasados.length ? '' : '<li class="vazio">Nada nos próximos 7 dias. Respira 🤍</li>')) + '</ul>';

    // semana mini
    var seg = inicioSemana(hoje()), dias = '';
    for (var i = 0; i < 7; i++) {
      var dia = somaDias(seg, i), evs = eventosDoDia(dia);
      dias += '<div class="semana-mini__dia' + (dia === hoje() ? ' hoje' : '') + '"><div class="semana-mini__nome">' + diasCurto[dataDe(dia).getDay()] + '</div>' +
        '<div class="semana-mini__num">' + dataDe(dia).getDate() + '</div><div class="semana-mini__marcas">' +
        evs.slice(0, 6).map(function (e) { return '<span class="ponto" style="--cor:' + e.cor + '" title="' + esc(e.titulo) + '"></span>'; }).join('') + '</div></div>';
    }
    var aulasHoje = aulasDoDia(hoje());
    var wSemana = '<div class="semana-mini">' + dias + '</div>' +
      '<ul class="mini" style="margin-top:10px">' + (aulasHoje.length ? aulasHoje.map(function (a) {
        return '<li><span class="ponto" style="--cor:' + cor(a.cor || 'azul') + '"></span><span>' + esc(a.disciplina) + '</span><span class="meta">' + (a.inicio || '') + (a.sala ? ' · ' + esc(a.sala) : '') + '</span></li>';
      }).join('') : '<li class="vazio">Sem aulas hoje.</li>') + '</ul>';

    // devocional
    var ultimo = Dados.lista('devocionais').slice().sort(function (a, b) { return (b.data || '').localeCompare(a.data || ''); })[0];
    var fezHoje = ultimo && ultimo.data === hoje();
    var wDevo = '<div class="devo-w">' + (ultimo
      ? '<div class="devo-w__ref">' + (fezHoje ? 'Hoje' : dataBonita(ultimo.data)) + (referencia(ultimo) ? ' · ' + esc(referencia(ultimo)) : '') + '</div>' +
        '<p class="devo-w__texto">“' + esc((ultimo.texto || '').slice(0, 140)) + ((ultimo.texto || '').length > 140 ? '…' : '') + '”</p>'
      : '<p class="devo-w__texto">O que Deus vai falar com você hoje?</p>') +
      (fezHoje ? '<span class="etiqueta etiqueta--verde">✓ devocional de hoje feito</span>' : '<span class="etiqueta">Toque para escrever o de hoje</span>') + '</div>';

    // livro
    var wLivro = livro ? '<div class="livro-w">' + pizza(pl.pct, Math.round(pl.pct * 100) + '% lido') +
      '<div><div class="livro-w__pct">' + Math.round(pl.pct * 100) + '<small style="font-size:var(--t-destaque)">%</small></div>' +
      '<div class="livro-w__titulo">' + esc(livro.titulo) + '</div><div class="livro-w__autor">' + esc(livro.autor || '') + ' · ' + pl.lidas + '/' + livro.paginas + ' pág.</div></div></div>'
      : '<div class="devo-w"><p class="devo-w__texto">Qual livro você está lendo, amor?</p><span class="etiqueta">Toque para adicionar</span></div>';

    // listas
    var ls = Dados.lista('listas');
    var wListas = '<ul class="mini">' + (ls.length ? ls.slice(0, 5).map(function (l) {
      var feitos = (l.itens || []).filter(function (x) { return x.feito; }).length;
      return '<li><span class="ponto" style="--cor:var(--verde)"></span><span>' + esc(l.nome) + '</span><span class="meta">' + feitos + '/' + (l.itens || []).length + '</span></li>';
    }).join('') : '<li class="vazio">Mercado, desejos, filmes… crie sua primeira lista.</li>') + '</ul>';

    return '<section class="dia"><div><div class="dia__ola">' + ola + ', Nick 🤍 · ' + diasSemana[d.getDay()] + '</div>' +
      '<h1 class="dia__data"><em>' + d.getDate() + '</em> de ' + meses[d.getMonth()] + '</h1></div>' +
      '<div class="resumo"><div><b>' + pend.length + '</b><span>tarefas hoje</span></div><div><b>' + (prazos7.length + atrasados.length) + '</b><span>prazos na semana</span></div>' +
      '<div><b>' + (pl ? Math.round(pl.pct * 100) + '%' : '—') + '</b><span>do livro</span></div></div></section>' +
      '<nav class="selos" aria-label="Atalhos">' +
      selo('vision', '2027', 8, 'coracao') + selo('genio', 'Gênio', 1, 'lampada') + selo('nos', 'Nós', 2, 'coracao') + selo('ciclo', 'Ciclo', 9, 'coracao') + selo('devocional', 'Devocional', 3, 'coracao') +
      selo('faculdade', 'Facul', 4, 'pata') + selo('diva', 'Dra. Nick', 7, 'coracao') + selo('livros', 'Livros', 5, 'pata') + selo('listas', 'Listas', 6, 'prato') +
      '</nav>' +
      '<section class="grade">' +
      cartao('tarefas', 'Tarefas de <em>hoje</em>', wTarefas + '<div style="margin-top:auto;padding-top:10px"><button class="btn btn--peq" type="button" data-acao="whats-resumo">' + I.zap + 'Mandar resumo no WhatsApp</button></div>', 'w-5') +
      cartao('faculdade', 'Faculdade · <em>prazos</em>', wPrazos, 'w-7') +
      cartao('semana', 'Minha <em>semana</em>', wSemana, 'w-7') +
      cartao('devocional', 'Devocional', wDevo, 'w-5', 'url(img/devocional.webp), linear-gradient(170deg, #F3D3D6, #E7B8BC 60%, #D8A0A6)') +
      cartao('livros', 'Lendo <em>agora</em>', wLivro, 'w-5', livro && livro.capa ? 'url(\'' + esc(leve(livro.capa)) + '\'), linear-gradient(170deg, #F7E4E2, #EDC8C6)' : 'url(img/leitura.webp), linear-gradient(170deg, #F7E4E2, #EDC8C6)') +
      cartao('listas', 'Listas', wListas, 'w-7') +
      '</section>';
  }

  /* =========================================================
     PÁGINAS
     ========================================================= */
  /* Imagem do topo de cada página.
     · foto DEITADA (panorama): ocupa a largura toda e se dissolve no fundo;
     · foto EM PÉ ou quase quadrada: composição de revista, foto inteira à direita,
       frase e título à esquerda. Nada de corte, nada de fundo borrado, nada de texto por cima. */
  var DIMS = {
    'img/facul/lawyer.webp': [1400, 786], 'img/facul/martelo.webp': [1050, 1400], 'img/facul/degree.webp': [1400, 1396],
    'img/facul/beauty-brains.webp': [1400, 1050], 'img/facul/colagem-aprovado.webp': [787, 1400], 'img/tecido.webp': [1065, 1600],
    'img/facul/diva-academica.webp': [1400, 932], 'img/vale.webp': [1600, 1171], 'img/bale.webp': [1073, 1600],
    'img/leitura.webp': [675, 1200], 'img/cervo.webp': [1068, 1600], 'img/devocional.webp': [428, 788],
    'img/devocional-abraco.webp': [1178, 1600], 'img/petalas.webp': [1278, 1600], 'img/lanternas.webp': [900, 1600],
    'img/tulipas.webp': [1600, 1111]
  };
  function heroi(imgs, frase) {
    var lista = imgs.filter(Boolean), d = DIMS[lista[0]] || [4, 5];
    var tipo = d[0] / d[1] >= 1.45 ? 'panorama' : 'retrato';
    var resto = lista.slice(1).map(function (u) { return "'" + u + "'"; }).join(',');
    var erro = "var l=[" + resto + "],i=+(this.dataset.i||0);if(i<l.length){this.dataset.i=i+1;this.src=l[i]}else{this.closest('.pag-faixa').classList.add('pag-faixa--vazia');this.remove()}";
    return '<div class="pag-faixa pag-faixa--' + tipo + '"><img class="pag-faixa__img" src="' + lista[0] + '" alt="" width="' + d[0] + '" height="' + d[1] + '" onerror="' + erro + '" /></div>' +
      (frase ? '<p class="pag-frase">' + frase + '</p>' : '');
  }

  function cabecalho(titulo, sub, botao) {
    return '<div class="pag__topo"><div class="pag__cab">' +
      '<a class="btn btn--icone btn--sem-beam" href="#/" aria-label="Voltar">' + I.voltar + '</a>' +
      '<div><h1 class="pag__titulo">' + titulo + '</h1>' + (sub ? '<p class="pag__sub">' + sub + '</p>' : '') + '</div></div>' + (botao || '') + '</div>';
  }
  function botaoNovo(col, rotulo, extra) {
    return '<button class="btn btn--cheio" type="button" data-novo="' + col + '"' + (extra || '') + '>' + I.mais + '<span>' + (rotulo || 'Novo') + '</span></button>';
  }
  function vazio(titulo, texto) { return '<div class="vazio-grande"><b>' + titulo + '</b>' + (texto || '') + '</div>'; }

  /* ---------- FACULDADE ---------- */
  var ABAS_FACUL = [['prazos', 'Prazos'], ['agenda', 'Aulas'], ['trabalhos', 'Trabalhos'], ['documentos', 'Documentos'], ['boletim', 'Boletim'], ['senhas', 'Logins e senhas'], ['conectar', 'Conectar portais']];

  function telaFaculdade(aba) {
    aba = aba || 'prazos';
    var abas = '<nav class="tabs" aria-label="Faculdade">' + ABAS_FACUL.map(function (a) {
      return '<a href="#/faculdade/' + a[0] + '" class="' + (a[0] === aba ? 'ativo' : '') + '">' + a[1] + '</a>';
    }).join('') + '</nav>';
    var corpo = { prazos: abaPrazos, agenda: abaAulas, trabalhos: abaTrabalhos, documentos: abaDocumentos, boletim: abaBoletim, senhas: abaSenhas, conectar: abaConectar }[aba] || abaPrazos;
    var btn = { prazos: botaoNovo('prazos', 'Novo prazo'), agenda: botaoNovo('aulas', 'Nova aula'), trabalhos: botaoNovo('trabalhos', 'Novo trabalho'), documentos: botaoNovo('documentos', 'Novo documento'), boletim: botaoNovo('disciplinas', 'Nova disciplina') }[aba] || '';
    // cada aba com a imagem que conversa com ela (as que já têm texto na própria imagem ficam sem frase por cima)
    var FAIXA = {
      prazos: ['img/facul/lawyer.webp', ''],                          // capa: lawYER e a Justiça
      agenda: ['img/facul/martelo.webp', 'Aula por aula, ela chega lá.'],
      trabalhos: ['img/facul/degree.webp', 'Entregar antes do prazo também é autocuidado.'],
      documentos: ['img/facul/beauty-brains.webp', 'Doutrina organizada é meia prova feita.'],
      boletim: ['img/facul/colagem-aprovado.webp', 'Aprovada é uma palavra que combina com você.'],
      senhas: ['img/tecido.webp', 'Tudo guardadinho, só seu.'],
      conectar: ['img/facul/diva-academica.webp', '']                 // computadores, portais
    }[aba] || ['img/facul/lawyer.webp', ''];
    var mural = '<a class="diva-chamada" href="#/diva">' +
      '<span class="diva-chamada__fotos"><img src="img/facul/elle-tribunal.webp" alt="" /><img src="img/facul/diva-academica.webp" alt="" /><img src="img/facul/degree.webp" alt="" /></span>' +
      '<span class="diva-chamada__texto"><small>Edição especial</small><b>A Era da <em>Dra. Nicolly</em></b><span>Manifesto, provas documentais, súmulas do Vi e a contagem até a OAB. Toque para abrir a revista →</span></span></a>';
    return '<section class="pag">' +
      heroi([FAIXA[0]], FAIXA[1]) +
      cabecalho('Faculdade', 'Direito · Unisul Florianópolis · Dra. Nicolly, em construção', btn) + (aba === 'prazos' ? mural : '') + abas + corpo() + '</section>';
  }

  function abaPrazos() {
    var ps = Dados.lista('prazos').slice().sort(function (a, b) { return (a.data + (a.hora || '')).localeCompare(b.data + (b.hora || '')); });
    var abertos = ps.filter(function (p) { return !p.feito; }), feitos = ps.filter(function (p) { return p.feito; });
    if (!ps.length) return vazio('Nenhum prazo ainda', 'Adicione provas e entregas, ou importe o calendário do portal em “Conectar portais”.');
    function linha(p) {
      var n = diasAte(p.data), et = p.feito ? '<span class="etiqueta etiqueta--verde">feito</span>' : n < 0 ? '<span class="etiqueta etiqueta--alerta">atrasado</span>' : n <= 2 ? '<span class="etiqueta">' + quando(p.data) + '</span>' : '<span class="etiqueta etiqueta--azul">' + quando(p.data) + '</span>';
      return '<div class="item" data-editar="prazos:' + p.id + '">' +
        '<input class="check" type="checkbox" data-prazo="' + p.id + '"' + (p.feito ? ' checked' : '') + ' aria-label="Marcar como feito"/>' +
        '<div class="item__info"><div class="item__titulo ' + (p.feito ? 'feita' : '') + '">' + esc(p.titulo) + '</div>' +
        '<div class="item__meta">' + et + '<span>' + (p.tipo || 'Prazo') + (p.disciplina ? ' · ' + esc(p.disciplina) : '') + '</span><span>' + dataBonita(p.data) + (p.hora ? ' · ' + p.hora : '') + '</span>' + (p.fonte ? '<span>· do portal</span>' : '') + '</div></div>' +
        '<div class="item__lado"><button class="item__acao" type="button" data-whats-prazo="' + p.id + '" aria-label="Lembrar pelo WhatsApp" title="Lembrar pelo WhatsApp">' + I.zap + '</button></div></div>';
    }
    return '<div class="lista">' + abertos.map(linha).join('') + '</div>' +
      (feitos.length ? '<p class="pag__sub" style="margin:18px 0 8px">Concluídos</p><div class="lista">' + feitos.slice(-15).reverse().map(linha).join('') + '</div>' : '');
  }

  function abaAulas() {
    var as = Dados.lista('aulas');
    if (!as.length) return vazio('Monte sua grade de aulas', 'Cadastre cada aula com o dia da semana e o horário. Ela aparece na sua semana e no resumo do dia.');
    var ordem = [1, 2, 3, 4, 5, 6, 0];
    return ordem.map(function (d) {
      var doDia = as.filter(function (a) { return String(a.dia) === String(d); }).sort(function (a, b) { return (a.inicio || '').localeCompare(b.inicio || ''); });
      if (!doDia.length) return '';
      return '<p class="pag__sub" style="margin:14px 0 8px">' + diasSemana[d] + '</p><div class="lista">' + doDia.map(function (a) {
        return '<div class="item" data-editar="aulas:' + a.id + '"><span class="ponto" style="--cor:' + cor(a.cor || 'azul') + '"></span>' +
          '<div class="item__info"><div class="item__titulo">' + esc(a.disciplina) + '</div><div class="item__meta"><span>' + (a.inicio || '') + (a.fim ? '–' + a.fim : '') + '</span>' +
          (a.sala ? '<span>· Sala ' + esc(a.sala) + '</span>' : '') + (a.professor ? '<span>· ' + esc(a.professor) + '</span>' : '') + '</div></div></div>';
      }).join('') + '</div>';
    }).join('');
  }

  function abaTrabalhos() {
    var ts = Dados.lista('trabalhos').slice().sort(function (a, b) { return (a.status === 'Entregue') - (b.status === 'Entregue') || (a.entrega || '9').localeCompare(b.entrega || '9'); });
    if (!ts.length) return vazio('Nenhum trabalho cadastrado', 'Guarde aqui o tema, o grupo, o link do documento e a data de entrega.');
    return '<div class="lista">' + ts.map(function (t) {
      var et = t.status === 'Entregue' ? 'etiqueta--verde' : t.status === 'Fazendo' ? 'etiqueta--azul' : '';
      return '<div class="item" data-editar="trabalhos:' + t.id + '"><div class="item__info"><div class="item__titulo">' + esc(t.titulo) + '</div>' +
        '<div class="item__meta"><span class="etiqueta ' + et + '">' + esc(t.status || 'A fazer') + '</span>' + (t.disciplina ? '<span>' + esc(t.disciplina) + '</span>' : '') +
        (t.entrega ? '<span>· entrega ' + quando(t.entrega) + '</span>' : '') + (t.grupo ? '<span>· ' + esc(t.grupo) + '</span>' : '') + '</div></div>' +
        (t.link ? '<div class="item__lado"><a class="item__acao" href="' + esc(t.link) + '" target="_blank" rel="noopener" aria-label="Abrir link">' + I.link + '</a></div>' : '') + '</div>';
    }).join('') + '</div>';
  }

  function abaDocumentos() {
    var ds = Dados.lista('documentos').slice().sort(function (a, b) { return (a.disciplina || '').localeCompare(b.disciplina || '') || (a.nome || '').localeCompare(b.nome || ''); });
    if (!ds.length) return vazio('Seus documentos', 'Resumos, leis, PDFs do portal… cole o link (Drive, iCloud, portal) e organize por disciplina.');
    return '<div class="lista">' + ds.map(function (d) {
      return '<div class="item" data-editar="documentos:' + d.id + '"><div class="item__info"><div class="item__titulo">' + esc(d.nome) + '</div>' +
        '<div class="item__meta"><span class="etiqueta etiqueta--azul">' + esc(d.tipo || 'Arquivo') + '</span>' + (d.disciplina ? '<span>' + esc(d.disciplina) + '</span>' : '') + '</div></div>' +
        (d.link ? '<div class="item__lado"><a class="item__acao" href="' + esc(d.link) + '" target="_blank" rel="noopener" aria-label="Abrir">' + I.link + '</a></div>' : '') + '</div>';
    }).join('') + '</div>';
  }

  function abaBoletim() {
    var cfg = Dados.estado.config, ds = Dados.lista('disciplinas');
    if (!ds.length) return vazio('Seu boletim', 'Cadastre as disciplinas e as notas, ou cole a tabela do portal em “Conectar portais”.');
    var medias = ds.map(media).filter(function (m) { return m !== null; });
    var geral = medias.length ? medias.reduce(function (a, b) { return a + b; }, 0) / medias.length : null;
    var risco = ds.filter(function (d) { var m = media(d), f = frequencia(d); return (m !== null && m < cfg.mediaMinima) || (f !== null && f < cfg.freqMinima); }).length;
    return '<div class="blocos"><div class="bloco"><span>Média geral</span><b>' + (geral === null ? '—' : num.format(geral)) + '</b></div>' +
      '<div class="bloco"><span>Disciplinas</span><b>' + ds.length + '</b></div><div class="bloco"><span>Pedindo atenção</span><b>' + risco + '</b></div></div>' +
      '<div class="tabela-rolagem"><table class="boletim"><thead><tr><th>Disciplina</th><th class="num">N1</th><th class="num">N2</th><th class="num">N3</th><th class="num">N4</th><th class="num">Média</th><th class="num">Frequência</th><th>Situação</th></tr></thead><tbody>' +
      ds.map(function (d) {
        var m = media(d), f = frequencia(d);
        var sit = m === null ? '<span class="etiqueta">sem notas</span>' : (m >= cfg.mediaMinima && (f === null || f >= cfg.freqMinima)) ? '<span class="etiqueta etiqueta--verde">ok</span>' : '<span class="etiqueta etiqueta--alerta">atenção</span>';
        function n(k) { var v = numero(d[k]); return v === null ? '—' : num.format(v); }
        return '<tr data-editar="disciplinas:' + d.id + '"><td>' + esc(d.nome) + '</td><td class="num">' + n('n1') + '</td><td class="num">' + n('n2') + '</td><td class="num">' + n('n3') + '</td><td class="num">' + n('n4') + '</td>' +
          '<td class="num"><b>' + (m === null ? '—' : num.format(m)) + '</b></td><td class="num">' + (f === null ? '—' : Math.round(f) + '%') + '</td><td>' + sit + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<p class="pag__sub" style="margin-top:10px">Média mínima ' + num.format(cfg.mediaMinima) + ' e frequência mínima ' + cfg.freqMinima + '% (mude em Ajustes).</p>';
  }

  /* ---------- cofre (logins e senhas) ---------- */
  var sessaoCofre = null, timerCofre = null;
  function fecharCofre() { sessaoCofre = null; clearTimeout(timerCofre); }
  function mexeuNoCofre() { clearTimeout(timerCofre); timerCofre = setTimeout(function () { fecharCofre(); if (location.hash.indexOf('senhas') >= 0) rota(true); }, 5 * 60000); }

  function abaSenhas() {
    if (!Cofre.disponivel()) return '<div class="aviso">' + I.info + '<span>O cofre precisa abrir o painel por um endereço seguro (https ou localhost) para criptografar as senhas.</span></div>';
    var aviso = '<div class="aviso aviso--rosa">' + I.cadeado + '<span>As senhas ficam <b>criptografadas no seu aparelho</b> com uma senha-mestra. Ninguém mais consegue ler, nem o Vi. <b>Se você esquecer a senha-mestra, não tem como recuperar.</b> Anote num lugar seguro.</span></div>';
    var pacote = Dados.estado.cofre;
    if (!pacote) return aviso + '<form class="cofre-trava" id="form-cofre-criar">' + I.cadeado + '<h2 class="modal__titulo">Criar seu cofre</h2>' +
      '<label class="campo"><span class="campo__rotulo">Senha-mestra (mín. 8 caracteres)</span><input name="s1" type="password" minlength="8" required autocomplete="new-password"/></label>' +
      '<label class="campo"><span class="campo__rotulo">Repita a senha-mestra</span><input name="s2" type="password" minlength="8" required autocomplete="new-password"/></label>' +
      '<button class="btn btn--cheio" type="submit">Criar cofre</button></form>';
    if (!sessaoCofre) return aviso + '<form class="cofre-trava" id="form-cofre-abrir">' + I.cadeado + '<h2 class="modal__titulo">Cofre trancado</h2>' +
      '<label class="campo"><span class="campo__rotulo">Senha-mestra</span><input name="s" type="password" required autocomplete="current-password"/></label>' +
      '<button class="btn btn--cheio" type="submit">Abrir</button></form>';
    mexeuNoCofre();
    var itens = sessaoCofre.itens;
    return '<div class="pag__topo" style="margin-bottom:12px"><span class="pag__sub">' + itens.length + ' acesso(s) · tranca sozinho em 5 min</span>' +
      '<div style="display:flex;gap:8px"><button class="btn btn--sem-beam" type="button" data-acao="trancar">' + I.cadeado + 'Trancar</button>' +
      '<button class="btn btn--cheio" type="button" data-acao="novo-acesso">' + I.mais + 'Novo acesso</button></div></div>' +
      (itens.length ? '<div class="lista">' + itens.map(function (x, i) {
        return '<div class="item"><div class="item__info"><div class="item__titulo">' + esc(x.servico) + '</div>' +
          '<div class="item__meta"><span>' + esc(x.usuario || '') + '</span><span class="senha-oculta" data-senha-txt="' + i + '">••••••••</span></div></div>' +
          '<div class="item__lado">' +
          '<button class="item__acao" type="button" data-ver-senha="' + i + '" aria-label="Mostrar senha">' + I.olho + '</button>' +
          '<button class="item__acao" type="button" data-copiar-senha="' + i + '" aria-label="Copiar senha">' + I.copiar + '</button>' +
          (x.url ? '<a class="item__acao" href="' + esc(x.url) + '" target="_blank" rel="noopener" aria-label="Abrir site">' + I.link + '</a>' : '') +
          '<button class="item__acao" type="button" data-editar-acesso="' + i + '" aria-label="Editar">' + I.pontos + '</button></div></div>';
      }).join('') + '</div>' : vazio('Cofre vazio', 'Portal do aluno, AVA, e-mail da facul… guarde aqui com segurança.'));
  }

  function editarAcesso(i) {
    var x = i == null ? {} : sessaoCofre.itens[i];
    modal(i == null ? 'Novo acesso' : 'Editar acesso',
      '<form class="form" id="form-acesso" data-i="' + (i == null ? '' : i) + '" autocomplete="off">' +
      campoHtml({ k: 'servico', r: 'Serviço', req: 1, ph: 'Ex.: Portal do aluno' }, x.servico) +
      campoHtml({ k: 'usuario', r: 'Usuário / e-mail / matrícula' }, x.usuario) +
      '<label class="campo"><span class="campo__rotulo">Senha</span><input name="senha" type="password" value="' + esc(x.senha || '') + '" autocomplete="new-password"/></label>' +
      campoHtml({ k: 'url', r: 'Site', t: 'url' }, x.url) +
      campoHtml({ k: 'notas', r: 'Observações', t: 'textarea' }, x.notas) +
      '<div class="form__acoes">' + (i == null ? '<span></span>' : '<button class="btn btn--sem-beam" type="button" data-apagar-acesso="' + i + '">' + I.lixo + 'Apagar</button>') +
      '<button class="btn btn--cheio" type="submit">Salvar</button></div></form>');
  }

  async function gravarCofre() {
    Dados.estado.cofre = await Cofre.selar(sessaoCofre);
    Dados.salvar();
  }

  /* ---------- conectar portais ---------- */
  function abaConectar() {
    return '<div class="conector conector--unisul">' +
      '<h3>Unisul · Florianópolis</h3>' +
      '<p>A Unisul usa o <b>Ulife</b> (grupo Ânima): portal em aluno.unisul.br e o app Ulife no iPhone, com calendário, atividades e carteirinha.</p>' +
      '<ol class="unisul-passos">' +
        '<li><b>Prazos e provas:</b> no calendário do Ulife, procure “exportar” ou “assinar calendário”. Se aparecer um arquivo .ics ou um link, importe aqui embaixo e tudo entra sozinho em Prazos. Se não aparecer, toque em “Novo prazo” (leva uns 10 segundos cada).</li>' +
        '<li><b>Notas:</b> abra as notas no Ulife, copie a tabela e use “Colar notas”. As médias e a frequência mínima de 75% são calculadas aqui.</li>' +
        '<li><b>Documentos:</b> PDFs, planos de ensino e resumos entram em Documentos como link do Drive ou do iCloud.</li>' +
      '</ol>' +
      '<div class="unisul-links">' +
        '<a class="btn btn--cheio" href="https://aluno.unisul.br" target="_blank" rel="noopener">Abrir o Ulife</a>' +
        '<a class="btn" href="https://apps.apple.com/br/app/ulife/id1448277927" target="_blank" rel="noopener">App Ulife no iPhone</a>' +
        '<button class="btn" type="button" data-acao="colar-boletim">Colar notas</button>' +
      '</div></div>' +
      '<div class="aviso">' + I.info + '<span>Prazos e provas vêm pelo <b>calendário do AVA</b> (Moodle, Canvas, Blackboard/Ulife, Teams). Notas quase nunca têm acesso automático para aluno, então o boletim entra colando a tabela. Veja o plano completo em FLUXO.md.</span></div>' +
      '<div class="conectores">' +
      '<div class="conector"><h3>Calendário do portal (.ics)</h3><p>No AVA, procure “Exportar calendário” ou “Compartilhar calendário”, baixe o arquivo .ics e importe aqui. Os prazos entram sem duplicar.</p>' +
      '<label class="btn btn--cheio" style="cursor:pointer">' + I.cal + 'Importar arquivo .ics<input type="file" accept=".ics,text/calendar" id="arquivo-ics" hidden /></label></div>' +
      '<div class="conector"><h3>Link do calendário</h3><p>Se o portal der um link (webcal:// ou https://…ics), guarde aqui. A atualização automática a cada poucas horas chega com o servidor (próxima etapa).</p>' +
      '<form id="form-link-ics" style="display:flex;gap:6px"><input class="entrada" name="link" placeholder="https://…/calendar.ics" required style="font-size:var(--t-leitura)"/><button class="btn btn--peq" type="submit">Guardar</button></form>' +
      (Dados.estado.config.linksIcs.length ? '<p class="pag__sub">' + Dados.estado.config.linksIcs.length + ' link(s) guardado(s)</p>' : '') + '</div>' +
      '<div class="conector"><h3>Boletim: colar do portal</h3><p>Copie a tabela de notas do portal e cole aqui. Uma disciplina por linha, ex.: <i>Direito Civil; 8,5; 7; 9</i>.</p>' +
      '<button class="btn" type="button" data-acao="colar-boletim">' + I.lista + 'Colar notas</button></div>' +
      '<div class="conector"><h3>Google Classroom · Teams · Canvas · Moodle</h3><p>Tarefas e notas do AVA com login dela (OAuth/token). Precisa do servidor seguro para guardar os acessos. <span class="etiqueta etiqueta--azul">próxima etapa</span></p></div>' +
      '</div>';
  }

  function colarBoletim() {
    modal('Colar notas do portal',
      '<form class="form" id="form-colar-boletim"><label class="campo"><span class="campo__rotulo">Uma disciplina por linha (separe por ; ou tab)</span>' +
      '<textarea name="t" rows="8" placeholder="Direito Constitucional; 8,5; 7,0\nDireito Penal I; 9; 6,5; 8"></textarea></label>' +
      '<p class="pag__sub">Disciplinas com o mesmo nome são atualizadas; as novas são criadas.</p>' +
      '<div class="form__acoes"><span></span><button class="btn btn--cheio" type="submit">Importar</button></div></form>');
  }

  /* ---------- SEMANA ---------- */
  var semanaRef = null;
  function telaSemana() {
    var seg = semanaRef || inicioSemana(hoje());
    var fimS = somaDias(seg, 6);
    var dias = '';
    for (var i = 0; i < 7; i++) {
      var dia = somaDias(seg, i), d = dataDe(dia);
      dias += '<div class="semana__dia' + (dia === hoje() ? ' hoje' : '') + '"><div class="semana__cab"><b>' + d.getDate() + '</b><span>' + diasCurto[d.getDay()] + '</span></div>' +
        eventosDoDia(dia).map(function (e) {
          return '<div class="evento" style="--cor:' + e.cor + '" data-editar="' + ({ aula: 'aulas', evento: 'eventos', prazo: 'prazos' }[e.tipo]) + ':' + e.id + '"><b>' + esc(e.titulo) + '</b><span>' + (e.hora || 'dia todo') + (e.fim ? '–' + e.fim : '') + (e.sub ? ' · ' + esc(e.sub) : '') + '</span></div>';
        }).join('') +
        '<button class="semana__mais" type="button" data-novo="eventos" data-data="' + dia + '">+ adicionar</button></div>';
    }
    var di = dataDe(seg), df = dataDe(fimS);
    var titulo = di.getDate() + (di.getMonth() !== df.getMonth() ? ' de ' + meses[di.getMonth()] : '') + ' a ' + df.getDate() + ' de ' + meses[df.getMonth()];
    return '<section class="pag">' + heroi(['img/vale.webp'], 'Cada dia com o seu cuidado.') + cabecalho('Agenda <em>semanal</em>', titulo,
      '<div class="semana-nav"><button class="btn btn--icone btn--sem-beam" type="button" data-semana="-7" aria-label="Semana anterior">‹</button>' +
      '<button class="btn btn--peq btn--sem-beam" type="button" data-semana="0">Hoje</button>' +
      '<button class="btn btn--icone btn--sem-beam" type="button" data-semana="7" aria-label="Próxima semana">›</button>' +
      '<button class="btn" type="button" data-acao="conectar-agenda">' + I.cal + 'Conectar agenda</button>' + botaoNovo('eventos', 'Compromisso') + '</div>') +
      '<div class="semana">' + dias + '</div>' +
      '<p class="pag__sub" style="margin-top:12px"><span class="ponto" style="display:inline-block;--cor:var(--azul)"></span> aulas · <span class="ponto" style="display:inline-block;--cor:var(--marrom)"></span> prazos · <span class="ponto" style="display:inline-block;--cor:var(--rosa-forte)"></span> compromissos</p></section>';
  }

  /* ---------- AGENDA EXTERNA: Google Agenda e Calendário do iPhone ---------- */
  var googleToken = null;

  function carregarScript(src) {
    return new Promise(function (ok, erro) {
      if ($('script[src="' + src + '"]')) return ok();
      var sc = document.createElement('script'); sc.src = src; sc.async = true; sc.onload = ok; sc.onerror = erro; document.head.appendChild(sc);
    });
  }

  function conectarAgenda() {
    var g = Dados.lista('eventos').filter(function (e) { return e.fonte === 'google'; }).length;
    var temId = !!(Dados.estado.config.googleClientId || '').trim();
    modal('Conectar agenda',
      '<div class="conectores conectores--modal">' +
      '<div class="conector"><h3>Google Agenda</h3><p>Traz os compromissos dos próximos 60 dias do Google para a sua Semana. Toque de novo quando quiser atualizar.' +
      (g ? ' <span class="etiqueta etiqueta--verde">' + g + ' do Google na semana</span>' : '') + '</p>' +
      (temId ? '<button class="btn btn--cheio" type="button" data-acao="google-entrar">Entrar com Google</button>' +
               (g ? '<button class="btn btn--peq btn--sem-beam" type="button" data-acao="google-desligar">Desconectar e limpar</button>' : '')
             : '<p class="pag__sub">Falta uma configuração única feita pelo Vi (ID do Google em Ajustes).</p><a class="btn" href="#/ajustes">Abrir Ajustes</a>') + '</div>' +
      '<div class="conector"><h3>Calendário do iPhone</h3><p>Manda as suas aulas (toda semana), prazos e compromissos para o Calendário do iPhone. No iPhone, toque em “Adicionar todos”.</p>' +
      '<button class="btn btn--cheio" type="button" data-acao="exportar-ics">Mandar para o iPhone</button></div>' +
      '<div class="conector"><h3>Importar arquivo .ics</h3><p>De qualquer agenda (Google, Outlook, portal da facul). Os compromissos entram na sua Semana.</p>' +
      '<label class="btn" style="cursor:pointer">Escolher arquivo<input type="file" accept=".ics,text/calendar" id="arquivo-ics-semana" hidden /></label></div>' +
      '</div>' +
      '<p class="pag__sub" style="margin-top:12px">O iPhone não deixa sites lerem o Calendário dele direto. Se o seu iPhone usa a conta Google, conectar o Google já mostra tudo aqui.</p>');
  }

  async function entrarGoogle() {
    var id = (Dados.estado.config.googleClientId || '').trim();
    if (!id) { toast('Configure o ID do Google em Ajustes'); return; }
    try { await carregarScript('https://accounts.google.com/gsi/client'); } catch (e) { toast('Sem conexão com o Google'); return; }
    var cliente = google.accounts.oauth2.initTokenClient({
      client_id: id,
      scope: 'https://www.googleapis.com/auth/calendar.readonly',
      callback: function (r) {
        if (r.error) { toast('O Google não autorizou: ' + r.error); return; }
        googleToken = r.access_token; puxarGoogle();
      }
    });
    cliente.requestAccessToken({ prompt: googleToken ? '' : 'consent' });
  }

  async function puxarGoogle() {
    toast('Buscando sua agenda do Google…');
    var ini = new Date(); ini.setHours(0, 0, 0, 0); ini.setDate(ini.getDate() - 7);
    var fim = new Date(ini); fim.setDate(fim.getDate() + 67);
    var url = 'https://www.googleapis.com/calendar/v3/calendars/primary/events?singleEvents=true&orderBy=startTime&maxResults=250' +
      '&timeMin=' + encodeURIComponent(ini.toISOString()) + '&timeMax=' + encodeURIComponent(fim.toISOString());
    try {
      var r = await fetch(url, { headers: { Authorization: 'Bearer ' + googleToken } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      var j = await r.json();
      var outros = Dados.lista('eventos').filter(function (e) { return e.fonte !== 'google'; });
      var novos = (j.items || []).filter(function (it) { return it.status !== 'cancelled' && it.start; }).map(function (it) {
        var diaTodo = !!it.start.date, a = new Date(it.start.dateTime || it.start.date + 'T00:00'), b = new Date((it.end && (it.end.dateTime || it.end.date + 'T00:00')) || a);
        return { id: 'g-' + it.id, fonte: 'google', titulo: it.summary || '(sem título)', data: iso(a), inicio: diaTodo ? '' : dois(a.getHours()) + ':' + dois(a.getMinutes()), fim: diaTodo ? '' : dois(b.getHours()) + ':' + dois(b.getMinutes()), local: it.location || '', cor: 'azul', notas: (it.description || '').slice(0, 400) };
      });
      Dados.estado.eventos = outros.concat(novos); Dados.estado.config.googleSinc = new Date().toISOString(); Dados.salvar();
      fecharModal(); toast(novos.length + ' compromisso(s) do Google na sua Semana'); location.hash = '#/semana'; rota(true);
    } catch (e) { toast('Não deu para ler a agenda (' + e.message + ')'); }
  }

  function icsData(d) { return d.replace(/-/g, ''); }
  function icsHora(h) { return (h || '00:00').replace(':', '') + '00'; }
  function icsTexto(t) { return String(t || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;'); }

  function exportarIcs() {
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Planner da Nick//PT-BR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Planner da Nick'];
    var agora = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    function ev(uid, titulo, data, ini, fim, extra) {
      L.push('BEGIN:VEVENT', 'UID:' + uid + '@planner-nick', 'DTSTAMP:' + agora, 'SUMMARY:' + icsTexto(titulo));
      if (ini) { L.push('DTSTART:' + icsData(data) + 'T' + icsHora(ini), 'DTEND:' + icsData(data) + 'T' + icsHora(fim || ini)); }
      else { L.push('DTSTART;VALUE=DATE:' + icsData(data), 'DTEND;VALUE=DATE:' + icsData(somaDias(data, 1))); }
      (extra || []).forEach(function (x) { L.push(x); });
      L.push('END:VEVENT');
    }
    var BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
    Dados.lista('aulas').forEach(function (a) {
      var dia = parseInt(a.dia, 10);
      if (!(dia >= 0 && dia <= 6)) return; // aula sem dia da semana válido não entra (e não trava a página)
      var d = hoje(); for (var i = 0; i < 7 && dataDe(d).getDay() !== dia; i++) d = somaDias(d, 1);
      ev('aula-' + a.id, a.disciplina, d, a.inicio || '19:00', a.fim || '', ['RRULE:FREQ=WEEKLY;BYDAY=' + BYDAY[dia] + ';COUNT=20', a.sala ? 'LOCATION:Sala ' + icsTexto(a.sala) : '']);
    });
    Dados.lista('prazos').filter(function (p) { return !p.feito && diasAte(p.data) >= 0; }).forEach(function (p) {
      ev('prazo-' + p.id, (p.tipo ? p.tipo + ': ' : '') + p.titulo, p.data, p.hora || '', '', ['BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsTexto(p.titulo), 'END:VALARM']);
    });
    Dados.lista('eventos').filter(function (e) { return e.fonte !== 'google' && diasAte(e.data) >= 0; }).forEach(function (e) {
      ev('evento-' + e.id, e.titulo, e.data, e.inicio || '', e.fim || '', e.local ? ['LOCATION:' + icsTexto(e.local)] : []);
    });
    L.push('END:VCALENDAR');
    var corpo = L.filter(Boolean).join('\r\n');
    var n = (corpo.match(/BEGIN:VEVENT/g) || []).length;
    if (!n) { toast('Ainda não há aulas, prazos ou compromissos para mandar'); return; }
    var blob = new Blob([corpo], { type: 'text/calendar;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'agenda-da-nick.ics';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    toast(n + ' item(ns) prontos para o Calendário');
  }

  /* ---------- TAREFAS ---------- */
  var diaTarefas = null;
  function telaTarefas() {
    var dia = diaTarefas || hoje();
    var ts = Dados.lista('tarefas').filter(function (t) { return t.data === dia; });
    var ficaram = dia === hoje() ? Dados.lista('tarefas').filter(function (t) { return t.data < dia && !t.feita; }) : [];
    function linha(t, velha) {
      return '<div class="item"><input class="check" type="checkbox" data-tarefa="' + t.id + '"' + (t.feita ? ' checked' : '') + ' aria-label="Concluir"/>' +
        '<div class="item__info"><div class="item__titulo ' + (t.feita ? 'feita' : '') + '">' + esc(t.texto) + '</div>' + (velha ? '<div class="item__meta">de ' + quando(t.data) + '</div>' : '') + '</div>' +
        '<div class="item__lado">' + (velha ? '<button class="btn btn--peq btn--sem-beam" type="button" data-trazer="' + t.id + '">Trazer pra hoje</button>' : '') +
        '<button class="item__acao item__acao--perigo" type="button" data-apagar="tarefas:' + t.id + '" aria-label="Apagar">' + I.lixo + '</button></div></div>';
    }
    var feitas = ts.filter(function (t) { return t.feita; }).length;
    var rot = dia === hoje() ? 'Hoje' : quando(dia).replace(/^./, function (c) { return c.toUpperCase(); });
    return '<section class="pag">' + heroi(['img/bale.webp'], 'Uma coisa de cada vez, com leveza.') + cabecalho('Tarefas do <em>dia</em>', rot + ' · ' + dataBonita(dia) + (ts.length ? ' · ' + feitas + '/' + ts.length + ' feitas' : ''),
      '<div class="semana-nav"><button class="btn btn--icone btn--sem-beam" type="button" data-dia="-1" aria-label="Dia anterior">‹</button>' +
      '<button class="btn btn--peq btn--sem-beam" type="button" data-dia="0">Hoje</button>' +
      '<button class="btn btn--icone btn--sem-beam" type="button" data-dia="1" aria-label="Próximo dia">›</button></div>') +
      '<form class="tarefa-nova" id="form-tarefa"><input class="entrada" name="texto" placeholder="O que precisa fazer?" required autocomplete="off"/><button class="btn btn--cheio" type="submit">' + I.mais + '</button></form>' +
      (ficaram.length ? '<p class="pag__sub" style="margin:4px 0 8px">Ficou pendente</p><div class="lista" style="margin-bottom:16px">' + ficaram.map(function (t) { return linha(t, true); }).join('') + '</div>' : '') +
      (ts.length ? '<div class="lista">' + ts.map(function (t) { return linha(t); }).join('') + '</div>' : vazio('Dia em branco', 'Anote o que precisa fazer. Uma coisa de cada vez 🤍')) +
      '<div style="margin-top:16px"><button class="btn" type="button" data-acao="whats-resumo">' + I.zap + 'Mandar resumo do dia no WhatsApp</button></div></section>';
  }

  /* ---------- LIVROS ---------- */
  function telaLivros() {
    var ls = Dados.lista('livros').slice().sort(function (a, b) { var o = { 'Lendo': 0, 'Quero ler': 1, 'Lido': 2 }; return (o[a.status] || 0) - (o[b.status] || 0); });
    return '<section class="pag">' + heroi(['img/leitura.webp', 'img/cervo.webp'], 'Ler é descansar a alma.') + cabecalho('Livros que meu <em>amor</em> está lendo', ls.filter(function (l) { return l.status === 'Lido'; }).length + ' lido(s) · ' + ls.length + ' na estante', botaoNovo('livros', 'Novo livro')) +
      (ls.length ? '<div class="livros">' + ls.map(function (l) {
        var p = progressoLivro(l);
        return '<div class="livro">' + (l.capa ? '<img class="livro__capa" src="' + esc(l.capa) + '" alt=""/>' : '<div class="livro__capa">' + esc((l.titulo || '?')[0]) + '</div>') +
          '<div class="livro__info"><div class="livro__titulo">' + esc(l.titulo) + '</div><div class="livro__autor">' + esc(l.autor || '') + '</div>' +
          '<div class="livro__rodape"><span class="etiqueta' + (l.status === 'Lido' ? ' etiqueta--verde' : l.status === 'Lendo' ? '' : ' etiqueta--azul') + '">' + esc(l.status || 'Lendo') + '</span><span>' + p.lidas + '/' + l.paginas + ' · ' + Math.round(p.pct * 100) + '%</span></div>' +
          '<div class="barra"><i style="width:' + (p.pct * 100).toFixed(1) + '%"></i></div>' +
          (p.faltam > 0 && l.status !== 'Lido' ? '<form class="livro__ler" data-ler="' + l.id + '"><input name="p" type="number" min="1" max="' + p.faltam + '" inputmode="numeric" placeholder="Li quantas páginas?" required/><button class="btn btn--peq btn--cheio" type="submit">OK</button></form>' : '') +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px"><button class="btn btn--peq btn--sem-beam" type="button" data-historico="' + l.id + '">Histórico (' + (l.historico || []).length + ')</button>' +
          '<button class="btn btn--peq btn--sem-beam" type="button" data-editar-btn="livros:' + l.id + '">Editar</button></div></div></div>';
      }).join('') + '</div>' : vazio('Estante vazia', 'Adicione o livro do momento e vá registrando as páginas lidas.')) + '</section>';
  }

  function verHistorico(id) {
    var l = Dados.pegar('livros', id); if (!l) return;
    var h = (l.historico || []).slice().reverse(), total = progressoLivro(l).lidas;
    modal('Histórico · ' + l.titulo, h.length ? '<div class="lista">' + h.map(function (x) {
      var t = total; total -= x.paginas; var d = new Date(x.data);
      return '<div class="item"><div class="item__info"><div class="item__titulo">+' + x.paginas + ' páginas</div><div class="item__meta">' + d.toLocaleDateString('pt-BR') + ' · ' + dois(d.getHours()) + ':' + dois(d.getMinutes()) + ' · total ' + t + '</div></div>' +
        '<button class="item__acao item__acao--perigo" type="button" data-apagar-leitura="' + l.id + ':' + x.id + '" aria-label="Apagar registro">' + I.lixo + '</button></div>';
    }).join('') + '</div>' : '<p class="pag__sub">Nenhum registro ainda.</p>');
  }

  /* ---------- DEVOCIONAL ---------- */
  var CAPAS = [['img/vitral.webp', 'Vitral'], ['img/cervo.webp', 'Descanso'], ['img/devocional-abraco.webp', 'Abraço'], ['img/peonias.webp', 'Peônias'], ['img/petalas.webp', 'Pétalas'], ['img/bale.webp', 'Sapatilha'], ['img/devocional.webp', 'Bom Pastor'], ['img/tecido.webp', 'Tecido'], ['img/lirio.webp', 'Lírio'], ['img/lirios-luz.webp', 'Lírios'], ['img/vale.webp', 'Vale'], ['img/lanternas.webp', 'Lanternas'], ['img/tulipas.webp', 'Tulipas'], ['img/monograma.webp', 'Monograma']];

  function biblioteca() {
    return (window.DEVOCIONAIS_PRONTOS || []).map(function (d) { return Object.assign({ pronto: true }, d); })
      .concat(Dados.lista('biblioteca').map(function (d) { return Object.assign({ pronto: false }, d); }));
  }
  function acharLeitura(id) { return biblioteca().filter(function (d) { return d.id === id; })[0] || null; }

  function capa(d, classe) {
    var lido = Dados.lista('lidos').indexOf(d.id) >= 0;
    return '<a class="capa ' + (classe || '') + '" href="#/devocional/ler/' + encodeURIComponent(d.id) + '">' +
      '<span class="capa__img" style="background-image:url(\'' + esc(leve(d.capa) || 'img/petalas.webp') + '\'), linear-gradient(170deg, #F3D3D6, #D8A0A6)"></span>' +
      '<span class="capa__texto"><span class="capa__ref">' + esc(d.referencia || 'Devocional') + (d.minutos ? ' · ' + d.minutos + ' min' : '') + '</span>' +
      '<span class="capa__titulo">' + esc(d.titulo) + '</span>' +
      (d.subtitulo ? '<span class="capa__sub">' + esc(d.subtitulo) + '</span>' : '') +
      (lido ? '<span class="capa__lido">✓ lido</span>' : (d.pronto ? '' : '<span class="capa__lido capa__lido--imp">importado</span>')) + '</span></a>';
  }

  function corpoTexto(texto) {
    var partes = Array.isArray(texto) ? texto : String(texto || '').split(/\n{2,}/);
    return partes.map(function (p) {
      p = String(p).trim();
      if (!p) return '';
      if (/^#{1,3}\s/.test(p)) return '<h3>' + esc(p.replace(/^#{1,3}\s*/, '')) + '</h3>';
      var linhas = p.split('\n');
      if (linhas.every(function (l) { return /^\s*[•\-\*]\s/.test(l); })) return '<ul>' + linhas.map(function (l) { return '<li>' + esc(l.replace(/^\s*[•\-\*]\s*/, '')) + '</li>'; }).join('') + '</ul>';
      return '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>';
    }).join('');
  }

  function telaLeituraDevocional(id) {
    var d = acharLeitura(id);
    if (!d) return '<section class="pag">' + cabecalho('Devocional', '') + vazio('Devocional não encontrado', '') + '</section>';
    var lido = Dados.lista('lidos').indexOf(d.id) >= 0;
    return '<article class="leitor">' +
      '<div class="leitor__capa" style="background-image:url(\'' + esc(leve(d.capa) || 'img/petalas.webp') + '\'), linear-gradient(170deg, #F3D3D6, #D8A0A6)">' +
        '<a class="btn btn--icone btn--sem-beam leitor__voltar" href="#/devocional" aria-label="Voltar">' + I.voltar + '</a>' +
        '<div class="leitor__titulos"><span class="leitor__ref">' + esc(d.referencia || '') + (d.minutos ? ' · ' + d.minutos + ' min de leitura' : '') + '</span>' +
        '<h1>' + esc(d.titulo) + '</h1>' + (d.subtitulo ? '<p>' + esc(d.subtitulo) + '</p>' : '') + (d.autor ? '<p class="leitor__autor">por ' + esc(d.autor) + '</p>' : '') + '</div>' +
      '</div>' +
      '<div class="leitor__corpo">' + corpoTexto(d.texto) + '</div>' +
      '<div class="leitor__acoes">' +
        '<button class="btn btn--cheio" type="button" data-devo-meu="' + esc(d.id) + '">' + I.mais + 'Escrever meu devocional sobre este</button>' +
        '<button class="btn" type="button" data-devo-lido="' + esc(d.id) + '">' + (lido ? '✓ Lido · desmarcar' : 'Marcar como lido') + '</button>' +
        (d.pronto ? '' : '<button class="btn btn--sem-beam" type="button" data-devo-apagar="' + esc(d.id) + '">' + I.lixo + 'Apagar</button>') +
      '</div></article>';
  }

  function importarDevocional() {
    modal('Importar devocional',
      '<form class="form" id="form-importar-devo" autocomplete="off">' +
      '<label class="btn" style="cursor:pointer;align-self:flex-start">' + I.livro + 'Escolher arquivo (.txt, .md)<input type="file" accept=".txt,.md,text/plain,text/markdown" id="arquivo-devo" hidden /></label>' +
      campoHtml({ k: 'titulo', r: 'Título', req: 1 }, '') +
      '<div class="form__par">' + campoHtml({ k: 'autor', r: 'Autor(a)' }, '') + campoHtml({ k: 'referencia', r: 'Texto bíblico', ph: 'Ex.: Romanos 8' }, '') + '</div>' +
      '<label class="campo"><span class="campo__rotulo">Capa</span><div class="capas-escolha">' + CAPAS.map(function (c, i) {
        return '<label class="capa-op"><input type="radio" name="capa" value="' + c[0] + '"' + (i === 0 ? ' checked' : '') + ' /><span style="background-image:url(\'' + c[0] + '\'), linear-gradient(#F3D3D6, #D8A0A6)" title="' + c[1] + '"></span></label>';
      }).join('') + '</div></label>' +
      campoHtml({ k: 'texto', r: 'Texto do devocional', t: 'textarea', req: 1, ph: 'Cole aqui. Use uma linha em branco entre parágrafos; “## ” no começo vira subtítulo.' }, '') +
      '<div class="form__acoes"><span></span><button class="btn btn--cheio" type="submit">Importar</button></div></form>');
  }

  function telaDevocional(sub, id) {
    if (sub === 'ler') return telaLeituraDevocional(decodeURIComponent(id || ''));
    var ds = Dados.lista('devocionais').slice().sort(function (a, b) { return (b.data || '').localeCompare(a.data || ''); });
    var fezHoje = ds[0] && ds[0].data === hoje();
    var seq = 0, d = hoje(), datas = {};
    ds.forEach(function (x) { datas[x.data] = 1; });
    if (!datas[d]) d = somaDias(d, -1);
    while (datas[d]) { seq++; d = somaDias(d, -1); }
    var bib = biblioteca();
    return '<section class="pag">' + heroi(['img/devocional.webp', 'img/devocional-abraco.webp'], (fezHoje ? 'Hoje você já esteve com Ele. 🤍' : 'Separa um tempinho hoje. Ele quer falar com você.')) + cabecalho('Devocional', 'O que Deus falou com você', botaoNovo('devocionais', fezHoje ? 'Novo' : 'Escrever o de hoje')) +
      '<div class="blocos"><div class="bloco"><span>Dias seguidos</span><b>' + seq + '</b></div><div class="bloco"><span>Meus devocionais</span><b>' + ds.length + '</b></div>' +
      '<div class="bloco"><span>Leituras feitas</span><b>' + Dados.lista('lidos').length + '/' + bib.length + '</b></div></div>' +
      '<div class="pag__topo" style="margin:26px 0 12px"><h2 class="cartao__titulo">Para ler com <em>calma</em></h2>' +
      '<button class="btn" type="button" data-acao="importar-devo">' + I.mais + 'Importar devocional</button></div>' +
      '<div class="capas">' + bib.map(function (x) { return capa(x); }).join('') + '</div>' +
      '<h2 class="cartao__titulo" style="margin:30px 0 12px">Meu caderno com <em>Deus</em></h2>' + '<figure class="pag-foto"><img src="img/lirios-luz.webp" alt="" loading="lazy" /><figcaption>O que Ele falou com você fica guardado aqui.</figcaption></figure>' + 
      (ds.length ? '<div class="lista">' + ds.map(function (x) {
        return '<div class="devo" data-editar="devocionais:' + x.id + '"><div class="devo__data">' + dataBonita(x.data) + ' · ' + diasSemana[dataDe(x.data).getDay()].toLowerCase() + '</div>' +
          (x.titulo ? '<div class="devo__ref">' + esc(x.titulo) + '</div>' : '') +
          (referencia(x) ? '<div class="devo__passagem">' + esc(referencia(x)) + '</div>' : '') + '<div class="devo__texto">' + esc(x.texto) + '</div></div>';
      }).join('') + '</div>' : vazio('Seu caderno com Deus', 'Anote o livro, o capítulo e o versículo, o que Ele falou com você, sua oração e pelo que é grata.')) + '</section>';
  }

  /* ---------- LISTAS ---------- */
  function telaListas() {
    var ls = Dados.lista('listas');
    return '<section class="pag">' + heroi(['img/petalas.webp'], 'Anotar também é um jeito de cuidar.') + cabecalho('Listas', 'Mercado, desejos, filmes, viagens…', '<button class="btn btn--cheio" type="button" data-acao="nova-lista">' + I.mais + '<span>Nova lista</span></button>') +
      (ls.length ? '<div class="listas">' + ls.map(function (l) {
        return '<div class="lista-c"><div class="lista-c__cab"><span class="lista-c__nome">' + esc(l.nome) + '</span>' +
          '<button class="item__acao item__acao--perigo" type="button" data-apagar-lista="' + l.id + '" aria-label="Apagar lista">' + I.lixo + '</button></div>' +
          '<ul>' + (l.itens || []).map(function (x, i) {
            return '<li><input class="check" type="checkbox" data-item-lista="' + l.id + ':' + i + '"' + (x.feito ? ' checked' : '') + ' aria-label="Marcar"/><span class="' + (x.feito ? 'feita' : '') + '">' + esc(x.texto) + '</span>' +
              '<button class="item__acao" type="button" data-tirar-item="' + l.id + ':' + i + '" aria-label="Remover">' + I.fechar + '</button></li>';
          }).join('') + '</ul>' +
          '<form data-add-lista="' + l.id + '"><input name="t" placeholder="Adicionar item" required autocomplete="off"/><button class="btn btn--peq btn--sem-beam" type="submit">' + I.mais + '</button></form></div>';
      }).join('') + '</div>' : vazio('Nenhuma lista ainda', 'Crie listas para tudo: mercado, presentes, livros pra ler, lugares pra ir.')) + '</section>';
  }

  /* ---------- SELOS (figurinhas em moldura de selo postal) ----------
     Arquivos em img/selos/selo-1.png … selo-6.png (figurinhas recortadas, fundo transparente).
     Sem o arquivo, o selo mostra um desenho próprio (pegadinha/coração). */
  // [foto, enquadramento, e o que aparece em aparelho que ainda não abriu o Diário com a senha]
  var FOTO_SELO = {
    1: ['img/nos-1.webp', '50% 28%', 'img/dama-vagabundo.webp', '50% 86%'],  // Gênio: o gênio (de óculos) e a dona da lâmpada
    2: ['img/nos-2.webp', '42% 38%', 'img/vitral.webp', '50% 40%'],          // Nós: a careta
    3: ['img/devocional.webp', '52% 40%'],            // Devocional: Jesus com as ovelhas
    4: ['img/facul/lawyer.webp', '50% 30%'],          // Facul: a Justiça do lawYER
    5: ['img/leitura.webp', '50% 52%'],               // Livros: a moça lendo na janela
    6: ['img/peonias.webp', '50% 40%'],               // Listas: peônias
    7: ['img/facul/elle-tribunal.webp', '45% 26%'],   // Dra. Nick: rosa no tribunal
    8: ['img/nos-vision-selo.webp', '50% 50%', 'img/lanternas.webp', '50% 60%'], // Vision Board: a janela acesa
    9: ['img/tulipas.webp', '50% 50%']                // Ciclo: tulipas
  };
  function carimbo() {
    var d = new Date(), txt = 'FLORIANÓPOLIS · ' + d.getDate() + ' ' + meses[d.getMonth()].slice(0, 3).toUpperCase() + ' ' + d.getFullYear();
    return '<svg class="selo__carimbo" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="arco-carimbo" d="M60 60 m-42 0 a42 42 0 1 1 84 0 a42 42 0 1 1 -84 0"/></defs>' +
      '<circle cx="60" cy="60" r="50" fill="none" stroke="#5C4033" stroke-width="2.4"/><circle cx="60" cy="60" r="34" fill="none" stroke="#5C4033" stroke-width="1.6"/>' +
      '<text font-size="10.5" letter-spacing="2" fill="#5C4033" font-family="Avenir Next, Helvetica, Arial, sans-serif"><textPath href="#arco-carimbo">' + txt + '</textPath></text>' +
      '<text x="60" y="66" text-anchor="middle" font-size="16" fill="#5C4033" font-family="Didot, Georgia, serif" font-style="italic">Nick</text>' +
      '<path d="M2 96 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 M2 106 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#5C4033" stroke-width="1.8"/></svg>';
  }
  function selo(rota, rotulo, n, icone, classe) {
    var foto = FOTO_SELO[n];
    if (foto && foto[2] && Diario.guarda(foto[0]) && !Diario.lembrado()) foto = foto.slice(2);
    return '<a class="selo ' + (foto ? 'selo--foto ' : '') + (classe || '') + '" href="#/' + rota + '" data-selo style="--gira:' + (((n * 37) % 9) - 4) + 'deg">' +
      (n === 1 && !classe ? carimbo() : '') +
      '<span class="selo__papel"><span class="selo__miolo"><span class="selo__arte">' +
      (foto ? '<img ' + Diario.origem(foto[0]) + ' alt="" loading="lazy" style="object-position:' + foto[1] + '" onerror="this.remove()" />' : '<img src="img/selos/selo-' + n + '.png" alt="" onerror="this.remove()" />') +
      '<span class="selo__reserva" aria-hidden="true">' + (DECOR[icone] || DECOR.pata) + '</span></span>' +
      '<span class="selo__valor">' + esc(rotulo) + '</span></span></span></a>';
  }

  /* ---------- NÓS ---------- */
  // com a senha ligada (js/diario.js), as duas páginas do jornal só existem depois de destrancar
  function telaNos() { return window.Nos ? Nos.render() + Diario.rodape() : Diario.tela('nos'); }
  // Vision Board 2027: a colagem (js/vision.js)
  function mundoVision(semEntrada) {
    return {
      dados: Dados.estado, semEntrada: semEntrada, toast: toast, modal: modal, fecharModal: fecharModal,
      origem: Diario.origem, preencher: Diario.preencher,
      salvar: function () { try { Dados.salvar(); return true; } catch (e) { return false; } }, // sem espaço no aparelho
      naAgenda: function (s) { return Dados.lista('eventos').some(function (e) { return e.data === s.data && e.titulo === s.titulo; }); },
      agendar: function (s) { Dados.gravar('eventos', { titulo: s.titulo, data: s.data, inicio: '', fim: '', local: '', cor: '', notas: 'Vision Board 2027' }); }
    };
  }
  function telaVision() { return window.Vision ? Vision.render(mundoVision()) + Diario.rodape() : Diario.tela('vision'); }
  // Ciclo: o caderno dela (js/ciclo.js). O que ela anota fica só no aparelho
  function mundoCiclo(semEntrada) {
    return { dados: Dados.estado, semEntrada: semEntrada, toast: toast, modal: modal, fecharModal: fecharModal,
      salvar: function () { try { Dados.salvar(); return true; } catch (e) { return false; } } };
  }
  function telaLista() { return window.Lista ? Lista.render(Dados.estado.listaNos) + Diario.rodape() : Diario.tela('lista'); }

  /* ---------- GÊNIO DA LÂMPADA ---------- */
  var DECOR = {
    pata: '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="16" rx="5" ry="4.2"/><circle cx="6" cy="10" r="2.2"/><circle cx="10" cy="6.5" r="2.2"/><circle cx="14" cy="6.5" r="2.2"/><circle cx="18" cy="10" r="2.2"/></svg>',
    coracao: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5-10-10A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 10 5c-2 5-10 10-10 10Z"/></svg>',
    lampada: '<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M8 26c6 0 10-4 16-4h14c5 0 8-4 12-9 2-2 6-2 6 1 0 4-5 6-8 9-4 4-6 9-14 9H22c-6 0-10-2-14-6Z"/><path d="M30 22c0-4 2-7 5-7s5 3 5 7"/><ellipse cx="35" cy="13" rx="2.5" ry="1.6"/><path d="M24 35h22l-3 4H27Z"/></svg>',
    vela: '<svg viewBox="0 0 24 48" aria-hidden="true"><path class="chama" d="M12 2c3 4 4 7 2 10-1 2-4 2-5 0-2-3 0-6 3-10Z"/><rect x="8" y="14" width="8" height="26" rx="1.5"/><path d="M3 42h18v3H3Z"/></svg>',
    prato: '<svg viewBox="0 0 64 40" aria-hidden="true"><ellipse cx="32" cy="28" rx="30" ry="10"/><ellipse class="claro" cx="32" cy="26" rx="22" ry="6"/><path class="massa" d="M14 25c6-8 12 4 18-4s12 6 18-2M18 27c6-6 10 3 16-3s10 4 14 0"/><circle class="almondega" cx="30" cy="22" r="3.2"/><circle class="almondega" cx="37" cy="24" r="2.8"/></svg>'
  };

  function telaGenio() {
    var ds = Dados.lista('desejos').slice().sort(function (a, b) { return (a.concedido ? 1 : 0) - (b.concedido ? 1 : 0) || (b.criadoEm || '').localeCompare(a.criadoEm || ''); });
    var abertos = ds.filter(function (d) { return !d.concedido; }).length;
    var concedidos = ds.length - abertos;
    var flut = '';
    for (var i = 0; i < 14; i++) {
      var tipo = ['pata', 'coracao', 'pata', 'coracao'][i % 4];
      flut += '<span class="genio-flut genio-flut--' + tipo + '" style="left:' + ((i * 37) % 96) + '%;top:' + ((i * 53) % 88) + '%;--r:' + ((i * 47) % 60 - 30) + 'deg;--d:' + (i % 5) + 's">' + DECOR[tipo] + '</span>';
    }
    return '<section class="genio">' +
      '<div class="genio-toalha" aria-hidden="true"></div>' +
      '<div class="genio-ceu" aria-hidden="true">' + flut + '</div>' +
      '<div class="genio-topo">' +
        '<a class="btn btn--icone btn--sem-beam" href="#/" aria-label="Voltar">' + I.voltar + '</a>' +
        '<span class="genio-noite">bella noite · só pra você</span>' +
      '</div>' +
      '<div class="genio-hero">' +
        '<div class="genio-texto">' +
          '<span class="genio-lampada" aria-hidden="true">' + DECOR.lampada + '</span>' +
          '<h1>Gênio da <em>Lâmpada</em></h1>' +
          '<p>Esfrega a lâmpada, escreve o desejo e ele chega no e-mail do seu Vi. Contrato especial: <b>pedidos ilimitados</b>, sem letras miúdas, válido para sempre.</p>' +
          '<div class="genio-acoes"><button class="btn btn--cheio" type="button" data-novo="desejos">' + I.mais + 'Esfregar a lâmpada</button>' + selo('nos', 'Nós', 2, 'coracao', 'selo--mini') + '</div>' +
          '<div class="genio-placar"><span><b>' + abertos + '</b> esperando o gênio</span><span><b>' + concedidos + '</b> concedidos ✨</span></div>' +
        '</div>' +
        '<figure class="genio-imagem"><img src="img/dama-vagabundo.webp" alt="" onerror="this.remove()" />' +
          '<span class="genio-vela genio-vela--1" aria-hidden="true">' + DECOR.vela + '</span>' +
          '<span class="genio-prato" aria-hidden="true">' + DECOR.prato + '</span>' +
          '<span class="genio-vela genio-vela--2" aria-hidden="true">' + DECOR.vela + '</span>' +
        '</figure>' +
      '</div>' +
      (ds.length ? '<div class="genio-lista">' + ds.map(function (d) {
        return '<article class="desejo' + (d.concedido ? ' desejo--ok' : '') + '" data-editar="desejos:' + d.id + '">' +
          '<span class="desejo__pata" aria-hidden="true">' + (d.concedido ? DECOR.coracao : DECOR.pata) + '</span>' +
          '<div class="desejo__info"><div class="desejo__titulo">' + esc(d.titulo) + '</div>' +
          (d.detalhes ? '<div class="desejo__det">' + esc(d.detalhes) + '</div>' : '') +
          '<div class="item__meta"><span class="etiqueta">' + esc(d.categoria || 'Aleatório') + '</span>' +
          (d.quando ? '<span>pra ' + quando(d.quando) + '</span>' : '') +
          (d.concedido ? '<span class="etiqueta etiqueta--verde">concedido em ' + new Date(d.concedido).toLocaleDateString('pt-BR') + '</span>' : d.enviado ? '<span>· enviado ao Vi</span>' : '<span>· ainda não enviado</span>') + '</div></div>' +
          '<div class="desejo__acoes">' +
          (d.concedido ? '' : '<button class="btn btn--peq btn--cheio" type="button" data-desejo-email="' + d.id + '">✉︎ Enviar pro Vi</button>' +
            '<button class="btn btn--peq btn--sem-beam" type="button" data-desejo-enviar="' + d.id + '">' + I.zap + 'WhatsApp</button>') +
          '<button class="btn btn--peq btn--sem-beam" type="button" data-desejo-ok="' + d.id + '">' + (d.concedido ? 'Desfazer' : 'Concedido ✨') + '</button></div></article>';
      }).join('') + '</div>'
      : '<div class="genio-vazio">' + DECOR.lampada + '<b>A lâmpada está brilhando…</b>Nenhum desejo ainda. Comece pequeno: um sorvete? Um passeio? Um cafuné de meia hora?</div>') +
      '</section>';
  }

  /* ---------- MAIS (celular) e AJUSTES ---------- */
  function telaMais() {
    function l(r, ic, t, s) { return '<a class="item" href="#/' + r + '" style="text-decoration:none">' + ic + '<div class="item__info"><div class="item__titulo">' + t + '</div><div class="item__meta">' + s + '</div></div></a>'; }
    return '<section class="pag">' + heroi(['img/lanternas.webp'], 'Tudo o que é seu, num lugar só.') + cabecalho('Mais', '') + '<div class="lista">' +
      l('vision', I_VISION, 'Vision Board 2027', 'O ano que vem de vocês' + (window.Vision ? ', em ' + Vision.sonhos.length + ' fotos' : '')) + l('ciclo', I_CICLO, 'Ciclo', 'O seu caderno, só seu') + l('semana', I.cal, 'Agenda semanal', 'Aulas, prazos e compromissos') + l('lista', I.coracao, 'Lista', (window.Lista ? Lista.total + ' coisas' : 'Coisas') + ' para fazer juntos') + l('genio', I.coracao, 'Gênio da Lâmpada', 'Seus pedidos pro Vi') + l('livros', I.livro, 'Livros', 'O que você está lendo') + l('listas', I.lista, 'Listas', 'Mercado, desejos, filmes…') +
      l('ajustes', I.zap, 'WhatsApp e ajustes', 'Lembretes, notas mínimas, backup') + '</div></section>';
  }

  function telaAjustes() {
    var c = Dados.estado.config;
    return '<section class="pag">' + heroi(['img/tulipas.webp'], 'Os detalhes também são cuidado.') + cabecalho('Ajustes', 'WhatsApp, faculdade e backup') +
      '<form class="form" id="form-ajustes" style="max-width:560px">' +
      '<h2 class="modal__titulo" style="margin-top:6px">Lembretes no WhatsApp</h2>' +
      '<div class="aviso">' + I.info + '<span><b>Agora:</b> os botões ' + I.zap + ' abrem o WhatsApp com a mensagem pronta. Sem número salvo aqui, você escolhe o contato na hora. <b>Próxima etapa:</b> envio automático no horário certo pela API oficial do WhatsApp (precisa de um número dedicado e do servidor, ver FLUXO.md).</span></div>' +
      campoHtml({ k: 'whatsapp', r: 'Seu WhatsApp, para os lembretes (opcional, com DDD)', ph: '48 99999-9999' }, c.whatsapp) +
      campoHtml({ k: 'emailVi', r: 'E-mail do Vi, para os pedidos do Gênio da Lâmpada', ph: 'nome@gmail.com' }, c.emailVi) +
      campoHtml({ k: 'whatsappVi', r: 'WhatsApp do Vi (opcional)', ph: '48 99999-9999' }, c.whatsappVi) +
      '<h2 class="modal__titulo" style="margin-top:10px">Google Agenda</h2>' +
      '<div class="aviso">' + I.info + '<span>Configuração única (feita pelo Vi): crie um “ID do cliente OAuth” do tipo Aplicativo da Web no Google Cloud, com a API Google Calendar ativada e este endereço em “Origens JavaScript autorizadas”. Passo a passo no FLUXO.md.</span></div>' +
      campoHtml({ k: 'googleClientId', r: 'ID do cliente Google (termina em .apps.googleusercontent.com)', ph: '1234…apps.googleusercontent.com' }, c.googleClientId) +
      '<h2 class="modal__titulo" style="margin-top:10px">Faculdade</h2>' +
      '<div class="form__par">' + campoHtml({ k: 'mediaMinima', r: 'Média mínima', t: 'nota' }, c.mediaMinima) + campoHtml({ k: 'freqMinima', r: 'Frequência mínima (%)', t: 'number' }, c.freqMinima) + '</div>' +
      '<div class="form__acoes"><span></span><button class="btn btn--cheio" type="submit">Salvar ajustes</button></div></form>' +
      '<div style="max-width:560px;margin-top:22px"><h2 class="modal__titulo">Backup</h2><p class="pag__sub">Por enquanto tudo fica salvo neste aparelho. Faça um backup de vez em quando (o cofre vai junto, criptografado).</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn" type="button" data-acao="exportar">Baixar backup</button>' +
      '<label class="btn" style="cursor:pointer">Restaurar backup<input type="file" accept="application/json,.json" id="arquivo-backup" hidden/></label></div></div></section>';
  }

  /* =========================================================
     ROTEADOR
     ========================================================= */
  var I_NOS = ico('<path d="M4 5h13v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"/><path d="M17 9h3v10a2 2 0 0 1-2 2M7.5 9h6M7.5 13h6M7.5 17h3"/>');
  var I_LAMP = ico('<path d="M3 15c3 0 5-2 8-2h6c2 0 3-2 5-4M11 13c0-2 1-3.5 2.5-3.5S16 11 16 13"/><path d="M8 19h10"/>');
  var I_VISION = ico('<path d="M3.5 3.5h9v11h-9ZM12.5 3.5h8v6h-8ZM12.5 9.5h8v11h-8ZM3.5 14.5h9v6h-9Z"/>');
  var I_CICLO = ico('<path d="M12 3.2a8.8 8.8 0 1 0 8.8 8.8"/><path d="M16.4 4.4a8.8 8.8 0 0 1 3.2 3.2"/><path d="M12 8.2c1.7 2.1 2.6 3.5 2.6 4.8a2.6 2.6 0 0 1-5.2 0c0-1.3.9-2.7 2.6-4.8Z"/>');
  var NAV = [['', 'Início', I.casa], ['faculdade', 'Faculdade', I.cap], ['semana', 'Semana', I.cal], ['tarefas', 'Tarefas', I.check], ['livros', 'Livros', I.livro], ['devocional', 'Devocional', I.coracao], ['listas', 'Listas', I.lista], ['genio', 'Gênio', I_LAMP], ['nos', 'Nós', I_NOS], ['ciclo', 'Ciclo', I_CICLO], ['lista', 'Lista', I.lista], ['vision', 'Vision Board', I_VISION]];
  var ABAS_CEL = [['', 'Início', I.casa], ['faculdade', 'Facul', I.cap], ['tarefas', 'Tarefas', I.check], ['devocional', 'Devoção', I.coracao], ['nos', 'Nós', I_NOS], ['mais', 'Mais', I.pontos]];

  function rota(semRolar) {
    var login = $('#login'), painel = $('#painel');
    if (!logado()) { painel.hidden = true; login.hidden = false; $('#abas').hidden = true; document.title = 'Nick · Entrar'; return; }
    login.hidden = true; painel.hidden = false; $('#abas').hidden = false;
    if (window.DivaMovimento) DivaMovimento.desligar();
    if (window.Vision) Vision.sair();
    if (window.Ciclo) Ciclo.sair();
    var partes = location.hash.replace(/^#\/?/, '').split('/'), r = partes[0] || '';
    if (r.indexOf('faculdade') !== 0 && r !== 'faculdade') fecharCofre();
    if (partes[1] !== 'senhas') fecharCofre();
    var telas = { '': telaInicio, faculdade: function () { return telaFaculdade(partes[1]); }, semana: telaSemana, tarefas: telaTarefas, livros: telaLivros, devocional: function () { return telaDevocional(partes[1], partes[2]); }, listas: telaListas, genio: telaGenio, nos: telaNos, lista: telaLista, vision: telaVision, ciclo: function () { return Ciclo.render(mundoCiclo(semRolar === true), partes[1]); }, diva: function () { return window.Diva ? Diva.render() : ''; }, mais: telaMais, ajustes: telaAjustes };
    var c = $('#conteudo');
    c.classList.toggle('sem-entrada', semRolar === true || emTransicao);
    if (semRolar !== true) fecharModal();
    c.innerHTML = (telas[r] || telaInicio)();
    Diario.preencher(c);
    $('#nav').innerHTML = NAV.map(function (n) { return '<a href="#/' + n[0] + '" class="' + (n[0] === r ? 'ativo' : '') + '">' + n[1] + '</a>'; }).join('');
    $('#abas').innerHTML = ABAS_CEL.map(function (n) {
      var ativo = n[0] === r || (n[0] === 'faculdade' && r === 'diva') || (n[0] === 'mais' && ['semana', 'livros', 'listas', 'genio', 'ajustes', 'mais', 'lista', 'vision', 'ciclo'].indexOf(r) >= 0);
      return '<a href="#/' + n[0] + '" class="' + (ativo ? 'ativo' : '') + '">' + n[2] + '<span>' + n[1] + '</span></a>';
    }).join('');
    document.title = 'Nick · ' + ((NAV.filter(function (n) { return n[0] === r; })[0] || [0, 'Início'])[1]);
    document.body.dataset.pagina = r === 'vision' && !window.Vision ? 'porta' : r || 'inicio'; // o quadro escurece a página; a porta com senha, não
    if (r === 'diva') document.title = 'Nick · A Era da Dra. Nicolly';
    if (r === 'diva' && window.Diva) Diva.iniciar($('#conteudo .diva'));
    if (r === 'ciclo') Ciclo.iniciar($('#conteudo .cc'), mundoCiclo(semRolar === true));
    if (r === 'vision' && window.Vision) Vision.iniciar($('#conteudo .vb'), mundoVision(semRolar === true));
    if (r === 'diva' && window.DivaMovimento) DivaMovimento.ligar($('#conteudo .diva'), semRolar === true);
    if (semRolar !== true) window.scrollTo(0, 0);
  }

  /* =========================================================
     EVENTOS
     ========================================================= */
  document.addEventListener('click', async function (ev) {
    var t = ev.target, alvo;
    if ((alvo = t.closest('.login__selo'))) { alvo.classList.toggle('ativo'); return; }
    if ((alvo = t.closest('[data-diario-ver]'))) { Diario.verSenha(alvo); return; }
    if (window.Diva && t.closest('.diva')) {
      var rd = Diva.clique(t);
      if (rd === 'redesenhar') { rota(true); Diva.iniciar($('#conteudo .diva')); return; }
      if (rd) return;
    }
    if ((alvo = t.closest('[data-selo]'))) {
      ev.preventDefault();
      var destino = alvo.getAttribute('href');
      if (location.hash === destino) return;
      if (podeTransicao()) { seloTocado = alvo.querySelector('.selo__arte img'); location.hash = destino; return; }
      if (semMovimento.matches) { location.hash = destino; return; }
      alvo.classList.add('abrindo');
      setTimeout(function () { location.hash = destino; }, 520);
      return;
    }
    if ((alvo = t.closest('[data-acao]'))) {
      var a = alvo.dataset.acao;
      if (a === 'tema') alternarTema();
      else if (a === 'sair') sair();
      else if (a === 'trancar-diario') { Diario.trancar(); rota(); toast('Diário trancado neste aparelho'); }
      else if (a === 'fechar-modal') fecharModal();
      else if (a === 'whats-resumo') abrirWhats(resumoDoDia());
      else if (a === 'trancar') { fecharCofre(); rota(true); }
      else if (a === 'novo-acesso') editarAcesso(null);
      else if (a === 'colar-boletim') colarBoletim();
      else if (a === 'nova-lista') modal('Nova lista', '<form class="form" id="form-lista"><label class="campo"><span class="campo__rotulo">Nome da lista</span><input name="nome" required placeholder="Ex.: Mercado"/></label><div class="form__acoes"><span></span><button class="btn btn--cheio" type="submit">Criar</button></div></form>');
      else if (a === 'exportar') exportar();
      else if (a === 'importar-devo') importarDevocional();
      else if (a === 'conectar-agenda') conectarAgenda();
      else if (a === 'google-entrar') entrarGoogle();
      else if (a === 'exportar-ics') exportarIcs();
      else if (a === 'google-desligar') {
        Dados.estado.eventos = Dados.lista('eventos').filter(function (e) { return e.fonte !== 'google'; }); googleToken = null;
        if (window.google && google.accounts && google.accounts.oauth2 && Dados.estado.config.googleSinc) { try { google.accounts.oauth2.revoke(''); } catch (e) {} }
        Dados.salvar(); fecharModal(); toast('Google desconectado'); rota(true);
      }
      return;
    }
    if (t.classList && t.classList.contains('modal')) { fecharModal(); return; }
    if ((alvo = t.closest('[data-novo]'))) { editar(alvo.dataset.novo, null, alvo.dataset.data ? { data: alvo.dataset.data } : (alvo.dataset.novo === 'devocionais' ? { data: hoje() } : alvo.dataset.novo === 'livros' ? { status: 'Lendo' } : null)); return; }
    if ((alvo = t.closest('[data-apagar]'))) {
      var pa = alvo.dataset.apagar.split(':');
      if (pa[0] !== 'tarefas' && !confirm('Apagar mesmo?')) return;
      Dados.apagar(pa[0], pa[1]); fecharModal(); rota(true); return;
    }
    if ((alvo = t.closest('[data-whats-prazo]'))) {
      var p = Dados.pegar('prazos', alvo.dataset.whatsPrazo);
      abrirWhats('⏰ Lembrete: ' + p.titulo + (p.disciplina ? ' (' + p.disciplina + ')' : '') + ' — ' + quando(p.data) + ', ' + dataBonita(p.data) + (p.hora ? ' às ' + p.hora : '') + '.');
      return;
    }
    if ((alvo = t.closest('[data-desejo-email]'))) {
      var de = Dados.pegar('desejos', alvo.dataset.desejoEmail);
      de.enviado = new Date().toISOString(); de.canal = 'email'; Dados.gravar('desejos', de);
      enviarEmailVi(de); setTimeout(function () { rota(true); }, 300); return;
    }
    if ((alvo = t.closest('[data-desejo-enviar]'))) {
      var dz = Dados.pegar('desejos', alvo.dataset.desejoEnviar);
      dz.enviado = new Date().toISOString(); dz.canal = 'whatsapp'; Dados.gravar('desejos', dz);
      abrirWhatsVi('🪔 ' + textoDesejo(dz));
      rota(true); return;
    }
    if ((alvo = t.closest('[data-desejo-ok]'))) {
      var dk = Dados.pegar('desejos', alvo.dataset.desejoOk);
      dk.concedido = dk.concedido ? null : new Date().toISOString(); Dados.gravar('desejos', dk);
      if (dk.concedido) toast('Desejo concedido ✨'); rota(true); return;
    }
    if ((alvo = t.closest('[data-devo-lido]'))) {
      var idl = alvo.dataset.devoLido, lidos = Dados.lista('lidos');
      Dados.estado.lidos = lidos.indexOf(idl) >= 0 ? lidos.filter(function (x) { return x !== idl; }) : lidos.concat([idl]);
      Dados.salvar(); toast(Dados.estado.lidos.indexOf(idl) >= 0 ? 'Marcado como lido 🤍' : 'Desmarcado'); rota(true); return;
    }
    if ((alvo = t.closest('[data-devo-meu]'))) {
      var base = acharLeitura(alvo.dataset.devoMeu), m = /^(.+?)\s+(\d+)(?:[.:](.+))?$/.exec((base && base.leitura) || '');
      editar('devocionais', null, { data: hoje(), titulo: base ? base.titulo : '', livro: m ? m[1] : '', capitulo: m ? m[2] : '', versiculo: m && m[3] ? m[3] : '' });
      return;
    }
    if ((alvo = t.closest('[data-devo-apagar]'))) {
      if (!confirm('Apagar este devocional importado?')) return;
      Dados.apagar('biblioteca', alvo.dataset.devoApagar); location.hash = '#/devocional'; return;
    }
    if ((alvo = t.closest('[data-semana]'))) { var n = +alvo.dataset.semana; semanaRef = n === 0 ? null : somaDias(semanaRef || inicioSemana(hoje()), n); rota(true); return; }
    if ((alvo = t.closest('[data-dia]'))) { var nd = +alvo.dataset.dia; diaTarefas = nd === 0 ? null : somaDias(diaTarefas || hoje(), nd); rota(true); return; }
    if ((alvo = t.closest('[data-trazer]'))) { var tr = Dados.pegar('tarefas', alvo.dataset.trazer); tr.data = hoje(); Dados.gravar('tarefas', tr); rota(true); return; }
    if ((alvo = t.closest('[data-historico]'))) { verHistorico(alvo.dataset.historico); return; }
    if ((alvo = t.closest('[data-editar-btn]'))) { var eb = alvo.dataset.editarBtn.split(':'); editar(eb[0], eb[1]); return; }
    if ((alvo = t.closest('[data-apagar-leitura]'))) {
      var al = alvo.dataset.apagarLeitura.split(':'), lv = Dados.pegar('livros', al[0]);
      lv.historico = (lv.historico || []).filter(function (h) { return h.id !== al[1]; }); Dados.gravar('livros', lv); verHistorico(lv.id); rota(true); return;
    }
    if ((alvo = t.closest('[data-lista-item]'))) {
      var ln = alvo.dataset.listaItem, lf = Dados.estado.listaNos || (Dados.estado.listaNos = {});
      if (lf[ln]) delete lf[ln]; else lf[ln] = hoje();
      Dados.salvar(); if (lf[ln]) toast('Item ' + ln + ' feito 🤍'); rota(true); return;
    }
    if ((alvo = t.closest('[data-apagar-lista]'))) { if (confirm('Apagar a lista inteira?')) { Dados.apagar('listas', alvo.dataset.apagarLista); rota(true); } return; }
    if ((alvo = t.closest('[data-tirar-item]'))) { var ti = alvo.dataset.tirarItem.split(':'), li = Dados.pegar('listas', ti[0]); li.itens.splice(+ti[1], 1); Dados.gravar('listas', li); rota(true); return; }
    // cofre
    if ((alvo = t.closest('[data-ver-senha]'))) {
      var i = +alvo.dataset.verSenha, span = $('[data-senha-txt="' + i + '"]');
      span.textContent = span.textContent.indexOf('•') === 0 ? (sessaoCofre.itens[i].senha || '(sem senha)') : '••••••••'; mexeuNoCofre(); return;
    }
    if ((alvo = t.closest('[data-copiar-senha]'))) {
      try { await navigator.clipboard.writeText(sessaoCofre.itens[+alvo.dataset.copiarSenha].senha || ''); toast('Senha copiada'); } catch (e) { toast('Não deu para copiar'); }
      mexeuNoCofre(); return;
    }
    if ((alvo = t.closest('[data-editar-acesso]'))) { editarAcesso(+alvo.dataset.editarAcesso); return; }
    if ((alvo = t.closest('[data-apagar-acesso]'))) {
      if (!confirm('Apagar este acesso?')) return;
      sessaoCofre.itens.splice(+alvo.dataset.apagarAcesso, 1); await gravarCofre(); fecharModal(); rota(true); return;
    }
    // não abrir edição ao clicar em botões/links/checkbox
    if (t.closest('a, button, input, label, form, select, textarea')) return;
    if ((alvo = t.closest('[data-editar]'))) { var ed = alvo.dataset.editar.split(':'); editar(ed[0], ed[1]); return; }
    if ((alvo = t.closest('.cartao[data-rota]'))) location.hash = '#/' + alvo.dataset.rota;
  });

  document.addEventListener('change', async function (ev) {
    var t = ev.target;
    if (window.Diva && t.closest && t.closest('.diva') && Diva.mudou(t)) { setTimeout(function () { rota(true); Diva.iniciar($('#conteudo .diva')); }, 250); return; }
    if (t.dataset.tarefa) { var x = Dados.pegar('tarefas', t.dataset.tarefa); x.feita = t.checked; Dados.gravar('tarefas', x); if (t.checked) toast('Feito! 🤍'); rota(true); }
    else if (t.dataset.prazo) { var p = Dados.pegar('prazos', t.dataset.prazo); p.feito = t.checked; Dados.gravar('prazos', p); rota(true); }
    else if (t.dataset.itemLista) { var il = t.dataset.itemLista.split(':'), l = Dados.pegar('listas', il[0]); l.itens[+il[1]].feito = t.checked; Dados.gravar('listas', l); rota(true); }
    else if (t.id === 'arquivo-ics' && t.files[0]) {
      var eventos = ICS.ler(await t.files[0].text()), novos = 0, ja = {};
      Dados.lista('prazos').forEach(function (p) { if (p.uid) ja[p.uid] = p; });
      eventos.forEach(function (e) {
        var antigo = ja[e.uid];
        var item = Object.assign(antigo || { tipo: /prova|avalia/i.test(e.titulo) ? 'Prova' : 'Entrega' }, { uid: e.uid, titulo: e.titulo, data: e.data, hora: e.hora, notas: e.descricao, fonte: 'portal', disciplina: (antigo && antigo.disciplina) || e.categoria || '' });
        if (!antigo) novos++;
        Dados.gravar('prazos', item);
      });
      toast(eventos.length ? novos + ' prazo(s) novo(s), ' + (eventos.length - novos) + ' atualizado(s)' : 'Nenhum evento encontrado no arquivo');
      t.value = ''; location.hash = '#/faculdade/prazos';
    }
    else if (t.id === 'arquivo-ics-semana' && t.files[0]) {
      var evs = ICS.ler(await t.files[0].text()), ja2 = {}, n2 = 0;
      Dados.lista('eventos').forEach(function (e) { if (e.uid) ja2[e.uid] = e; });
      evs.forEach(function (e) {
        var item = Object.assign(ja2[e.uid] || { cor: 'rosa' }, { uid: e.uid, titulo: e.titulo, data: e.data, inicio: e.hora, local: e.local, notas: e.descricao, fonte: 'ics' });
        if (!ja2[e.uid]) n2++; Dados.gravar('eventos', item);
      });
      fecharModal(); toast(evs.length ? n2 + ' compromisso(s) novo(s) na Semana' : 'Nenhum evento no arquivo'); location.hash = '#/semana'; rota(true);
    }
    else if (t.id === 'arquivo-devo' && t.files[0]) {
      var txt = await t.files[0].text(), form = $('#form-importar-devo');
      var primeira = (txt.split('\n').filter(function (l) { return l.trim(); })[0] || '').replace(/^#+\s*/, '').trim();
      if (!form.titulo.value) form.titulo.value = primeira.slice(0, 120) || t.files[0].name.replace(/\.[^.]+$/, '');
      form.texto.value = txt; toast('Texto carregado');
    }
    else if (t.id === 'arquivo-backup' && t.files[0]) {
      try {
        var dados = JSON.parse(await t.files[0].text());
        if (!dados || typeof dados !== 'object' || !dados.config) throw new Error('arquivo inválido');
        if (!confirm('Restaurar o backup substitui o que está neste aparelho. Continuar?')) return;
        localStorage.setItem(CHAVE, JSON.stringify(dados)); Dados.carregar(); toast('Backup restaurado'); rota();
      } catch (e) { toast('Esse arquivo não é um backup do painel'); }
      t.value = '';
    }
  });

  document.addEventListener('submit', async function (ev) {
    var f = ev.target;
    ev.preventDefault();
    if (window.Diva && f.closest('.diva') && Diva.enviou(f)) { rota(true); Diva.iniciar($('#conteudo .diva')); return; }
    if (f.id === 'form-login') { entrar(); return; }
    if (f.id === 'form-diario') {
      if (!(await Diario.enviar(f))) return;
      if (!document.contains(f)) rota(true); // ela já foi para outra página enquanto abria
      else if (podeTransicao()) document.startViewTransition(function () { rota(); }).ready.catch(function () {});
      else rota();
      return;
    }
    if (f.dataset.form) { salvarForm(f); return; }
    if (f.id === 'form-tarefa') { Dados.gravar('tarefas', { texto: f.texto.value.trim(), data: diaTarefas || hoje(), feita: false }); rota(true); var i = $('#form-tarefa input'); if (i) i.focus(); return; }
    if (f.dataset.ler) {
      var l = Dados.pegar('livros', f.dataset.ler), p = progressoLivro(l), n = Math.min(Math.floor(+f.p.value), p.faltam);
      if (!(n > 0)) return;
      l.historico = (l.historico || []).concat([{ id: novoId(), data: new Date().toISOString(), paginas: n }]);
      if (progressoLivro(l).faltam === 0) { l.status = 'Lido'; toast('Livro terminado! 🎉'); } else toast('+' + n + ' páginas');
      Dados.gravar('livros', l); rota(true); return;
    }
    if (f.id === 'form-importar-devo') {
      var palavras = f.texto.value.trim().split(/\s+/).length;
      var capaSel = (f.querySelector('input[name="capa"]:checked') || {}).value || 'img/petalas.webp';
      var novo = Dados.gravar('biblioteca', { titulo: f.titulo.value.trim(), autor: f.autor.value.trim(), referencia: f.referencia.value.trim(), capa: capaSel, texto: f.texto.value.trim(), minutos: Math.max(1, Math.round(palavras / 200)) });
      fecharModal(); toast('Devocional importado'); location.hash = '#/devocional/ler/' + novo.id; return;
    }
    if (f.id === 'form-lista') { Dados.gravar('listas', { nome: f.nome.value.trim(), itens: [] }); fecharModal(); rota(true); return; }
    if (f.dataset.addLista) { var li = Dados.pegar('listas', f.dataset.addLista); li.itens.push({ texto: f.t.value.trim(), feito: false }); Dados.gravar('listas', li); rota(true); var c = $('[data-add-lista="' + li.id + '"] input'); if (c) c.focus(); return; }
    if (f.id === 'form-ajustes') {
      var cfg = Dados.estado.config;
      cfg.whatsapp = f.whatsapp.value.trim(); cfg.whatsappVi = f.whatsappVi.value.trim(); cfg.emailVi = f.emailVi.value.trim(); cfg.googleClientId = f.googleClientId.value.trim(); cfg.mediaMinima = numero(f.mediaMinima.value) || 7; cfg.freqMinima = numero(f.freqMinima.value) || 75;
      Dados.salvar(); toast('Ajustes salvos'); return;
    }
    if (f.id === 'form-link-ics') {
      var link = f.link.value.trim().replace(/^webcal:\/\//i, 'https://');
      Dados.estado.config.linksIcs = Dados.estado.config.linksIcs.filter(function (x) { return x !== link; }).concat([link]);
      Dados.salvar(); toast('Link guardado'); rota(true); return;
    }
    if (f.id === 'form-colar-boletim') {
      var linhas = f.t.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean), cont = 0;
      linhas.forEach(function (s) {
        var cols = s.split(/\t|;/).map(function (x) { return x.trim(); });
        if (!cols[0]) return;
        var notas = cols.slice(1).map(numero).filter(function (x) { return x !== null; });
        var d = Dados.lista('disciplinas').filter(function (x) { return x.nome.toLowerCase() === cols[0].toLowerCase(); })[0] || { nome: cols[0] };
        ['n1', 'n2', 'n3', 'n4'].forEach(function (k, i) { if (notas[i] !== undefined) d[k] = String(notas[i]); });
        Dados.gravar('disciplinas', d); cont++;
      });
      fecharModal(); toast(cont + ' disciplina(s) importada(s)'); location.hash = '#/faculdade/boletim'; rota(true); return;
    }
    // cofre
    try {
      if (f.id === 'form-cofre-criar') {
        if (f.s1.value !== f.s2.value) { toast('As senhas não são iguais'); return; }
        toast('Criando cofre…');
        var r = await Cofre.criar(f.s1.value); Dados.estado.cofre = r.pacote; Dados.salvar(); sessaoCofre = r.sessao; rota(true); return;
      }
      if (f.id === 'form-cofre-abrir') {
        try { sessaoCofre = await Cofre.abrir(f.s.value, Dados.estado.cofre); rota(true); } catch (e) { toast('Senha-mestra incorreta'); }
        return;
      }
      if (f.id === 'form-acesso') {
        var item = { servico: f.servico.value.trim(), usuario: f.usuario.value.trim(), senha: f.senha.value, url: f.url.value.trim(), notas: f.notas.value.trim() };
        if (f.dataset.i === '') sessaoCofre.itens.push(item); else sessaoCofre.itens[+f.dataset.i] = item;
        await gravarCofre(); fecharModal(); rota(true); toast('Acesso salvo no cofre'); return;
      }
    } catch (e) { toast('Erro no cofre: ' + e.message); }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') { fecharModal(); return; }
    if (ev.key === 'Enter' && ev.target.matches && ev.target.matches('.cartao[data-rota]')) location.hash = '#/' + ev.target.dataset.rota;
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden && sessaoCofre) { fecharCofre(); if (location.hash.indexOf('senhas') >= 0) rota(true); } });

  function exportar() {
    var blob = new Blob([JSON.stringify(Dados.estado, null, 2)], { type: 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'painel-nick-backup-' + hoje() + '.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  /* =========================================================
     TRANSIÇÃO ENTRE PÁGINAS (View Transitions, nativo do navegador)
     Toda troca de página dissolve suave; ao tocar num selo, a foto dele
     sai do papel, cresce e vira a capa da página que abre.
     Sem suporte (iPhone antes do iOS 18) ou com "reduzir movimento": troca na hora, como antes.
     ========================================================= */
  function esperaImagem(img, ms) {
    if (!img || (img.complete && img.naturalWidth)) return Promise.resolve();
    var carregou = img.decode ? img.decode().catch(function () {}) : new Promise(function (r) { img.addEventListener('load', r); img.addEventListener('error', r); });
    return Promise.race([carregou, new Promise(function (r) { setTimeout(r, ms); })]);
  }
  // onde a foto do selo pode pousar, em ordem: capa da página, a mesma foto, a primeira foto da tela
  function capasDaPagina(src) {
    var c = $('#conteudo'), fotos = $$('img', c);
    return [$('.pag-faixa', c), $('.diva-capa__foto', c), $('.genio-imagem', c), $('.vb-peca--heroi', c)]
      .concat(fotos.filter(function (i) { return src && i.getAttribute('src') === src; }), fotos.slice(0, 3))
      .filter(Boolean);
  }
  function navegar() {
    var origem = seloTocado; seloTocado = null;
    // nada de nome antigo sobrando: duas "capas" ao mesmo tempo cancelam a animação
    $$('[style*="view-transition-name"]').forEach(function (el) { el.style.viewTransitionName = ''; });
    if (!podeTransicao() || !logado()) { rota(); return; }
    if (origem && document.contains(origem) && origem.naturalWidth) origem.style.viewTransitionName = 'capa'; else origem = null;
    var alvo = null, mexidos = [], encerrada = false;
    var t = document.startViewTransition(function () {
      emTransicao = !!origem; rota(); emTransicao = false;
      if (!origem) return;
      var cands = capasDaPagina(origem.getAttribute('src')), prazo = Date.now() + 450;
      return (function tenta(i) {
        var el = cands[i];
        if (!el) return;
        if (el.classList.contains('revela')) { el.style.transition = 'none'; el.classList.add('visivel'); mexidos.push(el); }
        return esperaImagem(el.tagName === 'IMG' ? el : el.querySelector('img'), Math.max(0, prazo - Date.now())).then(function () {
          if (encerrada) return; // a transição já acabou (foi cancelada): não deixa nome pendurado
          var r = el.getBoundingClientRect();
          // só pousa onde dá para ver: voar para fora da tela fica feio
          if (r.height > 24 && r.bottom > 0 && r.top < window.innerHeight * 0.85) { alvo = el; el.style.viewTransitionName = 'capa'; return; }
          return tenta(i + 1);
        });
      })(0);
    });
    function limpar() {
      encerrada = true;
      if (alvo) alvo.style.viewTransitionName = '';
      mexidos.forEach(function (el) { el.style.transition = ''; });
    }
    t.ready.catch(function () {}); // tocar rápido em outra página cancela a anterior: normal, não é erro
    t.finished.then(limpar, limpar);
  }
  window.addEventListener('hashchange', navegar);
  ['pointerdown', 'mouseover'].forEach(function (tipo) {
    document.addEventListener(tipo, function (ev) {
      if (window.DivaMovimento && ev.target.closest && ev.target.closest('a[href="#/diva"]')) DivaMovimento.preparar().catch(function () {});
    }, { passive: true });
  });

  // imagem do topo das páginas: dissolve e afunda levemente conforme rola
  var pedidoRolagem = 0;
  function aoRolar() {
    pedidoRolagem = 0;
    var f = $('#conteudo .pag-faixa');
    if (!f) return;
    var alt = f.offsetHeight || 1;
    f.style.setProperty('--r', Math.min(1, Math.max(0, window.scrollY / (alt * 0.85))).toFixed(3));
  }
  window.addEventListener('scroll', function () { if (!pedidoRolagem) pedidoRolagem = requestAnimationFrame(aoRolar); }, { passive: true });
  window.addEventListener('hashchange', function () { setTimeout(aoRolar, 30); });
  // vira o dia sozinho se o painel ficar aberto
  var diaAberto = hoje();
  setInterval(function () { if (hoje() !== diaAberto) { diaAberto = hoje(); diaTarefas = null; semanaRef = null; if (!$('.modal')) rota(true); } }, 60000);

  Dados.carregar();
  rota();
  // aparelho que já abriu o Diário: o jornal abre sozinho e as fotos voltam para os selos
  Diario.iniciar().then(function (r) {
    if (!r) return;
    var p = location.hash.replace(/^#\/?/, '').split('/')[0];
    if (r !== 'aberta' || ['nos', 'lista', 'vision', 'mais'].indexOf(p) >= 0) rota(true);
    else Diario.preencher($('#conteudo'));
  });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () {});
})();
