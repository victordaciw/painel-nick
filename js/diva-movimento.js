/* =========================================================
   MOVIMENTO DA REVISTA "A Era da Dra. Nicolly"
   GSAP (ScrollTrigger + SplitText) e Lenis, carregados só quando a revista abre.
   - capa: "A Era da" sobe palavra por palavra; "Dra. Nicolly" é escrita da esquerda para a direita
   - títulos das seções: as palavras sobem de trás de uma máscara quando chegam na tela
   - fotos: abrem como cortina e flutuam um pouco mais devagar que o texto
   - rolagem macia com mouse e trackpad (no toque do iPhone a rolagem continua a nativa)
   Sem internet ou com "reduzir movimento": a revista fica como sempre foi.
   ========================================================= */
window.DivaMovimento = (function () {
  'use strict';

  var CDN = 'https://cdn.jsdelivr.net/npm/';
  // integridade (SRI): o navegador recusa o arquivo se alguém mexer nele no caminho
  var LIBS = [
    ['gsap@3.15.1/dist/gsap.min.js', 'sha256-PRvqN0qxtwPMXEEFNY7sY8RGXv3Fc5MdwRbjSgoZDBs='],
    ['gsap@3.15.1/dist/ScrollTrigger.min.js', 'sha256-tbs2BmH0ePD/b/oRUA2M5eK2qvb3KII3zco6rJVIA1o='],
    ['gsap@3.15.1/dist/SplitText.min.js', 'sha256-eymaayazb9XOHAcS8x1tJfmPmphgd4wtOnjOj4gPLt8='],
    ['lenis@1.3.30/dist/lenis.min.js', 'sha256-dX0IBkhSq6aHJ8NeBIQdMG+pEsR9okxZJYFB2FhSgA4=']
  ];
  var carregando = null, vez = 0, ctx = null, cortes = [], lenis = null, ticker = null, refresco = 0;

  function semMovimento() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function pronto() { return !!(window.gsap && window.ScrollTrigger && window.SplitText && window.Lenis); }

  function script(arq) {
    return new Promise(function (ok, erro) {
      var s = document.createElement('script');
      s.src = CDN + arq[0]; s.integrity = arq[1]; s.crossOrigin = 'anonymous';
      s.async = false; // baixam juntos, rodam na ordem (o GSAP antes dos plugins)
      s.onload = ok; s.onerror = function () { erro(new Error('não carregou ' + arq[0])); };
      document.head.appendChild(s);
    });
  }

  // baixa as bibliotecas uma vez só; dá para chamar antes (ao encostar no link da revista)
  function preparar() {
    if (semMovimento()) return Promise.reject(new Error('reduzir movimento'));
    if (pronto()) return Promise.resolve();
    if (!carregando) {
      carregando = Promise.all(LIBS.map(script))
        .then(function () { window.gsap.registerPlugin(window.ScrollTrigger, window.SplitText); })
        .catch(function (e) { carregando = null; throw e; });
    }
    return carregando;
  }

  function ligar(raiz, reentrada) {
    var minha = ++vez;
    if (!raiz || semMovimento()) return;
    var entrou = performance.now();
    preparar().then(function () {
      if (minha !== vez || !document.body.contains(raiz)) return; // ela já saiu da revista
      // se as bibliotecas demoraram, a capa já está à vista: não some para animar de novo
      montar(raiz, { capa: !reentrada && performance.now() - entrou < 700, secoes: !reentrada });
    }, function () { /* sem internet ou bloqueado: revista sem os efeitos extras */ });
  }

  function montar(raiz, opc) {
    var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger, SplitText = window.SplitText;
    desmontar();
    raiz.classList.add('diva--movimento');

    if (!window.matchMedia('(pointer: coarse)').matches) {
      lenis = new window.Lenis({ lerp: 0.09 });
      lenis.on('scroll', ScrollTrigger.update);
      ticker = function (t) { lenis.raf(t * 1000); };
      gsap.ticker.add(ticker);
      gsap.ticker.lagSmoothing(0);
    }

    ctx = gsap.context(function () {
      var h1 = raiz.querySelector('.diva-capa h1');
      if (opc.capa && h1) {
        var titulo = SplitText.create(h1, { type: 'words' });
        cortes.push(titulo);
        var cursiva = titulo.words.filter(function (w) { return w.closest('em'); });
        var serifada = titulo.words.filter(function (w) { return !w.closest('em'); });
        gsap.timeline({ delay: 0.1 })
          .from(serifada, { yPercent: 70, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.09 })
          // a cursiva não é cortada em letras (as ligações entre elas quebrariam): cada palavra se escreve
          .fromTo(cursiva, { clipPath: 'inset(-30% 100% -30% -15%)' },
            { clipPath: 'inset(-30% -15% -30% -15%)', duration: 0.85, ease: 'power2.inOut', stagger: 0.4, clearProps: 'clipPath' }, '-=0.4')
          .from(raiz.querySelectorAll('.diva-capa__texto > :not(h1)'), { y: 14, opacity: 0, duration: 0.7, ease: 'power2.out', stagger: 0.1 }, '-=0.7');
      }

      if (opc.secoes) {
        raiz.querySelectorAll('section h2').forEach(function (h) {
          var t = SplitText.create(h, { type: 'words', mask: 'words' });
          cortes.push(t);
          gsap.from(t.words, { yPercent: 105, duration: 0.95, ease: 'power3.out', stagger: 0.07,
            scrollTrigger: { trigger: h, start: 'top 90%', once: true } });
        });
        raiz.querySelectorAll('.diva-manifesto__foto img, .diva-teia__foto img, .diva-orquidea .diva-foto img, .diva-sustentacao__foto img, .diva-final__foto img').forEach(function (img) {
          gsap.fromTo(img, { clipPath: 'inset(100% 0% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power3.inOut', clearProps: 'clipPath',
              scrollTrigger: { trigger: img, start: 'top 88%', once: true } });
        });
      }

      // as fotos (fora as que ficam paradas ao lado do texto) flutuam um pouco mais devagar
      raiz.querySelectorAll('.diva-teia__foto, .diva-orquidea .diva-foto, .diva-final__foto').forEach(function (f) {
        gsap.fromTo(f, { y: 28 }, { y: -28, ease: 'none',
          scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
      });
    }, raiz);

    // fotos que terminam de carregar mudam a altura da página: recalcula onde cada efeito começa
    raiz.querySelectorAll('img').forEach(function (img) {
      if (img.complete) return;
      img.addEventListener('load', function () {
        clearTimeout(refresco);
        refresco = setTimeout(function () { if (ctx) ScrollTrigger.refresh(); }, 150);
      }, { once: true });
    });
  }

  function desmontar() {
    if (ctx) { ctx.revert(); ctx = null; }
    cortes.forEach(function (s) { s.revert(); });
    cortes = [];
    if (ticker) { window.gsap.ticker.remove(ticker); window.gsap.ticker.lagSmoothing(500, 33); ticker = null; }
    if (lenis) { lenis.destroy(); lenis = null; }
    clearTimeout(refresco);
    document.querySelectorAll('.diva--movimento').forEach(function (r) { r.classList.remove('diva--movimento'); });
  }

  // ao sair da revista (ou antes de redesenhá-la)
  function desligar() { vez++; if (window.gsap) desmontar(); }

  return { preparar: preparar, ligar: ligar, desligar: desligar };
})();
