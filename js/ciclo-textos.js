/*
 * Aba "Ciclo" · O Diário de Nós, caderno dela: os textos
 * Aqui só mora conteúdo geral (fases, avisos, consultório, biblioteca, a página do Vi).
 * Nenhuma data e nenhum sintoma dela entram neste arquivo: isso fica só no aparelho (js/ciclo.js).
 * Todo número citado aponta para FONTES. Mudou um número? Confira a fonte antes.
 */
window.CicloTextos = (function () {
  'use strict';

  var FONTES = {
    figo: ['Manual MSD: parâmetros normais da menstruação (FIGO)', 'https://www.msdmanuals.com/professional/multimedia/table/normal-menstrual-parameters'],
    bull: ['Bull e colegas, 2019: 612 mil ciclos medidos', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6710244'],
    wilcox: ['Wilcox e colegas, BMJ 2000: a janela fértil dia a dia', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC27529'],
    tpm: ['American Family Physician, 2016: TPM e TDPM', 'https://www.aafp.org/pubs/afp/issues/2016/0801/p236.html'],
    nhsTpm: ['NHS: síndrome pré-menstrual', 'https://www.nhs.uk/conditions/pre-menstrual-syndrome/'],
    nhs: ['NHS: menstruação', 'https://www.nhs.uk/conditions/periods/'],
    nhsTeste: ['NHS: teste de gravidez', 'https://www.nhs.uk/pregnancy/trying-for-a-baby/doing-a-pregnancy-test/'],
    nhsSecrecao: ['NHS: secreção vaginal', 'https://www.nhs.uk/symptoms/vaginal-discharge'],
    cdc: ['CDC: sangramento menstrual intenso', 'https://www.cdc.gov/female-blood-disorders/about/heavy-menstrual-bleeding.html'],
    colica: ['American Family Physician, 2021: cólica menstrual', 'https://www.aafp.org/pubs/afp/issues/2021/0800/p164.html'],
    calor: ['Frontiers in Medicine, 2025: calor contra a cólica (22 estudos)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12876241'],
    mover: ['Armour e colegas, 2019: exercício e autocuidado na cólica', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6337810'],
    treino: ['McNulty e colegas, 2020: treino em cada fase do ciclo', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7497427/'],
    casal: ['Ussher e Perz, 2017: TPM e o papel do parceiro', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5395168'],
    desejo: ['Roney e Simmons, 2013: hormônios e desejo', 'https://pubmed.ncbi.nlm.nih.gov/23601091/'],
    calorCorpo: ['Baker e colegas, 2020: temperatura do corpo e ciclo', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7575238'],
    oms: ['OMS: endometriose', 'https://www.who.int/news-room/fact-sheets/detail/endometriosis'],
    sop: ['Manual MSD: síndrome dos ovários policísticos', 'https://www.msdmanuals.com/pt/casa/problemas-de-sa%C3%BAde-feminina/dist%C3%BArbios-menstruais-e-sangramento-uteino-an%C3%B4malo/s%C3%ADndrome-do-ov%C3%A1rio-polic%C3%ADstico-sop'],
    tabelinha: ['UPMC, com dados do colégio americano de ginecologia: tabelinha', 'https://www.upmc.com/healthbeat/pregnancy-childbirth/natural-family-planning-benefits'],
    mar: ['Penn Medicine: nadar menstruada, cinco mitos', 'https://pennmedicine.org/updates/blogs/womens-health/2016/june/swimming-and-your-period-5-myths-debunked'],
    mancha: ['Academia Americana de Dermatologia: melasma', 'https://www.aad.org/public/diseases/a-z/melasma-causes'],
    hcg: ['Barnhart e colegas, 2016: a subida do beta hCG', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4993627/'],
    chance: ['Wilcox e colegas, NEJM 1995: a chance em cada dia fértil', 'https://pubmed.ncbi.nlm.nih.gov/7477165/'],
    cvv: ['CVV: apoio emocional 24 horas, telefone 188', 'https://cvv.org.br/'],
    folico: ['Conitec, Ministério da Saúde: ácido fólico antes da gravidez', 'https://www.gov.br/conitec/pt-br/midias/consultas/2018/relatorio_acidofolico_vite-disturbiostuboneural-cp29_2018.pdf'],
    gineco: ['CNN Brasil: a primeira consulta com ginecologista', 'https://www.cnnbrasil.com.br/saude/primeira-consulta-com-ginecologista-quando-e-como-ela-deve-acontecer/']
  };

  /* =========================================================
     AS QUATRO FASES
     ========================================================= */
  var FASES = {
    menstrual: { nome: 'Menstruação', sentir: 'acolhida', curto: 'menstruação' },
    folicular: { nome: 'Folicular', sentir: 'viva', curto: 'fase folicular' },
    ovulacao: { nome: 'Ovulação', sentir: 'desejada', curto: 'ovulação' },
    lutea: { nome: 'Lútea', sentir: 'segura', curto: 'fase lútea' }
  };

  // manchete da capa: [selo, título, texto]. As primeiras valem para os primeiros dias da fase; depois elas giram.
  var MANCHETES = {
    menstrual: [
      ['Plantão', 'Primeiro dia. Silêncio no plenário', 'Estrogênio e progesterona estão no ponto mais baixo do mês, e o útero começou a trocar o revestimento. Cólica do ciclo costuma durar de 8 a 72 horas. Calor na barriga, água e um compromisso a menos resolvem mais do que parece.'],
      ['Saúde', 'O corpo faz mudança e você carrega as caixas', 'O fluxo costuma ser maior nos dois primeiros dias. Cansaço aqui não é falta de vontade, é obra em andamento. A redação recomenda sofá sem culpa e jantar sem louça.'],
      ['Saúde', 'A pior parte costuma ficar para trás', 'Para muita mulher a dor cede por volta do terceiro dia. Se hoje ainda está forte, anote: dor que não obedece ao calendário é informação para a consulta, não prova de resistência.'],
      ['Cotidiano', 'Luz no fim do absorvente', 'O estrogênio já começou a voltar, em silêncio, um pouco por dia. O humor costuma ser o último a receber a notícia.'],
      ['Cotidiano', 'Últimos capítulos do mês', 'Fluxo pequeno, disposição pedindo licença para entrar. Uma menstruação de até 8 dias está dentro do esperado. Passou disso com frequência, a gineco quer saber.']
    ],
    folicular: [
      ['Boa notícia', 'O estrogênio voltou de viagem', 'Ele trouxe energia, foco e uma paciência que andava desaparecida. Muita mulher sente a cabeça mais clara nesta fase. Bom momento para o assunto difícil da faculdade.'],
      ['Agenda', 'Semana boa para começar coisas', 'Dentro do ovário, alguns folículos disputam a vaga de óvulo do mês. Do lado de fora, você pode disputar o que quiser. Tire um item da gaveta e dê uma data para ele.'],
      ['Ciência', 'Nenhum treino está proibido', 'Uma revisão com dezenas de estudos encontrou diferença quase zero de desempenho entre as fases. Treine pelo que o corpo diz hoje, não pelo que a internet diz da sua fase.'],
      ['Cotidiano', 'Disposição sem motivo aparente', 'Fontes próximas ao ovário confirmam: o motivo é hormonal e é ótimo. Aproveite para rir alto, sair de casa e responder aquela mensagem de três semanas atrás.']
    ],
    ovulacao: [
      ['Exclusivo', 'O corpo acendeu todas as luzes', 'O estrogênio chegou ao pico e o LH deu a ordem para soltar o óvulo. Algumas mulheres sentem mais confiança e mais vontade de estar perto. A redação sugere usar o vestido.'],
      ['Exclusivo', 'Um óvulo, um dia de fama', 'Ele vive de 12 a 24 horas depois de solto. É a celebridade mais breve da ilha. O dia exato é estimativa: teste de ovulação, secreção elástica e temperatura ajudam a confirmar.'],
      ['Ciência', 'O auge foi discreto, como convém', 'Depois da ovulação a temperatura do corpo sobe alguns décimos de grau e fica assim até a menstruação. A partir daqui, quem assume a redação é a progesterona.']
    ],
    lutea: [
      ['Editorial', 'Progesterona assume e pede calma', 'O que sobrou do folículo virou uma pequena fábrica de progesterona. Ela esquenta o corpo, dá sono e prefere planos com sofá. Desacelerar agora é projeto, não preguiça.'],
      ['Cotidiano', 'Fome maior, paciência sob consulta', 'Mais apetite nesta fase é comum. Refeições menores e mais frequentes ajudam o humor a não depender do próximo lanche. O chocolate segue liberado por esta redação.'],
      ['Saúde', 'Trecho mais previsível do mês', 'Depois da ovulação, a menstruação costuma vir em torno de duas semanas. Quando o ciclo atrasa, quase sempre foi a primeira metade que esticou.'],
      ['Cotidiano', 'O corpo fecha as contas do mês', 'Seios sensíveis, inchaço e sono picado podem aparecer aos poucos. Anotar agora vale ouro: é daqui que sai o retrato da sua TPM.']
    ],
    tpm: [
      ['Aviso', 'Tempo nublado. Leve um abraço', 'Os hormônios começaram a cair. Nos cinco dias antes da menstruação é normal ficar mais sensível, cansada ou sem paciência. Não é você piorando. É o mês acabando.'],
      ['Aviso', 'Chorou no comercial? A redação também', 'Choro fácil, irritação e vontade de sumir ou de ser achada entram na lista clássica da TPM. O nome disso é queda hormonal. O apelido é terça-feira.'],
      ['Editorial', 'Antes de conferir a vida, confira o calendário', 'Se tudo parece pesado ao mesmo tempo, vale lembrar que dia é hoje no ciclo. O sentimento é verdadeiro. O tamanho dele pode estar com juros.'],
      ['Serviço', 'Habeas corpus para o sofá, deferido', 'Sono, movimento leve, refeição pequena e menos álcool ajudam de verdade. Conversa grande e corte de franja: remarque para daqui a cinco dias.'],
      ['Véspera', 'Ela deve chegar amanhã', 'Deixe perto o absorvente, a bolsa de água quente e a pessoa que faz a bolsa de água quente. O corpo está terminando um mês inteiro de trabalho.']
    ],
    atraso: [
      ['Atraso', 'Calendário é previsão, não é sentença', 'Estresse, viagem, noite mal dormida, gripe e mudança de peso atrasam a menstruação. Uma diferença de até 7 a 9 dias entre um ciclo e outro está dentro do normal.'],
      ['Atraso', 'A pauta de hoje ainda não chegou', 'Se existe chance de gravidez, o teste é confiável a partir do primeiro dia de atraso. Se não existe, respire: um ciclo fora da curva não é diagnóstico de nada.'],
      ['Atraso', 'Atraso comprido merece conversa', 'Passou de uma semana além do seu normal? Vale contar para a gineco, principalmente se já aconteceu antes. Três menstruações seguidas sem aparecer pedem consulta.']
    ]
  };

  /* =========================================================
     PREVISÃO DO TEMPO (os próximos sete dias)
     [desenho, frase]
     ========================================================= */
  var TEMPO = {
    menstrual: [['chuva', 'Chuva com cólica isolada'], ['chuva', 'Fluxo forte, agenda fraca'], ['garoa', 'Garoa. Sofá transitável'], ['garoa', 'Céu querendo abrir'], ['solnuvem', 'Aberturas de sol à tarde']],
    folicular: [['solnuvem', 'Sol voltando do trabalho'], ['sol', 'Céu limpo, ideia nova'], ['sol', 'Tempo firme para planos'], ['sol', 'Brisa boa e foco']],
    ovulacao: [['solforte', 'Sol forte, vestido leve'], ['solforte', 'Pico de luz do mês'], ['sol', 'Calor bom, noite clara']],
    lutea: [['sol', 'Sol manso'], ['solnuvem', 'Sol entre nuvens'], ['solnuvem', 'Fim de tarde com cobertor'], ['nuvem', 'Nublado e tranquilo']],
    tpm: [['nuvem', 'Nublado, abraço recomendado'], ['garoa', 'Chance de choro à tarde'], ['nuvem', 'Tempo fechado, coração aberto'], ['garoa', 'Garoa de sentimento'], ['nuvem', 'Tempo abafado, véspera']],
    atraso: [['nuvem', 'Previsão em revisão']]
  };

  /* =========================================================
     STORIES DO DIA
     cada fase tem cinco: [chamada, título, parágrafos, fontes]
     ========================================================= */
  var STORIES = {
    menstrual: [
      ['Hoje no corpo', 'O útero está de mudança', ['Ele passou o mês preparando um revestimento macio. Agora está trocando tudo, e para isso se contrai. A contração é a cólica.', 'Estrogênio e progesterona estão no ponto mais baixo do mês. Em poucos dias o estrogênio volta a subir, sem fazer barulho.'], ['colica', 'nhs']],
      ['O que pode aparecer', 'Cólica, costas, pernas, sono', ['A cólica do ciclo costuma durar de 8 a 72 horas. Dor nas costas, nas pernas ou de cabeça e intestino apressado entram no pacote.', 'O fluxo costuma ser maior nos dois primeiros dias. Depois ele perde o entusiasmo.'], ['colica', 'nhs']],
      ['O que ajuda', 'Calor é tratamento, não é carinho de vó', ['Numa análise de 22 estudos, calor na barriga aliviou a cólica em nível parecido com o de anti-inflamatório, com menos efeito colateral.', 'Movimento leve também ajuda, por estranho que pareça. Remédio, só o que a médica ou a farmacêutica liberar para você.'], ['calor', 'mover']],
      ['Sinal de alerta', 'Quando a dor passa do combinado', ['Trocar o absorvente quase toda hora, por mais de duas horas seguidas. Coágulo maior que uma moeda de 25 centavos. Sangrar mais de 8 dias. Dor que cancela o seu dia todo mês.', 'Nada disso é frescura nem destino. É motivo de consulta.'], ['cdc', 'figo']],
      ['Rodapé', 'Parece um oceano', ['Uma menstruação inteira perde de 20 a 90 ml de sangue. Dá de uma a seis colheres de sopa.', 'O drama é do lençol.'], ['nhs']]
    ],
    folicular: [
      ['Hoje no corpo', 'A disputa pela vaga', ['Alguns folículos crescem ao mesmo tempo dentro do ovário. Só um costuma virar o óvulo do mês. Os outros se retiram com elegância.', 'Enquanto isso, o estrogênio sobe um pouco por dia.'], ['bull']],
      ['O que pode aparecer', 'Energia sem aviso prévio', ['Muita mulher relata mais disposição, humor mais estável e foco nesta fase.', 'Se com você não é assim, não está errado. Está diferente. Por isso as suas anotações valem mais que qualquer regra da internet.'], ['nhs']],
      ['O que combina', 'Começar', ['Projeto, matéria difícil, passeio, conversa boa. A ciência não achou fase proibida para treino: a diferença média entre elas é quase zero.', 'O melhor guia continua sendo como você acordou.'], ['treino']],
      ['Você sabia', 'O dia 14 é lenda', ['Só 3 em cada 10 mulheres têm a janela fértil inteira entre os dias 10 e 17 do ciclo.', 'Mesmo em ciclo regular a ovulação muda de dia. Ela não leu o livro de biologia.'], ['wilcox']],
      ['Rodapé', 'Prazo de validade', ['Esta fase é a que mais muda de tamanho. Quando o ciclo atrasa, quase sempre foi ela que esticou.', 'Em sua defesa, estava divertido.'], ['bull']]
    ],
    ovulacao: [
      ['Hoje no corpo', 'A celebridade mais breve da ilha', ['Um hormônio chamado LH dispara e o ovário solta o óvulo. Ele vive de 12 a 24 horas.', 'O calendário estima o dia. Quem confirma é o teste de ovulação, a secreção ou a temperatura.'], ['tabelinha', 'wilcox']],
      ['O que pode aparecer', 'Clara de ovo, com todo respeito', ['Secreção transparente e elástica, uma fisgada de um lado da barriga, mais vontade de estar perto.', 'Nos estudos, o desejo acompanha o estrogênio e costuma subir no meio do ciclo. A culpa do elogio que você fez hoje é química.'], ['desejo', 'nhsSecrecao']],
      ['Como confirmar', 'O termômetro sabe', ['Depois da ovulação, a temperatura do corpo sobe de 0,3 a 0,7 grau e fica assim até a menstruação.', 'Para enxergar isso, meça ao acordar, antes de levantar, todo dia no mesmo horário. Dá para anotar aqui.'], ['calorCorpo']],
      ['Importante', 'Previsão não é proteção', ['Até 24 em cada 100 mulheres que confiam só na tabelinha engravidam no primeiro ano de uso comum.', 'Este caderno serve para conhecer o corpo. Para evitar ou planejar gravidez, a conversa é com a médica.'], ['tabelinha']],
      ['Rodapé', 'Agenda cheia', ['O óvulo tem um dia de compromissos. Você tem o mês inteiro.', 'Não se compare.'], []]
    ],
    lutea: [
      ['Hoje no corpo', 'Uma fábrica de calma', ['O que sobrou do folículo vira uma pequena fábrica de progesterona. Ela esquenta o corpo em alguns décimos e pede descanso.', 'Se não houver gravidez, a fábrica fecha em cerca de duas semanas e a menstruação vem.'], ['bull', 'calorCorpo']],
      ['O que pode aparecer', 'Fome, inchaço, sono picado', ['Seios sensíveis, pele mais oleosa e mais apetite são queixas comuns. A vontade de doce é real para muita gente, embora os estudos ainda discutam o motivo.', 'O doce não aguardou o resultado.'], ['nhsTpm']],
      ['O que ajuda', 'Pequeno e frequente', ['Refeições menores a cada duas ou três horas, exercício que dê prazer, sono em horário decente e menos álcool.', 'É a lista mais chata e mais eficiente desta edição.'], ['nhsTpm']],
      ['Você sabia', 'O trecho mais pontual', ['Em 612 mil ciclos medidos, esta fase durou perto de 12 dias em média, com pouca variação.', 'É por isso que a previsão conta de trás para a frente: primeiro a menstruação, depois a ovulação.'], ['bull']],
      ['Rodapé', 'Cobertor não é derrota', ['Planos com sofá também são planos.', 'Consta em ata.'], []]
    ],
    tpm: [
      ['Hoje no corpo', 'Queda livre, com rede', ['Estrogênio e progesterona caem de uma vez e o cérebro percebe.', 'Para a medicina, TPM é o sintoma que aparece nos cinco dias antes da menstruação, em três ciclos seguidos, e vai embora até o quarto dia.'], ['tpm']],
      ['O que pode aparecer', 'Choro sem convite', ['Irritação, tristeza, ansiedade, cansaço, dor de cabeça, vontade de sumir ou de ser achada.', 'O sentimento é verdadeiro. O tamanho dele pode estar com juros.'], ['nhsTpm']],
      ['O que ajuda', 'O básico, feito com carinho', ['Dormir, se mexer, comer pouco e várias vezes, evitar álcool. Calor na barriga se já houver cólica.', 'Cálcio (1.000 a 1.200 mg por dia) pode aliviar, segundo uma revisão americana. O serviço de saúde britânico acha a prova fraca. Decida com a médica.'], ['nhsTpm', 'tpm']],
      ['Quando é mais que TPM', 'TDPM existe', ['Se todo mês o trabalho, a aula ou o namoro param por causa disso, pode ser transtorno disfórico pré-menstrual.', 'Tem nome, tem tratamento e não é exagero. Dois ciclos anotados aqui já ajudam muito na consulta.'], ['nhsTpm', 'tpm']],
      ['Rodapé', 'Recomendações da redação', ['Decisão grande, mensagem comprida e corte de franja: espere cinco dias.', 'A franja, principalmente.'], []]
    ],
    atraso: [
      ['Hoje no corpo', 'Quase sempre foi a primeira metade', ['Quando a menstruação atrasa, o mais comum é a ovulação ter demorado. Estresse, viagem, doença, sono ruim e mudança de peso fazem isso.', 'O resto do ciclo só acompanhou.'], ['bull']],
      ['Quanto é muito', 'De 7 a 9 dias ainda é normal', ['Essa é a diferença aceita entre o ciclo mais curto e o mais longo, dependendo da idade.', 'Passou disso com frequência, conte para a gineco.'], ['figo']],
      ['Se houver chance de gravidez', 'O teste não mente cedo, só hesita', ['A maioria dos testes é confiável a partir do primeiro dia de atraso, em qualquer hora do dia.', 'Positivo quase sempre está certo. Negativo cedo demais pode estar enganado: repita em alguns dias.'], ['nhsTeste']],
      ['Quando ir à consulta', 'Três faltas, sem justificativa', ['Três menstruações seguidas sem aparecer pedem consulta, mesmo que você se sinta bem.', 'O corpo raramente falta três vezes à toa.'], ['nhs']],
      ['Rodapé', 'Enquanto ela não vem', ['Mantenha um absorvente na bolsa.', 'Ela tem fama de aparecer no dia da calça branca.'], []]
    ]
  };

  /* =========================================================
     O QUE DÁ PARA ANOTAR
     { id, nome, itens: [[código curto, texto]] } · um: só um item por dia
     ========================================================= */
  var CATEGORIAS = [
    { id: 'dor', nome: 'Dor', itens: [['cl', 'Cólica leve'], ['cf', 'Cólica forte'], ['cb', 'Costas'], ['cp', 'Pernas'], ['ss', 'Seios sensíveis'], ['dc', 'Dor de cabeça'], ['ex', 'Enxaqueca'], ['df', 'Dor fora da menstruação'], ['do', 'Fisgada na ovulação'], ['db', 'Dor para ir ao banheiro']] },
    { id: 'humor', nome: 'Humor', itens: [['ca', 'Calma'], ['fe', 'Feliz'], ['an', 'Animada'], ['ap', 'Apaixonada'], ['cn', 'Confiante'], ['gr', 'Grata'], ['se', 'Sensível'], ['ch', 'Chorosa'], ['tr', 'Triste'], ['as', 'Ansiosa'], ['ir', 'Irritada'], ['rv', 'Com raiva'], ['cr', 'Carente'], ['ds', 'Desanimada'], ['os', 'Mudando toda hora'], ['cd', 'Me cobrando demais']] },
    { id: 'energia', nome: 'Energia', itens: [['ee', 'Cheia de energia'], ['en', 'Energia normal'], ['cs', 'Cansada'], ['xa', 'Exausta'], ['fo', 'Focada'], ['nb', 'Cabeça nublada']] },
    { id: 'sono', nome: 'Sono', itens: [['sb', 'Dormi bem'], ['si', 'Insônia'], ['sq', 'Sono picado'], ['sv', 'Sonhos vívidos'], ['so', 'Sono o dia todo']] },
    { id: 'corpo', nome: 'Corpo', itens: [['ic', 'Inchaço'], ['nj', 'Enjoo'], ['vo', 'Vômito'], ['tt', 'Tontura'], ['fr', 'Frio'], ['cq', 'Calor'], ['su', 'Suor à noite'], ['sd', 'Sede'], ['pv', 'Intestino preso'], ['da', 'Intestino solto'], ['gz', 'Gases']] },
    { id: 'pele', nome: 'Pele e cabelo', itens: [['es', 'Espinha'], ['po', 'Pele oleosa'], ['ps', 'Pele seca'], ['pb', 'Pele linda'], ['co', 'Cabelo oleoso'], ['qc', 'Queda de cabelo']] },
    { id: 'apetite', nome: 'Apetite', itens: [['fm', 'Muita fome'], ['sf', 'Sem fome'], ['vd', 'Vontade de doce'], ['cc', 'Chocolate, urgente'], ['vs', 'Vontade de salgado']] },
    { id: 'secrecao', nome: 'Secreção', itens: [['s0', 'Nenhuma'], ['sp', 'Pegajosa'], ['sc', 'Cremosa'], ['sa', 'Aquosa'], ['sl', 'Elástica, clara de ovo'], ['sx', 'Diferente: cor, cheiro ou coceira']] },
    { id: 'testes', nome: 'Testes', itens: [['op', 'Ovulação positivo'], ['on', 'Ovulação negativo'], ['gp', 'Gravidez positivo'], ['gn', 'Gravidez negativo']] },
    { id: 'movimento', nome: 'Movimento', itens: [['mc', 'Caminhada'], ['mb', 'Bike'], ['ma', 'Academia'], ['my', 'Alongamento ou yoga'], ['mr', 'Corrida'], ['md', 'Dança'], ['mn', 'Natação'], ['ms', 'Surfe'], ['mv', 'Vôlei'], ['m0', 'Descanso oficial']] },
    { id: 'cuidado', nome: 'Cuidado', itens: [['rb', 'Bolsa de água quente'], ['rc', 'Chá'], ['rq', 'Banho quente'], ['rm', 'Massagem'], ['ra', 'Analgésico'], ['ri', 'Anti-inflamatório'], ['rs', 'Vitamina ou suplemento'], ['rd', 'Fiquei deitada']] },
    { id: 'rotina', nome: 'Rotina', itens: [['lv', 'Viagem'], ['le', 'Estresse'], ['ld', 'Doente ou gripada'], ['la', 'Álcool'], ['lp', 'Prova ou entrega'], ['lt', 'Trabalho puxado'], ['lm', 'Praia']] },
    { id: 'fe', nome: 'Fé e calma', itens: [['xo', 'Oração'], ['xd', 'Devocional'], ['xl', 'Louvor'], ['xr', 'Respirei fundo'], ['xe', 'Escrevi'], ['xs', 'Silêncio']] },
    { id: 'adois', nome: 'A dois', itens: [['v1', 'Saudade do Vi'], ['v2', 'Ganhei colo'], ['v3', 'Ganhei elogio'], ['v4', 'Quis ficar quieta'], ['v5', 'A gente se desentendeu'], ['v6', 'A gente fez as pazes']] },
    { id: 'pilula', nome: 'Anticoncepcional', desligada: true, itens: [['p1', 'Tomei'], ['p2', 'Esqueci']] }
  ];
  var FLUXO = ['', 'Escape', 'Leve', 'Médio', 'Intenso'];
  var NUMEROS = [
    { id: 'a', nome: 'Água', un: 'copos', passo: 1, min: 0, max: 20, base: 0 },
    { id: 'h', nome: 'Sono', un: 'horas', passo: 0.5, min: 0, max: 16, base: 8 },
    { id: 't', nome: 'Temperatura ao acordar', un: '°C', passo: 0.1, min: 35, max: 40, base: 36.5 },
    { id: 'p', nome: 'Peso', un: 'kg', passo: 0.1, min: 30, max: 200, base: 55 }
  ];
  // sintomas que contam para enxergar a TPM e a dor
  var HUMOR_TPM = ['se', 'ch', 'tr', 'as', 'ir', 'rv', 'cr', 'ds', 'os', 'cd'];
  var CORPO_TPM = ['ss', 'dc', 'ex', 'cs', 'xa', 'ic', 'es', 'si', 'sq', 'fm', 'vd', 'cc', 'nb'];

  /* =========================================================
     CONSULTÓRIO · cartas à redação
     { p: pergunta, r: função(m) ou texto (HTML simples), f: fontes }
     m = números dela, calculados no aparelho
     ========================================================= */
  function dias(n) { return n + (n === 1 ? ' dia' : ' dias'); }
  var CARTAS = [
    { p: 'Atrasou. E agora?', f: ['figo', 'nhsTeste', 'nhs'], r: function (m) {
      return (m.atraso > 0 ? '<p>Pelas suas anotações, são ' + dias(m.atraso) + ' de atraso.</p>' : m.tem ? '<p>Pelas suas anotações, você não está atrasada. A próxima é esperada entre ' + m.entre + '.</p>' : '') +
        '<p>Diferença de até 7 a 9 dias entre um ciclo e outro é normal. Estresse, viagem, sono ruim, gripe, dieta e treino pesado mexem com a data.</p>' +
        '<p>Se existe chance de gravidez, o teste já é confiável no primeiro dia de atraso. Deu negativo e ela não veio, repita em alguns dias.</p><p>Três menstruações seguidas sem aparecer: consulta.</p>'; } },
    { p: 'Meu ciclo é irregular?', f: ['figo'], r: function (m) {
      return '<p>Ciclo normal vai de 24 a 38 dias, contando do primeiro dia de uma menstruação ao primeiro dia da próxima. O tamanho pode mudar até 9 dias (dos 18 aos 25 anos) ou 7 (dos 26 aos 41).</p>' +
        (m.ciclos >= 2 ? '<p>Os seus últimos ' + m.ciclos + ' foram de ' + m.min + ' a ' + m.max + ' dias. Diferença de ' + dias(m.varia) + '. ' + (m.min >= 24 && m.max <= 38 && m.varia <= 9 ? 'Dentro do esperado.' : 'Vale mostrar para a gineco.') + '</p>' : '<p>Com dois ciclos completos anotados aqui, eu respondo com os seus números.</p>') +
        '<p>Se você sente que ele mudou, isso já basta para perguntar. Não precisa de número para ter razão.</p>'; } },
    { p: 'Por que fico chorosa antes?', f: ['tpm', 'nhsTpm'], r: '<p>Porque estrogênio e progesterona caem de uma vez no fim do ciclo, e o cérebro usa os dois para regular o humor. Tem gente mais sensível a essa queda. Não tem a ver com ser forte.</p><p>Costuma começar nos cinco dias antes e passar até o quarto dia da menstruação. Se passar disso ou se atrapalhar a vida todo mês, conte para a médica.</p>' },
    { p: 'O que alivia a cólica de verdade?', f: ['calor', 'mover', 'colica'], r: '<p><b>Calor.</b> Bolsa de água quente ou adesivo térmico na barriga funcionou em estudos quase como anti-inflamatório.</p><p><b>Movimento.</b> Caminhada e alongamento ao longo do mês reduzem a dor. No dia mesmo, só se o corpo topar.</p><p><b>Remédio.</b> Anti-inflamatório é o mais usado, mas não serve para todo mundo (estômago, rim, asma, gravidez). Combine com a médica qual, quanto e de quantas em quantas horas.</p><p>Se com tudo isso a dor continua mandando no seu dia, ela merece investigação.</p>' },
    { p: 'Cólica muito forte é normal?', f: ['oms', 'colica'], r: '<p>Desconforto é comum. Dor que faz perder aula, trabalho ou sono todo mês não é para aguentar calada.</p><p>Procure a gineco se a dor piora com o tempo, aparece fora da menstruação, dói para ir ao banheiro nesses dias ou não cede com remédio. A endometriose atinge cerca de 1 em cada 10 mulheres e costuma levar anos para ser descoberta, muitas vezes porque alguém disse que era normal.</p>' },
    { p: 'Dor de cabeça tem a ver com o ciclo?', f: ['nhsTpm'], r: '<p>Pode ter. A queda do estrogênio perto da menstruação é a explicação mais aceita, mas ainda está em estudo. Sono curto, pouca água e dia sem comer pioram.</p><p>Anote aqui por dois ou três ciclos. Se a dor cair sempre nos mesmos dias, leve o gráfico para a consulta. Dor de cabeça súbita e muito forte, ou com alteração na visão, na fala ou na força, é pronto atendimento.</p>' },
    { p: 'Por que sinto frio nesses dias?', f: ['calorCorpo', 'cdc'], r: '<p>Depois da ovulação o corpo fica de 0,3 a 0,7 grau mais quente. Quando a menstruação chega, essa temperatura cai. Sentir frio na virada faz sentido, e uma manta também.</p><p>Frio com cansaço que não passa, falta de ar ou fluxo muito forte pode ser falta de ferro: peça um exame. Febre não faz parte do ciclo.</p>' },
    { p: 'Posso entrar no mar menstruada?', f: ['mar', 'mancha'], r: '<p>Pode. O mar não faz mal e a água não entra no corpo. Com absorvente interno, coletor ou biquíni absorvente, dá para mergulhar. Absorvente comum encharca, então fica na areia.</p><p>Troque o absorvente interno logo depois do banho e não passe de 8 horas com ele.</p><p>Sobre manchar a pele: quem mancha é o sol sem protetor. Gravidez e pílula aumentam o risco. O dia da menstruação, por si só, não entra na lista dos dermatologistas.</p>' },
    { p: 'Que secreção é normal?', f: ['nhsSecrecao'], r: '<p>Transparente ou branca, sem cheiro forte, às vezes grossa, às vezes escorregadia. Ela muda ao longo do mês. Perto da ovulação costuma ficar elástica.</p><p>Verde, amarela, cinza, com espuma, cheiro forte, coceira, ardência ou dor na barriga: gineco, sem vergonha e sem receita de internet.</p>' },
    { p: 'Por que a pele piora antes?', f: ['nhsTpm'], r: '<p>Pele e cabelo mais oleosos e espinhas estão na lista oficial da TPM. Costuma melhorar sozinho quando a menstruação começa.</p><p>Se piora muito, ou se vem junto com pelos novos no rosto e ciclos longos, vale investigar os hormônios.</p>' },
    { p: 'Treino e comida mudam com a fase?', f: ['treino'], r: '<p>A moda se chama “cycle syncing”. A ciência, por enquanto, não acompanhou: a maior revisão sobre treino achou diferença quase zero entre as fases, com estudos fracos.</p><p>Tradução: treine como o corpo acordou, coma bem o mês inteiro. Se perceber um padrão só seu, siga o seu, não o da internet.</p>' },
    { p: 'Dá para engravidar menstruada?', f: ['wilcox', 'tabelinha'], r: '<p>É menos provável, mas dá. A ovulação já foi registrada no oitavo dia do ciclo, e o espermatozoide vive até cinco dias. Em ciclos curtos as datas se encontram.</p><p>Por isso o calendário não serve de proteção.</p>' },
    { p: 'Quando ir à gineco?', f: ['figo', 'cdc', 'nhs', 'oms'], r: '<p>Uma vez por ano, mesmo sem queixa. E antes disso se acontecer:</p><ul><li>ciclos com menos de 24 ou mais de 38 dias, mais de uma vez</li><li>sangramento por mais de 8 dias, ou entre as menstruações</li><li>absorvente cheio quase toda hora</li><li>dor que atrapalha a rotina</li><li>três menstruações sem aparecer</li><li>secreção com cor, cheiro ou coceira</li><li>TPM que para a vida todo mês</li></ul>' },
    { p: 'Como é a primeira consulta?', f: ['gineco'], r: '<p>Começa e muitas vezes termina em conversa. Ela pergunta sobre o ciclo, a saúde da família, remédios e hábitos. Exame físico só quando faz falta, explicado antes e com a sua permissão. Você pode dizer não e pode levar alguém.</p><p>Leve: a data da última menstruação, o tamanho dos últimos ciclos e o que incomoda. O relatório está pronto na aba Gráficos.</p><p>Ficar nervosa é comum. Ela atende gente nervosa o dia todo.</p>' },
    { p: 'Isso é TPM ou é outra coisa?', f: ['tpm', 'nhsTpm'], r: '<p>O teste é o calendário. Se o sintoma some alguns dias depois da menstruação e só volta no fim do próximo ciclo, tem cara de TPM. Se fica o mês inteiro, a causa pode ser outra: ansiedade, depressão, tireoide, falta de ferro, cansaço acumulado.</p><p>Memória engana. Quem estuda isso pede anotação diária por dois ou três ciclos antes de fechar diagnóstico. É para isso que existe o botão de anotar.</p>' }
  ];

  /* =========================================================
     VERIFICADORES · perguntas de sim ou não
     ========================================================= */
  var CHECAGENS = [
    { id: 'endo', nome: 'Sinais de endometriose', chamada: 'Sete perguntas sobre dor', f: ['oms', 'colica'], qs: ['A cólica já fez você perder aula, trabalho ou compromisso mais de uma vez?', 'A dor vem piorando com os meses ou com os anos?', 'Você sente dor na barriga ou na pelve fora da menstruação?', 'Dói para ir ao banheiro durante a menstruação?', 'O remédio que você toma já não resolve?', 'O fluxo é muito intenso ou você sangra entre as menstruações?', 'Alguém da família (mãe, irmã) tem endometriose?'], alto: 3, medio: 1 },
    { id: 'sop', nome: 'Sinais de SOP', chamada: 'Seis perguntas sobre ciclo e pele', f: ['sop'], qs: ['Seus ciclos costumam passar de 38 dias?', 'Você já ficou três meses ou mais sem menstruar, sem gravidez?', 'Nasceram pelos grossos no queixo, no buço, no peito ou na barriga?', 'Você tem acne forte ou que voltou depois de adulta?', 'O cabelo do topo da cabeça está ficando mais fino?', 'Alguém da família tem SOP ou diabetes tipo 2?'], alto: 3, medio: 1 },
    { id: 'fluxo', nome: 'Fluxo demais?', chamada: 'Sete perguntas sobre sangramento', f: ['cdc', 'figo'], qs: ['Você já encheu um absorvente em cerca de uma hora, por mais de duas horas seguidas?', 'Precisa usar dois absorventes ao mesmo tempo?', 'Acorda à noite para trocar?', 'Saem coágulos maiores que uma moeda de 25 centavos?', 'Sangra por mais de 7 dias?', 'Tem cansaço forte, palidez ou falta de ar nesses dias?', 'Tem facilidade para ficar roxa ou sangrar muito no dentista?'], alto: 2, medio: 1 },
    { id: 'tdpm', nome: 'TPM ou TDPM?', chamada: 'Sete perguntas sobre humor', f: ['tpm', 'nhsTpm'], qs: ['Na semana antes da menstruação o humor muda de forma intensa?', 'Isso acontece na maioria dos meses?', 'Melhora poucos dias depois que ela chega?', 'Atrapalha o trabalho, a faculdade ou os estudos?', 'Causa brigas que você não teria em outra semana?', 'Você se sente sem esperança ou fora do controle nesses dias?', 'Perde o interesse por coisas de que gosta?'], alto: 5, medio: 3 }
  ];

  /* =========================================================
     BIBLIOTECA
     ========================================================= */
  var BIBLIOTECA = [
    { id: 'atos', t: 'O ciclo em quatro atos', c: 'Ciclo', f: ['nhs', 'bull', 'figo'], p: ['<b>Primeiro ato, menstruação.</b> O revestimento do útero sai. O dia 1 do ciclo é o primeiro dia de sangue de verdade, não o de escape.', '<b>Segundo ato, fase folicular.</b> O estrogênio sobe e um folículo se prepara. É o trecho que mais varia de tamanho.', '<b>Terceiro ato, ovulação.</b> O óvulo sai e vive de 12 a 24 horas.', '<b>Quarto ato, fase lútea.</b> A progesterona manda. Sem gravidez, os hormônios caem, a TPM pode aparecer e a cortina desce.', 'Em 612 mil ciclos medidos, a média foi de 29 dias, com 4 de sangramento. Média não é meta.'] },
    { id: 'normal', t: 'Afinal, o que é normal?', c: 'Ciclo', f: ['figo', 'nhs'], p: ['A federação internacional de ginecologia usa quatro medidas.', '<b>Intervalo:</b> de 24 a 38 dias. <b>Duração:</b> até 8 dias. <b>Regularidade:</b> diferença de até 7 a 9 dias entre os ciclos, conforme a idade. <b>Volume:</b> quem diz se é muito é você, não o copo medidor.', 'Sangrar entre as menstruações não entra na lista do normal e merece consulta.', 'Fora disso, o seu normal é o que se repete. Por isso anotar vale mais que comparar com a prima.'] },
    { id: 'tpm', t: 'TPM sem lenda', c: 'TPM', f: ['tpm', 'nhsTpm', 'casal'], p: ['A maioria das mulheres já teve algum sintoma. Para virar diagnóstico, ele precisa aparecer nos cinco dias antes da menstruação, em três ciclos seguidos, e passar até o quarto dia.', 'O que tem melhor resultado: exercício, sono, refeições pequenas e frequentes, terapia. Em casos fortes, a médica pode indicar remédio.', 'Um estudo com 83 mulheres comparou terapia sozinha e terapia em casal. As duas reduziram os sintomas. Em casal, elas lidaram melhor com os dias difíceis, e 84% notaram que o parceiro passou a entender. O Vi está convidado a ler a página dele.'] },
    { id: 'colica', t: 'Cólica: o que funciona', c: 'Dor', f: ['calor', 'mover', 'colica', 'oms'], p: ['A cólica comum vem com o sangue, dura até três dias e melhora com a idade. O útero se contrai e aperta os próprios vasos. Dói porque é esforço.', '<b>Calor:</b> 22 estudos, alívio parecido com o de anti-inflamatório. <b>Exercício ao longo do mês:</b> o maior efeito entre os cuidados caseiros numa análise de 23 estudos. <b>Remédio:</b> funciona, com orientação.', 'Sinal de que não é a comum: começou depois dos 25, piora com o tempo, aparece fora da menstruação ou não cede com nada.'] },
    { id: 'fertil', t: 'Dias férteis e a lenda do dia 14', c: 'Fertilidade', f: ['wilcox', 'tabelinha', 'bull'], p: ['A janela tem seis dias: os cinco antes da ovulação e o dia dela. O espermatozoide espera. O óvulo não.', 'Só 3 em cada 10 mulheres têm essa janela inteira entre os dias 10 e 17. Do dia 6 ao 21, sempre há pelo menos 10% de chance de estar nela.', 'Aqui a conta é feita de trás para a frente: cerca de 14 dias antes da próxima menstruação. É estimativa boa para se conhecer e ruim para se proteger.'] },
    { id: 'corpo', t: 'Sono, frio e calor ao longo do mês', c: 'Corpo', f: ['calorCorpo'], p: ['Depois da ovulação o corpo esquenta de 0,3 a 0,7 grau. Dormir num quarto mais fresco ajuda nessa fase.', 'Nos dias antes da menstruação o sono pode ficar mais picado. Quando ela chega, a temperatura cai, e algumas mulheres sentem frio.', 'Nem todo estudo concorda sobre o quanto isso atrapalha a noite. O seu diário de sono pode desempatar.'] },
    { id: 'moda', t: 'Comer e treinar por fase: moda ou ciência?', c: 'Rotina', f: ['treino', 'nhsTpm'], p: ['A internet promete salada na lútea e musculação na folicular. A maior revisão sobre o assunto achou diferença quase zero de desempenho e pediu estudos melhores.', 'O que se sustenta: comer com regularidade, dormir, se mexer e descansar quando o corpo pede. Em qualquer fase.', 'Se a sua anotação mostrar um padrão, ótimo. Você é um estudo com uma participante muito dedicada.'] },
    { id: 'doencas', t: 'Endometriose e SOP, sem susto', c: 'Saúde', f: ['oms', 'sop'], p: ['<b>Endometriose:</b> tecido parecido com o do útero cresce fora dele. Atinge cerca de 10% das mulheres em idade fértil. O sinal mais comum é dor forte. O diagnóstico leva de 4 a 12 anos, em média, porque muita gente ouve que é normal.', '<b>SOP:</b> o diagnóstico pede dois de três sinais: ciclos muito longos ou ausentes, excesso de hormônio masculino (acne, pelos) e ovários com muitos folículos. Ter cisto no ultrassom, sozinho, não basta.', 'As duas têm tratamento. Nenhuma se diagnostica por aplicativo, nem por este.'] },
    { id: 'gineco', t: 'A primeira vez na gineco', c: 'Consulta', f: ['gineco'], p: ['É conversa antes de ser exame. Vão perguntar do ciclo, da família, de remédios, de hábitos. Pode responder “prefiro não falar disso agora”.', 'Exame físico não é obrigatório na primeira vez. Quando for preciso, ela explica antes, você autoriza e pode pedir para parar. Pode levar a mãe, uma amiga ou quem você quiser.', '<b>Boas perguntas:</b> Meu ciclo está dentro do normal? O que posso tomar para a cólica? Preciso de algum exame? De quanto em quanto tempo devo voltar?', 'Se não se sentir respeitada, troque de médica. Você não deve fidelidade a consultório.'] },
    { id: 'ferro', t: 'Fluxo intenso e ferro', c: 'Saúde', f: ['cdc', 'figo'], p: ['Sangrar muito todo mês pode esvaziar o estoque de ferro. Os sinais são cansaço que não passa, palidez, falta de ar, unha fraca e vontade de mastigar gelo.', 'Conta como intenso: encher absorvente quase toda hora, precisar de dois ao mesmo tempo, acordar para trocar, coágulo grande ou mais de 7 dias.', 'Um exame de sangue simples resolve a dúvida. Suplemento de ferro sem exame, não.'] }
  ];

  /* =========================================================
     A PÁGINA DO VI
     ========================================================= */
  var VI = {
    menstrual: {
      frase: 'Acolhida é não precisar explicar a dor para ganhar cuidado.',
      corpo: 'Os hormônios estão no ponto mais baixo do mês e o útero se contrai para trocar o revestimento. Dói mais nos dois ou três primeiros dias. Não é manha. É músculo trabalhando.',
      faca: ['Pergunte uma vez como ela está e já chegue com duas opções prontas: bolsa quente ou chá, colo ou silêncio.', 'Faça a bolsa de água quente. Nos estudos, o calor aliviou quase tanto quanto anti-inflamatório.', 'Resolva uma coisa prática do dia dela sem esperar pedido: comida, carona, farmácia.', 'Deixe o plano leve. Leite quente com churros e sucrilhos (item 7 da Lista) e The Office (item 63) valem como programa completo.', 'Se ela quiser ficar quieta, fique por perto quieto. Isso também é conversa.'],
      diga: ['Estou aqui. Hoje você não precisa ser boa companhia.', 'A comida já está a caminho. Você só escolhe o filme.', 'Quer colo ou quer sossego? Os dois valem.'],
      evite: ['Dizer que é só cólica.', 'Perguntar se o mau humor é por causa disso.', 'Inventar apelido. Use as palavras que ela usa para falar do próprio corpo.'],
      missoes: ['Mande uma mensagem que não peça resposta.', 'Descubra o que ela consegue comer hoje e resolva.', 'Assuma uma tarefa chata que era dela.', 'Ofereça a bolsa quente antes que ela peça.', 'Ore por ela e conte que orou.', 'Pergunte se a dor está igual, melhor ou pior. Anote.', 'Cancele um compromisso para ela descansar sem culpa.']
    },
    folicular: {
      frase: 'Viva é ter companhia para a energia que volta.',
      corpo: 'O estrogênio sobe um pouco por dia. Muita mulher sente mais disposição, foco e vontade de gente. É tendência, não regra.',
      faca: ['Proponha coisa nova. Abra a Lista, escolha um item e dê uma data para ele.', 'Tope o plano dela sem negociar. Inclusive o da trilha.', 'Elogie o que ela faz: a prova, o texto, a ideia, a coragem. Não só o vestido.', 'Pergunte do futuro e escute até o fim.', 'Ria junto. É a semana em que a piada ruim passa.'],
      diga: ['Qual item da Lista a gente faz esta semana?', 'Me conta o que você está com vontade de começar.', 'Eu vou com você.'],
      evite: ['Deixar a semana boa passar no sofá.', 'Jogar água fria em ideia nova.', 'Ficar só no celular quando dá para ir ver.'],
      missoes: ['Marque um passeio com dia e hora.', 'Peça para ela explicar a matéria que está estudando.', 'Mande a música que combina com ela hoje.', 'Diga uma coisa em que ela melhorou este ano.', 'Faça uma pergunta que você nunca fez.', 'Leve ela a um lugar que ela ainda não conhece.', 'Planeje o próximo encontro inteiro, sem perguntar “o que você quer fazer?”.']
    },
    ovulacao: {
      frase: 'Desejada é ser escolhida em voz alta: olhar com calma, elogio com detalhe, respeito inteiro.',
      corpo: 'O estrogênio chega ao pico e o ovário solta o óvulo. Nos estudos, o desejo costuma subir no meio do ciclo. Algumas mulheres também ficam mais confiantes.',
      faca: ['Convide para sair com hora, lugar e motivo. O motivo é ela.', 'Arrume-se para ela. Barba, perfume, camisa passada.', 'Elogie com prova: diga o detalhe que você viu hoje, não a frase de sempre.', 'Leve flores. Peônias, sim. Rosas vermelhas, não. A redação já avisou.', 'Flerte como no começo, com o mesmo respeito do começo.'],
      diga: ['Parei o que estava fazendo quando você entrou.', 'Eu escolheria você de novo hoje.', 'Reparei no seu cabelo antes de você falar qualquer coisa.'],
      evite: ['Elogio no automático.', 'Confundir desejo com pressa. O combinado de vocês manda.', 'Celular na mesa.'],
      missoes: ['Escreva à mão uma frase para ela.', 'Olhe para ela por dez segundos antes de falar.', 'Conte o momento exato em que você teve certeza.', 'Chegue com uma flor sem data comemorativa.', 'Elogie na frente de alguém.', 'Repare numa coisa nova e diga qual foi.', 'Dance uma música com ela, mesmo sem música.']
    },
    lutea: {
      frase: 'Segura é saber que nada mudou entre vocês, mesmo que o dia tenha mudado dentro dela.',
      corpo: 'A progesterona sobe, o corpo esquenta alguns décimos e pede descanso. Nos últimos dias os hormônios caem, e é aí que mora a TPM: costuma aparecer nos cinco dias antes e passar até o quarto dia da menstruação.',
      faca: ['Avise antes: se vai demorar, se vai dormir, se o dia encheu. Previsível é carinhoso.', 'Repita o óbvio. Que você está, que fica, que ama.', 'Guarde o assunto difícil para depois. Assunto sério não estraga em cinco dias.', 'Tenha o chocolate em casa antes de precisar.', 'Choro pede abraço. Solução é para goteira.'],
      diga: ['Nada mudou. Continuo aqui.', 'Não precisa ter motivo.', 'Vamos deixar essa conversa para a semana que vem? Hoje eu só quero ficar com você.'],
      evite: ['“Você está de TPM?”', 'Sumir, mesmo que por educação.', 'Levar para o lado pessoal o que passa em poucos dias.', 'Ganhar a discussão.'],
      missoes: ['Diga onde vai estar hoje, sem ela perguntar.', 'Mande um áudio só para dar boa noite.', 'Peça desculpa primeiro, por qualquer coisa pequena.', 'Compre o doce que ela gosta.', 'Escute por dez minutos sem dar conselho.', 'Confirme o plano do fim de semana.', 'Leia com ela o devocional de hoje.']
    }
  };
  var VI_TPM = 'Estes são os dias de TPM. Segura vale em dobro: avise mais, explique menos, abrace primeiro.';
  var VI_REGRA = 'As fases são aproximação. Quem manda é o que ela disser hoje.';

  /* quiz para os dois: [afirmação, é verdade?, explicação, fonte] */
  var QUIZ = [
    ['O ciclo começa no primeiro dia da menstruação.', true, 'Dia 1 é o primeiro dia de sangue de verdade. O escape de antes não conta.', 'nhs'],
    ['Toda mulher ovula no dia 14.', false, 'Só 3 em cada 10 têm a janela fértil inteira entre os dias 10 e 17. O dia 14 é lenda com boa assessoria.', 'wilcox'],
    ['Um ciclo de 25 dias é curto demais.', false, 'De 24 a 38 dias está dentro do normal.', 'figo'],
    ['Bolsa de água quente funciona contra a cólica.', true, 'Em 22 estudos, o alívio foi parecido com o de anti-inflamatório.', 'calor'],
    ['A TPM dura a menstruação inteira.', false, 'Ela aparece nos dias antes e costuma ir embora até o quarto dia.', 'tpm'],
    ['Cólica que faz faltar à aula é normal, faz parte.', false, 'É comum ouvir isso. Não é normal aguentar isso. Vale consulta.', 'oms'],
    ['O óvulo vive cerca de um dia.', true, 'De 12 a 24 horas. O espermatozoide é que espera até cinco dias.', 'tabelinha'],
    ['Quando o parceiro entende a TPM, ela lida melhor.', true, 'Foi o que apareceu num estudo com 83 mulheres. Por isso existe esta página.', 'casal'],
    ['Mulher menstruada não pode entrar no mar.', false, 'Pode. Com absorvente interno, coletor ou biquíni próprio.', 'mar'],
    ['Perguntar “você está de TPM?” ajuda.', false, 'Não há estudo. A redação testou por você e não recomenda.', '']
  ];

  /* lembretes do iPhone: título às claras e título discreto */
  var LEMBRETES = {
    vem: ['Menstruação chegando', 'Lembrete da Nick', 'Dois dias antes da data prevista.'],
    tpm: ['Começam os dias de TPM', 'Semana leve', 'No primeiro dia previsto.'],
    ovula: ['Ovulação prevista', 'Lembrete do meio do mês', 'No dia estimado.'],
    anotar: ['Anotar como foi o dia', 'Anotar o dia', 'Todo dia, às 21h.'],
    agua: ['Beber água', 'Beber água', 'Todo dia, às 10h, 14h e 17h.'],
    gineco: ['Marcar a consulta anual com a gineco', 'Marcar consulta', 'Uma vez por ano.']
  };
  var LEMBRETES_VI = {
    menstrual: ['Hoje ela precisa se sentir acolhida', 'Hoje: acolhida'],
    folicular: ['Hoje ela precisa se sentir viva', 'Hoje: viva'],
    ovulacao: ['Hoje ela precisa se sentir desejada', 'Hoje: desejada'],
    lutea: ['Hoje ela precisa se sentir segura', 'Hoje: segura'],
    tpm: ['Dias de TPM: segura, em dobro', 'Hoje: segura, em dobro']
  };

  /* objetivos */
  var OBJETIVOS = {
    acompanhar: ['Acompanhar o ciclo', 'Menstruação, TPM, sintomas e avisos.'],
    engravidar: ['Tentar engravidar', 'Dias férteis na frente, chance por dia e lista de preparo.'],
    gravidez: ['Gravidez', 'Semana a semana, com data provável. As previsões de menstruação param.'],
    perimenopausa: ['Perimenopausa', 'Placar de sintomas e ciclos mais soltos. Volte em algumas décadas.']
  };
  // chance de engravidar por dia, contando da ovulação para trás (Wilcox, 1995)
  var PREPARO = ['Ácido fólico: 400 microgramas por dia, a partir de 30 dias antes de tentar.', 'Consulta antes de começar, com a lista de remédios que você usa.', 'Vacinas em dia.', 'Álcool e cigarro fora.', 'Procure ajuda depois de 12 meses tentando, ou 6 meses se tiver mais de 35 anos.'];
  // comparações por semana de gravidez
  var SEMANAS = { 4: 'uma semente de papoula', 5: 'um gergelim', 6: 'uma lentilha', 7: 'um mirtilo', 8: 'uma framboesa', 9: 'uma azeitona', 10: 'uma ameixa seca', 11: 'um figo', 12: 'um limão', 13: 'uma vagem', 14: 'um pêssego', 15: 'uma maçã', 16: 'um abacate', 17: 'uma pera', 18: 'um pimentão', 19: 'uma manga', 20: 'uma banana', 21: 'uma cenoura', 22: 'um mamão papaia', 23: 'uma toranja', 24: 'uma espiga de milho', 25: 'uma couve-flor pequena', 26: 'um pé de alface', 27: 'um repolho', 28: 'uma berinjela', 29: 'uma abóbora pequena', 30: 'um repolho grande', 31: 'um coco', 32: 'uma jicama', 33: 'um abacaxi', 34: 'um melão cantaloupe', 35: 'um melão', 36: 'um mamão formosa', 37: 'uma acelga', 38: 'um alho-poró inteiro', 39: 'uma melancia pequena', 40: 'uma abóbora' };
  var PERI = ['Ondas de calor', 'Suor à noite', 'Sono ruim', 'Humor instável', 'Ansiedade', 'Cansaço', 'Falhas de memória', 'Dor nas juntas', 'Coração acelerado', 'Secura', 'Ciclo que falha'];

  return { FONTES: FONTES, FASES: FASES, MANCHETES: MANCHETES, TEMPO: TEMPO, STORIES: STORIES, CATEGORIAS: CATEGORIAS, FLUXO: FLUXO, NUMEROS: NUMEROS, HUMOR_TPM: HUMOR_TPM, CORPO_TPM: CORPO_TPM, CARTAS: CARTAS, CHECAGENS: CHECAGENS, BIBLIOTECA: BIBLIOTECA, VI: VI, VI_TPM: VI_TPM, VI_REGRA: VI_REGRA, QUIZ: QUIZ, LEMBRETES: LEMBRETES, LEMBRETES_VI: LEMBRETES_VI, OBJETIVOS: OBJETIVOS, PREPARO: PREPARO, SEMANAS: SEMANAS, PERI: PERI };
})();
