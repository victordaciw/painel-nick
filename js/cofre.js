/*
 * Cofre de logins e senhas
 * As senhas são criptografadas NO APARELHO (AES-GCM 256) com uma chave derivada
 * da senha-mestra (PBKDF2 · SHA-256 · 600 mil iterações). Só o texto cifrado é salvo.
 * Sem a senha-mestra, ninguém (nem quem tiver o backup) consegue ler.
 * Se a senha-mestra for esquecida, não existe recuperação.
 */
window.Cofre = (function () {
  'use strict';
  var ITERACOES = 600000;
  var enc = new TextEncoder(), dec = new TextDecoder();

  function b64(buf) { return btoa(String.fromCharCode.apply(null, new Uint8Array(buf))); }
  function deB64(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }

  function disponivel() { return !!(window.crypto && crypto.subtle && window.isSecureContext); }

  async function derivar(senha, salt) {
    var base = await crypto.subtle.importKey('raw', enc.encode(senha), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: salt, iterations: ITERACOES, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
    );
  }

  async function cifrar(chave, salt, itens) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var dados = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, chave, enc.encode(JSON.stringify(itens)));
    return { v: 1, salt: b64(salt), iv: b64(iv), dados: b64(dados) };
  }

  /* cria um cofre novo e devolve { pacote, sessao } */
  async function criar(senha) {
    var salt = crypto.getRandomValues(new Uint8Array(16));
    var chave = await derivar(senha, salt);
    return { pacote: await cifrar(chave, salt, []), sessao: { chave: chave, salt: salt, itens: [] } };
  }

  /* abre um cofre existente; lança erro se a senha estiver errada */
  async function abrir(senha, pacote) {
    var salt = deB64(pacote.salt);
    var chave = await derivar(senha, salt);
    var claro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deB64(pacote.iv) }, chave, deB64(pacote.dados));
    return { chave: chave, salt: salt, itens: JSON.parse(dec.decode(claro)) };
  }

  /* salva os itens da sessão aberta e devolve o novo pacote cifrado */
  function selar(sessao) { return cifrar(sessao.chave, sessao.salt, sessao.itens); }

  return { disponivel: disponivel, criar: criar, abrir: abrir, selar: selar };
})();
