/*
 * Página "Lista" · O Diário de Nós, caderno especial
 * Mesmo jornal da aba Nós (tokens da classe .nos), agora com a lista de coisas
 * para fazer juntos. Tocar num item marca como feito e carimba a data; o estado
 * fica em Dados.estado.listaNos ({ numero: 'AAAA-MM-DD' }), que entra no backup.
 */
window.Lista = (function () {
  'use strict';

  // [número original, texto]  · a numeração é a da lista que ela escreveu
  var ITENS = {
    1: 'Andar de bike juntos',
    2: 'A trilha que você comentou',
    3: 'Conhecer a Surfhouse',
    4: 'Um date que você me deve',
    5: 'Ver Doutor Destino',
    6: 'Ver Homem-Aranha',
    7: 'Beber leite quente com churros e sucrilhos',
    8: 'Comer o red velvet da sua mãe',
    9: 'Ver Michael Jackson juntos',
    10: 'Ir num tributo ao Michael juntos',
    11: 'Fazer doce de chocolate com maracujá com meu amor',
    12: 'Fazer a trilha da Costa da Lagoa',
    13: 'Fazer brigadeiro pro Victor e dar na boca dele de colher',
    14: 'Fazer Nesquik pro Victor no liquidificador, sujar o bigode, falar “tá sujo, limpa aqui” e dar um beijo',
    15: 'Nicolly vai fazer um bolo de brigadeiro de leite Ninho, passar brigadeiro na boca e falar “vem tirar”',
    16: 'Ir no Feto Carrerooooo',
    17: 'Ver O Bicho Vai Pegarrr',
    18: 'Ensinar a Nicolly a surfarrr',
    19: 'Ensinar a Nicolly e fazer depósito',
    20: 'Nicolly me levar no No Quiero',
    21: 'Levar o Victor na Vila Gastronômica em Blumenau',
    22: 'Subir o Morro do Lampião pra fazer devocional',
    23: 'Patinar no gelo igual filme romântico: eu caio igual idiota, você ri muito e me filma',
    24: 'Victor vai ensinar a Nicolly a jogar golfe no Santinho',
    25: 'Surfar na areia juntos',
    26: 'Atirar juntos',
    27: 'Nicolly beijar minha boca toda vez que eu falar palavrão',
    28: 'Jogar vôlei na praia juntos',
    29: 'Comer a torta cookie da <i>minha</i> mulher',
    30: 'Ser a cobaia do risoto de camarão com queijo coalho',
    31: 'Camping com minha gata',
    32: 'Dar uns pega na Nicolly no verão do Campeche',
    33: 'Tirar o passaporte da Nicolly',
    34: 'Tirar o visto americano dela',
    35: 'Ir no Anoma',
    36: 'Ir na feira hippie',
    37: 'Ir na igreja adventista',
    38: 'Andar de jet ski juntinhos e postar fotos',
    39: 'Ir no boliche',
    40: 'Ir no paintball',
    41: 'Nicolly me ver beber e cuidar de mim, me dando amorzinho e chamego',
    42: 'Viajar de carro pra ver minha família',
    43: 'Fazer os presentes de Natal personalizados',
    44: 'Tirar fotos de Natal no ano que vem, estilo americano, e enviar pra família',
    45: 'Ir no Festival de Parintins',
    46: 'Comer o bolo de milho da minha mulher',
    47: 'Show do Jorge',
    48: 'Ensinar meu amor a falar inglês de gringo mermo',
    49: 'Fazer pão juntossssss',
    50: 'Ver o sol nascer dentro do mar',
    51: 'Comer Le Crème Les Aristocrates',
    52: 'Andar de jet ski junto (de novo, porque uma vez não basta)',
    53: 'Ir no banana boat com minha mulher',
    54: 'Andar de caiaque',
    55: 'Andar de stand up',
    56: 'Comer o salpicão da minha mulher',
    57: 'Fazer hambúrguer de fraldinha com cheddar pra minha gata',
    58: 'Fazer o quadro das mãos carimbadas de tinta na tela',
    59: 'Levar a Nicolly pra andar de patinete, porque minha mulher tem medo',
    60: 'Ir nos Açores com meu amorrrrr',
    61: 'Ir numa missa tridentina, de véu',
    62: 'Assistir Nárnia com ela',
    63: 'Ver The Office juntos',
    64: 'Ir na Freguesia, no canto da ilha'
  };

  // cadernos: [título, chamada, números]
  var CADERNOS = [
    ['Caderno de praia', 'Sal, prancha e protetor. A ilha inteira de testemunha.', [18, 25, 28, 38, 50, 52, 53, 54, 55]],
    ['Na cozinha', 'Receitas testadas com amor. A redação pede uma prova de cada.', [7, 11, 13, 14, 15, 29, 30, 46, 49, 56, 57]],
    ['Aventura por terra', 'Tênis no pé, mochila nas costas, mão dada o caminho todo.', [1, 2, 12, 23, 26, 31, 39, 40, 59]],
    ['Roteiro pela ilha (e arredores)', 'Lugares anotados. Reserva no nome do casal.', [3, 4, 16, 20, 21, 35, 36, 51, 64]],
    ['Telas e palcos', 'Pipoca, ingresso e alguém cantando alto do lado.', [5, 6, 9, 10, 17, 45, 47, 62, 63]],
    ['Aulas particulares', 'Professores apaixonados, alunos dedicados.', [19, 24, 48]],
    ['Fé', 'O Editor-chefe segue no comando.', [22, 37, 61]],
    ['Família, Natal e feito à mão', 'Para quem a gente ama e para a parede de casa.', [8, 42, 43, 44, 58]],
    ['Passaporte e mala', 'O mundo é grande. Os carimbos, também.', [33, 34, 60]],
    ['Cláusulas de chamego', 'Contrato assinado, sem multa de rescisão (não existe rescisão).', [27, 32, 41]]
  ];

  var TOTAL = Object.keys(ITENS).length;

  // número por extenso no feminino ("coisas"), de 1 a 199, para a linha fina
  var UNID = ['', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
  var DEZ = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
  function extenso(n) {
    if (n >= 100) return n === 100 ? 'cem' : 'cento e ' + extenso(n - 100);
    if (n < 20) return UNID[n];
    return DEZ[Math.floor(n / 10)] + (n % 10 ? ' e ' + UNID[n % 10] : '');
  }
  function maiuscula(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function dois(n) { return (n < 10 ? '0' : '') + n; }
  function dataCurta(iso) { var p = String(iso).split('-'); return p.length === 3 ? p[2] + '.' + p[1] + '.' + p[0].slice(2) : ''; }

  function caderno(c, i, feitos) {
    var nums = c[2], prontos = nums.filter(function (n) { return feitos[n]; }).length;
    return '<section class="lista-caderno">' +
      '<header class="lista-caderno__topo">' +
        '<span class="lista-caderno__num">Caderno ' + dois(i + 1) + '</span>' +
        '<span class="lista-caderno__conta">' + prontos + '/' + nums.length + '</span>' +
      '</header>' +
      '<h3>' + c[0] + '</h3>' +
      '<p class="lista-caderno__chamada">' + c[1] + '</p>' +
      '<ol class="lista-itens">' + nums.map(function (n) {
        var f = feitos[n];
        return '<li><button type="button" class="lista-item' + (f ? ' feito' : '') + '" data-lista-item="' + n + '" aria-pressed="' + (f ? 'true' : 'false') + '">' +
          '<span class="lista-item__n">' + n + '</span>' +
          '<span class="lista-item__txt">' + ITENS[n] + (f ? '<span class="lista-carimbo">feito · ' + dataCurta(f) + '</span>' : '') + '</span>' +
          '<span class="lista-item__marca" aria-hidden="true"></span>' +
        '</button></li>';
      }).join('') + '</ol>' +
    '</section>';
  }

  function render(feitos) {
    feitos = feitos || {};
    var hoje = new Date();
    var data = hoje.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    var prontos = Object.keys(ITENS).filter(function (n) { return feitos[n]; }).length;
    var falta = TOTAL - prontos;
    var pct = Math.round(prontos / TOTAL * 100);

    // régua com um tracinho por item, na ordem original
    var regua = Object.keys(ITENS).map(function (n) {
      return '<i class="' + (feitos[n] ? 'ok' : '') + '" title="' + n + '"></i>';
    }).join('');

    var sumario = CADERNOS.map(function (c, i) {
      return '<li><span>' + dois(i + 1) + '</span>' + c[0] + '<b>' + c[2].length + '</b></li>';
    }).join('');

    var metade = 5;

    return '<article class="nos lista">' +

      '<header class="nos-barra"><span>Florianópolis, SC</span><span>O Diário de <i>Nós</i> · caderno especial</span><span>' + esc(data) + '</span></header>' +

      '<div class="nos-faixa lista-faixa" aria-label="Lista"><span>Lista</span></div>' +
      '<p class="nos-linha-fina">' + maiuscula(extenso(TOTAL)) + ' coisas para fazer juntos. Sem pressa, sem ordem, todas com você.</p>' +

      /* abertura: placar · manchete · sumário */
      '<section class="lista-abertura">' +
        '<div class="lista-placar">' +
          '<span class="nos-selo">Placar</span>' +
          '<b class="lista-placar__n">' + prontos + '<small>/' + TOTAL + '</small></b>' +
          '<span class="lista-placar__leg">' + (prontos === 0 ? 'nenhuma feita ainda. A temporada abre agora.' : prontos === TOTAL ? 'todas feitas. A redação prepara a lista dois.' : (prontos === 1 ? 'feita' : 'feitas') + ' · ' + falta + ' pela frente · ' + pct + '%') + '</span>' +
          '<div class="lista-regua" aria-hidden="true" style="grid-template-columns:repeat(' + Math.ceil(TOTAL / 2) + ', 1fr)">' + regua + '</div>' +
        '</div>' +
        '<div class="nos-manchete lista-manchete">' +
          '<span class="nos-selo">Exclusivo</span>' +
          '<h2>Casal publica lista e promete cumprir item por item</h2>' +
          '<p>Redigida a quatro mãos, a lista reúne trilhas, receitas, shows, viagens e pelo menos três cláusulas de beijo. Fontes confirmam que o item 4 (“um date que você me deve”) já está em cobrança. O banana boat foi incluído sob protesto de ninguém.</p>' +
          '<p class="nos-byline">Toque num item para marcar como feito. A redação carimba a data.</p>' +
        '</div>' +
        '<div class="lista-sumario">' +
          '<h3>Neste caderno</h3>' +
          '<ol>' + sumario + '</ol>' +
        '</div>' +
      '</section>' +

      '<div class="lista-cadernos">' + CADERNOS.slice(0, metade).map(function (c, i) { return caderno(c, i, feitos); }).join('') + '</div>' +

      '<blockquote class="nos-citacao">“tá sujo, limpa aqui”' +
        '<cite>— item 14, cláusula do Nesquik, com beijo incluso</cite></blockquote>' +

      '<div class="lista-cadernos">' + CADERNOS.slice(metade).map(function (c, i) { return caderno(c, i + metade, feitos); }).join('') + '</div>' +

      '<footer class="nos-rodape">' +
        '<div class="nos-selo-postal" aria-hidden="true"><span class="nos-sol">✺</span><small>ITENS</small> ' + TOTAL + '<br><small>PRAZO</small> a vida toda</div>' +
        '<p>Esta lista não tem data de validade. Quando acabar, a redação abre outra. Novos itens: falar direto com a Nick ou com o Vi.</p>' +
      '</footer>' +
    '</article>';
  }

  return { render: render, total: TOTAL, itens: ITENS };
})();
