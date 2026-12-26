/*
 * Vision Board 2027 · a colagem de vocês dois
 *
 * As fotos se encaixam borda com borda e nenhuma é cortada: QUADRO guarda uma árvore de cortes
 * (h = lado a lado, v = empilhado) e a proporção de cada peça decide o tamanho dela.
 * No meio, o casal dançando na janela com o letreiro de néon; por cima, papéis, frases e ingressos.
 *
 * - Tocar numa foto abre o sonho. Sonho com `item` é um item da Lista: marcar num lugar marca no outro.
 * - Os outros, a palavra do ano e o que a Nick cola ficam em Dados.estado.vision
 *   ({ vividos: { id: 'AAAA-MM-DD' }, palavra, meus: [{ id, titulo, texto, foto, w, h }] }), dentro do backup.
 * - Para pôr outra foto no quadro: scripts/vision.mjs prepara a imagem e refaz o encaixe (QUADRO); aqui entra
 *   só a linha dela em SONHOS. As que a Nick cola no aparelho dela entram sozinhas, no lugar que menos mexe nas outras.
 * - Faz parte do Diário (js/diario.js): com a senha ligada, este arquivo e as fotos vão cifrados.
 */
window.Vision = (function () {
  'use strict';

  var ANO = 2027;

  // r = o que vai escrito em cima da foto: [texto, lugar, letra, tamanho]; [w, h] é o tamanho da foto;
  // item = número na Lista; data = quando já tem dia certo
  var SONHOS = [
    { id: 'sala', w: 736, h: 1104, data: '2027-09-04', alt: 'Casa à noite: pela janela acesa, a silhueta de um casal dançando',
      titulo: 'Um ano da primeira mensagem', texto: 'Quatro de setembro, 00h13. A luz acesa, nenhuma música tocando, e eu te girando como se tivesse.' },
    { id: 'fogao', r: ['jantar em casa', 'te', 'mao', 17], w: 736, h: 1008, data: '2027-06-12', alt: 'Casal abraçado no fogão, com a mesa posta e flores',
      titulo: 'Dia dos Namorados em casa', texto: 'Nada de fila em restaurante. Você cuida da panela, eu cuido de abraçar quem cuida da panela. Divisão justa de tarefas.' },
    { id: 'pao', r: ['dançar na cozinha', 't', 'sans', 9.5], w: 736, h: 920, item: 49, alt: 'Casal dançando na cozinha, com farinha na bancada',
      titulo: 'Pão com dança', texto: 'A massa precisa descansar quarenta minutos. A gente não.' },
    { id: 'hamburguer', r: ['hambúrguer do Vi', 't', 'serifa', 13], w: 720, h: 1008, item: 57, alt: 'Homem sem camisa servindo a comida na bancada de uma cozinha escura',
      titulo: 'Hambúrguer do Vi', texto: 'Fraldinha, cheddar e eu na chapa. A camisa é opcional por causa do calor. Só por causa do calor.' },
    { id: 'cozinho', r: ['você dorme, eu cozinho', 't', 'serifa', 11], w: 736, h: 981, alt: 'Homem sem camisa cozinhando de costas, com um vaso de flores na bancada e a luminária acesa',
      titulo: 'Você dorme, eu cozinho', texto: 'Flor na mesa, música na caixinha e o café saindo. Sem camisa de novo, e de novo por causa do calor. Coincidência.' },
    { id: 'pizza', w: 736, h: 981, alt: 'Pizzas em formato de coração sendo montadas',
      titulo: 'Pizza de coração', texto: 'Uma sai torta, outra sai queimada, e a melhor é a que você jurar que era para ser um coração.' },
    { id: 'sol', r: ['ver o sol nascer de dentro do mar', 't', 'serifa', 10.5], w: 736, h: 981, item: 50, alt: 'Silhueta de um casal sentado na prancha com o sol baixo no mar',
      titulo: 'O sol, de dentro do mar', texto: 'Os dois sentados na prancha esperando o sol nascer. Acordar às cinco vai ser culpa de alguém. A gente decide de quem na hora, com sono.' },
    { id: 'prancha', r: ['te ensinar a surfar', 'b', 'mao', 17], w: 736, h: 888, item: 18, alt: 'Casal em pranchas de surfe, com um morro verde ao fundo',
      titulo: 'Te ensinar a surfar', texto: 'Lição um: remar. Lição dois: cair e voltar rindo. Lição três: ficar parada na água do meu lado. Nessa você já nasceu sabendo.' },
    { id: 'standup', r: ['stand up, só que sentado', 't', 'serifa', 11.5], w: 677, h: 1200, item: 55, alt: 'Homem sem camisa sentado numa prancha de stand up, no mar claro',
      titulo: 'Stand up, só que sentado', texto: 'Na teoria é em pé. Na prática é sol, água clara e nenhuma pressa de levantar. Sobe na frente que eu remo e te protejo de todas as mordidas de peixe do mundo.' },
    { id: 'arpao', r: ['buscar o jantar', 't', 'serifa', 11], w: 1080, h: 1080, alt: 'Mergulhador no azul do mar, com o arpão numa mão e um dourado grande na outra',
      titulo: 'Buscar o jantar no fundo', texto: 'Já te falei que você é a ostra depois de anos caçando com arpão sem pegar nada. A pérola eu achei. Falta o jantar, e o peixe eu limpo bem longe, para você não chorar.' },
    { id: 'passaporte', r: ['o primeiro carimbo', 't', 'serifa', 12], w: 640, h: 853, item: 33, alt: 'Casal se beijando num piquenique na praia ao pôr do sol, com velas',
      titulo: 'O primeiro carimbo', texto: 'Primeiro o seu passaporte. Depois os Açores. Depois uma praia qualquer do outro lado do mundo, com uva, vela e ninguém que conheça a gente.' },
    { id: 'narnia', w: 1080, h: 1334, item: 62, data: '2027-02-11', alt: 'Cartaz de Nárnia: O Sobrinho do Mago',
      titulo: 'Nárnia na estreia', texto: 'É a história em que o Leão canta e o mundo começa. Quero ver a sua cara nessa hora, então vou perder metade do filme.' },
    { id: 'guerras', w: 1080, h: 1351, data: '2027-12-17', previsto: 1, alt: 'Cartaz de Avengers: Secret Wars',
      titulo: 'Guerras Secretas', texto: 'O Doutor Destino fecha o ano e a gente fecha junto. Proibido ver spoiler antes de mim.' },
    { id: 'djavan', w: 900, h: 1600, data: '2027-03-21', alt: 'Colagem com Djavan ao violão, um disco e a palavra djavanear',
      titulo: 'Djavanear, ao vivo', texto: 'Um domingo de março, em Floripa, de graça, na Maratona Cultural. Até parece que alguém ouviu a gente cantando no carro.' },
    { id: 'show', w: 474, h: 616, item: 47, alt: 'Casal abraçado no meio da plateia de um show',
      titulo: 'O show do Jorge', texto: 'Você canta, eu te abraço por trás e finjo que sei a letra. Funciona em qualquer show.' },
    { id: 'jesuscopy', w: 732, h: 1166, data: '2027-09-18', alt: 'Cantor com violão no palco, diante de um ginásio cheio',
      titulo: 'JesusCopy, de perto', texto: 'Um sábado inteiro de conferência em Santo André, das nove da manhã às dez da noite. Eu levo a água, você leva a voz até acabar.' },
    { id: 'date', w: 730, h: 973, item: 4, alt: 'Dois hambúrgueres dentro do carro, de frente para o mar com chuva',
      titulo: 'O date que eu te devo', texto: 'Item 4 da Lista, agora com juros: mar na frente, chuva no vidro e dois hambúrgueres. Prometo não pegar a sua batata. Promessa sujeita a fome.' },
    { id: 'estrada', r: ['pegar a estrada', 't', 'sans', 10], w: 735, h: 959, item: 42, alt: 'Mãos prendendo a foto de uma mulher no quebra-sol do carro',
      titulo: 'A estrada até a família', texto: 'Sua foto no quebra-sol, sua playlist no som e você no banco do lado. Três de você no mesmo carro, e ainda acho pouco.' },
    { id: 'oficina', r: ['o bigode fica', 'be alto', 'sans', 10.5], w: 736, h: 1308, alt: 'Homem de boné e bigode limpando as mãos num pano, dentro da oficina',
      titulo: 'A caminhonete antiga', texto: 'Americana, antiga e parada há anos, até eu aparecer com a caixa de ferramentas. Chego em casa com graxa no bigode, peço um beijo e já sei a resposta: “sai daqui, cara, vai tomar um banho”.' },
    { id: 'treino', r: ['treinar juntos', 'be', 'sans', 9.2], w: 736, h: 1104, alt: 'Casal abraçado no espelho da academia, ele mostrando os braços',
      titulo: 'Treinar juntos', texto: 'Três vezes por semana, nem que uma delas seja só alongar e rir. Você escolhe a playlist e eu conto as repetições. Errado, para demorar mais.' },
    { id: 'ringue', r: ['meu canto do ringue', 'be', 'sans', 8.6], w: 736, h: 726, alt: 'Foto em preto e branco: um boxeador sentado, de luvas, e uma mulher de vestido com os braços nos ombros dele',
      titulo: 'O meu canto do ringue', texto: 'O ano vai ter uns rounds difíceis. Todo lutador tem um canto para voltar entre um e outro. O meu é você.' },
    { id: 'tatame', r: ['a medalha é sua', 'be alto', 'serifa', 12], w: 1080, h: 1440, alt: 'Duas medalhas de ouro do Brasileiro de Jiu-Jitsu no peito de um atleta de quimono preto, com a faixa marrom no ombro',
      titulo: 'Ouro no jiu', texto: 'Seu pai me nocauteando no treino, você sentadinha com o Bug e a minha garrafa, a Amorinha correndo pelo tatame. Se vier medalha, ela vai para o seu pescoço.' },
    { id: 'barraca', r: ['acampar', 't', 'serifa', 17], w: 736, h: 981, item: 31, alt: 'Casal comendo de frente para as montanhas, visto de dentro da barraca',
      titulo: 'Camping com vista', texto: 'Barraca, café ruim e a melhor vista do mundo bem na minha frente. As montanhas também vão estar lá.' },
    { id: 'paintball', w: 1080, h: 1440, item: 40, alt: 'Casal de máscara se beijando depois do paintball',
      titulo: 'Paintball', texto: 'No mesmo time, claro. Se cair em time separado eu me entrego: já perdi para você faz tempo.' },
    { id: 'alvo', r: ['respira, mira, confia', 'be', 'sans', 9], w: 736, h: 979, item: 26, alt: 'Casal de preto no estande de tiro, ele atrás ajudando a mirar',
      titulo: 'Atirar juntos', texto: 'Respira, mira e confia. Vale para o alvo e vale para a prova da OAB. Nos dois eu fico logo atrás de você.' },
    { id: 'moldura', w: 735, h: 905, alt: 'Mulher de casaco claro mirando no estande, com ajuda',
      titulo: 'O primeiro alvo na moldura', texto: 'O primeiro papel furado a gente enquadra e pendura aqui. Se for no centro, assinado por você. Se for na parede do estande, assinado por mim.' },
    { id: 'maos', r: ['um dia sem WhatsApp', 'e', 'serifa', 12], w: 727, h: 972, data: '2027-10-18', alt: 'Casal andando de mãos dadas à noite',
      titulo: 'Um dia sem WhatsApp', texto: 'Em 18 de outubro de 2026 foram 7.268 mensagens. Em 2027, nesse mesmo dia, quero zero. Vou estar com a mão ocupada.' },
    { id: 'cafe', r: ['café até embaçar o vidro', 't', 'serifa', 12], w: 736, h: 1104, alt: 'Casal rindo num café, visto pelo vidro embaçado',
      titulo: 'Café até embaçar o vidro', texto: 'Frio lá fora e a gente rindo de uma coisa que a mesa do lado nunca vai entender. O café esfria. Ninguém liga.' },
    { id: 'gauss', w: 736, h: 1308, alt: 'Caderno de física à luz do abajur, com a lei de Gauss escrita à mão',
      titulo: 'Cada um com a sua lei', texto: 'Você já avisou que eu te distraio. Então fica assim: você com o Código, eu com a Lei de Gauss, e quem falar primeiro paga o café. Vou falir.' },
    { id: 'estoico', w: 735, h: 1209, alt: 'Livro aberto na página “A origem do estoicismo”, com a foto de uma estátua romana de barba',
      titulo: 'Uma das nossas palavras', texto: '“Estoicismo é uma das nossas palavras como casal”, você escreveu, um minuto depois de eu amaldiçoar quinze gerações por causa do LED branco. Em 2027 eu aprendo com a minha estoica.' },
    { id: 'grafico', r: ['vai subir', 't', 'serifa', 15], w: 736, h: 981, alt: 'Homem de moletom branco apontando para um gráfico na tela de uma sala de reunião à noite',
      titulo: 'Eu no gráfico, você no contrato', texto: 'Eu aponto a linha e juro que vai subir. Você lê tudo até o fim e acha a cláusula que eu ia assinar rindo. Foi você que ofereceu: “pode me usar de chatgpt jurídico”.' },
    { id: 'sinuca', r: ['sinuca sem juiz', 'te', 'sans', 9.5], w: 736, h: 869, alt: 'Mesa de sinuca à luz baixa: ela deitada no pano azul, ele com o taco na mão',
      titulo: 'Sinuca sem juiz', texto: 'Quem perde paga a próxima ficha. Se você me distrair conta como tática, e eu vou jurar que foi por isso que perdi.' },
    { id: 'blumenau', r: ['Blumenau, por sua conta', 't', 'mao', 16], w: 736, h: 981, item: 21, alt: 'Rua de Blumenau à noite, com luzinhas e mesas na calçada',
      titulo: 'Blumenau, por sua conta', texto: 'Nessa é você que me leva. Eu entro com a fome e com a promessa de não falar alemão em público.' },
    { id: 'feira', r: ['feira hippie', 't', 'sans', 12], w: 736, h: 981, item: 36, alt: 'Feira de rua em Belo Horizonte, com barracas vermelhas e muita gente',
      titulo: 'Feira hippie', texto: 'Domingo de manhã em Belo Horizonte. Você para em todas as barracas, eu carrego as sacolas e finjo surpresa com cada uma.' },
    { id: 'louvor', r: ['louvor na beira do mar', 't', 'serifa', 8.5], w: 731, h: 545, alt: 'Pessoas de mãos levantadas louvando na praia ao pôr do sol',
      titulo: 'Louvor na beira do mar', texto: 'Mão levantada, pé na areia e o sol indo embora devagar. Se eu desafinar, canta mais alto do meu lado.' },
    { id: 'worship', r: ['sua red flag: worship', 't', 'sans', 9.5], w: 736, h: 1104, alt: 'Grupo louvando numa sala com luzinhas, violões e gente sentada no chão',
      titulo: 'A sua red flag', texto: 'Segundo você mesma, é gostar de worship. Então vai ser completo: luzinha no varal, gente no chão e dois violões, o meu e o seu, que nunca tocou. Até dezembro ele toca.' },
    { id: 'missa', r: ['de véu', 'bd', 'mao', 19], w: 714, h: 894, item: 61, alt: 'Mulheres de véu com vela na mão diante de um padre, numa igreja dourada',
      titulo: 'Uma missa de véu', texto: 'Você de véu, vela na mão, e eu calado por uma hora inteira. O latim a gente aprende. Ajoelhar, a gente já sabe.' },
    { id: 'oracao', r: ['cinco minutos de silêncio', 'b', 'serifa', 11], w: 736, h: 978, alt: 'Rapaz orando de cabeça baixa num banco de igreja',
      titulo: 'Cinco minutos de silêncio', texto: 'Antes de cada decisão grande do ano, um banco de igreja e cinco minutos quietos. Depois a gente conversa.' },
    { id: 'ombros', r: ['orar por alguém', 'b', 'serifa', 12], w: 736, h: 1103, alt: 'Casal orando de cabeça baixa, com as mãos nas costas de um homem curvado',
      titulo: 'Orar por alguém, os dois', texto: 'Seus pedidos de oração em outubro: um lado do fone e o pompom de cetim. Em 2027 a lista cresce. A sua mão, a minha e alguém no meio que precise das duas.' },
    { id: 'morro', r: ['abrir em João', 'be', 'mao', 17], w: 736, h: 1104, item: 22, alt: 'Casal lendo a Bíblia ao ar livre, aberta em João',
      titulo: 'Devocional no morro', texto: 'Subir o Morro do Lampião com a Bíblia na mochila, abrir em João lá em cima, ler um capítulo e ficar quieto com o resto.' },
    { id: 'cedinho', r: ['bem cedinho', 'm', 'mao', 18], w: 736, h: 981, alt: 'Duas Bíblias abertas numa canga na areia, com o sol baixo no mar',
      titulo: 'Devocional bem cedinho', texto: 'Essa foi você que pediu: “devocional juntos bem cedinho na praia”. Duas Bíblias, uma canga e a gente chegando antes do sol. Eu levo o café, você leva a cara de sono.' },
    { id: 'adois', r: ['todo dia, a dois', 't', 'mao', 13], w: 735, h: 490, alt: 'Casal sentado na grama, cada um com a sua Bíblia aberta, de mãos dadas',
      titulo: 'Todo dia, a dois', texto: 'Eu perguntei: devocional comigo todo dia? Você: “prometo amo”. Está por escrito, com data, e você estuda Direito. Uma mão vira a página, a outra fica na minha.' },
    { id: 'bencao', w: 1080, h: 1453, alt: 'Pastor beijando a cabeça de um bebê no colo',
      titulo: 'Um culto com bênção', texto: 'Um domingo para chegar cedo, sentar perto e sair de mão na cabeça, como quem ganhou bênção de pai.' },
    { id: 'orfanato', w: 799, h: 1080, alt: 'Menina rindo ao ganhar um urso de pelúcia',
      titulo: 'O nosso orfanato', texto: 'Você sempre quis ter um. Eu já tinha até o nome: Casa Sadraque, Mesaque e Abednego. Em 2027 a gente começa pequeno, um ursinho de cada vez, e você se apaixona por todo mundo.' },
    { id: 'palavra', w: 500, h: 500, alt: 'Pregador com a Bíblia aberta na mão',
      titulo: 'A Palavra, ao vivo', texto: 'Quem a gente ouve pelo fone, desta vez de frente. Primeira fileira, Bíblia aberta, celular no silencioso.' },
    { id: 'maresia', w: 736, h: 981, alt: 'Culto num salão de madeira com luminárias de palha',
      titulo: 'Culto com cheiro de mar', texto: 'Camiseta, cabelo molhado e prancha no carro. Se a gente achar uma igreja assim na ilha, já sei onde sentar no domingo.' }
  ];

  // papéis colados no meio das fotos
  var PAPEIS = {
    casa: '<p>Eu e a minha casa serviremos ao Senhor.</p><small>Josué 24.15</small>',
    reino: '<p>Buscar primeiro <em>o Reino</em></p><small>Mateus 6.33</small>',
    cordao: '<p>O cordão de três dobras não se rompe com facilidade.</p><small>Eclesiastes 4.12</small>',
    doutora: '<p>Dra. Nicolly</p><small>OAB de primeira</small>',
    dormir: '<p>dormir<br>antes das 5h</p>',
    mar: '<p>menos tela,<br>mais mar</p>',
    sujo: '<p>“tá sujo,<br>limpa aqui”</p>',
    nosso: '<p>Tudo isso<br>já é nosso</p>',
    grandes: '<p>Não nascemos<br>pra sonhos<i>pequenininhos</i></p>'
  };

  // o encaixe no celular, no tablet e no computador (a = árvore, p = proporção escolhida para cada papel)
  var QUADRO = {
    cel: { a: 'v(v(h(passaporte,v(ringue,palavra_ano)),h(v(v(date,v(v(hamburguer,v(sujo,v(pizza,v(grafico,morro)))),v(oficina,guerras))),grandes),v(v(sala,v(v(h(prancha,sinuca),h(v(alvo,v(bencao,reino)),v(v(nosso,tatame),missa))),louvor)),adois))),h(v(h(arpao,gauss),h(v(v(v(v(worship,v(estrada,doutora)),v(v(v(treino,paintball),mar),v(show,standup))),v(moldura,estoico)),cordao),v(oracao,v(v(v(pao,sol),cafe),v(barraca,v(v(orfanato,fogao),cedinho)))))),v(v(jesuscopy,v(v(v(v(v(casa,feira),palavra),v(narnia,v(v(djavan,cozinho),maos))),blumenau),dormir)),v(ombros,maresia))))', p: { casa: 1, reino: 1.55, cordao: 1.2, doutora: 1, dormir: 1.3, mar: 1.35, sujo: 1.3, nosso: 1.6, grandes: 1.35, palavra_ano: 1.7 } },
    tab: { a: 'h(v(v(v(reino,v(v(v(date,v(morro,v(v(casa,ombros),v(cedinho,cordao)))),worship),palavra)),sol),mar),v(h(louvor,h(h(adois,doutora),ringue)),v(v(h(h(missa,h(h(prancha,alvo),pao)),paintball),v(h(h(jesuscopy,barraca),h(orfanato,h(gauss,hamburguer))),h(v(h(v(maresia,cafe),sala),h(h(arpao,bencao),estoico)),h(v(sujo,v(v(guerras,maos),nosso)),v(tatame,v(cozinho,passaporte)))))),h(v(oficina,v(djavan,pizza)),h(h(h(v(oracao,v(v(grandes,blumenau),sinuca)),v(v(v(feira,fogao),narnia),dormir)),v(v(moldura,v(show,estrada)),grafico)),v(treino,v(palavra_ano,standup)))))))', p: { casa: 1.2, reino: 1.25, cordao: 1.2, doutora: 1, dormir: 1.3, mar: 1.35, sujo: 1.3, nosso: 1.25, grandes: 1.35, palavra_ano: 1.2 } },
    pc: { a: 'v(h(h(v(v(v(sujo,v(hamburguer,gauss)),v(v(mar,standup),estoico)),doutora),v(h(passaporte,h(h(h(paintball,treino),cafe),sol)),h(h(v(v(h(v(v(estrada,alvo),maos),v(palavra_ano,v(ringue,barraca))),h(fogao,orfanato)),h(moldura,louvor)),v(sala,h(v(date,v(jesuscopy,casa)),v(v(nosso,morro),oracao)))),v(v(grandes,v(blumenau,missa)),v(worship,djavan))))),h(v(v(ombros,guerras),v(v(oficina,bencao),v(narnia,pao))),v(v(reino,v(v(v(palavra,maresia),v(prancha,cordao)),cedinho)),v(tatame,dormir)))),h(sinuca,h(pizza,h(h(arpao,adois),h(h(grafico,h(feira,show)),cozinho)))))', p: { casa: 1.2, reino: 1.55, cordao: 1.45, doutora: 1, dormir: 1.6, mar: 1.35, sujo: 1.3, nosso: 1.6, grandes: 1.35, palavra_ano: 1.7 } }
  };

  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var SETA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  // tira de papel com a borda rasgada
  var RASGADO = '<svg viewBox="0 0 400 74" preserveAspectRatio="none"><defs><filter id="vb-rasgo" x="-4%" y="-20%" width="108%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".035 .09" numOctaves="4" seed="7"/><feDisplacementMap in="SourceGraphic" scale="11" xChannelSelector="R" yChannelSelector="G"/></filter></defs>' +
    '<rect x="6" y="5" width="388" height="64" fill="#fff" filter="url(#vb-rasgo)"/><rect x="9" y="9" width="382" height="56" fill="#F3EADB" filter="url(#vb-rasgo)"/></svg>';
  var FECHAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  var ctx = null, raiz = null, aberto = null, focoAntes = null, relogio = 0, medidor = null;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function dois(n) { return (n < 10 ? '0' : '') + n; }
  function hoje() { var d = new Date(); return d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate()); }
  function dia(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function faltam(iso) { return Math.round((dia(iso) - dia(hoje())) / 864e5); }
  function porExtenso(iso) { var d = dia(iso); return d.getDate() + ' de ' + MESES[d.getMonth()]; }
  function curta(iso) { var d = dia(iso); return d.getDate() + ' ' + MESES[d.getMonth()].slice(0, 3); }
  function contagem(iso) { var n = faltam(iso); return n > 1 ? 'faltam ' + n + ' dias' : n === 1 ? 'é amanhã' : n === 0 ? 'é hoje' : ''; }
  function calmo() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  /* ---------- estado ---------- */
  function meu() { var c = ctx.dados.vision || (ctx.dados.vision = {}); c.vividos = c.vividos || {}; c.meus = c.meus || []; c.palavra = c.palavra || ''; return c; }
  function lista() { return ctx.dados.listaNos || (ctx.dados.listaNos = {}); }
  function colados() { return meu().meus.map(function (m) { return { id: m.id, w: m.w || 3, h: m.h || 4, foto: m.foto, alt: m.titulo || 'Foto que a Nick colou', titulo: m.titulo, texto: m.texto, dela: 1 }; }); }
  function todos() { return SONHOS.concat(colados()); }
  function achar(id) { return todos().filter(function (s) { return s.id === id; })[0]; }
  // sonho que está na Lista usa a marca da Lista; os outros, a marca daqui
  function vivido(s) { return (s.item ? lista()[s.item] : meu().vividos[s.id]) || ''; }
  function marcar(s, sim) {
    var onde = s.item ? lista() : meu().vividos, k = s.item || s.id;
    if (sim) onde[k] = hoje(); else delete onde[k];
    return ctx.salvar();
  }

  /* ---------- encaixe ---------- */
  function ler(txt) { // 'v(h(a,b),c)' -> ['v', ['h', 'a', 'b'], 'c']
    var i = 0;
    function no() {
      if ((txt[i] === 'h' || txt[i] === 'v') && txt[i + 1] === '(') { var o = txt[i]; i += 2; var a = no(); i++; var b = no(); i++; return [o, a, b]; }
      var j = i; while (i < txt.length && txt[i] !== ',' && txt[i] !== ')') i++; return txt.slice(j, i);
    }
    return no();
  }
  function razao(n, r) { if (typeof n === 'string') return r[n]; var a = razao(n[1], r), b = razao(n[2], r); return n[0] === 'h' ? a + b : 1 / (1 / a + 1 / b); }
  function repartir(n, r, x, y, w, h, out) {
    if (typeof n === 'string') { out[n] = [x, y, w, h]; return out; }
    var a = razao(n[1], r), b = razao(n[2], r), p = n[0] === 'h' ? a / (a + b) : b / (a + b);
    if (n[0] === 'h') { repartir(n[1], r, x, y, w * p, h, out); repartir(n[2], r, x + w * p, y, w * (1 - p), h, out); }
    else { repartir(n[1], r, x, y, w, h * p, out); repartir(n[2], r, x, y + h * p, w, h * (1 - p), out); }
    return out;
  }
  // a foto que ela cola entra no meio das outras: testa todos os lugares e fica no que menos mexe no quadro
  function enfiar(n, r, id) {
    var antes = repartir(n, r, 0, 0, 1, 1 / razao(n, r), {}), nomes = Object.keys(antes), melhor = null, nota = Infinity;
    var areas = nomes.map(function (k) { return antes[k][2] * antes[k][3]; }).sort(function (a, b) { return a - b; }), meia = areas[areas.length >> 1] * 1.2;
    var min = Math.min.apply(null, nomes.map(function (k) { return antes[k][2]; })) * .97;
    function testar(t) {
      var d = repartir(t, r, 0, 0, 1, 1 / razao(t, r), {}), c = 2 * Math.pow(Math.log(d[id][2] * d[id][3] / meia), 2), a = antes.sala, b = d.sala;
      nomes.forEach(function (k) { var q = Math.log(d[k][2] * d[k][3] / (antes[k][2] * antes[k][3])); c += q * q * (k === 'sala' ? 6 : 1); });
      Object.keys(d).forEach(function (k) { if (d[k][2] < min) c += 40 * Math.pow(min / d[k][2] - 1, 1.3); });
      c += 30 * (Math.pow(b[0] - a[0], 2) + Math.pow(b[1] - a[1], 2));
      if (c < nota) { nota = c; melhor = t; }
    }
    (function andar(m, inteira) {
      [['h', m, id], ['h', id, m], ['v', m, id], ['v', id, m]].forEach(function (x) { testar(inteira(x)); });
      if (typeof m === 'string') return;
      andar(m[1], function (x) { return inteira([m[0], x, m[2]]); });
      andar(m[2], function (x) { return inteira([m[0], m[1], x]); });
    })(n, function (x) { return x; });
    return melhor;
  }
  var pronta = {}; // encaixe já calculado para as fotos dela
  function comAsDela(n, r, dela, qual) {
    var chave = qual + dela.map(function (s) { return s.id + s.w + 'x' + s.h; }).join();
    if (pronta.chave !== chave) { dela.forEach(function (s) { r[s.id] = s.w / s.h; n = enfiar(n, r, s.id); }); pronta = { chave: chave, n: n }; }
    else dela.forEach(function (s) { r[s.id] = s.w / s.h; });
    return pronta.n;
  }

  /* ---------- peças ---------- */
  function imagem(s, grande, extra) {
    var src = s.foto ? 'src="' + s.foto + '"' : ctx.origem('img/nos-vision-' + s.id + (grande ? '' : '-p') + '.webp');
    return '<img ' + src + (s.id === 'sala' ? ' fetchpriority="high"' : '') + ' width="' + s.w + '" height="' + s.h + '" alt="' + esc(s.alt) + '" decoding="async" ' + (extra || '') + ' />';
  }
  function lugar(q, i, meio) {
    var d = Math.hypot(q[0] + q[2] / 2 - meio[0], (q[1] + q[3] / 2 - meio[1]) * meio[2]);
    // .7px a mais em cada lado: as vizinhas se encostam sem fresta
    return 'left:' + (q[0] * 100).toFixed(3) + '%;top:' + (q[1] * 100).toFixed(3) + '%;width:calc(' + (q[2] * 100).toFixed(3) + '% + .7px);height:calc(' + (q[3] * 100).toFixed(3) + '% + .7px);--d:' + d.toFixed(3) + ';--g:' + (i * 47 % 9 - 4) + ';--z:' + (i * 31 % 7 + 1);
  }
  function peca(s, q, i, meio) {
    var r = s.r, heroi = s.id === 'sala';
    return '<button type="button" class="vb-peca' + (heroi ? ' vb-peca--heroi' : '') + (vivido(s) ? ' viva' : '') + '" data-sonho="' + s.id + '" aria-label="' + esc(s.titulo || s.alt) + '" style="' + lugar(q, i, meio) + '">' +
      imagem(s) + (r ? '<span class="vb-dito vb-dito--' + r[2] + ' ' + r[1] + '" style="--t:' + r[3] + '">' + esc(r[0]) + '</span>' : '') +
      (s.dela && s.titulo ? '<span class="vb-etiqueta"><span>' + esc(s.titulo) + '</span></span>' : '') + (heroi ? letreiro() : '') + '</button>';
  }
  function papel(k, q, i, meio) {
    if (k === 'palavra_ano') return '<button type="button" class="vb-peca vb-papel vb-papel--palavra" data-palavra style="' + lugar(q, i, meio) + '">' + palavra() + '</button>';
    return '<div class="vb-peca vb-papel vb-papel--' + k + '" style="' + lugar(q, i, meio) + '"><div class="vb-papel__miolo">' + PAPEIS[k] + '</div></div>';
  }
  function palavra() {
    var p = meu().palavra;
    return '<div class="vb-papel__miolo">' + (p ? '<p class="acesa">' + esc(p) + '</p><small>a palavra de ' + ANO + '</small>' : '<p>sua palavra<br>para ' + ANO + '</p><small>toca para escrever</small>') + '</div>';
  }
  // por cima das fotos: [de quem, x, y (na foto), giro, o quê]
  function porCima(rects) {
    function em(id, x, y, giro, cls, html) { var q = rects[id]; return '<div class="vb-cima ' + cls + '" aria-hidden="true" style="left:' + ((q[0] + q[2] * x) * 100).toFixed(2) + '%;top:' + ((q[1] + q[3] * y) * 100).toFixed(2) + '%;--w:' + (q[2] * 100).toFixed(2) + ';--gira:' + giro + 'deg">' + html + '</div>'; }
    function ingresso(id, x, y, giro) { var s = achar(id), d = dia(s.data); return em(id, x, y, giro, 'vb-ingresso', '<span><b>' + d.getDate() + '</b> ' + MESES[d.getMonth()].slice(0, 3) + '</span>'); }
    return em('sala', .5, .85, -2.4, 'vb-titulo', '<span>' + RASGADO + 'Vision Board</span>') + ingresso('narnia', .5, .065, -4) + ingresso('djavan', .72, .06, 5) + ingresso('jesuscopy', .7, .05, -5) + ingresso('guerras', .3, .05, 4);
  }
  // algarismos de tubo de néon, um traço só
  var TUBO = {
    2: 'M6 40C6 17 23 4 46 4c24 0 40 15 40 38 0 21-13 35-33 52L9 137q-5 9 4 9h75',
    0: 'M46 4C18 4 4 34 4 75s14 71 42 71 42-30 42-71S74 4 46 4Z',
    7: 'M4 4h78q9 0 6 8L38 146',
    6: 'M72 7C33 15 4 55 4 101c0 27 18 45 42 45s42-18 42-43-18-40-42-40C27 63 10 76 5 95'
  };
  function letreiro() {
    var antes = hoje() < ANO + '-01-01'; // até a virada, o 6 ainda pisca e vira 7
    function tubo(n, x, cls) {
      var p = '<path d="' + TUBO[n] + '"/>';
      return '<g class="tubo ' + cls + '" transform="translate(' + x + ' 0)"><g class="vidro">' + p + '</g><g class="luz"><g filter="url(#vb-halo)" class="halo">' + p + '</g><g filter="url(#vb-brilho)" class="brilho">' + p + '</g><g class="fio">' + p + '</g></g></g>';
    }
    return '<svg class="vb-neon' + (antes ? ' vb-neon--vira' : '') + '" viewBox="-40 -36 536 222" aria-hidden="true">' +
      '<defs><filter id="vb-halo" filterUnits="userSpaceOnUse" x="-90" y="-90" width="320" height="340"><feGaussianBlur stdDeviation="15"/></filter>' +
      '<filter id="vb-brilho" filterUnits="userSpaceOnUse" x="-60" y="-60" width="260" height="280"><feGaussianBlur stdDeviation="3.6"/></filter></defs>' +
      tubo(2, 0, 't1') + tubo(0, 121, 't2') + tubo(2, 242, 't3') + (antes ? tubo(6, 364, 'velho') : '') + tubo(7, 364, 't4') + '</svg>';
  }

  /* ---------- quadro ---------- */
  var FAIXAS = ['(min-width: 1100px)', '(min-width: 640px)'].map(function (m) { return window.matchMedia ? window.matchMedia(m) : { matches: false }; });
  function tamanhoDaTela() { return FAIXAS[0].matches ? 'pc' : FAIXAS[1].matches ? 'tab' : 'cel'; }
  function quadro() {
    var qual = tamanhoDaTela(), q = QUADRO[qual], r = {}, n = ler(q.a), dela = colados();
    SONHOS.forEach(function (s) { r[s.id] = s.w / s.h; });
    Object.keys(q.p).forEach(function (k) { r[k] = q.p[k]; });
    if (dela.length) n = comAsDela(n, r, dela, qual);
    var total = razao(n, r), rects = repartir(n, r, 0, 0, 1, 1, {}), h = rects.sala, meio = [h[0] + h[2] / 2, h[1] + h[3] / 2, 1 / total], i = 0;
    return '<div class="vb-quadro" style="aspect-ratio:' + total.toFixed(5) + '">' + Object.keys(rects).map(function (k) {
      var s = achar(k); i++;
      if (s) return peca(s, rects[k], i, meio);
      return papel(k, rects[k], i, meio);
    }).join('') + porCima(rects) + '</div>';
  }
  // cada papel usa a maior letra que cabe nele
  function ajustarLetras() {
    if (!raiz) return;
    raiz.querySelectorAll('.vb-papel__miolo').forEach(function (m) {
      var c = m.parentNode, a = 6, b = 90;
      for (var i = 0; i < 8; i++) { var t = (a + b) / 2; m.style.fontSize = t + 'px'; if (m.scrollWidth <= c.clientWidth && m.offsetHeight <= c.clientHeight) a = t; else b = t; }
      m.style.fontSize = Math.floor(a * 10) / 10 + 'px';
    });
  }

  /* ---------- página ---------- */
  function render(c) {
    ctx = c;
    return '<article class="vb"><h1 class="vb-oculto">Vision Board ' + ANO + '</h1>' +
      '<div class="vb-mural"><div data-quadro>' + quadro() + '</div>' +
        '<div class="vb-colar"><button type="button" class="btn btn--sem-beam" data-colar aria-label="Colar uma foto"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Colar<span>uma foto</span></button></div></div>' +
      '<div class="vb-pe"><p><b data-conta></b> Toca numa foto para abrir o sonho.</p><button type="button" class="btn btn--cheio" data-colar>Colar uma foto</button></div>' + datas() + '</article>';
  }
  function datas() {
    var d = SONHOS.filter(function (s) { return s.data; }).sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    return '<section class="vb-datas"><h2>Já tem data</h2><ol>' + d.map(function (s) {
      var n = dia(s.data);
      return '<li><button type="button" data-sonho="' + s.id + '"><time datetime="' + s.data + '"><b>' + n.getDate() + '</b>' + MESES[n.getMonth()].slice(0, 3) + '</time><span>' + esc(s.titulo) + '</span><em>' + (vivido(s) ? 'vivido' : (s.previsto ? 'previsto · ' : '') + contagem(s.data).replace('faltam ', '')) + '</em></button></li>';
    }).join('') + '</ol></section>';
  }
  function contar() {
    var t = todos(), n = t.filter(vivido).length, c = raiz.querySelector('[data-conta]');
    if (c) c.textContent = n ? n + ' de ' + t.length + ' sonhos já vividos.' : t.length + ' sonhos para ' + ANO + '.';
  }
  function atualizar() {
    if (!raiz) return;
    raiz.querySelectorAll('.vb-peca[data-sonho]').forEach(function (b) { var s = achar(b.dataset.sonho); b.classList.toggle('viva', !!(s && vivido(s))); });
    var d = raiz.querySelector('.vb-datas'); if (d) d.outerHTML = datas();
    contar();
  }
  function remontar(parado) {
    if (!raiz) return;
    var q = raiz.querySelector('[data-quadro]');
    q.innerHTML = quadro(); q.firstChild.classList.toggle('pronto', !!parado);
    ctx.preencher(q); ajustarLetras(); contar();
  }
  function virou() { remontar(true); }
  function deixarCair(q) {
    var t0 = performance.now(), v = [].map.call(q.querySelectorAll('.vb-peca'), function (p) {
      var im = p.querySelector('img'), d = Math.min(parseFloat(p.style.getPropertyValue('--d')) * 640, 1500);
      function vai() { if (p.classList.contains('cai')) return; p.style.animationDelay = Math.max(0, d - (performance.now() - t0)).toFixed(0) + 'ms'; p.classList.add('cai'); }
      if (!im) vai(); else if (im.getAttribute('src') && im.decode) im.decode().then(vai, vai); else im.addEventListener('load', vai);
      return vai;
    });
    setTimeout(function () { v.forEach(function (vai) { vai(); }); }, 4000); // internet ruim: mostra o que tiver
  }

  function iniciar(r, c) {
    sair();
    if (!r) return;
    ctx = c; raiz = r;
    raiz.addEventListener('click', clique);
    FAIXAS.forEach(function (m) { if (m.addEventListener) m.addEventListener('change', virou); });
    if (c.semEntrada || calmo()) raiz.querySelector('.vb-quadro').classList.add('pronto'); else deixarCair(raiz);
    if ('ResizeObserver' in window) { medidor = new ResizeObserver(ajustarLetras); medidor.observe(raiz); }
    ajustarLetras(); contar();
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', ajustarLetras); // a letra chega depois e muda de largura
  }
  function sair() {
    clearTimeout(relogio);
    if (medidor) { medidor.disconnect(); medidor = null; }
    if (document.fonts && document.fonts.removeEventListener) document.fonts.removeEventListener('loadingdone', ajustarLetras);
    FAIXAS.forEach(function (m) { if (m.removeEventListener) m.removeEventListener('change', virou); });
    fecharSonho(true);
    raiz = null;
  }
  function clique(ev) {
    var a;
    if ((a = ev.target.closest('[data-sonho]'))) abrirSonho(a.dataset.sonho, a);
    else if (ev.target.closest('[data-colar]')) colar();
    else if (ev.target.closest('[data-palavra]')) escreverPalavra();
  }

  /* ---------- o sonho aberto (tela cheia) ---------- */
  function miolo(s) {
    var v = vivido(s), t = todos(), i = t.findIndex(function (x) { return x.id === s.id; }), marcas = [];
    if (s.data) marcas.push('<span>' + (s.previsto ? 'Previsto para ' : '') + porExtenso(s.data) + (contagem(s.data) && !v ? ' · ' + contagem(s.data) : '') + '</span>');
    if (s.item) marcas.push('<a href="#/lista">nº ' + s.item + ' da Lista</a>');
    return '<div class="vb-sonho__fundo" aria-hidden="true">' + imagem(s) + '</div>' +
      '<div class="vb-sonho__barra"><span>' + (i + 1) + ' de ' + t.length + '</span><button type="button" class="btn btn--icone btn--sem-beam" data-q="fechar" aria-label="Fechar">' + FECHAR + '</button></div>' +
      '<div class="vb-sonho__foto" style="--r:' + (s.w / s.h).toFixed(3) + '">' + imagem(s, true) + '</div>' +
      '<div class="vb-sonho__texto"><h2 id="vb-sonho-titulo">' + esc(s.titulo || 'Colado por você') + '</h2>' + (s.texto ? '<p>' + esc(s.texto) + '</p>' : '') +
        (marcas.length ? '<div class="vb-sonho__marcas">' + marcas.join('') + '</div>' : '') +
        '<div class="vb-sonho__acoes">' +
          (v ? '<p class="vb-sonho__viva">Vivido em ' + porExtenso(v) + '</p><button type="button" class="btn btn--peq btn--sem-beam" data-q="desfazer">desfazer</button>'
             : '<button type="button" class="btn btn--cheio" data-q="viver">Vivemos isso</button>') +
          (s.data && !v && faltam(s.data) >= 0 && !ctx.naAgenda(s) ? '<button type="button" class="btn btn--sem-beam" data-q="agenda">Pôr na minha agenda</button>' : '') +
          (s.dela ? '<button type="button" class="btn btn--peq btn--sem-beam" data-q="tirar">Tirar do quadro</button>' : '') +
        '</div></div>' +
      '<div class="vb-sonho__passos"><button type="button" class="btn btn--icone btn--sem-beam volta" data-q="antes" aria-label="Sonho anterior">' + SETA + '</button><button type="button" class="btn btn--icone btn--sem-beam" data-q="depois" aria-label="Próximo sonho">' + SETA + '</button></div>';
  }
  function comTransicao(mudar) {
    if (document.startViewTransition && !calmo()) { var t = document.startViewTransition(mudar); t.ready.catch(function () {}); return t.finished; }
    mudar(); return Promise.resolve();
  }
  function encher(el, s, lado) {
    el.className = 'vb-sonho' + (vivido(s) ? ' viva' : '') + (s.w > s.h ? ' larga' : '') + (lado ? ' veio-' + lado : '');
    el.innerHTML = miolo(s);
    el.dataset.id = s.id;
    ctx.preencher(el);
  }
  function pecaDe(id) { return raiz && raiz.querySelector('.vb-peca[data-sonho="' + id + '"]'); }
  function abrirSonho(id, botao) {
    var s = achar(id); if (!s || aberto) return;
    focoAntes = botao || null;
    var img = botao && botao.querySelector('img'), el = document.createElement('div');
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'vb-sonho-titulo'); el.setAttribute('data-lenis-prevent', '');
    if (img && img.naturalWidth) img.style.viewTransitionName = 'capa';
    aberto = el;
    comTransicao(function () {
      if (img) img.style.viewTransitionName = '';
      encher(el, s);
      document.body.appendChild(el);
      document.documentElement.classList.add('vb-trancada');
      var f = el.querySelector('.vb-sonho__foto img'); if (f && img && img.naturalWidth) f.style.viewTransitionName = 'capa';
      return f && f.decode && f.getAttribute('src') ? Promise.race([f.decode().catch(function () {}), new Promise(function (ok) { setTimeout(ok, 350); })]) : null;
    }).then(function () { var f = el.querySelector('.vb-sonho__foto img'); if (f) f.style.viewTransitionName = ''; }, function () {});
    el.addEventListener('click', noSonho);
    var x0 = null, y0 = 0;
    el.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.6) passar(dx < 0 ? 1 : -1);
    }, { passive: true });
    document.addEventListener('keydown', tecla, true);
    relogio = setTimeout(function () { var b = el.querySelector('[data-q="fechar"]'); if (b) b.focus({ preventScroll: true }); }, 80);
  }
  function fecharSonho(seco) {
    if (!aberto) return;
    var el = aberto; aberto = null;
    document.removeEventListener('keydown', tecla, true);
    document.documentElement.classList.remove('vb-trancada');
    if (seco) { el.remove(); return; }
    var volta = pecaDe(el.dataset.id);
    if (volta) { var r = volta.getBoundingClientRect(); if (r.bottom < 60 || r.top > window.innerHeight - 90) volta.scrollIntoView({ block: 'center' }); }
    comTransicao(function () { el.remove(); });
    var foco = volta || focoAntes; if (foco && document.contains(foco)) foco.focus({ preventScroll: true });
  }
  function passar(n) {
    var t = todos(), i = t.findIndex(function (s) { return s.id === aberto.dataset.id; });
    encher(aberto, t[(i + n + t.length) % t.length], n > 0 ? 'direita' : 'esquerda');
    aberto.scrollTop = 0;
  }
  function tecla(ev) {
    if (!aberto) return;
    if (ev.key === 'Escape') { ev.stopPropagation(); fecharSonho(); }
    else if (ev.key === 'ArrowRight') passar(1);
    else if (ev.key === 'ArrowLeft') passar(-1);
    else if (ev.key === 'Tab') {
      var f = aberto.querySelectorAll('button, a[href]'), a = f[0], z = f[f.length - 1];
      if (ev.shiftKey && document.activeElement === a) { ev.preventDefault(); z.focus(); } else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); }
    }
  }
  function noSonho(ev) {
    var b = ev.target.closest('[data-q]');
    if (!b) { if (ev.target.closest('a[href^="#/"]')) fecharSonho(true); return; }
    var q = b.dataset.q, s = achar(aberto.dataset.id);
    if (q === 'fechar') fecharSonho();
    else if (q === 'antes') passar(-1);
    else if (q === 'depois') passar(1);
    else if (q === 'viver' || q === 'desfazer') {
      marcar(s, q === 'viver'); encher(aberto, s); atualizar();
      if (q === 'viver') { aberto.classList.add('acendeu'); ctx.toast(todos().every(vivido) ? 'O quadro inteiro vivido 🤍' : 'Mais um sonho vivido'); }
    } else if (q === 'agenda') { ctx.agendar(s); b.remove(); ctx.toast(porExtenso(s.data) + ' está na sua agenda'); }
    else if (q === 'tirar') {
      if (!b.dataset.certeza) { b.dataset.certeza = 1; b.textContent = 'Tocar de novo para tirar'; return; }
      meu().meus = meu().meus.filter(function (m) { return m.id !== s.id; }); delete meu().vividos[s.id];
      ctx.salvar(); fecharSonho(true); remontar(true); atualizar();
    }
  }

  /* ---------- palavra do ano e fotos dela ---------- */
  function escreverPalavra() {
    var m = ctx.modal('Sua palavra para ' + ANO, '<form class="form"><label class="campo"><span class="campo__rotulo">Uma só, para o ano todo</span><input name="palavra" maxlength="16" autocomplete="off" value="' + esc(meu().palavra) + '" /></label>' +
      '<div class="form__acoes"><span></span><button class="btn btn--cheio" type="submit">Acender</button></div></form>'), f = m.querySelector('form');
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); ev.stopPropagation();
      meu().palavra = f.palavra.value.trim().slice(0, 16); ctx.salvar(); ctx.fecharModal();
      var p = raiz && raiz.querySelector('[data-palavra]'); if (p) { p.innerHTML = palavra(); ajustarLetras(); p.scrollIntoView({ block: 'center', behavior: calmo() ? 'auto' : 'smooth' }); }
    });
  }
  function colar() {
    var m = ctx.modal('Colar no quadro', '<form class="form"><label class="vb-escolher"><input type="file" name="foto" accept="image/*" /><span data-previa>Escolher a foto</span></label>' +
      '<label class="campo"><span class="campo__rotulo">O que é esse sonho? (opcional)</span><input name="titulo" maxlength="40" placeholder="ex.: colar grau de rosa" /></label>' +
      '<label class="campo"><span class="campo__rotulo">Um recado para vocês em dezembro (opcional)</span><textarea name="texto" maxlength="280"></textarea></label>' +
      '<div class="form__acoes"><span></span><button class="btn btn--cheio" type="submit">Colar</button></div></form>');
    var f = m.querySelector('form'), pronta = null;
    f.foto.addEventListener('change', function () {
      var arq = f.foto.files[0], onde = f.querySelector('[data-previa]'); if (!arq) return;
      onde.textContent = 'Preparando…';
      encolher(arq).then(function (r) { pronta = r; onde.innerHTML = '<img src="' + r.foto + '" alt="" />'; }, function () { pronta = null; onde.textContent = 'Não consegui abrir essa foto. Tenta outra.'; });
    });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); ev.stopPropagation();
      if (!pronta) { f.querySelector('[data-previa]').textContent = 'Falta escolher a foto'; return; }
      var novo = { id: 'n' + Date.now().toString(36), titulo: f.titulo.value.trim(), texto: f.texto.value.trim(), foto: pronta.foto, w: pronta.w, h: pronta.h };
      meu().meus.push(novo);
      if (!ctx.salvar()) { meu().meus.pop(); ctx.salvar(); ctx.toast('Este aparelho está sem espaço para mais fotos'); return; }
      ctx.fecharModal(); remontar(true); ctx.toast('Colado no quadro');
      var p = pecaDe(novo.id); if (p) { p.classList.add('nova'); p.scrollIntoView({ block: 'center', behavior: calmo() ? 'auto' : 'smooth' }); }
    });
  }
  // a foto do celular vira uma cópia pequena (cabe no aparelho e no backup)
  function encolher(arq) {
    return new Promise(function (ok, erro) {
      var u = URL.createObjectURL(arq), i = new Image();
      i.onerror = function () { URL.revokeObjectURL(u); erro(); };
      i.onload = function () {
        var e = Math.min(1, 900 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.round(i.naturalWidth * e); c.height = Math.round(i.naturalHeight * e);
        c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        ok({ foto: c.toDataURL('image/jpeg', 0.78), w: c.width, h: c.height });
      };
      i.src = u;
    });
  }

  return { render: render, iniciar: iniciar, sair: sair, sonhos: SONHOS, quadro: QUADRO };
})();
