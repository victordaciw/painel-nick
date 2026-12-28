/*
 * Aba "Ciclo": as contas (sem nada de tela, para dar para testar)
 *
 * De onde sai a previsão:
 *  - tamanho do ciclo: média dos últimos seis, com mais peso para os recentes (sem ciclo completo, vale o que ela informou, ou 28);
 *  - margem: o quanto os ciclos dela variam (mínimo de 1 dia, máximo de 5);
 *  - ovulação: 14 dias antes da próxima menstruação, porque a segunda metade é a que menos varia;
 *  - dias férteis: os 5 antes da ovulação, o dia dela e o seguinte;
 *  - TPM: os últimos dias do ciclo. Quantos? O que ela fixou, ou o que as anotações mostram, ou 5.
 *
 * Tudo fica só no aparelho (Dados.estado.ciclo). Este arquivo não guarda nenhuma data de ninguém.
 */
window.CicloMotor = (function () {
  'use strict';
  var T = window.CicloTextos;
  var DIA0 = '2020-01-01';
  var FASES = ['menstrual', 'folicular', 'ovulacao', 'lutea'];
  var OBJETIVOS = ['acompanhar', 'engravidar', 'gravidez', 'perimenopausa'];
  var SINTOMAS = {};
  T.CATEGORIAS.forEach(function (g) { g.itens.forEach(function (i) { SINTOMAS[i[0]] = [i[1], g.id]; }); });
  var SINAIS_TPM = T.HUMOR_TPM.concat(T.CORPO_TPM);

  /* ---------- datas: sempre AAAA-MM-DD, no fuso do aparelho ---------- */
  function dois(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate()); }
  function dt(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function mais(s, n) { var d = dt(s); d.setDate(d.getDate() + n); return iso(d); }
  function dif(a, b) { return Math.round((dt(b) - dt(a)) / 864e5); } // quantos dias de a até b
  function ehData(s) { return typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && iso(dt(s)) === s && s >= '2000-01-01' && s < '2100-01-01'; }
  function limita(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function inteiro(n, a, b, padrao) { n = Math.round(Number(n)); return isFinite(n) && n >= a && n <= b ? n : padrao; }

  /* ---------- o que fica guardado ---------- */
  function novo(papel) {
    return {
      v: 1, papel: papel === 'vi' ? 'vi' : 'ela',
      config: { ciclo: 28, duracao: 5, tpm: 0, objetivo: 'acompanhar', dum: '', off: ['pilula'], discreto: true, avisos: {} },
      regras: [], dias: {}, recados: {}, notas: [], missoes: {}, peri: {}
    };
  }
  function limpaDia(x) {
    if (!x || typeof x !== 'object') return null;
    var o = {}, tem = false;
    if (x.f >= 1 && x.f <= 4) { o.f = Math.round(x.f); tem = true; }
    if (Array.isArray(x.s)) {
      var s = x.s.filter(function (k, i, l) { return SINTOMAS[k] && l.indexOf(k) === i; });
      if (s.length) { o.s = s; tem = true; }
    }
    T.NUMEROS.forEach(function (n) {
      var v = Number(x[n.id]);
      if (x[n.id] != null && x[n.id] !== '' && isFinite(v) && v > 0 && v >= n.min && v <= n.max) { o[n.id] = Math.round(v * 10) / 10; tem = true; }
    });
    if (typeof x.n === 'string' && x.n.trim()) { o.n = x.n.slice(0, 2000); tem = true; }
    return tem ? o : null;
  }
  function limpaRegras(l) {
    var vistos = {};
    var r = (Array.isArray(l) ? l : []).filter(function (x) { return x && ehData(x.i) && !vistos[x.i] && (vistos[x.i] = 1); }).map(function (x) {
      var o = { i: x.i, f: ehData(x.f) && x.f >= x.i && dif(x.i, x.f) <= 30 ? x.f : '' };
      if (x.e) o.e = 1;
      return o;
    }).sort(function (a, b) { return a.i < b.i ? -1 : 1; });
    // uma menstruação não passa por cima da outra
    return r.filter(function (x, k) {
      var a = r[k - 1];
      if (a && a.f && x.i <= a.f) { if (x.f && x.f > a.f) a.f = x.f; return false; }
      return true;
    });
  }
  // recebe o que estiver salvo (ou colado) e devolve sempre algo inteiro
  function arruma(x) {
    if (!x || typeof x !== 'object') return null;
    var c = novo(x.papel), g = x.config || {}, k;
    c.config.ciclo = inteiro(g.ciclo, 15, 60, 28);
    c.config.duracao = inteiro(g.duracao, 1, 15, 5);
    c.config.tpm = inteiro(g.tpm, 0, 14, 0);
    c.config.objetivo = OBJETIVOS.indexOf(g.objetivo) >= 0 ? g.objetivo : 'acompanhar';
    c.config.dum = ehData(g.dum) ? g.dum : '';
    if (Array.isArray(g.off)) c.config.off = g.off.filter(function (id) { return T.CATEGORIAS.some(function (q) { return q.id === id; }); });
    c.config.discreto = g.discreto !== false;
    if (g.avisos && typeof g.avisos === 'object') Object.keys(T.LEMBRETES).concat('vi').forEach(function (a) { if (g.avisos[a]) c.config.avisos[a] = 1; });
    c.regras = limpaRegras(x.regras);
    if (x.dias && typeof x.dias === 'object') for (k in x.dias) if (ehData(k)) { var d = limpaDia(x.dias[k]); if (d) c.dias[k] = d; }
    if (x.recados) FASES.forEach(function (f) { if (typeof x.recados[f] === 'string' && x.recados[f].trim()) c.recados[f] = x.recados[f].slice(0, 600); });
    if (Array.isArray(x.notas)) c.notas = x.notas.filter(function (n) { return n && ehData(n.d) && typeof n.t === 'string' && n.t.trim(); }).map(function (n) { return { d: n.d, t: n.t.slice(0, 1000) }; });
    if (x.missoes) for (k in x.missoes) if (ehData(k) && x.missoes[k]) c.missoes[k] = 1;
    if (x.peri) for (k in x.peri) if (ehData(k) && Array.isArray(x.peri[k])) c.peri[k] = x.peri[k].filter(function (n) { return n >= 0 && n < T.PERI.length; });
    return c;
  }

  /* ---------- contas ---------- */
  function media(l) { return l.reduce(function (s, n) { return s + n; }, 0) / l.length; }
  function pesada(l) { var s = 0, p = 0; l.forEach(function (n, i) { s += n * (i + 1); p += i + 1; }); return s / p; }
  function desvio(l) { var m = media(l); return Math.sqrt(media(l.map(function (n) { return (n - m) * (n - m); }))); }

  // quantos dias antes da menstruação os sinais costumam começar (precisa de dois ciclos anotados)
  function tpmDasNotas(c, R) {
    var l = [];
    R.forEach(function (r) {
      var primeiro = 0, n = 0;
      for (var k = 1; k <= 10; k++) {
        var x = c.dias[mais(r.i, -k)];
        if (x && x.s && x.s.some(function (s) { return SINAIS_TPM.indexOf(s) >= 0; })) { n++; primeiro = k; }
      }
      if (n >= 2) l.push(primeiro);
    });
    if (l.length < 2) return 0;
    l.sort(function (a, b) { return a - b; });
    var q = l.length, m = q % 2 ? l[(q - 1) / 2] : Math.round((l[q / 2 - 1] + l[q / 2]) / 2);
    return limita(m, 3, 10);
  }

  function motor(c, hoje) {
    var cf = c.config, R = limpaRegras(c.regras).filter(function (r) { return r.i <= hoje; });
    var ciclos = R.map(function (r, k) {
      var prox = R[k + 1] ? R[k + 1].i : '';
      return { i: r.i, f: r.f, e: !!r.e, prox: prox, sangue: r.f ? dif(r.i, r.f) + 1 : 0, tam: prox ? dif(r.i, prox) : 0 };
    });
    // fora de 15 a 60 dias quase sempre é menstruação que não foi anotada: não entra na média
    var tams = ciclos.map(function (x) { return x.tam; }).filter(function (n) { return n >= 15 && n <= 60; });
    var sangues = ciclos.map(function (x) { return x.sangue; }).filter(function (n) { return n >= 1 && n <= 15; });
    var ult6 = tams.slice(-6), sangue6 = sangues.slice(-6);
    var M = {
      hoje: hoje, regras: R, ciclos: ciclos, tams: tams, sangues: sangues,
      media: ult6.length ? Math.round(pesada(ult6)) : cf.ciclo,
      dur: sangue6.length ? Math.round(media(sangue6)) : cf.duracao,
      margem: ult6.length >= 2 ? limita(Math.ceil(desvio(ult6)), 1, 5) : ult6.length ? 2 : 3,
      min: ult6.length ? Math.min.apply(null, ult6) : 0, max: ult6.length ? Math.max.apply(null, ult6) : 0
    };
    M.varia = M.max - M.min;
    M.tpmNotas = tpmDasNotas(c, R);
    M.tpm = cf.tpm || M.tpmNotas || 5;
    M.ult = R[R.length - 1] || null;
    M.pausa = cf.objetivo === 'gravidez';
    M.parado = !!M.ult && dif(M.ult.i, hoje) > 75;   // muito tempo sem anotar: melhor não inventar previsão
    M.tem = !!M.ult && !M.parado && !M.pausa;
    if (M.ult) {
      M.prevista = mais(M.ult.i, M.media);
      M.atraso = M.tem ? Math.max(0, dif(M.prevista, hoje)) : 0;
      M.proxima = M.atraso ? mais(hoje, 1) : M.prevista;
      M.de = mais(M.prevista, -M.margem); M.ate = mais(M.prevista, M.margem);
      M.aberta = !M.ult.f && dif(M.ult.i, hoje) <= 14;
    }

    // tudo o que se sabe (ou se prevê) sobre um dia
    M.dia = function (d) {
      var k = -1, i;
      for (i = 0; i < R.length; i++) if (R[i].i <= d) k = i;
      if (k < 0 || (k === R.length - 1 && !M.tem && d > (R[k].f || mais(R[k].i, M.dur - 1)))) return { d: d, fase: '', n: k < 0 ? 0 : dif(R[k].i, d) + 1 };
      var r = ciclos[k], ini = r.i, alvo = r.prox || M.prevista, previsto = false;
      if (!r.prox) {
        var inicio = M.proxima;
        while (d >= inicio) { ini = inicio; alvo = inicio = mais(inicio, M.media); previsto = true; }
      }
      var fim = previsto ? mais(ini, M.dur - 1) : (r.f || mais(ini, M.dur - 1));
      if (!previsto && r.prox && fim >= r.prox) fim = mais(r.prox, -1);
      var ov = mais(alvo, -14); if (ov <= fim) ov = mais(fim, 1);
      var tpmIni = mais(alvo, -M.tpm); if (tpmIni <= mais(ov, 1)) tpmIni = mais(ov, 2);
      var o = { d: d, ini: ini, fim: fim, alvo: alvo, ov: ov, tpmIni: tpmIni, tam: dif(ini, alvo), n: dif(ini, d) + 1, previsto: previsto, faltam: dif(d, alvo), faltaOv: dif(d, ov), tpm: false };
      o.fertil = d >= mais(ov, -5) && d <= mais(ov, 1);
      if (d <= fim) { o.fase = 'menstrual'; o.k = o.n - 1; o.incerto = !previsto && !r.f && d > hoje; }
      else if (d >= alvo) { o.fase = 'atraso'; o.k = dif(alvo, d); o.fertil = false; }
      else if (d < mais(ov, -1)) { o.fase = 'folicular'; o.k = dif(fim, d) - 1; }
      else if (d <= mais(ov, 1)) { o.fase = 'ovulacao'; o.k = Math.max(0, dif(mais(ov, -1), d)); }
      else {
        o.fase = 'lutea'; o.tpm = d >= tpmIni;
        o.k = o.tpm ? dif(tpmIni, d) : dif(mais(ov, 2), d);
      }
      return o;
    };
    // as próximas menstruações, dias férteis e TPM, já em datas
    M.proximas = function (quantas) {
      var l = [], ini = M.tem ? M.proxima : '';
      for (var n = 0; ini && n < quantas; n++) {
        var x = M.dia(mais(ini, -1));
        l.push({ i: ini, f: mais(ini, M.dur - 1), ov: x.ov, fertil: [mais(x.ov, -5), mais(x.ov, 1)], tpm: [x.tpmIni, mais(ini, -1)] });
        ini = mais(ini, M.media);
      }
      return l;
    };
    // quando o cuidado muda: [data, fase, é TPM?]
    M.mudancas = function (dias) {
      var l = [], antes = '';
      if (!M.tem) return l;
      for (var n = 0; n <= dias; n++) {
        var x = M.dia(mais(hoje, n)), k = x.fase === 'atraso' ? 'lutea+' : x.fase + (x.tpm ? '+' : '');
        if (k !== antes) { l.push({ d: x.d, fase: k.replace('+', ''), tpm: k.indexOf('+') > 0 }); antes = k; }
      }
      return l;
    };
    return M;
  }

  /* ---------- anotar ---------- */
  function daRegra(c, d) { // a menstruação que contém o dia
    return c.regras.filter(function (r) { return r.i <= d && (r.f ? d <= r.f : dif(r.i, d) < c.config.duracao); })[0] || null;
  }
  // devolve { ok } ou { perto: n } quando faz pouco tempo desde a última
  function comecar(c, d, forcar) {
    if (daRegra(c, d)) return { ja: true };
    var depois = c.regras.filter(function (r) { return r.i > d; })[0];
    if (depois && dif(d, depois.i) <= 7) { depois.i = d; delete depois.e; c.regras = limpaRegras(c.regras); return { ok: true, puxou: true }; }
    var antes = c.regras.filter(function (r) { return r.i < d; }).pop();
    if (antes && dif(antes.i, d) < 21 && !forcar) return { perto: dif(antes.i, d) };
    if (antes && !antes.f) antes.f = mais(antes.i, Math.min(c.config.duracao - 1, dif(antes.i, d) - 1));
    c.regras.push({ i: d, f: '' });
    c.regras = limpaRegras(c.regras);
    return { ok: true };
  }
  function terminar(c, d) {
    var r = c.regras.filter(function (x) { return x.i <= d; }).pop();
    if (!r || dif(r.i, d) > 30) return false;
    r.f = d; return true;
  }
  function diasMarcados(c, hoje, dur) {
    var s = {};
    c.regras.forEach(function (r) {
      var f = r.f || mais(r.i, (dur || c.config.duracao) - 1);
      for (var d = r.i; d <= f && d <= hoje; d = mais(d, 1)) s[d] = 1;
    });
    return s;
  }
  // dias tocados no calendário viram menstruações. Um dia em branco no meio não separa.
  function deDias(c, marcados) {
    var antigas = {}, l = [];
    c.regras.forEach(function (r) { antigas[r.i] = r; });
    Object.keys(marcados).filter(function (d) { return marcados[d]; }).sort().forEach(function (d) {
      var u = l[l.length - 1];
      if (u && dif(u.f, d) <= 2) u.f = d; else l.push({ i: d, f: d });
    });
    l.forEach(function (r) { if (antigas[r.i] && antigas[r.i].e) r.e = 1; });
    c.regras = limpaRegras(l);
  }

  /* ---------- código para levar de um aparelho a outro ----------
     só letras e os números de 2 a 7: não vira link nem itálico no WhatsApp */
  var ALF = 'abcdefghijklmnopqrstuvwxyz234567';
  function b32(b) {
    var s = '', v = 0, n = 0;
    for (var i = 0; i < b.length; i++) { v = (v << 8) | b[i]; n += 8; while (n >= 5) { s += ALF[(v >>> (n - 5)) & 31]; n -= 5; } v &= (1 << n) - 1; }
    return n ? s + ALF[(v << (5 - n)) & 31] : s;
  }
  function deB32(s) {
    var b = [], v = 0, n = 0;
    for (var i = 0; i < s.length; i++) { v = (v << 5) | ALF.indexOf(s[i]); n += 5; if (n >= 8) { b.push((v >>> (n - 8)) & 255); n -= 8; } v &= (1 << n) - 1; }
    return new Uint8Array(b);
  }
  function confere(s) { // pega letra trocada ou código cortado
    var h = 2166136261, r = '';
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    for (i = 0; i < 5; i++) { r += ALF[h & 31]; h >>>= 5; }
    return r;
  }
  // tipo: 'copia' (tudo, para outro aparelho da mesma pessoa) · 'fases' e 'dias' (dela para ele) · 'recados' (dele para ela)
  function gerar(c, tipo, hoje) {
    var o = { t: tipo }, m = motor(c, hoje);
    function off(s) { return dif(DIA0, s); }
    function dia(k, x, tudo) {
      var l = [off(k), x.f || 0, (x.s || []).join('')];
      if (tudo) { l.push(x.a || 0, x.h || 0, x.t || 0, x.p || 0); if (x.n) l.push(x.n); }
      while (l.length > 1 && !l[l.length - 1]) l.pop();
      return l;
    }
    if (tipo !== 'recados') {
      var dela = tipo !== 'copia', regras = tipo === 'fases' ? m.regras.slice(-1) : c.regras;
      o.p = dela ? 'vi' : c.papel;
      o.g = [dela ? m.media : c.config.ciclo, dela ? m.dur : c.config.duracao, dela ? m.tpm : c.config.tpm, OBJETIVOS.indexOf(c.config.objetivo), c.config.dum ? off(c.config.dum) : 0];
      o.r = regras.map(function (r) { return [off(r.i), r.f ? dif(r.i, r.f) + 1 : 0].concat(r.e ? [1] : []); });
      if (tipo === 'copia') o.d = Object.keys(c.dias).sort().map(function (k) { return dia(k, c.dias[k], true); });
      if (tipo === 'dias') o.d = Object.keys(c.dias).sort().filter(function (k) { return dif(k, hoje) <= 90 && (c.dias[k].f || c.dias[k].s); }).map(function (k) { return dia(k, c.dias[k], false); });
    }
    if (tipo === 'recados' || tipo === 'copia') o.m = FASES.map(function (f) { return c.recados[f] || ''; });
    if (tipo === 'copia' && c.notas.length) o.o = c.notas.map(function (n) { return [off(n.d), n.t]; });
    var corpo = b32(new TextEncoder().encode(JSON.stringify(o)));
    return 'ciclo1:' + corpo + ':' + confere(corpo);
  }
  function ler(texto) {
    var a = /ciclo1\s*:\s*([a-z2-7\s]+):\s*([a-z2-7]{5})/i.exec(String(texto || ''));
    if (!a) return { erro: /ciclo1/i.test(texto || '') ? 'cortado' : 'vazio' };
    var corpo = a[1].toLowerCase().replace(/\s+/g, ''), o;
    if (confere(corpo) !== a[2].toLowerCase()) return { erro: 'cortado' };
    try { o = JSON.parse(new TextDecoder().decode(deB32(corpo))); } catch (e) { return { erro: 'cortado' }; }
    function data(n) { return typeof n === 'number' && n > -9000 && n < 30000 ? mais(DIA0, Math.round(n)) : ''; }
    var tipo = ['copia', 'fases', 'dias', 'recados'].indexOf(o.t) >= 0 ? o.t : 'copia', g = o.g || [], x = { papel: o.p, config: { ciclo: g[0], duracao: g[1], tpm: g[2], objetivo: OBJETIVOS[g[3]], dum: g[4] ? data(g[4]) : '' }, regras: [], dias: {}, recados: {}, notas: [] };
    (o.r || []).slice(0, 600).forEach(function (r) { var i = data(r[0]); if (i) x.regras.push({ i: i, f: r[1] > 0 ? mais(i, r[1] - 1) : '', e: r[2] ? 1 : 0 }); });
    (o.d || []).slice(0, 4000).forEach(function (l) { var d = data(l[0]); if (d) x.dias[d] = { f: l[1], s: String(l[2] || '').match(/../g) || [], a: l[3], h: l[4], t: l[5], p: l[6], n: l[7] }; });
    (o.m || []).forEach(function (t, i) { if (FASES[i]) x.recados[FASES[i]] = t; });
    (o.o || []).slice(0, 500).forEach(function (n) { x.notas.push({ d: data(n[0]), t: n[1] }); });
    return { tipo: tipo, dados: arruma(x) };
  }

  /* ---------- lembretes: um arquivo de calendário ---------- */
  function icsTexto(t) { return String(t).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;'); }
  // e: { id, d, t (título), h ('21:00' ou vazio = dia todo), rep (dias seguidos), ano (todo ano) }
  function ics(eventos, agora) {
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Planner da Nick//Lembretes//PT-BR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    var carimbo = agora.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    eventos.forEach(function (e) {
      var d = e.d.replace(/-/g, '');
      L.push('BEGIN:VEVENT', 'UID:' + e.id + '@planner-nick', 'DTSTAMP:' + carimbo, 'SEQUENCE:' + Math.floor(agora.getTime() / 6e4), 'SUMMARY:' + icsTexto(e.t));
      if (e.h) { var h = e.h.replace(':', ''), f = e.h.slice(0, 3) + dois(limita(+e.h.slice(3) + 5, 0, 59)); L.push('DTSTART:' + d + 'T' + h + '00', 'DTEND:' + d + 'T' + f.replace(':', '') + '00'); }
      else L.push('DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + mais(e.d, 1).replace(/-/g, ''));
      if (e.rep) L.push('RRULE:FREQ=DAILY;COUNT=' + e.rep);
      if (e.ano) L.push('RRULE:FREQ=YEARLY');
      L.push('TRANSP:TRANSPARENT', 'CLASS:PRIVATE', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:' + (e.h ? 'PT0M' : 'PT9H'), 'DESCRIPTION:' + icsTexto(e.t), 'END:VALARM', 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.join('\r\n');
  }

  return {
    FASES: FASES, SINTOMAS: SINTOMAS, SINAIS_TPM: SINAIS_TPM,
    iso: iso, dt: dt, mais: mais, dif: dif, ehData: ehData, limita: limita, media: media,
    novo: novo, arruma: arruma, limpaDia: limpaDia, motor: motor, comecar: comecar, terminar: terminar, daRegra: daRegra, diasMarcados: diasMarcados, deDias: deDias,
    gerar: gerar, ler: ler, ics: ics
  };
})();
