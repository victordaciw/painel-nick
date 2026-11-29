/*
 * Leitor de calendário .ics (exportado do AVA: Moodle, Canvas, Blackboard/Ulife...)
 * Converte cada VEVENT em { uid, titulo, data 'AAAA-MM-DD', hora 'HH:MM', local, descricao }.
 */
window.ICS = (function () {
  'use strict';

  function desdobrar(texto) {
    // linhas que começam com espaço/tab continuam a anterior (RFC 5545)
    return texto.replace(/\r\n/g, '\n').replace(/\n[ \t]/g, '').split('\n');
  }

  function limpar(v) {
    return (v || '').replace(/\\n/gi, '\n').replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\\\/g, '\\').trim();
  }

  function dois(n) { return String(n).padStart(2, '0'); }

  function lerData(valor, params) {
    var m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec((valor || '').trim());
    if (!m) return null;
    if (!m[4] || /VALUE=DATE(?!-)/i.test(params || '')) return { data: m[1] + '-' + m[2] + '-' + m[3], hora: '' };
    var d;
    if (m[7]) d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)));
    else d = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)); // horário local/TZID: usa como está
    return { data: d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate()), hora: dois(d.getHours()) + ':' + dois(d.getMinutes()) };
  }

  function ler(texto) {
    var eventos = [], atual = null;
    desdobrar(texto).forEach(function (linha) {
      if (/^BEGIN:VEVENT/i.test(linha)) { atual = {}; return; }
      if (/^END:VEVENT/i.test(linha)) {
        if (atual && atual.inicio) {
          eventos.push({
            uid: atual.UID || (atual.SUMMARY + '|' + atual.inicio.data + atual.inicio.hora),
            titulo: limpar(atual.SUMMARY) || '(sem título)',
            data: atual.inicio.data,
            hora: atual.inicio.hora,
            local: limpar(atual.LOCATION),
            descricao: limpar(atual.DESCRIPTION).slice(0, 500),
            categoria: limpar(atual.CATEGORIES)
          });
        }
        atual = null; return;
      }
      if (!atual) return;
      var i = linha.indexOf(':');
      if (i < 0) return;
      var chave = linha.slice(0, i), valor = linha.slice(i + 1);
      var nome = chave.split(';')[0].toUpperCase(), params = chave.slice(nome.length);
      if (nome === 'DTSTART') atual.inicio = lerData(valor, params);
      else if (nome === 'DTEND' || nome === 'DUE') { if (!atual.inicio) atual.inicio = lerData(valor, params); }
      else atual[nome] = valor;
    });
    return eventos;
  }

  return { ler: ler };
})();
