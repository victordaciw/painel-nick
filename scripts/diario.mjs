#!/usr/bin/env node
/*
 * O Diário de Nós com senha · cifra os textos e as fotos das abas Nós, Lista e Vision Board
 *
 *   node scripts/diario.mjs          primeira vez: você escolhe a senha e o jornal é trancado
 *                                    depois: publica o que mudou em privado/ (não pede senha)
 *   node scripts/diario.mjs senha    troca a senha (todos os aparelhos pedem a nova)
 *   node scripts/diario.mjs abrir    recupera textos e fotos para privado/ com a senha (Mac novo, por exemplo)
 *   node scripts/diario.mjs livre    tira a senha: o jornal volta a abrir direto
 *
 * privado/ fica só neste Mac, fora do git:
 *   nos.js, lista.js, vision.js   os textos (é aqui que se edita)
 *   fotos/             as fotos que vão para o site, com o nome usado nos textos (img/nos-1.webp -> fotos/nos-1.webp)
 *   originais/         as .jpg originais
 *   chave.json         a chave do jornal, para não pedir a senha a cada mudança
 *
 * O site recebe nos/edicao.json e nos/*.bin, abertos no navegador por js/diario.js.
 */
import { webcrypto, createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = (...partes) => path.join(RAIZ, ...partes);
const { subtle } = webcrypto;
const VOLTAS = 1_000_000;
const TIPOS = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png' };
const TEXTOS = ['nos.js', 'lista.js', 'vision.js'];
const TAGS = TEXTOS.map((f) => f.replace('.js', '')).join('|');
const IGNORAR = ['# Diário de Nós com senha: as versões abertas não vão para o site (scripts/diario.mjs)', ...TEXTOS.map((f) => 'js/' + f), 'img/nos-*'];

const diz = (s = '') => console.log(s ? '  ' + s : '');
const b64 = (b) => Buffer.from(b).toString('base64');
const deB64 = (s) => new Uint8Array(Buffer.from(s, 'base64'));
const sha = (b) => createHash('sha256').update(b).digest('hex');
const ler = (...p) => readFileSync(P(...p), 'utf8');
const git = (...a) => execFileSync('git', a, { cwd: RAIZ, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
class Aviso extends Error {}

/* ---------- senha ---------- */
// a mesma conta de js/diario.js: maiúscula, acento e espaço a mais não atrapalham
const normalizar = (s) => String(s).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

// os arquivos cifrados são públicos: dá para testar senhas à vontade neles, então a senha precisa aguentar
function fraca(senha) {
  const n = normalizar(senha);
  if (n.length < 12) return 'Curta demais: 12 letras ou mais. Uma frase de 4 palavras já resolve.';
  if (!/[a-z]{3}/.test(n)) return 'Só números dá para adivinhar rápido. Use uma frase.';
  if (new Set(n.replace(/ /g, '')).size < 6) return 'Repetida demais. Use palavras diferentes.';
  const resto = n.replace(/nicolly|kiemy|nick|victor|daciw|amor|linda|senha|planner|painel|diario|\bvi\b/g, '').replace(/[^a-z]/g, '');
  if (resto.length < 8) return 'Nomes, datas e "amor" são a primeira coisa que alguém tentaria. Junte mais palavras.';
  return '';
}

let linhas = null; // sem terminal (testes), as respostas vêm da entrada, uma por linha
function resposta() {
  if (linhas === null) linhas = readFileSync(0, 'utf8').split('\n');
  if (!linhas.length) throw new Aviso('faltou resposta');
  return linhas.shift();
}
function perguntar(texto) {
  if (!process.stdin.isTTY) return Promise.resolve(resposta());
  return new Promise((ok) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.on('SIGINT', () => { rl.close(); console.log(); process.exit(130); });
    rl.question('  ' + texto, (r) => { rl.close(); ok(r); });
  });
}
function perguntarSenha(texto) {
  if (!process.stdin.isTTY) return Promise.resolve(resposta());
  return new Promise((ok, erro) => {
    const { stdin, stdout } = process;
    let s = [];
    const fim = (f, v) => { stdout.write('\n'); stdin.off('data', ouvir); stdin.pause(); stdin.setRawMode(false); f(v); };
    function ouvir(pedaco) {
      for (const c of pedaco.replace(/\x1b\[[0-9;]*[A-Za-z~]/g, '')) { // setas e marcas de "colar" não contam
        if (c === '\r' || c === '\n') return fim(ok, s.join(''));
        if (c === '\u0003') return fim(erro, new Aviso('Cancelado. Nada mudou.'));
        if (c === '\u007f' || c === '\b') { if (s.pop() !== undefined) stdout.write('\b \b'); } else if (c >= ' ') { s.push(c); stdout.write('•'); }
      }
    }
    // primeiro esconde o teclado, depois pergunta: na ordem contrária as letras digitadas apareciam na tela
    stdin.setRawMode(true); stdin.setEncoding('utf8'); stdin.resume();
    stdin.on('data', ouvir);
    stdout.write('  ' + texto);
  });
}
async function escolherSenha() {
  diz('Escolha uma frase que só vocês dois sabem, com 4 palavras ou mais.');
  diz('Maiúsculas, acentos e espaços a mais não importam na hora de digitar.');
  diz('Ela não fica salva em lugar nenhum: se esquecer, dá para trocar por aqui, mas não para descobrir.');
  diz();
  for (;;) {
    const s = await perguntarSenha('Senha:   ');
    const motivo = fraca(s);
    if (!motivo && normalizar(await perguntarSenha('De novo: ')) === normalizar(s)) { diz(); return s; }
    if (!process.stdin.isTTY) throw new Aviso(motivo || 'As duas não são iguais.');
    diz((motivo || 'As duas não são iguais. Vamos de novo.'));
    diz();
  }
}

/* ---------- cifra ---------- */
async function chaveDaSenha(senha, sal, voltas) {
  const base = await subtle.importKey('raw', new TextEncoder().encode(normalizar(senha)), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: voltas }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
const importar = (crua) => subtle.importKey('raw', crua, 'AES-GCM', false, ['encrypt', 'decrypt']);
const conta = (id, nome, iv) => ({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(id + ':' + nome) });
async function cifrar(k, id, nome, dados) {
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  return { iv, dados: new Uint8Array(await subtle.encrypt(conta(id, nome, iv), k, dados)) };
}
const decifrar = async (k, id, nome, iv, dados) => Buffer.from(await subtle.decrypt(conta(id, nome, iv), k, dados));

/* ---------- as fontes em privado/ ---------- */
const fotosEm = (pasta, filtro = () => true) => (existsSync(P(pasta)) ? readdirSync(P(pasta)) : []).filter((f) => TIPOS[path.extname(f).toLowerCase()] && filtro(f)).sort();
function conferirFontes() {
  const fotos = new Set(fotosEm('privado/fotos'));
  for (const t of TEXTOS) {
    if (!existsSync(P('privado', t))) throw new Aviso('Falta privado/' + t + '. Se este Mac é novo: node scripts/diario.mjs abrir');
    const fonte = ler('privado', t);
    try { new Function(fonte); } catch (e) { throw new Aviso('privado/' + t + ' tem um erro de sintaxe (' + e.message + '). Nada foi publicado.'); }
    for (const [, f] of fonte.matchAll(/img\/(nos-[\w-]+\.\w+)/g)) if (!fotos.has(f)) throw new Aviso('privado/' + t + ' usa a foto ' + f + ', que não está em privado/fotos/.');
  }
}

// escreve nos/ a partir de privado/. `cofre` = { edicao, chave, fotos: { nome: sha da foto aberta } }
async function fechar(cofre, senha) {
  conferirFontes();
  const k = await importar(deB64(cofre.chave)), id = cofre.edicao;
  mkdirSync(P('nos'), { recursive: true });
  const antiga = existsSync(P('nos/edicao.json')) ? JSON.parse(ler('nos/edicao.json')) : null;
  const nova = { v: 1, id, senha: antiga && antiga.id === id ? antiga.senha : null, textos: null, fotos: {} };
  if (senha !== undefined) {
    const sal = webcrypto.getRandomValues(new Uint8Array(16));
    const c = await cifrar(await chaveDaSenha(senha, sal, VOLTAS), id, 'chave', deB64(cofre.chave));
    nova.senha = { sal: b64(sal), voltas: VOLTAS, iv: b64(c.iv), chave: b64(c.dados) };
  }
  if (!nova.senha) throw new Aviso('A chave deste Mac não é a da edição publicada. Rode: node scripts/diario.mjs abrir');
  const t = await cifrar(k, id, 'textos', new TextEncoder().encode(JSON.stringify(TEXTOS.map((f) => ler('privado', f)))));
  nova.textos = { iv: b64(t.iv), dados: b64(t.dados) };
  const shas = {};
  for (const f of fotosEm('privado/fotos')) {
    const nome = 'img/' + f, aberta = readFileSync(P('privado/fotos', f)), arquivo = 'nos/' + path.parse(f).name.replace(/^nos-/, '') + '.bin';
    shas[nome] = sha(aberta);
    const ja = antiga && antiga.id === id && antiga.fotos[nome];
    if (ja && cofre.fotos && cofre.fotos[nome] === shas[nome] && existsSync(P(ja.arquivo)) && senha === undefined) { nova.fotos[nome] = ja; continue; }
    const c = await cifrar(k, id, nome, aberta), tudo = Buffer.concat([c.iv, c.dados]);
    writeFileSync(P(arquivo), tudo);
    nova.fotos[nome] = { arquivo, h: sha(tudo).slice(0, 12), tipo: TIPOS[path.extname(f).toLowerCase()] };
  }
  writeFileSync(P('nos/edicao.json'), JSON.stringify(nova, null, 1) + '\n');
  const usados = new Set(Object.values(nova.fotos).map((f) => path.basename(f.arquivo)));
  for (const f of readdirSync(P('nos'))) if (f.endsWith('.bin') && !usados.has(f)) rmSync(P('nos', f));
  cofre.fotos = shas;
  writeFileSync(P('privado/chave.json'), JSON.stringify(cofre, null, 1) + '\n');
  chmodSync(P('privado/chave.json'), 0o600);
}
// abre de novo o que foi escrito no disco; devolve textos e fotos
async function reabrir({ senha, chave }) {
  const e = JSON.parse(ler('nos/edicao.json'));
  let crua = chave && deB64(chave);
  if (!crua) {
    try { crua = await decifrar(await chaveDaSenha(senha, deB64(e.senha.sal), e.senha.voltas), e.id, 'chave', deB64(e.senha.iv), deB64(e.senha.chave)); } catch (x) { throw new Aviso('Essa não é a senha do jornal.'); }
  }
  const k = await importar(crua), fotos = {};
  const textos = JSON.parse((await decifrar(k, e.id, 'textos', deB64(e.textos.iv), deB64(e.textos.dados))).toString('utf8'));
  for (const [nome, f] of Object.entries(e.fotos)) { const b = readFileSync(P(f.arquivo)); fotos[nome] = await decifrar(k, e.id, nome, b.subarray(0, 12), b.subarray(12)); }
  return { id: e.id, crua, textos, fotos };
}
async function conferir(como) {
  const r = await reabrir(como);
  TEXTOS.forEach((f, i) => { if (r.textos[i] !== ler('privado', f)) throw new Error('a conferência de ' + f + ' falhou'); });
  for (const f of fotosEm('privado/fotos')) if (!r.fotos['img/' + f] || sha(r.fotos['img/' + f]) !== sha(readFileSync(P('privado/fotos', f)))) throw new Error('a conferência de ' + f + ' falhou');
  return Object.keys(r.fotos).length;
}

/* ---------- o site: tira ou devolve as versões abertas ---------- */
function trocar(arquivo, fn) { const a = ler(arquivo), d = fn(a); if (a === d) throw new Error('não encontrei o que mudar em ' + arquivo); writeFileSync(P(arquivo), d); }
const proximaVersao = (s) => s.replace(/nick-v(\d+)/, (_, n) => 'nick-v' + (+n + 1));
const versao = (f) => parseInt(sha(readFileSync(P('js', f))).slice(0, 6), 16);
function tirarDoSite() {
  trocar('index.html', (s) => s.replace(new RegExp(`^[ \\t]*<script src="js/(?:${TAGS})\\.js(?:\\?v=\\d+)?"></script>\\r?\\n`, 'gm'), ''));
  trocar('sw.js', (s) => proximaVersao(s.replace(new RegExp(`'js/(?:${TAGS})\\.js(?:\\?v=\\d+)?',\\s*`, 'g'), '')));
  const g = existsSync(P('.gitignore')) ? ler('.gitignore') : '';
  writeFileSync(P('.gitignore'), g.replace(/\n*$/, '\n') + '\n' + IGNORAR.join('\n') + '\n');
}
function devolverAoSite() {
  const arqs = TEXTOS.map((f) => 'js/' + f + '?v=' + versao(f));
  trocar('index.html', (s) => s.replace(/^([ \t]*)(<script src="js\/diario\.js)/m, (_, e, d) => arqs.map((a) => `${e}<script src="${a}"></script>\n`).join('') + e + d));
  trocar('sw.js', (s) => proximaVersao(s.replace("'js/diario.js", arqs.map((a) => `'${a}', `).join('') + "'js/diario.js")));
  trocar('.gitignore', (s) => s.replace('\n' + IGNORAR.join('\n') + '\n', ''));
}
// nenhuma frase dos textos pode sobrar num arquivo que vai para o site
function procurarSobras() {
  const frases = TEXTOS.flatMap((f) => ler('privado', f).split('\n')).map((s) => s.trim()).filter((s) => s.length > 60 && /[a-zà-ú]{4}.*[a-zà-ú]{4}/i.test(s) && !/^(var|return|function|\/\/|\*|if|for)\b/.test(s));
  const publicos = git('ls-files', '-co', '--exclude-standard').split('\n').filter((f) => f && existsSync(P(f)));
  const achou = [];
  for (const f of publicos) {
    if (/^img\/nos-/.test(f)) { achou.push(f); continue; }
    if (!/\.(js|mjs|html|css|md|json|webmanifest|txt|py)$/.test(f)) continue;
    const t = ler(f);
    if (frases.some((x) => t.includes(x))) achou.push(f);
  }
  if (achou.length) throw new Aviso('Ainda há texto ou foto aberta em: ' + achou.join(', ') + '. Não publiquei.');
}

/* ---------- git ---------- */
function exigirLimpo(...arquivos) {
  const s = git('status', '--porcelain', '--', ...arquivos);
  if (s) throw new Aviso('Há mudanças não publicadas em:\n' + s.replace(/^/gm, '    ') + '\n  Publique ou desfaça antes. Nada mudou.');
}
// no primeiro trancamento entram também o index.html e o sw.js; depois, só a pasta nos/ (nada que esteja pela metade em outro arquivo)
const ABERTOS = [...TEXTOS.map((f) => 'js/' + f), 'img/nos-*'];
const aindaAbertoNoGit = () => git('ls-files', '--', ...ABERTOS) !== '';
async function publicar(mensagem, arquivos = aindaAbertoNoGit() ? ['nos', 'index.html', 'sw.js', '.gitignore'] : ['nos'], tirar = ABERTOS) {
  if (git('diff', '--cached', '--name-only')) { diz('Há outras mudanças preparadas no git, então deixei a publicação para você (ou peça ao Claude).'); return; }
  if (/^n/i.test((await perguntar('Publicar no site agora? [S/n] ')).trim())) { diz('Ficou pronto neste Mac, sem publicar. O site continua como estava.'); return; }
  git('rm', '-r', '-q', '--cached', '--ignore-unmatch', '--', ...tirar);
  git('add', '-A', '--', ...arquivos);
  if (!git('diff', '--cached', '--name-only')) { diz('Nada mudou desde a última publicação.'); return; }
  let quem = [];
  try { git('config', 'user.email'); } catch (e) { quem = ['-c', 'user.name=victordaciw', '-c', 'user.email=257356519+victordaciw@users.noreply.github.com']; }
  git(...quem, 'commit', '-q', '-m', mensagem);
  try { git('push', '-q', 'origin', 'HEAD'); } catch (e) { throw new Aviso('Salvei no git, mas o envio falhou: ' + String(e.stderr || e.message).trim().split('\n').pop() + '\n  Para tentar de novo: git -C ' + path.resolve(RAIZ) + ' push'); }
  diz('✓ Publicado. Em cerca de 1 minuto o site atualiza.');
}

/* ---------- comandos ---------- */
const novoCofre = () => ({ edicao: Buffer.from(webcrypto.getRandomValues(new Uint8Array(8))).toString('hex'), chave: b64(webcrypto.getRandomValues(new Uint8Array(32))), fotos: {} });
function cofreDoMac() {
  if (!existsSync(P('privado/chave.json'))) throw new Aviso('Falta a chave do jornal neste Mac. Rode: node scripts/diario.mjs abrir');
  return JSON.parse(ler('privado/chave.json'));
}

async function trancar() {
  const fotos = fotosEm('img', (f) => /^nos-/.test(f)), publicas = fotos.filter((f) => f.endsWith('.webp')), originais = fotos.filter((f) => !f.endsWith('.webp'));
  for (const t of TEXTOS) if (!existsSync(P('js', t))) throw new Aviso('Não achei js/' + t + ' para trancar.');
  exigirLimpo('index.html', 'sw.js', '.gitignore', ...TEXTOS.map((f) => 'js/' + f), 'js/diario.js', 'js/app.js', ...fotos.map((f) => 'img/' + f));
  diz('A Nós, a Lista e o Vision Board vão ficar cifrados no site: sem a senha não dá para ler nada, nem baixando os arquivos.');
  const senha = await escolherSenha();
  mkdirSync(P('privado/fotos'), { recursive: true }); mkdirSync(P('privado/originais'), { recursive: true });
  for (const t of TEXTOS) copyFileSync(P('js', t), P('privado', t));
  for (const f of publicas) copyFileSync(P('img', f), P('privado/fotos', f));
  for (const f of originais) copyFileSync(P('img', f), P('privado/originais', f));
  try {
    const cofre = novoCofre();
    await fechar(cofre, senha);
    const n = await conferir({ senha });
    for (const f of originais) if (sha(readFileSync(P('img', f))) !== sha(readFileSync(P('privado/originais', f)))) throw new Error('a cópia de ' + f + ' não confere');
    diz('✓ Textos e ' + n + ' fotos cifrados, e conferidos abrindo de novo com a senha');
    for (const t of TEXTOS) rmSync(P('js', t));
    for (const f of fotos) rmSync(P('img', f));
    tirarDoSite();
    procurarSobras();
  } catch (e) {
    // estava tudo limpo no git antes de começar: volta exatamente como era
    git('checkout', '--', 'index.html', 'sw.js', '.gitignore', ...TEXTOS.map((f) => 'js/' + f), ...fotos.map((f) => 'img/' + f));
    rmSync(P('nos'), { recursive: true, force: true });
    rmSync(P('privado/chave.json'), { force: true });
    diz('Desfiz tudo: o site continua como estava.');
    throw e;
  }
  diz('✓ As versões abertas saíram do site e ficaram em privado/, só neste Mac');
  await publicar('Diário de Nós com senha: textos e fotos cifrados');
}
async function atualizar() {
  const cofre = cofreDoMac();
  conferirFontes();
  let site;
  try { site = await reabrir({ chave: cofre.chave }); } catch (e) { throw new Aviso('A chave deste Mac não é a da edição publicada. Rode: node scripts/diario.mjs abrir'); }
  const fotos = fotosEm('privado/fotos');
  const igual = TEXTOS.every((f, i) => site.textos[i] === ler('privado', f)) && fotos.length === Object.keys(site.fotos).length &&
    fotos.every((f) => site.fotos['img/' + f] && sha(site.fotos['img/' + f]) === sha(readFileSync(P('privado/fotos', f))));
  if (igual && !aindaAbertoNoGit() && !git('status', '--porcelain', '--', 'nos')) { diz('Nada mudou em privado/ desde a última edição.'); return; }
  if (!igual) {
    await fechar(cofre);
    const n = await conferir({ chave: cofre.chave });
    diz('✓ Textos e ' + n + ' fotos cifrados com a chave deste Mac (a senha continua a mesma)');
  }
  procurarSobras();
  await publicar('Diário de Nós: edição atualizada');
}
async function novaSenha() {
  cofreDoMac(); conferirFontes();
  diz('Trocar a senha do Diário. Todos os aparelhos vão pedir a nova.');
  const senha = await escolherSenha();
  await fechar(novoCofre(), senha);
  const n = await conferir({ senha });
  diz('✓ Senha nova, com textos e ' + n + ' fotos cifrados de novo e conferidos');
  await publicar('Diário de Nós: senha nova');
}
async function abrir() {
  if (existsSync(P('privado/nos.js')) && !/^s/i.test((await perguntar('privado/ já tem textos neste Mac. Trocar pelos do site? [s/N] ')).trim())) { diz('Nada mudou.'); return; }
  const r = await reabrir({ senha: await perguntarSenha('Senha do jornal: ') });
  mkdirSync(P('privado/fotos'), { recursive: true });
  TEXTOS.forEach((f, i) => writeFileSync(P('privado', f), r.textos[i]));
  const shas = {};
  for (const [nome, b] of Object.entries(r.fotos)) { writeFileSync(P('privado/fotos', path.basename(nome)), b); shas[nome] = sha(b); }
  writeFileSync(P('privado/chave.json'), JSON.stringify({ edicao: r.id, chave: b64(r.crua), fotos: shas }, null, 1) + '\n');
  chmodSync(P('privado/chave.json'), 0o600);
  diz('✓ Textos e ' + Object.keys(r.fotos).length + ' fotos abertos em privado/');
}
async function livre() {
  conferirFontes();
  exigirLimpo('index.html', 'sw.js', '.gitignore');
  if (!/^s/i.test((await perguntar('Tirar a senha? Textos e fotos voltam a ficar abertos para quem tiver o link. [s/N] ')).trim())) { diz('Nada mudou.'); return; }
  for (const t of TEXTOS) copyFileSync(P('privado', t), P('js', t));
  const fotos = fotosEm('privado/fotos');
  for (const f of fotos) copyFileSync(P('privado/fotos', f), P('img', f));
  devolverAoSite();
  rmSync(P('nos'), { recursive: true });
  diz('✓ O jornal voltou a abrir sem senha');
  await publicar('Diário de Nós sem senha', [...TEXTOS.map((f) => 'js/' + f), 'index.html', 'sw.js', '.gitignore', ...fotos.map((f) => 'img/' + f)], ['nos']);
}

const comando = process.argv[2] || '', trancado = existsSync(P('nos/edicao.json'));
try {
  diz(); diz('O DIÁRIO DE NÓS'); diz();
  if (!['', 'senha', 'abrir', 'livre'].includes(comando)) throw new Aviso('Use: node scripts/diario.mjs [senha | abrir | livre]');
  if (comando && !trancado) throw new Aviso('O jornal ainda não tem senha. Rode sem nada depois: node scripts/diario.mjs');
  await (comando === 'senha' ? novaSenha : comando === 'abrir' ? abrir : comando === 'livre' ? livre : trancado ? atualizar : trancar)();
  diz();
} catch (e) {
  diz(e instanceof Aviso ? e.message : 'Deu errado: ' + (e.stderr || e.stack || e.message));
  diz();
  process.exitCode = 1;
}
