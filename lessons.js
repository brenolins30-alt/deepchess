/* Aulas de aberturas e defesas.
   Cada aula: id, t (título), c (categoria), s (lado inicial), lv (nível), i (ideia), pl (plano), p (linha em PGN),
   n (notas por meio-lance: 1 = 1.e4, 2 = 1...e5, 3 = 2.Cf3 …). Meio-lances sem nota recebem uma explicação automática. */
(function () {
  const L = (id, t, c, s, lv, i, pl, p, n) => ({ id, t, c, s, lv, i, pl, p, n });
  window.XADREZ_LESSONS = [
    L("italiana", "Abertura Italiana", "Abertura", "w", "Iniciante", "Desenvolva rápido, ocupe o centro e mire o ponto fraco f7 com o bispo em c4.",
      ["Desenvolva cavalos e bispos antes de mexer na dama","Role cedo para proteger o rei","Prepare d3 e uma reorganização calma das peças"],
      "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d3 d6 6. O-O O-O 7. Re1 a6 8. Bb3 Ba7 9. h3 h6",
      {"1":"O peão do rei ocupa o centro e abre diagonais para a dama e o bispo.","2":"As pretas respondem na mesma moeda: ...e5 disputa o centro.","3":"O cavalo desenvolve com ataque ao peão e5 — duas ideias em um lance.","4":"...Cc6 defende o peão de e5 e desenvolve uma peça.","5":"O bispo italiano mira f7, a casa mais frágil das pretas no começo.","6":"As pretas espelham: o bispo também sai e mira f2.","7":"c3 prepara d4 para montar um centro forte de peões.","8":"O cavalo ataca o peão de e4 e se desenvolve.","9":"d3 é a versão tranquila: protege e4 e libera o bispo de c1.","11":"Hora de rocar: rei seguro e torre pronta para o centro.","15":"O bispo recua para b3 e mantém a pressão sobre f7 sem ser incomodado."}),

    L("ruy-lopez", "Abertura Espanhola (Ruy López)", "Abertura", "w", "Intermediário", "O bispo em b5 pressiona o cavalo que defende e5. Um jogo estratégico clássico, jogado por campeões há séculos.",
      ["Pressione o cavalo c6 e, indiretamente, o peão e5","Role e reforce o centro com Te1 e c3","Mantenha o bispo na diagonal com Bb3"],
      "1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 d6 8. c3 O-O 9. h3 Nb8",
      {"5":"Bb5 ataca o cavalo que defende e5 — a ideia central da Espanhola.","6":"...a6 pergunta ao bispo o que ele pretende fazer (a Variante Morphy).","7":"Bispo recua para a4 e mantém a cravada; trocar em c6 também é possível.","8":"...Cf6 desenvolve e ataca e4.","9":"Roque: o peão e4 fica protegido tacitamente (se ...Cxe4, Te1 recupera).","11":"Te1 reforça e4 e prepara c3 e d4.","12":"...b5 expulsa o bispo de a4.","13":"O bispo vai para b3 e continua apontando para f7.","15":"c3 prepara d4 e cria uma casa de retirada para o bispo.","17":"h3 evita ...Bg4 e dá ar ao rei."}),

    L("escocesa", "Partida Escocesa", "Abertura", "w", "Iniciante", "As brancas abrem o centro cedo com d4 e ganham atividade para as peças.",
      ["Abra o centro com d4 logo no 3º lance","Recupere o peão com Cxd4","Jogue com atividade e desenvolvimento rápido"],
      "1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4 Nf6 5. Nxc6 bxc6 6. e5 Qe7 7. Qe2 Nd5 8. c4 Ba6 9. b3 g5",
      {"5":"d4 ataca o centro: se as pretas capturarem, as brancas recuperam o peão com o cavalo.","7":"Cxd4 recupera o peão e coloca o cavalo no centro, bem ativo.","8":"...Cf6 ataca e4 e desenvolve.","9":"Cxc6 troca o cavalo ativo e estraga a estrutura de peões pretos.","11":"e5 ataca o cavalo f6 e ganha espaço.","12":"...De7 ataca e5 e ameaça o cavalo ficar sem apoio.","13":"De2 defende o peão de e5 e propõe a troca de damas.","15":"c4 ataca o cavalo central e impede que ele se firme em d5."}),

    L("gambito-rei", "Gambito do Rei", "Abertura", "w", "Intermediário", "Sacrifique o peão f4 para abrir a coluna f e atacar com rapidez. Estilo romântico e agressivo.",
      ["Ofereça o peão f4 para abrir linhas","Desenvolva rápido e mire f7","Cuidado com o próprio rei: ele fica exposto"],
      "1. e4 e5 2. f4 exf4 3. Nf3 g5 4. h4 g4 5. Ne5 Nf6 6. Bc4 d5 7. exd5 Bd6 8. d4 Nh5 9. O-O O-O",
      {"3":"f4! oferece um peão em troca de linhas abertas e ataque. É o espírito do gambito.","4":"As pretas aceitam o gambito e ficam com um peão a mais.","5":"Cf3 impede ...Dh4+ e desenvolve a peça.","6":"...g5 defende o peão f4 e ganha espaço — a linha mais ambiciosa.","7":"h4 ataca a cadeia de peões pretos no flanco do rei.","9":"O cavalo salta para e5 (Variante Kieseritzky) e mira g4 e f7.","11":"O bispo mira f7 e aumenta a pressão.","15":"d4 conquista o centro e abre a diagonal do bispo de c1."}),

    L("quatro-cavalos", "Partida dos Quatro Cavalos", "Abertura", "w", "Iniciante", "Desenvolvimento simples e simétrico: quatro cavalos nas casas naturais.",
      ["Desenvolva os cavalos antes dos bispos","Cravar o cavalo com Bb5 é um bom plano","Role e mantenha o centro firme"],
      "1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. Bb5 Bb4 5. O-O O-O 6. d3 d6 7. Bg5 Bxc3 8. bxc3 Qe7 9. Re1 Nd8 10. d4 Ne6",
      {"5":"Cc3 desenvolve a segunda peça e controla o centro (d5 e e4).","7":"Bb5 crava o cavalo de c6, como na Espanhola.","8":"O espelho: ...Bb4 crava o cavalo de c3.","9":"Roque: rei seguro cedo é regra de ouro.","13":"Bg5 crava o cavalo f6 e aumenta a pressão.","14":"As pretas trocam o bispo pelo cavalo para ganhar o par de bispos.","19":"d4 abre o centro agora que as peças estão desenvolvidas."}),

    L("vienense", "Partida Vienense", "Abertura", "w", "Intermediário", "Cc3 reforça e4 e prepara f4. Combina desenvolvimento rápido com ataque no centro.",
      ["Prepare o avanço f4","Controle o centro com Cc3 e d3 ou d4","Escolha entre jogo calmo e ataque no flanco do rei"],
      "1. e4 e5 2. Nc3 Nf6 3. f4 d5 4. fxe5 Nxe4 5. Nf3 Be7 6. d4 O-O 7. Bd3 f5 8. exf6 Nxf6 9. O-O c5",
      {"3":"Cc3 defende e4 e prepara o avanço f4.","5":"f4 desafia o centro das pretas e abre a coluna f.","6":"As pretas respondem com um contra-ataque central: ...d5.","9":"Cf3 desenvolve e protege o centro.","11":"d4 ocupa o centro com peões, ganhando espaço."}),

    L("evans", "Gambito Evans", "Abertura", "w", "Intermediário", "Sacrifique o peão b4 para ganhar tempo, ocupar o centro e atacar com as peças em diagonais abertas.",
      ["Ganhe tempos com ataques ao bispo","Construa um centro grande com c3 e d4","Use a vantagem de desenvolvimento"],
      "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 Bxb4 5. c3 Ba5 6. d4 exd4 7. O-O d6 8. cxd4 Bb6 9. Nc3 Na5 10. Bg5 f6",
      {"7":"b4! oferece um peão para ganhar tempo atacando o bispo.","9":"c3 ataca o bispo de novo e prepara o centro com d4.","11":"d4 abre o jogo; as brancas têm o centro e desenvolvimento superior.","13":"Roque: tire o rei do centro antes de abrir mais linhas.","15":"O centro de peões está formado e as brancas estão bem mais ativas."}),

    L("gambito-dama", "Gambito da Dama", "Abertura", "w", "Iniciante", "O peão c4 desafia o centro das pretas. Se capturado, as brancas recuperam o peão com atividade.",
      ["Ataque o centro preto com c4","Desenvolva Cc3, Cf3 e Bg5","Role e prepare e4 mais tarde"],
      "1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Bg5 Be7 5. e3 O-O 6. Nf3 Nbd7 7. Rc1 c6 8. Bd3 dxc4 9. Bxc4 Nd5 10. Bxe7 Qxe7 11. O-O Nxc3 12. Rxc3 e5",
      {"1":"O peão da dama avança duas casas: espaço no centro e diagonal para o bispo.","3":"c4! O gambito: oferece um peão para desviar o peão preto do centro.","4":"...e6 recusa o peão e mantém um centro sólido.","7":"Bg5 crava o cavalo de f6, que defende o centro.","9":"e3 protege d4 e abre o bispo de f1.","11":"Cf3 desenvolve a última peça menor e protege d4.","13":"Tc1 coloca a torre na coluna aberta e prepara a luta em c4.","17":"Quando as pretas capturam, as brancas recuperam o peão com o bispo."}),

    L("london", "Sistema London", "Abertura", "w", "Iniciante", "Um sistema fácil de aprender: peões d4, e3, c3 e Bf4 em qualquer resposta das pretas.",
      ["Tire o bispo de c1 antes de e3","Monte a estrutura d4–e3–c3","Desenvolva Cf3 e Cbd2 e role"],
      "1. d4 d5 2. Bf4 Nf6 3. e3 e6 4. Nf3 c5 5. c3 Nc6 6. Nbd2 Bd6 7. Bg3 O-O 8. Bd3 b6 9. Ne5 Bb7",
      {"3":"O bispo sai antes de e3 fechar a sua diagonal — é a ideia do London.","5":"e3 protege d4 e libera o bispo de f1.","7":"Cf3 desenvolve e mantém o controle do centro.","9":"c3 sustenta d4 e dá solidez à estrutura.","11":"Cbd2 desenvolve o cavalo sem bloquear nenhum peão.","13":"O bispo recua para g3 e evita a troca por ...Bxf4.","15":"Bd3 mira a diagonal b1–h7 e prepara o roque.","17":"Ce5 coloca o cavalo no melhor posto do centro."}),

    L("colle", "Sistema Colle", "Abertura", "w", "Iniciante", "Estrutura sólida com d4, e3, Bd3 e Cf3; prepara e4 no momento certo.",
      ["Monte d4, e3, Bd3, Cf3","Role cedo","Prepare o avanço e4 ou um ataque no flanco do rei"],
      "1. d4 d5 2. Nf3 Nf6 3. e3 e6 4. Bd3 c5 5. b3 Nc6 6. O-O Bd6 7. Bb2 O-O 8. Nbd2 b6 9. Ne5 Bb7",
      {"5":"e3 protege d4 e abre o bispo de f1 para d3.","7":"Bd3 mira a diagonal do rei preto.","9":"b3 prepara Bb2 no longo diagonal.","11":"Roque: rei seguro e torre central.","13":"Bb2 pressiona o centro e o flanco da dama preta.","15":"Cbd2 reforça e4 e prepara o avanço.","17":"Ce5 prepara f4 ou um ataque ao rei."}),

    L("inglesa", "Abertura Inglesa", "Abertura", "w", "Intermediário", "c4 controla d5 sem ocupar o centro. Estratégia flexível e posicional.",
      ["Controle o centro à distância com c4 e g3","Posicione o bispo em g2","Escolha o momento de avançar no centro"],
      "1. c4 e5 2. Nc3 Nf6 3. Nf3 Nc6 4. g3 d5 5. cxd5 Nxd5 6. Bg2 Nb6 7. O-O Be7 8. a3 O-O 9. b4 Be6",
      {"1":"c4 controla d5 sem ocupar o centro com um peão: a Inglesa é flexível.","3":"Cc3 reforça d5 e e4.","7":"g3 prepara o fianqueto: o bispo em g2 vai mirar o centro.","9":"cxd5 troca um peão lateral por um central.","11":"O bispo no fianqueto exerce pressão a longa distância.","13":"Roque: rei seguro antes de iniciar o jogo no flanco.","17":"b4 ganha espaço na ala da dama e ataca a estrutura preta."}),

    L("reti", "Abertura Réti", "Abertura", "w", "Intermediário", "Um sistema hipermoderno: controle o centro com peças e fianqueto, depois escolha o momento de agir.",
      ["Fianqueto com g3 e Bg2","Controle o centro com c4 e Cf3","Role e reaja conforme as pretas se organizam"],
      "1. Nf3 d5 2. c4 e6 3. g3 Nf6 4. Bg2 Be7 5. O-O O-O 6. b3 c5 7. Bb2 Nc6 8. e3 b6 9. Nc3 Bb7",
      {"1":"O cavalo sai primeiro e mantém várias opções abertas.","3":"c4 ataca d5 e entra no centro com peão.","5":"g3 prepara o fianqueto do bispo.","7":"O bispo em g2 mira a grande diagonal e o peão de d5.","9":"Roque: rei protegido pelo bispo e peões.","11":"b3 prepara o segundo bispo em b2.","13":"Bb2 completa o duplo fianqueto.","15":"e3 firma o centro e abre a dama."}),

    L("catala", "Abertura Catalã", "Abertura", "w", "Avançado", "Combina o Gambito da Dama com o fianqueto de g2: pressão duradoura na ala da dama.",
      ["Fianqueto com g3 e Bg2","Pressione c6 e b7 pelo longo diagonal","Recupere o peão c4 com calma"],
      "1. d4 Nf6 2. c4 e6 3. g3 d5 4. Bg2 Be7 5. Nf3 O-O 6. O-O dxc4 7. Qc2 a6 8. Qxc4 b5 9. Qc2 Bb7 10. Bd2 Be4",
      {"5":"g3 prepara o bispo em g2, a peça-chave da Catalã.","7":"O bispo domina a longa diagonal e pressiona o centro e a ala da dama.","11":"Roque: rei seguro antes das capturas.","13":"Dc2 ataca o peão c4 que foi capturado.","15":"Dxc4 recupera o peão e mantém a pressão."}),

    L("bird", "Abertura Bird", "Abertura", "w", "Intermediário", "f4 controla e5 e prepara uma estrutura de ataque no flanco do rei.",
      ["Controle e5 com f4","Desenvolva Cf3 e role","Monte um ataque no flanco do rei"],
      "1. f4 d5 2. Nf3 Nf6 3. e3 g6 4. Be2 Bg7 5. O-O O-O 6. d3 c5 7. Qe1 Nc6 8. Nc3 Qb6 9. Qh4 d4",
      {"1":"f4 controla e5 e prepara uma estrutura de ataque no flanco do rei.","3":"Cf3 desenvolve e controla e5 e h4.","5":"e3 prepara o bispo e solidifica d4.","11":"d3 reforça e4 e abre o bispo de c1.","13":"De1 prepara Dh4 e mobiliza a dama para o ataque."}),

    L("trompowsky", "Ataque Trompowsky", "Abertura", "w", "Intermediário", "Bg5 logo no 2º lance evita as teorias pesadas e cria problemas cedo.",
      ["Mova o bispo para g5 antes de e3","Crie desequilíbrios cedo","Aproveite os erros de quem não conhece a linha"],
      "1. d4 Nf6 2. Bg5 Ne4 3. Bf4 c5 4. f3 Qa5+ 5. c3 Nf6 6. d5 Qb6 7. Qc2 e6 8. e4 exd5 9. exd5 d6",
      {"3":"Bg5 crava o cavalo f6 contra a dama, ainda sem peão em e3.","5":"O bispo recua com ganho de tempo: o cavalo e4 precisa se mexer.","7":"f3 expulsa o cavalo de e4, ganhando um tempo.","9":"c3 bloqueia o xeque e reforça o centro.","11":"d5 ganha espaço e cria uma estrutura assimétrica."}),

    L("siciliana", "Defesa Siciliana (Najdorf)", "Defesa", "b", "Avançado", "A resposta mais ambiciosa a 1.e4. As pretas criam uma posição assimétrica para lutar pela vitória.",
      ["Troque o peão c por um peão central (d4)","Ocupe o centro com ...d6 e ...e5","Use a coluna c semiaberta com as torres"],
      "1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 6. Be3 e5 7. Nb3 Be6 8. f3 Be7 9. Qd2 O-O 10. O-O-O Nbd7",
      {"2":"...c5 escapa do centro simétrico e prepara a luta pela coluna c.","4":"...d6 prepara ...Cf6 e protege o peão e5 mais tarde.","6":"...cxd4 troca um peão lateral por um central.","8":"...Cf6 ataca e4 e desenvolve.","10":"A famosa jogada Najdorf: ...a6 impede Cb5 e prepara ...b5.","12":"...e5 expulsa o cavalo central e ocupa o centro.","14":"...Be6 pressiona o cavalo b3 e a casa c4.","16":"Be7 prepara o roque; as pretas jogam com paciência."}),

    L("dragao", "Siciliana Dragão", "Defesa", "b", "Avançado", "O bispo em g7 domina a longa diagonal. Posição afiada, com roques opostos.",
      ["Fianqueto o bispo para g7","Ataque na coluna c depois do roque das brancas","Cuide do rei: o jogo é muito tático"],
      "1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 g6 6. Be3 Bg7 7. f3 O-O 8. Qd2 Nc6 9. Bc4 Bd7 10. O-O-O Rc8",
      {"10":"...g6 prepara o fianqueto: o bispo em g7 vira o \"dragão\".","12":"O bispo em g7 domina a longa diagonal.","14":"Roque: as pretas colocam o rei atrás do bispo.","16":"...Cc6 pressiona o cavalo d4 e desenvolve.","18":"...Bd7 prepara ...Tc8 e uma troca em d4.","20":"...Tc8 pressiona a coluna c: o ataque das pretas começa."}),

    L("francesa", "Defesa Francesa", "Defesa", "b", "Intermediário", "A estrutura e6–d5 é sólida e prepara o contra-ataque com ...c5.",
      ["Construa o centro com ...e6 e ...d5","Ataque a base da cadeia com ...c5","Cuide do bispo de casas claras"],
      "1. e4 e6 2. d4 d5 3. Nc3 Nf6 4. Bg5 Be7 5. e5 Nfd7 6. Bxe7 Qxe7 7. f4 O-O 8. Nf3 c5 9. Qd2 Nc6 10. O-O-O a6",
      {"2":"...e6 prepara ...d5: centro sólido, mas o bispo c8 fica preso.","4":"...d5 desafia o peão e4 e ocupa o centro.","6":"...Cf6 ataca e4 e desenvolve.","8":"...Be7 desenvolve e quebra a cravada.","10":"...Cfd7 recua para atacar o peão avançado e5.","12":"...Dxe7 retoma com a dama e ganha tempo.","14":"Roque: rei seguro e torre pronta.","16":"...c5! O contra-ataque clássico: ataca a base d4 da cadeia."}),

    L("caro-kann", "Defesa Caro-Kann", "Defesa", "b", "Iniciante", "Sólida e confiável: o peão c6 apoia ...d5 sem trancar o bispo de c8.",
      ["Prepare ...d5 com ...c6","Desenvolva o bispo de c8 para fora da cadeia","Jogue com estrutura saudável e peças ativas"],
      "1. e4 c6 2. d4 d5 3. Nc3 dxe4 4. Nxe4 Bf5 5. Ng3 Bg6 6. h4 h6 7. Nf3 Nd7 8. h5 Bh7 9. Bd3 Bxd3 10. Qxd3 e6 11. Bf4 Ngf6 12. O-O-O Be7",
      {"2":"...c6 prepara ...d5 apoiando o peão e deixando o bispo c8 livre.","4":"...d5 ocupa o centro e desafia e4.","6":"...dxe4 elimina o peão central.","8":"...Bf5 desenvolve o bispo \"ruim\" antes de fechar com ...e6.","10":"...Bg6 mantém o bispo vivo e ativo.","12":"...h6 prepara a retirada do bispo.","16":"...Bh7 coloca o bispo em segurança.","18":"Trocar o bispo é ótimo: o bispo ativo já cumpriu seu papel."}),

    L("escandinava", "Defesa Escandinava", "Defesa", "b", "Iniciante", "As pretas atacam o centro imediatamente com ...d5 e jogam a dama cedo.",
      ["Ataque e4 com ...d5","Recapture com a dama e recue com ganho de tempo","Desenvolva rapidamente e role"],
      "1. e4 d5 2. exd5 Qxd5 3. Nc3 Qa5 4. d4 Nf6 5. Nf3 c6 6. Bc4 Bf5 7. Bd2 e6 8. Nd5 Qd8 9. Nxf6+ Qxf6",
      {"2":"...d5 ataca e4 desde o primeiro lance.","4":"...Dxd5 recaptura e centraliza a dama.","6":"...Da5 retira a dama do ataque do cavalo e crava o cavalo de c3.","8":"...Cf6 desenvolve e ataca o centro.","10":"...c6 reforça d5 e prepara o bispo.","12":"...Bf5 desenvolve o bispo antes de fechar com ...e6."}),

    L("pirc", "Defesa Pirc", "Defesa", "b", "Intermediário", "As pretas deixam as brancas ocuparem o centro para atacá-lo depois com peças.",
      ["Fianqueto o bispo para g7","Role cedo","Ataque o centro com ...e5 ou ...c5"],
      "1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Nf3 Bg7 5. Be2 O-O 6. O-O c6 7. a4 Nbd7 8. Be3 e5 9. dxe5 dxe5",
      {"2":"...d6 prepara ...Cf6 sem ceder o centro de imediato.","4":"...Cf6 ataca e4 e desenvolve.","6":"...g6 prepara o fianqueto.","8":"O bispo em g7 vigia o centro e o flanco do rei.","10":"Roque: rei protegido.","12":"...c6 dá apoio a ...d5 e ...b5.","16":"...e5! O contra-ataque central clássico."}),

    L("moderna", "Defesa Moderna", "Defesa", "b", "Intermediário", "Fianqueto imediato e muita flexibilidade: as pretas esperam e depois contra-atacam.",
      ["Fianqueto com ...g6 e ...Bg7","Não se apresse em ocupar o centro","Escolha ...c5 ou ...e5 conforme a resposta"],
      "1. e4 g6 2. d4 Bg7 3. Nc3 d6 4. Be3 a6 5. Qd2 b5 6. f3 Nd7 7. Nge2 Ngf6 8. Bh6 O-O 9. Bxg7 Kxg7",
      {"2":"...g6 prepara o fianqueto: o bispo vai dominar a diagonal.","4":"...Bg7 vigia o centro.","6":"...d6 limita o centro e prepara ...Cf6.","8":"...a6 prepara ...b5 para ganhar espaço.","10":"...b5 expande na ala da dama.","18":"Trocar o bispo ativo das brancas simplifica a posição."}),

    L("alekhine", "Defesa Alekhine", "Defesa", "b", "Avançado", "As pretas provocam os peões brancos a avançarem para depois atacá-los.",
      ["Convide e5 para atacar os peões depois","Desenvolva rápido","Pressione o centro avançado"],
      "1. e4 Nf6 2. e5 Nd5 3. d4 d6 4. Nf3 Bg4 5. Be2 e6 6. O-O Be7 7. h3 Bh5 8. c4 Nb6 9. Nc3 O-O",
      {"2":"...Cf6 ataca e4 logo no primeiro lance.","4":"O cavalo recua para d5; os peões brancos avançaram e ficam expostos.","6":"...d6 ataca o peão avançado e5.","8":"...Bg4 desenvolve com ataque ao cavalo de f3.","10":"...e6 reforça d5 e abre o bispo."}),

    L("petrov", "Defesa Petrov", "Defesa", "b", "Intermediário", "As pretas contra-atacam o centro de imediato: uma defesa simétrica e muito sólida.",
      ["Recaptura com ...d6 e depois ...Cxe4","Troque peças para igualar","Jogue de forma sólida e paciente"],
      "1. e4 e5 2. Nf3 Nf6 3. Nxe5 d6 4. Nf3 Nxe4 5. d4 d5 6. Bd3 Nc6 7. O-O Be7 8. c4 Nb4 9. Be2 O-O 10. Nc3 Bf5",
      {"4":"...Cf6 contra-ataca e4 em vez de defender o próprio peão.","6":"...d6! Expulsa o cavalo antes de capturar e4 (não jogue ...Cxe4 de imediato).","8":"Agora sim: ...Cxe4, com igualdade e simetria.","10":"...d5 fixa o cavalo no centro e equilibra a luta.","12":"...Cc6 desenvolve e pressiona o centro.","16":"...Cb4 ameaça entrar em d3 e c2."}),

    L("philidor", "Defesa Philidor", "Defesa", "b", "Iniciante", "Sólida e simples: ...d6 defende e5. Um bom começo para quem prefere jogar sem teoria pesada.",
      ["Defenda e5 com ...d6","Desenvolva Cf6, Cbd7 e Be7","Role e aguarde o momento de ...exd4"],
      "1. e4 e5 2. Nf3 d6 3. d4 Nf6 4. Nc3 Nbd7 5. Bc4 Be7 6. O-O O-O 7. Qe2 c6 8. a4 exd4 9. Nxd4 Re8",
      {"4":"...d6 protege o peão e5 sem colocar o cavalo em c6.","6":"...Cf6 ataca e4 e desenvolve.","8":"...Cbd7 reforça e5 e deixa o bispo c8 sem bloqueio.","10":"...Be7 prepara o roque.","12":"Roque: rei em segurança.","14":"...c6 dá apoio a ...d5 e prepara ...Dc7.","16":"...exd4 abre o centro na hora certa."}),

    L("dois-cavalos", "Defesa dos Dois Cavalos", "Defesa", "b", "Intermediário", "As pretas respondem à Italiana com ...Cf6 e aceitam jogo tático.",
      ["Desenvolva Cf6 e conte com ...d5","Enfrente Cg5 com ...d5","Trate de ficar com a iniciativa"],
      "1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5 Na5 6. Bb5+ c6 7. dxc6 bxc6 8. Be2 h6 9. Nf3 e4 10. Ne5 Bd6",
      {"6":"...Cf6 ataca e4 e se desenvolve, ignorando a ameaça a f7.","8":"...d5! É o lance-chave: bloqueia o bispo e contra-ataca.","10":"...Ca5 ataca o bispo c4 e ganha tempo.","14":"...bxc6 abre a coluna b e ameaça o bispo.","18":"...e4 ganha espaço e expulsa o cavalo."}),

    L("gdr", "Gambito da Dama Recusado", "Defesa", "b", "Intermediário", "As pretas mantêm o centro com ...e6 e ...d5. Uma defesa muito sólida.",
      ["Sustente o centro com ...e6","Desenvolva ...Cf6 e ...Be7","Resolva o problema do bispo de c8 com ...b6"],
      "1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Bg5 Be7 5. e3 O-O 6. Nf3 h6 7. Bh4 b6 8. cxd5 Nxd5 9. Bxe7 Qxe7 10. Nxd5 exd5 11. Rc1 Be6",
      {"4":"...e6 sustenta d5: recusa o peão e fecha o bispo c8 por enquanto.","6":"...Cf6 ataca o peão do rei e desenvolve.","8":"...Be7 quebra a cravada e prepara o roque.","10":"Roque: rei seguro.","12":"...h6 pergunta ao bispo para onde ele vai.","14":"...b6 prepara ...Bb7 e resolve o problema do bispo.","16":"...Cxd5 captura e solta o jogo."}),

    L("eslava", "Defesa Eslava", "Defesa", "b", "Intermediário", "O peão c6 protege d5 sem fechar o bispo de c8. Sólida e moderna.",
      ["Proteja d5 com ...c6","Desenvolva o bispo para f5 antes de ...e6","Recupere o peão c4 com ...b5 ou ...Cd7"],
      "1. d4 d5 2. c4 c6 3. Nf3 Nf6 4. Nc3 dxc4 5. a4 Bf5 6. e3 e6 7. Bxc4 Bb4 8. O-O Nbd7 9. Qe2 Bg6 10. e4 O-O 11. Bd3 Bh5",
      {"4":"...c6 protege d5 e deixa o bispo c8 livre.","6":"...Cf6 desenvolve e ataca o centro.","8":"...dxc4 ganha um peão temporariamente.","10":"...Bf5 desenvolve o bispo antes de ...e6.","12":"...e6 abre caminho para o bispo f8."}),

    L("india-rei", "Defesa Índia do Rei", "Defesa", "b", "Avançado", "O bispo em g7 mira o centro. As pretas deixam as brancas ocuparem o centro para atacar depois.",
      ["Fianqueto o bispo de g7","Role cedo","Ataque com ...e5 e ...f5 no flanco do rei"],
      "1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. Nf3 O-O 6. Be2 e5 7. O-O Nc6 8. d5 Ne7 9. Ne1 Nd7 10. Be3 f5",
      {"2":"...Cf6 controla e4 e d5 e prepara o resto.","4":"...g6 prepara o fianqueto do bispo.","6":"...Bg7 domina a longa diagonal.","8":"...d6 mantém o centro flexível.","10":"Roque: rei seguro antes de avançar.","12":"...e5! O avanço central típico da Índia do Rei.","16":"...Ce7 prepara ...f5 e o ataque no flanco do rei.","20":"...f5 inicia o ataque de peões contra o rei branco."}),

    L("nimzo", "Defesa Nimzo-Indiana", "Defesa", "b", "Avançado", "O bispo cravando o cavalo de c3 impede o domínio das brancas no centro.",
      ["Crave o cavalo de c3 com ...Bb4","Controle e4 com peças","Troque o bispo por cavalo quando for favorável"],
      "1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. e3 O-O 5. Bd3 d5 6. Nf3 c5 7. O-O Nc6 8. a3 Bxc3 9. bxc3 dxc4 10. Bxc4 Qc7",
      {"4":"...e6 abre o caminho para o bispo e prepara ...Bb4.","6":"...Bb4! Crava o cavalo de c3 e controla e4. É a marca da Nimzo.","8":"Roque: rei seguro.","10":"...d5 ocupa o centro agora que o rei está em segurança.","12":"...c5 contesta o centro e pressiona d4.","16":"O bispo troca por cavalo para estragar a estrutura das brancas.","18":"...dxc4 captura e libera o jogo."}),

    L("india-dama", "Defesa Índia da Dama", "Defesa", "b", "Intermediário", "Fianqueto na ala da dama: o bispo em b7 vigia o centro.",
      ["Desenvolva ...b6 e ...Bb7","Controle e4 com ...Cf6 e ...Bb7","Role e jogue ...d5 ou ...c5"],
      "1. d4 Nf6 2. c4 e6 3. Nf3 b6 4. g3 Ba6 5. b3 Bb4+ 6. Bd2 Be7 7. Bg2 c6 8. Bc3 d5 9. Ne5 Nfd7 10. Nxd7 Nxd7 11. Nd2 O-O 12. e4 dxe4",
      {"6":"...b6 prepara o fianqueto do bispo.","8":"...Ba6 pressiona o peão de c4 e prepara a troca de bispos.","10":"...Bb4+ força uma resposta e ganha tempo.","14":"...c6 prepara ...d5.","16":"...d5 ocupa o centro."}),

    L("holandesa", "Defesa Holandesa", "Defesa", "b", "Intermediário", "...f5 controla e4 e busca um jogo agressivo desde o início.",
      ["Controle e4 com ...f5","Desenvolva Cf6, e6 e Be7","Prepare o roque e o ataque no flanco do rei"],
      "1. d4 f5 2. g3 Nf6 3. Bg2 e6 4. Nf3 Be7 5. O-O O-O 6. c4 d6 7. Nc3 Qe8 8. Re1 Qh5 9. e4 fxe4 10. Nxe4 Nxe4 11. Rxe4 Nc6",
      {"2":"...f5 controla e4 e prepara um ataque no flanco do rei.","4":"...Cf6 desenvolve e reforça e4.","6":"...e6 abre o bispo f8.","8":"...Be7 prepara o roque.","10":"Roque: rei em segurança.","12":"...d6 reforça e5 e a estrutura central.","14":"...De8 prepara ...Dh5 e o ataque."}),

    L("grunfeld", "Defesa Grünfeld", "Defesa", "b", "Avançado", "As pretas cedem o centro com ...d5 e depois o atacam com peças e o bispo em g7.",
      ["Ataque o centro branco com ...d5","Use o bispo g7 na longa diagonal","Pressione d4 com ...c5 e ...Cc6"],
      "1. d4 Nf6 2. c4 g6 3. Nc3 d5 4. cxd5 Nxd5 5. e4 Nxc3 6. bxc3 Bg7 7. Bc4 c5 8. Ne2 Nc6 9. Be3 O-O 10. O-O Bg4",
      {"4":"...g6 prepara o fianqueto, como na Índia do Rei.","6":"...d5! O golpe da Grünfeld: ataca o centro branco imediatamente.","8":"...Cxd5 captura e centraliza o cavalo.","10":"...Cxc3 troca o cavalo para desfazer a estrutura branca.","12":"...Bg7 pressiona o centro e d4.","14":"...c5 ataca d4 e abre a diagonal.","18":"Roque: rei seguro."}),

    L("alapin", "Siciliana Alapin (2.c3)", "Defesa", "b", "Intermediário", "Contra c3, as pretas ocupam o centro com ...d5 ou ...Cf6 e mantêm o equilíbrio.",
      ["Responda c3 com ...d5","Desenvolva peças e role","Evite perder tempo com peões"],
      "1. e4 c5 2. c3 d5 3. exd5 Qxd5 4. d4 Nf6 5. Nf3 e6 6. Be2 Nc6 7. O-O cxd4 8. cxd4 Be7 9. Nc3 Qd6",
      {"2":"...c5 escolhe uma resposta ativa a e4.","4":"...d5 ocupa o centro e questiona e4.","6":"...Dxd5 recaptura e centraliza a dama.","8":"...Cf6 ataca d4 e desenvolve.","10":"...e6 abre o bispo f8.","14":"...cxd4 troca o peão lateral e abre as colunas."}),

    L("francesa-avanco", "Francesa: Variante do Avanço", "Defesa", "b", "Intermediário", "Contra e5, as pretas atacam a base da cadeia com ...c5 e ...Cc6.",
      ["Ataque a base d4 com ...c5","Desenvolva ...Cc6 e ...Db6","Preste atenção ao bispo c8"],
      "1. e4 e6 2. d4 d5 3. e5 c5 4. c3 Nc6 5. Nf3 Qb6 6. a3 Nh6 7. b4 cxd4 8. cxd4 Nf5 9. Bb2 Bd7",
      {"2":"...e6 prepara ...d5.","4":"...d5 ocupa o centro.","6":"...c5! O golpe típico: ataca d4.","8":"...Cc6 aumenta a pressão sobre d4.","10":"...Db6 mira d4 e b2.","12":"...Ch6 reorganiza o cavalo para f5, onde pressiona d4.","14":"...cxd4 abre a coluna c."})
  ];
})();
