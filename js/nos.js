/*
 * Página "Nós" · O Diário de Nós (edição especial)
 * Estilo próprio de jornal antigo (referência "Miranda"), aplicado só nesta aba.
 * Os números vêm da conversa do WhatsApp de vocês (04/09 a 29/11/2026).
 * Fotos: coloque os arquivos em img/ com os nomes abaixo. Se faltar algum, o
 * quadro mostra uma flor (imagens do Pinterest) no lugar.
 */
window.Nos = (function () {
  'use strict';

  var INICIO = '2026-09-04';      // primeira mensagem: 04/09/2026, 00h13

  // [arquivo, legenda, proporção]  (3/4 = foto em pé · 4/3 = foto deitada)
  var FOTOS = {
    capa:    ['img/nos-1.webp', 'Foto oficial do casal. Ele sorri como quem ganhou na loteria. Ganhou.', '3/4'],
    careta:  ['img/nos-2.webp', 'Flagrante: a redação nega que tenha havido ensaio para esta careta.', '4/3'],
    praia:   ['img/nos-3.webp', 'Praia, noite, flores. A fotógrafa pediu “só mais uma”. Foram doze.', '3/4'],
    cachorro:['img/nos-4.webp', 'Cachorro desconhecido escolhe a Nick em 4 segundos. Especialistas: “normal”.', '3/4'],
    cao2:    ['img/nos-5.webp', 'Segundo cachorro, mesma noite. A fila já tinha senha.', '3/4'],
    lingua:  ['img/nos-6.webp', 'Imagem tremida por motivo de excesso de felicidade.', '3/4']
  };
  var FLORES = ['img/peonias.webp', 'img/petalas.webp', 'img/leitura.webp', 'img/devocional.webp'];

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function foto(chave, i, classe) {
    var f = FOTOS[chave], flor = FLORES[i % FLORES.length];
    return '<figure class="nos-foto ' + (classe || '') + '" style="aspect-ratio:' + f[2] + '">' +
      '<img ' + (window.Diario ? Diario.origem(f[0]) : 'src="' + f[0] + '"') + ' alt="" loading="lazy" onerror="if(!this.dataset.f){this.dataset.f=1;this.src=\'' + flor + '\';this.classList.add(\'flor\')}else{this.onerror=null;this.removeAttribute(\'src\');this.classList.add(\'vazia\')}" />' +
      '<figcaption>' + esc(f[1]) + '</figcaption></figure>';
  }

  function diasJuntos() {
    var p = INICIO.split('-'), d0 = new Date(+p[0], +p[1] - 1, +p[2]), h = new Date(); h.setHours(0, 0, 0, 0);
    return Math.max(1, Math.round((h - d0) / 864e5) + 1);
  }
  var n = new Intl.NumberFormat('pt-BR');

  function render() {
    var hoje = new Date();
    var data = hoje.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    var dias = diasJuntos();

    return '<article class="nos">' +

      /* cabeçalho de jornal */
      '<header class="nos-barra"><span>Florianópolis, SC</span><span>O Diário de <i>Nós</i> · edição nº ' + dias + '</span><span>' + esc(data) + '</span></header>' +

      /* faixa gigante */
      '<div class="nos-faixa" aria-label="Nós"><span>Nós</span></div>' +
      '<p class="nos-linha-fina">Jornal independente, tiragem de um exemplar, leitora única. Proibida a venda. Permitido rir alto.</p>' +

      /* abertura: foto · manchete · foto */
      '<section class="nos-tres">' +
        foto('capa', 0) +
        '<div class="nos-manchete">' +
          '<span class="nos-selo">Exclusivo</span>' +
          '<h2>155 mil mensagens em 62 dias</h2>' +
          '<p>Levantamento inédito da redação confirma: o casal trocou <b>155.364 mensagens</b> desde 4 de setembro. Fontes próximas ao teclado dele relatam cansaço. O teclado dela pediu demissão em outubro.</p>' +
          '<p class="nos-byline">Por Victor Daciw · correspondente oficial do coração dela</p>' +
        '</div>' +
        foto('careta', 1) +
      '</section>' +

      /* primeira página */
      '<section class="nos-colunas">' +
        '<div class="nos-materia nos-materia--capitular">' +
          '<h3>A primeira linha da história</h3>' +
          '<p><span class="nos-capitular">Q</span>uatro de setembro, 00h13. Enquanto Florianópolis dormia, um rapaz de óculos digitou, sem revisão e sem medo: <i>“De longe, a donzela mais linda de Florianópolis.”</i> Analistas literários classificam a frase como “ousada, correta e, como se viu depois, uma subestimação”. A ilha nunca mais foi a mesma. Ele também não.</p>' +
        '</div>' +
        '<div class="nos-materia">' +
          '<h3>Homem diz “amor” 6.349 vezes; especialistas suspeitam de paixão</h3>' +
          '<p>Ela respondeu 1.564 vezes, o que, pela matemática da redação, ainda é amor suficiente para abastecer a Beira-Mar Norte. Ele também a chamou de “linda” 995 vezes. A palavra foi tombada como patrimônio do casal.</p>' +
        '</div>' +
        '<div class="nos-materia">' +
          '<h3>Risada de 287 letras abala sismógrafos da ilha</h3>' +
          '<p>Em data não divulgada, a leitora digitou um “KKKK” de <b>287 caracteres</b>. O recorde dele é de 107. Uma comissão foi formada para descobrir o que era tão engraçado. A comissão também riu e foi dissolvida.</p>' +
        '</div>' +
      '</section>' +

      /* faixa de números */
      '<section class="nos-numeros">' +
        '<div><b>' + n.format(dias) + '</b><span>dias de nós</span></div>' +
        '<div><b>9.358</b><span>figurinhas trocadas</span></div>' +
        '<div><b>6.165</b><span>mensagens entre 0h e 5h</span></div>' +
        '<div><b>7.268</b><span>só no dia 18 de outubro</span></div>' +
      '</section>' +

      /* segunda dobra */
      '<section class="nos-dois">' +
        foto('praia', 2, 'nos-foto--alta') +
        '<div>' +
          '<div class="nos-materia">' +
            '<h3>Ciência confirma: ele saiu do Pinterest</h3>' +
            '<p>Em 29 de outubro, às 21h53, a fonte declarou: <i>“vc saiu do pinterest”</i>. Seis minutos depois, sentindo que não tinha sido clara, corrigiu em caixa-alta: <i>“VC LITERALMENTE SAIU DO PINTEREST”</i>. A redação tentou refutar. Não conseguiu. O Pinterest não se pronunciou.</p>' +
          '</div>' +
          '<div class="nos-materia">' +
            '<h3>18 de outubro, o dia em que o WhatsApp pediu férias</h3>' +
            '<p>Foram 7.268 mensagens em 24 horas, o equivalente a uma a cada 12 segundos acordados. Operadoras registraram picos inexplicáveis em Santa Catarina. O casal alega que “só estava conversando”.</p>' +
          '</div>' +
          '<div class="nos-materia">' +
            '<h3>Madrugada declarada zona produtiva</h3>' +
            '<p>Com 6.165 mensagens enviadas entre meia-noite e cinco da manhã, o sono foi oficialmente reclassificado como item de luxo. A recomendação médica segue sendo dormir. A recomendação do coração, nem tanto.</p>' +
          '</div>' +
        '</div>' +
      '</section>' +

      /* citação */
      '<blockquote class="nos-citacao">“vc victor, foi a surpresa mais linda que já me aconteceu nesse segundo semestre de 2026”' +
        '<cite>— Nicolly Kiemy, em declaração que a redação guardou em lugar seguro</cite></blockquote>' +

      /* galeria */
      '<section class="nos-galeria">' + foto('cachorro', 3) + foto('lingua', 0) + foto('cao2', 1) + '</section>' +

      /* classificados + fé */
      '<section class="nos-colunas">' +
        '<div class="nos-classificados">' +
          '<h3>Classificados</h3>' +
          '<p><b>PROCURA-SE</b> cabelo rosa, piercing e tatuagem de borboleta para futura mãe estilosa. Tratar com a Nick. O Vi já foi avisado.</p>' +
          '<p><b>VENDE-SE</b> título de “loiro privilegiado performático de Floripa”. Único dono, pouco uso, concedido em 23/11. Não aceita devolução.</p>' +
          '<p><b>VAGA</b> de passenger princess. Requisitos: existir. Vaga já preenchida, por tempo indeterminado.</p>' +
          '<p><b>AVISO</b> à população: favor não oferecer rosas vermelhas à leitora. Peônias, sim. Rosa clarinho, sempre.</p>' +
        '</div>' +
        '<div class="nos-materia">' +
          '<h3>Placar das desculpas</h3>' +
          '<p>Ela pediu desculpas 96 vezes; ele, 46. A redação ainda apura quem estava certo em cada caso. Resultado preliminar: ela. Resultado final: ela. Errata: ele concorda.</p>' +
          '<h3 style="margin-top:22px">Ele chama, ela responde</h3>' +
          '<p>A leitora escreveu “Vi” 1.549 vezes e “fofinho” 167. Ele, ao ser chamado de fofinho, negou 35 vezes. Os autos indicam que é fofinho, sim.</p>' +
        '</div>' +
        '<div class="nos-materia nos-fe">' +
          '<span class="nos-estrela" aria-hidden="true">✦</span>' +
          '<h3>Editor-chefe segue no comando</h3>' +
          '<p>Deus e Jesus foram citados <b>3.869 vezes</b> nas conversas. A redação informa que a linha editorial do casal não mudou e não vai mudar: Ele vem primeiro, o resto vem junto.</p>' +
        '</div>' +
      '</section>' +

      /* selo + rodapé */
      '<footer class="nos-rodape">' +
        '<div class="nos-selo-postal" aria-hidden="true"><span class="nos-sol">✺</span><small>NOME</small> Nick &amp; Vi<br><small>DESDE</small> 04.09.2026</div>' +
        '<p>O Diário de Nós é impresso diariamente no coração do editor. Reclamações, elogios e beijos: falar direto com o Vi.</p>' +
      '</footer>' +
    '</article>';
  }

  return { render: render };
})();
