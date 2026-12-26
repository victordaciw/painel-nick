#!/usr/bin/env node
/*
 * Vision Board · prepara fotos e encaixa tudo no quadro, borda com borda, sem cortar nenhuma
 *
 *   node scripts/vision.mjs ~/Downloads/praia.jpg praia   prepara a foto: img/nos-vision-praia.webp (grande) e -p.webp (a do quadro)
 *   node scripts/vision.mjs                               refaz o encaixe do celular, do tablet e do computador (uns 40 segundos)
 *
 * Foto nova: 1) prepare; 2) ponha a linha dela em SONHOS (js/vision.js) com o tamanho que o comando mostrar; 3) refaça o encaixe.
 * Com a senha do Diário ligada, tudo acontece em privado/ e depois é só rodar scripts/diario.mjs.
 *
 * O encaixe é uma árvore de cortes (h = lado a lado, v = empilhado): a proporção de cada foto decide o tamanho dela.
 * A busca é por têmpera simulada, várias ao mesmo tempo, e fica a melhor. Parte delas começa do encaixe que já está no
 * quadro: rodar de novo só melhora, e uma foto nova não embaralha tudo.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PRIVADO = existsSync(path.join(RAIZ, 'privado', 'vision.js'));
const TEXTO = path.join(RAIZ, PRIVADO ? 'privado/vision.js' : 'js/vision.js'), FOTOS = path.join(RAIZ, PRIVADO ? 'privado/fotos' : 'img');

/* ---------- gosto ---------- */
// tamanho relativo (1 = comum). cel: fotos que ganham destaque nas três colunas do celular
const PESO = { sol: 1.4, passaporte: 1.5, barraca: 1.45, cafe: 1.45, fogao: 1.35, louvor: 1.35, djavan: 1.35, ringue: 1.3, missa: 1.25, treino: 1.25, pao: 1.2, morro: 1.2, cozinho: 1.2, show: .85, palavra: .75, moldura: .75, maresia: .95, feira: .95, pizza: .95, bencao: 1, orfanato: 1.35, arpao: 1.3, cedinho: 1.25, tatame: 1.2, standup: 1.2, oficina: 1.2, gauss: .95, adois: 1.3, ombros: 1.25, estoico: 1.1, grafico: 1.05 };
const DESTAQUE_CEL = { passaporte: 3.9, barraca: 3, louvor: 2.5, cafe: 2, sol: 2, ringue: 1.9, arpao: 2.6, orfanato: 2.2, cedinho: 2, adois: 2.2 };
// papéis: proporções que servem (largura/altura) e tamanho
const PAPEIS = {
  casa: [[1, .85, 1.2, .72], .72], reino: [[1.55, 1.25, 1.9], .52], cordao: [[1, 1.2, .85, 1.45], .6], doutora: [[1.25, 1, 1.5], .66], dormir: [[1.3, 1, 1.6], .44],
  mar: [[1.35, 1, 1.7], .46], sujo: [[1.6, 1.3, 2], .44], nosso: [[1.6, 1.25, 2], .56], grandes: [[1.35, 1.1, 1.6], .6], palavra_ano: [[1.45, 1.2, 1.7], .72]
};
// quem é do mesmo grupo fica longe um do outro
const GRUPOS = [['narnia', 'guerras'], ['alvo', 'moldura'], ['sol', 'prancha', 'passaporte', 'standup', 'arpao'], ['sol', 'passaporte', 'louvor', 'cedinho'], ['morro', 'cedinho', 'adois', 'palavra'], ['sala', 'pao'], ['fogao', 'hamburguer', 'cozinho'], ['palavra', 'bencao', 'jesuscopy'], ['louvor', 'maresia', 'worship'], ['bencao', 'orfanato'], ['oficina', 'estrada'], ['tatame', 'ringue', 'treino'], ['gauss', 'morro', 'palavra', 'estoico'], ['adois', 'estoico'], ['estoico', 'grafico'], ['date', 'estrada'], ['missa', 'oracao', 'ombros'], ['ombros', 'adois', 'bencao'],
  ['hamburguer', 'cozinho', 'ringue', 'treino', 'sinuca', 'standup', 'oficina'], ['djavan', 'ringue', 'estoico'], ['casa', 'reino', 'cordao']];
// e a igreja não encosta na chapa sem camisa
const IGREJA = ['bencao', 'missa', 'oracao', 'louvor', 'maresia', 'palavra', 'jesuscopy', 'morro', 'cedinho', 'worship', 'adois', 'ombros', 'casa', 'reino', 'cordao'], PELE = ['hamburguer', 'cozinho', 'ringue', 'treino', 'sinuca', 'standup'];
// a primeira fileira é dos dois: foto de uma pessoa só no topo pesa contra
const DOIS = ['fogao', 'pao', 'sol', 'prancha', 'passaporte', 'show', 'treino', 'ringue', 'barraca', 'paintball', 'alvo', 'maos', 'cafe', 'louvor', 'morro', 'adois', 'ombros'];
// r = proporção do quadro; cx, cy = onde fica o casal na janela; min = menor largura de foto e de papel
const ALVO = {
  cel: { r: .12, cx: .5, cy: .145, min: .25, minC: .3, heroi: 5.6 },
  tab: { r: .565, cx: .5, cy: .4, min: .125, minC: .165, heroi: 4.8 },
  pc: { r: .99, cx: .5, cy: .345, min: .085, minC: .105, heroi: 4.6 }
};

/* ---------- a busca (roda em cada worker) ---------- */
function encaixar({ qual, semente, segundos, sonhos, inicio, calor }) {
  const ALV = ALVO[qual], fotos = Object.fromEntries(sonhos.map((s) => [s.id, s]));
  let s = (semente * 2654435761) >>> 0;
  const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const ri = (k) => Math.floor(rnd() * k);
  const nomes = [...Object.keys(fotos), ...Object.keys(PAPEIS)], n = nomes.length, carta = nomes.map((k) => !fotos[k]);
  const peso = nomes.map((k) => (k === 'sala' ? ALV.heroi : fotos[k] ? (qual === 'cel' && DESTAQUE_CEL[k]) || PESO[k] || 1.1 : PAPEIS[k][1])), somaP = peso.reduce((a, b) => a + b, 0);
  const razao = nomes.map((k) => (fotos[k] ? fotos[k].w / fotos[k].h : PAPEIS[k][0][0])), HEROI = nomes.indexOf('sala'), so = nomes.map((k) => (fotos[k] && !DOIS.includes(k) ? 1 : 0));
  // atrito entre pares: papéis, fotos claras, mesmo grupo, igreja x pele
  const F = nomes.map((a, i) => nomes.map((b, j) => (carta[i] && carta[j] ? 1.5 : 0) + (fotos[a]?.clara && fotos[b]?.clara ? .8 : 0) + (GRUPOS.some((g) => g.includes(a) && g.includes(b)) ? 1.5 : 0) + ((IGREJA.includes(a) && PELE.includes(b)) || (IGREJA.includes(b) && PELE.includes(a)) ? 1.1 : 0)));
  const pares = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (F[i][j]) pares.push(i, j, F[i][j]);
  // nós: 0..n-1 folhas; n..2n-2 cortes
  const N = 2 * n - 1, op = new Uint8Array(N), L = new Int32Array(N).fill(-1), R = new Int32Array(N).fill(-1), pai = new Int32Array(N).fill(-1);
  let raiz;
  if (inicio) { // lê a árvore de agora; peça que saiu some, peça nova entra na ponta e a busca acha o lugar dela
    let k = n, i = 0; const t = inicio.a, junta = (o, a, b) => { op[k] = o; L[k] = a; R[k] = b; pai[a] = pai[b] = k; return k++; };
    const galho = () => {
      if (t[i + 1] === '(') { const o = t[i] === 'v' ? 1 : 0; i += 2; const a = galho(); i++; const b = galho(); i++; return a < 0 ? b : b < 0 ? a : junta(o, a, b); }
      const j = i; while (i < t.length && t[i] !== ',' && t[i] !== ')') i++; return nomes.indexOf(t.slice(j, i));
    };
    raiz = galho(); nomes.forEach((_, f) => { if (pai[f] < 0) raiz = junta(ri(2), raiz, f); });
    for (const p in inicio.p) if (PAPEIS[p]) razao[nomes.indexOf(p)] = inicio.p[p];
  } else { const v = nomes.map((_, i) => i); let k = n; while (v.length > 1) { const a = v.splice(ri(v.length), 1)[0], b = v.splice(ri(v.length), 1)[0]; op[k] = rnd() < .5 ? 0 : 1; L[k] = a; R[k] = b; pai[a] = pai[b] = k; v.push(k++); } raiz = v[0]; }
  const rr = new Float64Array(N), X = new Float64Array(N), Y = new Float64Array(N), W = new Float64Array(N), H = new Float64Array(N), pilha = new Int32Array(N), ordem = new Int32Array(N);
  function custo() {
    let t = 0, m = 0; pilha[t++] = raiz;
    while (t) { const k = pilha[--t]; ordem[m++] = k; if (k >= n) { pilha[t++] = L[k]; pilha[t++] = R[k]; } }
    for (let i = m - 1; i >= 0; i--) { const k = ordem[i]; rr[k] = k < n ? razao[k] : op[k] ? 1 / (1 / rr[L[k]] + 1 / rr[R[k]]) : rr[L[k]] + rr[R[k]]; }
    const alt = 1 / rr[raiz]; X[raiz] = 0; Y[raiz] = 0; W[raiz] = 1; H[raiz] = alt;
    for (let i = 0; i < m; i++) { const k = ordem[i]; if (k < n) continue; const a = L[k], b = R[k];
      if (op[k]) { const h = W[k] / rr[a]; X[a] = X[b] = X[k]; W[a] = W[b] = W[k]; Y[a] = Y[k]; H[a] = h; Y[b] = Y[k] + h; H[b] = H[k] - h; }
      else { const w = H[k] * rr[a]; Y[a] = Y[b] = Y[k]; H[a] = H[b] = H[k]; X[a] = X[k]; W[a] = w; X[b] = X[k] + w; W[b] = W[k] - w; } }
    let c = 26 * Math.log(rr[raiz] / ALV.r) ** 2;
    for (let i = 0; i < n; i++) {
      const q = Math.log(W[i] * H[i] / alt * somaP / peso[i]); c += (i === HEROI ? 9 : .62) * q * q;
      const min = carta[i] ? ALV.minC : ALV.min; if (W[i] < min) c += 60 * (min / W[i] - 1) ** 1.3;
      if (so[i] && Y[i] < 1e-9) c += 2.4 * W[i];
      const mh = min * .72; if (H[i] < mh) c += 30 * (mh / H[i] - 1) ** 1.3;
    }
    const hx = X[HEROI] + W[HEROI] / 2, hy = (Y[HEROI] + H[HEROI] / 2) / alt;
    c += 34 * (hx - ALV.cx) ** 2 + 46 * (hy - ALV.cy) ** 2; if (Y[HEROI] < .01) c += 1.2;
    const e = Math.sqrt(alt); // distâncias na escala do quadro
    for (let p = 0; p < pares.length; p += 3) { const i = pares[p], j = pares[p + 1], dx = (X[i] + W[i] / 2 - X[j] - W[j] / 2) / e, dy = (Y[i] + H[i] / 2 - Y[j] - H[j] / 2) / e, d = dx * dx + dy * dy; if (d < .17) c += pares[p + 2] * Math.exp(-d / .035); }
    return c;
  }
  const troca = (a, b) => { const pa = pai[a], pb = pai[b], la = L[pa] === a, lb = L[pb] === b; if (la) L[pa] = b; else R[pa] = b; if (lb) L[pb] = a; else R[pb] = a; pai[a] = pb; pai[b] = pa; };
  const contem = (a, b) => { for (let k = b; k !== -1; k = pai[k]) if (k === a) return true; return false; };
  let atual = custo(), melhor = atual, g; const guardar = () => { g = { op: op.slice(), L: L.slice(), R: R.slice(), raiz, razao: razao.slice() }; }; guardar();
  const t0 = performance.now(), dur = segundos * 1000; let T = calor, it = 0; // relógio que para se o computador dormir no meio
  for (;;) {
    if ((++it & 1023) === 0) { const f = (performance.now() - t0) / dur; if (f >= 1) break; T = calor * Math.pow(.02 / calor, f); }
    const m = rnd(); let desfaz;
    if (m < .36) { const a = ri(n), b = ri(n); if (a === b || pai[a] === pai[b]) continue; troca(a, b); desfaz = () => troca(a, b); }
    else if (m < .52) { const k = n + ri(n - 1); op[k] ^= 1; desfaz = () => { op[k] ^= 1; }; }
    else if (m < .6) { const k = n + ri(n - 1), x = L[k]; L[k] = R[k]; R[k] = x; desfaz = () => { const y = L[k]; L[k] = R[k]; R[k] = y; }; }
    else if (m < .66) { const i = ri(n); if (!carta[i]) continue; const v = PAPEIS[nomes[i]][0], antes = razao[i]; razao[i] = v[ri(v.length)]; desfaz = () => { razao[i] = antes; }; }
    else if (m < .82) { const a = ri(N), b = ri(N); if (a === b || a === raiz || b === raiz || contem(a, b) || contem(b, a)) continue; troca(a, b); desfaz = () => troca(a, b); }
    else { // solta um galho e pendura em outro lugar
      const a = ri(N); if (a === raiz) continue; const p = pai[a]; if (p === raiz) continue; const irmao = L[p] === a ? R[p] : L[p], av = pai[p], b = ri(N);
      if (b === p || b === a || b === irmao || b === raiz || contem(a, b) || contem(p, b)) continue;
      const lp = L[av] === p, opA = op[p], esqA = L[p] === a;
      if (lp) L[av] = irmao; else R[av] = irmao; pai[irmao] = av;
      const pb = pai[b]; op[p] = rnd() < .5 ? 0 : 1; const lb = L[pb] === b; if (rnd() < .5) { L[p] = a; R[p] = b; } else { L[p] = b; R[p] = a; } if (lb) L[pb] = p; else R[pb] = p; pai[p] = pb; pai[b] = p;
      desfaz = () => { if (L[pb] === p) L[pb] = b; else R[pb] = b; pai[b] = pb; if (L[av] === irmao) L[av] = p; else R[av] = p; pai[p] = av; pai[irmao] = p; op[p] = opA; if (esqA) { L[p] = a; R[p] = irmao; } else { L[p] = irmao; R[p] = a; } };
    }
    const c = custo();
    if (c <= atual || rnd() < Math.exp((atual - c) / T)) { atual = c; if (c < melhor) { melhor = c; guardar(); } } else desfaz();
  }
  op.set(g.op); L.set(g.L); R.set(g.R); raiz = g.raiz; g.razao.forEach((v, i) => { razao[i] = v; }); custo();
  const texto = (k) => (k < n ? nomes[k] : (op[k] ? 'v' : 'h') + '(' + texto(L[k]) + ',' + texto(R[k]) + ')');
  return { qual, semente, custo: melhor, razao: rr[raiz], heroi: [X[HEROI], Y[HEROI] * rr[raiz], W[HEROI]], menor: Math.min(...nomes.map((_, i) => W[i])), a: texto(raiz), p: Object.fromEntries(nomes.flatMap((k, i) => (carta[i] ? [[k, razao[i]]] : []))) };
}

/* ---------- foto nova ---------- */
const PY = `
import site, sys
sys.path.append(site.getusersitepackages())
try:
    from PIL import Image, ImageOps, ImageStat
except ImportError:
    sys.exit('Falta a biblioteca de imagem: /usr/bin/python3 -m pip install --user pillow')
modo = sys.argv[1]
if modo == 'luz':
    for p in sys.argv[2:]:
        print(round(ImageStat.Stat(Image.open(p).convert('L').resize((64, 64))).mean[0]))
else:
    im = ImageOps.exif_transpose(Image.open(sys.argv[2])).convert('RGB')
    if im.width > 1080: im = im.resize((1080, round(im.height * 1080 / im.width)), Image.LANCZOS)
    im.save(sys.argv[3] + '.webp', 'WEBP', quality=84, method=6)
    lim = 760 if im.width > im.height else 560
    pq = im.resize((lim, round(im.height * lim / im.width)), Image.LANCZOS) if im.width > lim else im
    pq.save(sys.argv[3] + '-p.webp', 'WEBP', quality=80, method=6)
    print(im.width, im.height)
`;
const py = (...a) => execFileSync('/usr/bin/python3', ['-I', '-c', PY, ...a], { encoding: 'utf8' }).trim();

if (!isMainThread) parentPort.postMessage(encaixar(workerData));
else if (process.argv[3]) {
  const [, , arq, id] = process.argv;
  if (!/^[a-z0-9]+$/.test(id)) { console.error('O nome da foto vai só com letras minúsculas e números, sem acento.'); process.exit(1); }
  const [w, h] = py('foto', path.resolve(arq), path.join(FOTOS, 'nos-vision-' + id)).split(' ');
  console.log(`Pronta. Agora ponha em SONHOS (${path.relative(RAIZ, TEXTO)}):\n    { id: '${id}', w: ${w}, h: ${h}, alt: '', titulo: '', texto: '' },\ne rode de novo sem nada: node scripts/vision.mjs`);
} else {
  const fonte = readFileSync(TEXTO, 'utf8'), janela = {};
  new Function('window', fonte)(janela);
  const sonhos = janela.Vision.sonhos.map((s) => ({ id: s.id, w: s.w, h: s.h })), falta = sonhos.filter((s) => !existsSync(path.join(FOTOS, `nos-vision-${s.id}-p.webp`)));
  if (falta.length) { console.error('Sem foto preparada: ' + falta.map((s) => s.id).join(', ')); process.exit(1); }
  py('luz', ...sonhos.map((s) => path.join(FOTOS, `nos-vision-${s.id}-p.webp`))).split('\n').forEach((v, i) => { sonhos[i].clara = +v > 104; });
  const segundos = +(process.env.SEGUNDOS || 38), quantas = +(process.env.BUSCAS || 3), quais = Object.keys(ALVO).filter((q) => !process.env.SO || process.env.SO === q); // SO=cel refaz um só
  console.log(`${sonhos.length} fotos e ${Object.keys(PAPEIS).length} papéis. Procurando o melhor encaixe por ${segundos} segundos…`);
  const todas = await Promise.all(quais.flatMap((qual) => Array.from({ length: quantas }, (_, i) => new Promise((ok, erro) => {
    new Worker(fileURLToPath(import.meta.url), { workerData: { qual, semente: i + 1 + Date.now() % 9973, segundos, sonhos, inicio: i % 2 ? null : janela.Vision.quadro[qual], calor: i % 2 ? 5 : i % 4 ? 2.2 : .9 } }).once('message', ok).once('error', erro);
  }))));
  let novo = fonte;
  for (const qual of quais) {
    const v = todas.filter((e) => e.qual === qual).sort((a, b) => a.custo - b.custo), m = v[0];
    const linha = `{ a: '${m.a}', p: { ${Object.entries(m.p).map(([k, r]) => `${k}: ${r}`).join(', ')} } }`, re = new RegExp(`^(    ${qual}: )\\{ a: '.*'.*\\}(,?)$`, 'm');
    if (!re.test(novo)) throw new Error('Não achei QUADRO.' + qual + ' em ' + TEXTO);
    novo = novo.replace(re, (_, i, f) => i + linha + f);
    console.log(`${qual}: nota ${v.map((e) => e.custo.toFixed(2)).join(' / ')} (menor é melhor), proporção ${m.razao.toFixed(3)}, casal em ${m.heroi.map((x) => x.toFixed(2)).join('/')}, menor foto ${(m.menor * 100).toFixed(0)}% da largura`);
  }
  writeFileSync(TEXTO, novo);
  console.log('Encaixe novo em ' + path.relative(RAIZ, TEXTO) + '.');
}
