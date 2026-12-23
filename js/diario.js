/*
 * O Diário de Nós com senha (abas Nós, Lista e Vision Board)
 *
 * Com a senha ligada, os textos e as fotos de vocês só existem no site cifrados
 * (AES-GCM 256): nos/edicao.json e nos/*.bin. A senha não esconde a página; sem ela
 * não há o que ler, nem baixando os arquivos.
 *
 * - A senha abre a chave do jornal (PBKDF2 · SHA-256 · 1 milhão de voltas).
 * - "Lembrar neste aparelho" guarda essa chave no navegador, de um jeito que não dá
 *   para copiá-la de lá. "Trancar neste aparelho" e "Sair" apagam.
 * - As fontes (nos.js, lista.js, vision.js e fotos) ficam em privado/, só no Mac, fora do git.
 *   Para mudar um texto ou uma foto: edite lá e rode  node scripts/diario.mjs
 *
 * Sem a senha ligada (js/nos.js, js/lista.js e js/vision.js no site), o jornal abre direto, como sempre.
 */
window.Diario = (function () {
  'use strict';

  var EDICAO = 'nos/edicao.json', MARCA = 'nick-diario';
  var semSenha = !!window.Nos;                       // os textos vieram abertos: nada a destrancar
  var enc = new TextEncoder(), dec = new TextDecoder();
  var edicao = null, buscando = null, chave = null, urls = {}, pedidos = {}, vez = 0, tentativas = 0, verificando = false, falhou = false;

  function deB64(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
  // maiúscula, acento e espaço a mais não atrapalham (a mesma conta é feita em scripts/diario.mjs)
  function normalizar(s) { return String(s).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); }

  /* ---------- a chave guardada neste aparelho (IndexedDB) ---------- */
  function banco(modo, fazer) {
    return new Promise(function (ok, erro) {
      var r = indexedDB.open('nick-diario', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('chaves'); };
      r.onerror = function () { erro(r.error); };
      r.onsuccess = function () {
        var db = r.result, t = db.transaction('chaves', modo), p = fazer(t.objectStore('chaves'));
        t.oncomplete = function () { db.close(); ok(p.result); };
        t.onerror = t.onabort = function () { db.close(); erro(t.error); };
      };
    });
  }
  function marcar(sim) { try { if (sim) localStorage.setItem(MARCA, '1'); else localStorage.removeItem(MARCA); } catch (e) { /* sem armazenamento */ } }
  function marcado() { try { return localStorage.getItem(MARCA) === '1'; } catch (e) { return false; } }
  function esquecer() { marcar(false); return banco('readwrite', function (s) { return s.delete('diario'); }).catch(function () {}); }

  /* ---------- abrir ---------- */
  function buscarEdicao() {
    if (edicao) return Promise.resolve(edicao);
    if (!buscando) {
      buscando = fetch(EDICAO, { cache: 'no-cache' }).then(function (r) {
        if (!r.ok) throw new Error('rede');
        return r.json();
      }).then(function (e) { edicao = e; return e; });
      buscando.catch(function () { buscando = null; });
    }
    return buscando;
  }
  // cada parte leva o próprio nome na conta: um arquivo não passa por outro
  function decifrar(k, iv, dados, nome) {
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv, additionalData: enc.encode(edicao.id + ':' + nome) }, k, dados);
  }
  function abrirTextos(k) {
    return decifrar(k, deB64(edicao.textos.iv), deB64(edicao.textos.dados), 'textos').then(function (claro) {
      JSON.parse(dec.decode(claro)).forEach(function (fonte) {
        var s = document.createElement('script');
        s.textContent = fonte;
        document.head.appendChild(s);
        s.remove();
      });
      if (!window.Nos || !window.Lista || !window.Vision) throw new Error('textos');
      chave = k;
    });
  }

  // ao abrir o painel: se este aparelho já tem a chave, o jornal abre sozinho
  function iniciar() {
    if (semSenha || !marcado()) return Promise.resolve('');
    verificando = true;
    return Promise.all([buscarEdicao(), banco('readonly', function (s) { return s.get('diario'); })]).then(function (r) {
      var guardada = r[1];
      if (!guardada || guardada.edicao !== edicao.id) return esquecer().then(function () { return 'esquecida'; }); // a senha mudou
      return abrirTextos(guardada.chave).then(function () { return 'aberta'; });
    }).catch(function () { falhou = true; return 'falhou'; }).then(function (r) { verificando = false; return r; });
  }

  function destrancar(senha, lembrar) {
    return buscarEdicao().then(function () {
      return crypto.subtle.importKey('raw', enc.encode(normalizar(senha)), 'PBKDF2', false, ['deriveKey']);
    }).then(function (base) {
      return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: deB64(edicao.senha.sal), iterations: edicao.senha.voltas },
        base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    }).then(function (daSenha) {
      return decifrar(daSenha, deB64(edicao.senha.iv), deB64(edicao.senha.chave), 'chave').catch(function () { throw new Error('senha'); });
    }).then(function (crua) {
      return crypto.subtle.importKey('raw', crua, 'AES-GCM', false, ['decrypt']);
    }).then(function (k) {
      return abrirTextos(k).then(function () {
        if (!lembrar) return esquecer();
        return banco('readwrite', function (s) { return s.put({ edicao: edicao.id, chave: k }, 'diario'); }).then(function () { marcar(true); }, function () {});
      });
    });
  }

  function trancar() {
    if (semSenha) return Promise.resolve();
    vez++; chave = null; tentativas = 0;
    Object.keys(urls).forEach(function (a) { URL.revokeObjectURL(urls[a]); });
    urls = {}; pedidos = {};
    if (window.Vision) window.Vision.sair();
    window.Nos = window.Lista = window.Vision = undefined;
    return esquecer();
  }

  /* ---------- fotos ---------- */
  function guarda(arq) { return !semSenha && /^img\/nos-/.test(arq || ''); }
  function lembrado() { return !!chave || (marcado() && !falhou); }
  // atributo da <img>: a foto já aberta, ou um recado para preencher() buscar
  function origem(arq) {
    if (!guarda(arq)) return 'src="' + arq + '"';
    return urls[arq] ? 'src="' + urls[arq] + '"' : 'data-diario="' + arq + '"';
  }
  function abrirFoto(arq) {
    if (urls[arq]) return Promise.resolve(urls[arq]);
    if (pedidos[arq]) return pedidos[arq];
    var f = edicao.fotos[arq], k = chave, minha = vez;
    pedidos[arq] = (f ? fetch(f.arquivo + '?h=' + f.h) : Promise.reject(new Error('sem foto'))).then(function (r) {
      if (!r.ok) throw new Error('rede');
      return r.arrayBuffer();
    }).then(function (b) {
      return decifrar(k, b.slice(0, 12), b.slice(12), arq);
    }).then(function (claro) {
      if (minha !== vez) throw new Error('trancado');
      urls[arq] = URL.createObjectURL(new Blob([claro], { type: f.tipo }));
      return urls[arq];
    });
    pedidos[arq].catch(function () { if (minha === vez) delete pedidos[arq]; });
    return pedidos[arq];
  }
  function preencher(raiz) {
    if (!chave || !raiz) return;
    raiz.querySelectorAll('img[data-diario]').forEach(function (img) {
      abrirFoto(img.dataset.diario).then(function (u) { img.src = u; img.removeAttribute('data-diario'); },
        function () { img.removeAttribute('data-diario'); if (img.onerror) img.onerror(); });
    });
  }

  /* ---------- a porta ---------- */
  var ERROS = [
    'A redação não reconheceu. Tenta de novo.',
    'Ainda não. Escapou alguma palavra?',
    'Esqueceu? Pergunta pro Vi, ele sabe.'
  ];
  function tela(qual) {
    var nome = { lista: 'Lista', vision: ' 2027' }[qual] || 'Nós';
    var data = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    var miolo = verificando
      ? '<p class="diario-espera" role="status">Buscando o jornal na porta…</p>'
      : '<section class="diario-porta">' +
          '<div class="diario-prosa" aria-hidden="true"><i></i><i class="foto"></i><i></i></div>' +
          '<form class="diario-cupom" id="form-diario" novalidate>' +
            '<span class="nos-selo">Lacrado</span>' +
            '<h2>Esta edição tem dona</h2>' +
            '<p>Aqui dentro tem foto, segredo e risada que não saem em jornal nenhum. Para abrir, a redação pede a senha que o Vi te contou.</p>' +
            '<label class="diario-campo" for="diario-senha">Senha da assinante</label>' +
            '<div class="diario-linha">' +
              '<input id="diario-senha" name="senha" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" aria-describedby="diario-erro" />' +
              '<button class="btn btn--peq btn--sem-beam" type="button" data-diario-ver aria-pressed="false">mostrar</button>' +
            '</div>' +
            '<p class="diario-erro" id="diario-erro" role="alert"></p>' +
            '<label class="diario-lembrar"><input type="checkbox" name="lembrar" checked /> Lembrar neste aparelho</label>' +
            '<button class="btn btn--cheio" type="submit">Abrir o jornal</button>' +
          '</form>' +
          '<div class="diario-prosa" aria-hidden="true"><i class="foto"></i><i></i><i></i></div>' +
        '</section>';
    return '<article class="nos nos--lacrado">' +
      '<header class="nos-barra"><span>Florianópolis, SC</span><span>O Diário de <i>Nós</i> · edição de assinante</span><span>' + data + '</span></header>' +
      '<div class="nos-faixa' + (qual === 'nos' ? '' : ' lista-faixa') + '" aria-label="' + nome.trim() + '"><span>' + nome + '</span></div>' +
      '<p class="nos-linha-fina">Jornal de uma leitora só. A redação entrega na mão.</p>' + miolo + '</article>';
  }
  // no fim das páginas abertas, para quando o aparelho não for dela
  function rodape() {
    return semSenha ? '' : '<p class="diario-trancar"><button class="btn btn--peq btn--sem-beam" type="button" data-acao="trancar-diario">Trancar neste aparelho</button></p>';
  }

  // formulário da porta: resolve true quando o jornal abriu
  function enviar(form) {
    var erro = form.querySelector('.diario-erro'), botao = form.querySelector('[type="submit"]'), campo = form.senha;
    if (botao.disabled) return Promise.resolve(false);
    if (!normalizar(campo.value)) { erro.textContent = 'Falta a senha.'; campo.focus(); return Promise.resolve(false); }
    if (!(window.crypto && crypto.subtle)) { erro.textContent = 'Este navegador não consegue abrir o jornal. Tenta pelo Safari ou pelo Chrome atualizados.'; return Promise.resolve(false); }
    botao.disabled = true; botao.textContent = 'Abrindo…'; erro.textContent = '';
    return destrancar(campo.value, form.lembrar.checked).then(function () { tentativas = 0; return true; }, function (e) {
      botao.disabled = false; botao.textContent = 'Abrir o jornal';
      erro.textContent = e.message === 'senha' ? ERROS[Math.min(tentativas++, ERROS.length - 1)] : 'O jornal não chegou. Confere a internet.';
      campo.focus(); campo.select();
      return false;
    });
  }
  function verSenha(botao) {
    var campo = botao.parentNode.querySelector('input'), ver = campo.type === 'password';
    campo.type = ver ? 'text' : 'password';
    botao.textContent = ver ? 'esconder' : 'mostrar';
    botao.setAttribute('aria-pressed', ver ? 'true' : 'false');
    campo.focus();
  }

  return { iniciar: iniciar, tela: tela, enviar: enviar, verSenha: verSenha, trancar: trancar, rodape: rodape,
    guarda: guarda, lembrado: lembrado, origem: origem, preencher: preencher };
})();
