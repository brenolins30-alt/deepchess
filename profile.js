/* ==========================================================================
   DeepChess — perfil do jogador e escolha de personagem
   - Com o servidor de contas (cloud.js / Supabase) no ar, a conta fica na nuvem:
     entra de qualquer aparelho com usuário e senha. Quem já tinha perfil só
     neste aparelho cria uma senha e leva o perfil (e o personagem) para a nuvem.
   - Sem servidor (ex.: versão de teste no Claude), o perfil fica NESTE aparelho
     (localStorage "xr_profile", senha só como hash SHA-256 com sal).
   - Depois do cadastro, o Cagnus apresenta os 14 personagens e o jogador escolhe
     um (escolha definitiva). Sem perfil completo, o site fica bloqueado.
   - window.DeepchessCast expõe o elenco para o jogo (expressões e falas).
   ========================================================================== */
(function () {
  'use strict';
  const DATA = {
 "ordem": [
  "muralha",
  "byte",
  "brisa",
  "grave",
  "corvo",
  "rumo",
  "faisca",
  "cometa",
  "porca",
  "prisma",
  "hera",
  "dama-de-ferro",
  "reflexo",
  "breno"
 ],
 "expr": [
  "risada",
  "confusao",
  "choro",
  "oculos-escuros",
  "desanimo",
  "travessura",
  "piscadinha",
  "carinho",
  "irritacao",
  "susto",
  "raiva",
  "nervosismo"
 ],
 "cast": {
  "muralha": {
   "nome": "Tonhão",
   "tipo": "Fortão abobalhado",
   "reacoes": {
    "inicio_partida": "risada",
    "deu_xeque": "susto",
    "recebeu_xeque": "susto",
    "capturou_peca": "risada",
    "perdeu_peca": "confusao",
    "perdeu_peca_importante": "choro",
    "cometeu_erro": "confusao",
    "executou_tatica": "travessura",
    "vitoria": "risada",
    "derrota": "desanimo",
    "empate": "carinho"
   },
   "falas": {
    "inicio_partida": "Bora! Deixa eu levantar esse peão primeiro.",
    "deu_xeque": "Xeque? Fui eu mesmo?",
    "recebeu_xeque": "Opa! Meu rei também entra no treino?",
    "capturou_peca": "Peguei! Essa nem pesou.",
    "perdeu_peca": "Ué. Tava aqui agora mesmo.",
    "perdeu_peca_importante": "Minha dama! Eu gostava dela.",
    "cometeu_erro": "Eu pensei. Só pensei pro outro lado.",
    "executou_tatica": "Viu? Essa aí eu pensei mesmo.",
    "vitoria": "Ganhei! Agora posso comer?",
    "derrota": "Perdi? Então a gente faz mais uma série.",
    "empate": "Empate! Dois fortes. Faz sentido."
   },
   "intro": "Este é o <b>Tonhão</b>. Forte como uma torre e… rápido como uma torre também. Gentil, fala pouco e conta as peças no dedo. Ri das piadas dois segundos depois: contei uma em 2019 e ele ainda está rindo.",
   "pose": "explicando"
  },
  "byte": {
   "nome": "Wesley",
   "tipo": "Nerdola desengonçado",
   "reacoes": {
    "inicio_partida": "nervosismo",
    "deu_xeque": "travessura",
    "recebeu_xeque": "nervosismo",
    "capturou_peca": "piscadinha",
    "perdeu_peca": "confusao",
    "perdeu_peca_importante": "choro",
    "cometeu_erro": "nervosismo",
    "executou_tatica": "travessura",
    "vitoria": "risada",
    "derrota": "desanimo",
    "empate": "confusao"
   },
   "falas": {
    "inicio_partida": "Oi. Eu trouxe três aberturas e zero habilidade social.",
    "deu_xeque": "Xeque! Tá, essa parte rodou.",
    "recebeu_xeque": "Pera, pera. Eu não testei esse caso.",
    "capturou_peca": "Captura confirmada. Gente, funcionou mesmo!",
    "perdeu_peca": "Tem como desfazer só a parte humilhante?",
    "perdeu_peca_importante": "Perdi a dama. Essa falha é difícil de esconder.",
    "cometeu_erro": "Achei o bug. Era eu.",
    "executou_tatica": "Achei a tática! Eu treinei isso ontem. Quer dizer, hoje de madrugada.",
    "vitoria": "Vitória! Vou salvar o replay antes que alguém duvide.",
    "derrota": "Derrota registrada. O replay pode ficar só comigo?",
    "empate": "Empate. Eu tinha previsto tudo, menos o empate."
   },
   "intro": "<b>Wesley</b>, nerd de carteirinha. Decora padrões, caça garfos e fala difícil quando fica nervoso, ou seja, sempre. Calcula tanto que às vezes esquece a ameaça na frente do nariz. Eu nunca esqueço. Só pra constar.",
   "pose": "apontando"
  },
  "brisa": {
   "nome": "Tiziu",
   "tipo": "Maconheiro noiado",
   "reacoes": {
    "inicio_partida": "nervosismo",
    "deu_xeque": "confusao",
    "recebeu_xeque": "susto",
    "capturou_peca": "piscadinha",
    "perdeu_peca": "nervosismo",
    "perdeu_peca_importante": "susto",
    "cometeu_erro": "confusao",
    "executou_tatica": "travessura",
    "vitoria": "oculos-escuros",
    "derrota": "desanimo",
    "empate": "piscadinha"
   },
   "falas": {
    "inicio_partida": "Suave. Só me diz se tu também ouviu esse clique.",
    "deu_xeque": "Foi xeque? Eu achei que o cavalo tava só passando.",
    "recebeu_xeque": "Pera. O rei tava ouvindo a gente?",
    "capturou_peca": "Peguei a peça. Ela pode voltar sozinha?",
    "perdeu_peca": "Eu sabia que tinha alguma coisa estranha nessa casa.",
    "perdeu_peca_importante": "A dama sumiu. Até agora eu achava que era distração minha.",
    "cometeu_erro": "Eu vi outra linha. Não sei de onde ela veio.",
    "executou_tatica": "Eu sabia que tinha uma pegadinha. Dessa vez era minha.",
    "vitoria": "Ganhei? Confere aí que eu confio em ti. Mais ou menos.",
    "derrota": "Perdi. Eu tava desconfiando da peça errada.",
    "empate": "Empate é bom. Ninguém precisa dar explicação."
   },
   "intro": "<b>Tiziu</b>. Desconfiado, ouve barulho onde não tem e acha que todo lance é armadilha. Às vezes é mesmo! Quando uma jogada chama a atenção dele, improvisa como ninguém. Ninguém além de mim, claro.",
   "pose": "pensando"
  },
  "grave": {
   "nome": "Kelvinho",
   "tipo": "DJ espalhafatoso",
   "reacoes": {
    "inicio_partida": "risada",
    "deu_xeque": "risada",
    "recebeu_xeque": "susto",
    "capturou_peca": "travessura",
    "perdeu_peca": "irritacao",
    "perdeu_peca_importante": "choro",
    "cometeu_erro": "confusao",
    "executou_tatica": "travessura",
    "vitoria": "oculos-escuros",
    "derrota": "choro",
    "empate": "carinho"
   },
   "falas": {
    "inicio_partida": "Prepara o ouvido. Hoje o peão abre o show.",
    "deu_xeque": "Xeque! Solta o grave!",
    "recebeu_xeque": "Eita! Meu rei entrou fora do tempo.",
    "capturou_peca": "Capturei no contratempo. Escutou?",
    "perdeu_peca": "Opa. Cortaram meu solo.",
    "perdeu_peca_importante": "Minha dama saiu antes do bis. Desse jeito dói.",
    "cometeu_erro": "Foi mal. Essa mixagem saiu torta.",
    "executou_tatica": "Essa entrou no ritmo. Pode repetir no replay!",
    "vitoria": "Vitória! Essa merece um bis.",
    "derrota": "Perdi. Faz um silêncio aí de três segundos. Pronto, passou.",
    "empate": "Empate. A gente divide o palco."
   },
   "intro": "<b>Kelvinho</b>, o DJ. Transforma cada lance num show e anuncia captura como se fosse o drop da música. Gosta de jogar em sequência e fechar a partida com estilo. Estilo ele tem. Terno dourado, não.",
   "pose": "aprovando"
  },
  "corvo": {
   "nome": "Edgar",
   "tipo": "Gótico de mau humor",
   "reacoes": {
    "inicio_partida": "irritacao",
    "deu_xeque": "travessura",
    "recebeu_xeque": "irritacao",
    "capturou_peca": "irritacao",
    "perdeu_peca": "desanimo",
    "perdeu_peca_importante": "desanimo",
    "cometeu_erro": "desanimo",
    "executou_tatica": "travessura",
    "vitoria": "oculos-escuros",
    "derrota": "desanimo",
    "empate": "irritacao"
   },
   "falas": {
    "inicio_partida": "O tabuleiro está pronto. Infelizmente, eu também.",
    "deu_xeque": "Xeque. A desgraça tem endereço.",
    "recebeu_xeque": "Xeque no meu rei. Que deselegante.",
    "capturou_peca": "Mais uma peça a menos neste mundo.",
    "perdeu_peca": "Outra ausência. Vou me acostumar.",
    "perdeu_peca_importante": "Minha dama se foi. Pelo menos entrou no clima.",
    "cometeu_erro": "Trágico. E pior: previsível.",
    "executou_tatica": "Uma armadilha. Sempre gostei de finais infelizes.",
    "vitoria": "Ganhei. Agora posso voltar ao silêncio.",
    "derrota": "Perdi. O figurino estava certo para a ocasião.",
    "empate": "Empate. Até o destino ficou sem opinião."
   },
   "intro": "<b>Edgar</b>. Gótico, cansado e dramático: perder um peão, pra ele, é tragédia em três atos. Prefere posições fechadas e incomoda aos pouquinhos até a hora de abrir o jogo. Respeito o drama.",
   "pose": "corrigindo"
  },
  "rumo": {
   "nome": "Josué",
   "tipo": "Aventureiro perdido",
   "reacoes": {
    "inicio_partida": "piscadinha",
    "deu_xeque": "risada",
    "recebeu_xeque": "susto",
    "capturou_peca": "piscadinha",
    "perdeu_peca": "confusao",
    "perdeu_peca_importante": "nervosismo",
    "cometeu_erro": "confusao",
    "executou_tatica": "travessura",
    "vitoria": "oculos-escuros",
    "derrota": "desanimo",
    "empate": "carinho"
   },
   "falas": {
    "inicio_partida": "Eu trouxe mapa. Botar ele do lado certo já ajuda.",
    "deu_xeque": "Xeque! Eu disse que por aqui chegava.",
    "recebeu_xeque": "Opa, emboscada. Vou chamar de desvio.",
    "capturou_peca": "Achado na trilha. Posso ficar?",
    "perdeu_peca": "Minha peça pegou um atalho sem mim.",
    "perdeu_peca_importante": "Perdi a dama. Agora, sim, eu devia ter lido o mapa.",
    "cometeu_erro": "Era a outra esquerda.",
    "executou_tatica": "Viu? Esse caminho não tava nem no mapa.",
    "vitoria": "Vitória! Sabia exatamente onde tava indo. Quase.",
    "derrota": "Perdi. Cheguei no lugar errado com muita confiança.",
    "empate": "Empate. A volta é por conta de quem trouxe a bússola."
   },
   "intro": "<b>Josué</b>, o aventureiro. Jura que conhece um atalho pra tudo e, quando se perde, diz que está descobrindo uma rota nova. Abre caminho pelas laterais. Ótimo pra quem gosta de improviso. Só não peça direções.",
   "pose": "apontando"
  },
  "faisca": {
   "nome": "Rebeca",
   "tipo": "Punk de pavio curto",
   "reacoes": {
    "inicio_partida": "irritacao",
    "deu_xeque": "travessura",
    "recebeu_xeque": "irritacao",
    "capturou_peca": "travessura",
    "perdeu_peca": "irritacao",
    "perdeu_peca_importante": "raiva",
    "cometeu_erro": "irritacao",
    "executou_tatica": "travessura",
    "vitoria": "oculos-escuros",
    "derrota": "raiva",
    "empate": "piscadinha"
   },
   "falas": {
    "inicio_partida": "Pode jogar. Eu só tenho cara de impaciente porque eu sou.",
    "deu_xeque": "Xeque. Agora presta atenção.",
    "recebeu_xeque": "Tu deu xeque mesmo? Tá. Respeito.",
    "capturou_peca": "Peguei. Tava frouxa, eu só puxei.",
    "perdeu_peca": "Ô, larga essa peça. Ah, tarde.",
    "perdeu_peca_importante": "Minha dama?! Agora tu arrumou assunto.",
    "cometeu_erro": "Ficou torto. Eu mesma apertei o parafuso errado.",
    "executou_tatica": "Abriu uma brecha. Eu enfiei o pé na porta.",
    "vitoria": "Ganhei. Posso sorrir agora ou vai ter reclamação?",
    "derrota": "Perdi. Tô calma. Revanche.",
    "empate": "Empate. Tu deu trabalho. Isso foi elogio."
   },
   "intro": "<b>Rebeca</b>! Punk de pavio curto: pressiona cedo, arrisca sacrifícios e não tem paciência com posição travada. Respeita quem banca a jogada. Ela quase me respeita. Quase.",
   "pose": "alerta"
  },
  "cometa": {
   "nome": "Gisleine",
   "tipo": "Pilota afobada",
   "reacoes": {
    "inicio_partida": "nervosismo",
    "deu_xeque": "risada",
    "recebeu_xeque": "susto",
    "capturou_peca": "piscadinha",
    "perdeu_peca": "nervosismo",
    "perdeu_peca_importante": "susto",
    "cometeu_erro": "nervosismo",
    "executou_tatica": "travessura",
    "vitoria": "oculos-escuros",
    "derrota": "desanimo",
    "empate": "risada"
   },
   "falas": {
    "inicio_partida": "Aperta o cinto. Eu já apertei todos os outros botões.",
    "deu_xeque": "Xeque! Esse botão era o certo!",
    "recebeu_xeque": "Turbulência! Atenção, passageiros!",
    "capturou_peca": "Peça recolhida. A coleta foi quase planejada.",
    "perdeu_peca": "Perdi uma peça. A cabine ainda tá sob controle.",
    "perdeu_peca_importante": "Mayday. A dama ficou lá atrás.",
    "cometeu_erro": "Eu acelerei antes de olhar o painel.",
    "executou_tatica": "Manobra concluída! Agora é só conseguir pousar.",
    "vitoria": "Vitória! Pouso lindo. Ninguém viu o começo, né?",
    "derrota": "Perdi. Pouso de emergência, sem feridos.",
    "empate": "Empate. O importante é que todo mundo pousou."
   },
   "intro": "<b>Gisleine</b>, a pilota. Corajosa, acelerada e sempre jurando que o voo está sob controle. Adora ataque direto e às vezes esquece de proteger o próprio rei. Aperte o cinto.",
   "pose": "surpreso"
  },
  "porca": {
   "nome": "Cleidinha",
   "tipo": "Inventora estabanada",
   "reacoes": {
    "inicio_partida": "risada",
    "deu_xeque": "susto",
    "recebeu_xeque": "susto",
    "capturou_peca": "risada",
    "perdeu_peca": "confusao",
    "perdeu_peca_importante": "choro",
    "cometeu_erro": "confusao",
    "executou_tatica": "travessura",
    "vitoria": "risada",
    "derrota": "desanimo",
    "empate": "carinho"
   },
   "falas": {
    "inicio_partida": "Tá tudo montado. Sobrou uma pecinha, mas ignora.",
    "deu_xeque": "Deu xeque! Eu não sabia que fazia isso.",
    "recebeu_xeque": "Opa. Ligou a luz vermelha.",
    "capturou_peca": "Peça recolhida pra reaproveitamento.",
    "perdeu_peca": "Caiu uma peça. Será que era estrutural?",
    "perdeu_peca_importante": "Foi a dama. Era estrutural.",
    "cometeu_erro": "Eu inverti os fios. O lado que fumegou fui eu.",
    "executou_tatica": "A combinação funcionou! Essa engenhoca passou no teste.",
    "vitoria": "Funcionou! Ninguém mexe enquanto eu tiro uma foto.",
    "derrota": "O protótipo falhou. Pode trazer o próximo?",
    "empate": "Empatou. Dá pra chamar de teste bem-sucedido."
   },
   "intro": "<b>Cleidinha</b>, a inventora. Vê uma engenhoca em cada posição e monta combinações com várias peças. Quando algo funciona por acidente, comemora ainda mais. Graxa na bochecha incluída.",
   "pose": "demonstrando"
  },
  "prisma": {
   "nome": "Zuleica",
   "tipo": "Ilusionista canastrona",
   "reacoes": {
    "inicio_partida": "oculos-escuros",
    "deu_xeque": "travessura",
    "recebeu_xeque": "susto",
    "capturou_peca": "piscadinha",
    "perdeu_peca": "confusao",
    "perdeu_peca_importante": "choro",
    "cometeu_erro": "piscadinha",
    "executou_tatica": "travessura",
    "vitoria": "oculos-escuros",
    "derrota": "choro",
    "empate": "carinho"
   },
   "falas": {
    "inicio_partida": "Escolha uma casa. Qualquer casa. Essa não, é minha.",
    "deu_xeque": "E agora, no centro do palco: xeque!",
    "recebeu_xeque": "O quê? Essa surpresa não tava no roteiro.",
    "capturou_peca": "Cadê a peça? Sumiu. Truque simples.",
    "perdeu_peca": "Calma, essa desaparição não era minha.",
    "perdeu_peca_importante": "A dama sumiu! Agora eu preciso do truque de trazer de volta.",
    "cometeu_erro": "Foi distração do público. Eu era o público.",
    "executou_tatica": "O truque tava bem na sua frente. Obrigada!",
    "vitoria": "Vitória! Aplausos de pé são opcionais. Só no papel.",
    "derrota": "Perdi! A tragédia de hoje foi improvisada.",
    "empate": "Empate. Dividimos os aplausos, mas eu faço a reverência primeiro."
   },
   "intro": "<b>Zuleica</b>, a ilusionista. Faz suspense até pra mexer um peão, disfarça ameaças e adora lance intermediário. Errou? Era parte do show. Ela pede aplausos e eu aplaudo… por educação.",
   "pose": "dica"
  },
  "hera": {
   "nome": "Iraci",
   "tipo": "Botânica distraída",
   "reacoes": {
    "inicio_partida": "carinho",
    "deu_xeque": "susto",
    "recebeu_xeque": "nervosismo",
    "capturou_peca": "risada",
    "perdeu_peca": "confusao",
    "perdeu_peca_importante": "choro",
    "cometeu_erro": "confusao",
    "executou_tatica": "piscadinha",
    "vitoria": "risada",
    "derrota": "desanimo",
    "empate": "carinho"
   },
   "falas": {
    "inicio_partida": "Bora plantar uns peões? O meu já tá querendo sair.",
    "deu_xeque": "Xeque? Gente, cresceu mais do que eu esperava!",
    "recebeu_xeque": "Meu rei precisa de uma sombra. E de uma casa segura.",
    "capturou_peca": "Colhi uma! Fora de época, mas vale.",
    "perdeu_peca": "Essa peça não tinha criado raiz.",
    "perdeu_peca_importante": "A dama não resistiu, coitada. Eu devia ter protegido melhor.",
    "cometeu_erro": "Reguei a casa errada.",
    "executou_tatica": "Olha só, a ideia criou raiz!",
    "vitoria": "Deu flor! Quer dizer, deu vitória.",
    "derrota": "Perdi. Mas amanhã dá pra plantar de novo.",
    "empate": "Empate. A gente divide o canteiro."
   },
   "intro": "<b>Iraci</b>, a botânica. Gentil e distraída, fala das peças como se fossem plantinhas e avança os peões com paciência, tudo bem conectado. Se você curte jogo tranquilo, ela floresce.",
   "pose": "explicando"
  },
  "dama-de-ferro": {
   "nome": "Dona Helga",
   "tipo": "Estrategista rabugenta",
   "reacoes": {
    "inicio_partida": "irritacao",
    "deu_xeque": "oculos-escuros",
    "recebeu_xeque": "irritacao",
    "capturou_peca": "piscadinha",
    "perdeu_peca": "irritacao",
    "perdeu_peca_importante": "desanimo",
    "cometeu_erro": "irritacao",
    "executou_tatica": "travessura",
    "vitoria": "oculos-escuros",
    "derrota": "desanimo",
    "empate": "piscadinha"
   },
   "falas": {
    "inicio_partida": "Sente. E deixe o rei onde eu possa vê-lo.",
    "deu_xeque": "Xeque. Sim, eu já tinha visto.",
    "recebeu_xeque": "Finalmente. Uma ameaça de verdade.",
    "capturou_peca": "Captura limpa. Assim eu gosto.",
    "perdeu_peca": "Anotado. Essa peça vai fazer falta.",
    "perdeu_peca_importante": "Perder a dama assim é um desperdício. Principalmente a minha.",
    "cometeu_erro": "Foi um erro. Pode tirar essa cara de espanto.",
    "executou_tatica": "A armadilha estava pronta. Faltava você chegar.",
    "vitoria": "Vitória. Pode comemorar por mim.",
    "derrota": "Você venceu. Tire um minuto pra aproveitar.",
    "empate": "Empate justo. Não me faça repetir o elogio."
   },
   "intro": "<b>Dona Helga</b>. Estrategista exigente, de poucas palavras e uma sobrancelha que fala por ela. Melhora as peças aos poucos e só ataca com a posição perfeita. Um elogio dela vale ouro. Quase o meu nível.",
   "pose": "preste-atencao"
  },
  "reflexo": {
   "nome": "Raudinei",
   "tipo": "Cara de pôquer",
   "reacoes": {
    "inicio_partida": "oculos-escuros",
    "deu_xeque": "oculos-escuros",
    "recebeu_xeque": "irritacao",
    "capturou_peca": "piscadinha",
    "perdeu_peca": "irritacao",
    "perdeu_peca_importante": "desanimo",
    "cometeu_erro": "confusao",
    "executou_tatica": "travessura",
    "vitoria": "oculos-escuros",
    "derrota": "irritacao",
    "empate": "piscadinha"
   },
   "falas": {
    "inicio_partida": "Pode jogar. Tô olhando.",
    "deu_xeque": "Xeque. Era isso.",
    "recebeu_xeque": "Tô vendo. Pelo reflexo, inclusive.",
    "capturou_peca": "Essa peça já tava olhando pra mim.",
    "perdeu_peca": "Perdi. Os óculos ficaram.",
    "perdeu_peca_importante": "A dama foi embora. Eu continuo aqui.",
    "cometeu_erro": "Foi sem querer. A cara foi de propósito.",
    "executou_tatica": "Deixei o brilho pros óculos. A jogada era simples.",
    "vitoria": "Ganhei. Por dentro eu fiz uma festa.",
    "derrota": "Perdi. A cara é a mesma.",
    "empate": "Empate. Quase sorri."
   },
   "intro": "<b>Raudinei</b>, o cara de pôquer. Quase não muda de expressão, deixa você avançar e contra-ataca quando aparece espaço. Ninguém sabe o que ele está pensando. Nem ele. Brincadeira… acho.",
   "pose": "pensando"
  },
  "breno": {
   "nome": "Breno Lins",
   "tipo": "O criador e seus gatos",
   "reacoes": {
    "inicio_partida": "risada",
    "deu_xeque": "oculos-escuros",
    "recebeu_xeque": "susto",
    "capturou_peca": "travessura",
    "perdeu_peca": "choro",
    "perdeu_peca_importante": "desanimo",
    "cometeu_erro": "nervosismo",
    "executou_tatica": "oculos-escuros",
    "vitoria": "carinho",
    "derrota": "choro",
    "empate": "piscadinha"
   },
   "falas": {
    "inicio_partida": "Bora jogar! Chico e João Grilo tão de olho no tabuleiro.",
    "deu_xeque": "Xeque! Até o Chico aprovou.",
    "recebeu_xeque": "Opa! Quem deixou esse xeque passar? Foi o João Grilo.",
    "capturou_peca": "Essa peça agora é brinquedo do Chico.",
    "perdeu_peca": "Ai… o João Grilo derrubou essa.",
    "perdeu_peca_importante": "A dama… eu programei esse jogo e mesmo assim caí nessa.",
    "cometeu_erro": "Foi o Chico que andou no teclado, juro.",
    "executou_tatica": "Essa foi ideia do João Grilo. Ele é esperto demais.",
    "vitoria": "Ganhei! Hoje tem sachê extra pro Chico e pro João Grilo.",
    "derrota": "Perdi. Chico e João Grilo vão fingir que não viram.",
    "empate": "Empate. Chico e João Grilo dividiram o tabuleiro."
   },
   "intro": "<b>Breno Lins</b>, o criador do DeepChess, sempre com seus gatos: o Chico, todo preto, e o João Grilo, todo branco. Faz música de dia, programa xadrez de madrugada e joga com calma… até um dos dois subir no tabuleiro. Dizem que metade das jogadas é deles.",
   "pose": "aprovando"
  }
 }
};
  const PKEY = 'xr_profile', SKEY = 'xr_session';
  const ORDER = DATA.ordem, CAST = DATA.cast, EXPR = DATA.expr;
  const POSE = p => `assets/cagnus/${p}.webp`;
  const avatarUrl = id => `assets/cast/avatar/${id}.webp`;
  const sheetUrl = id => `assets/cast/sheet/${id}.webp`;
  // recorte de uma expressão da cartela 4×3
  const faceStyle = (id, expr) => { const i = Math.max(0, EXPR.indexOf(expr)); return `background-image:url(${sheetUrl(id)});background-size:400% 300%;background-position:${(i % 4) * 100 / 3}% ${Math.floor(i / 4) * 50}%`; };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const read = () => { try { return JSON.parse(localStorage.getItem(PKEY) || 'null'); } catch (_) { return null; } };
  const write = p => { try { localStorage.setItem(PKEY, JSON.stringify(p)); } catch (_) {} };
  const loggedIn = () => { try { return localStorage.getItem(SKEY) === '1'; } catch (_) { return false; } };
  const setLogged = v => { try { v ? localStorage.setItem(SKEY, '1') : localStorage.removeItem(SKEY); } catch (_) {} };
  const cloud = () => (window.DCCloud && window.DCCloud.on ? window.DCCloud : null);
  const complete = () => { const c = cloud(); if (c) return !!(c.me && c.me.char && CAST[c.me.char]); const p = read(); return !!(p && p.char && CAST[p.char] && loggedIn()); };
  // perfil antigo, só deste aparelho, que ainda não foi para a nuvem
  const legacy = () => { const p = read(); return p && !p.cloud && p.char && CAST[p.char] ? p : null; };

  async function hashPass(pass, salt) {
    const txt = salt + '|' + pass;
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
      return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (_) { let h = 2166136261; for (let i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return 'f' + (h >>> 0).toString(16); }
  }
  const newSalt = () => { const a = new Uint8Array(12); try { crypto.getRandomValues(a); } catch (_) { for (let i = 0; i < 12; i++) a[i] = Math.random() * 256 | 0; } return [...a].map(b => b.toString(16).padStart(2, '0')).join(''); };

  /* ---------- camada de bloqueio ---------- */
  let gate;
  function gateEl() {
    if (gate) return gate;
    gate = document.createElement('div'); gate.id = 'gate'; gate.hidden = true;
    gate.setAttribute('role', 'dialog'); gate.setAttribute('aria-modal', 'true');
    document.body.appendChild(gate);
    gate.addEventListener('submit', onSubmit);
    gate.addEventListener('click', onClick);
    return gate;
  }
  const showGate = html => { const g = gateEl(); g.innerHTML = html; g.hidden = false; document.documentElement.classList.add('gate-open'); const f = g.querySelector('input,button.pri'); if (f) setTimeout(() => f.focus({ preventScroll: true }), 30); };
  const hideGate = () => { if (gate) { gate.hidden = true; gate.innerHTML = ''; } document.documentElement.classList.remove('gate-open'); castState = null; };

  // botão "Entrar com Google" (só aparece quando o Google está ligado no Supabase)
  const GOOGLE_G = '<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.2l7.9 6.2C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C1 16.6 0 20.2 0 24s1 7.4 2.7 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.2 0-11.5-4.1-13.4-9.9l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>';
  const googleBtn = () => { const c = cloud(); return c && c.google ? `<button type="button" class="google-btn" data-g="google">${GOOGLE_G}<span>Entrar com Google</span></button><div class="gate-or"><span>ou</span></div>` : ''; };
  function formFinish(err = '', vals = {}) {
    const c = cloud(), pend = (c && c.needsProfile) || {}, old = legacy();
    const sug = String(pend.email || '').split('@')[0].toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 20);
    vals = { nick: (pend.name || '').split(' ')[0].slice(0, 16), user: sug.length >= 3 ? sug : '', ...vals };
    showGate(`<form class="gate-card" data-form="finish" novalidate>
      <img class="gate-cagnus" src="${POSE('aprovando')}" alt="">
      <p class="eyebrow">Conta do Google conectada</p><h2>Quase lá!</h2>
      <p class="gate-sub">Escolha como você vai aparecer no DeepChess. Da próxima vez, é só tocar em "Entrar com Google".</p>
      <label>Nickname<input id="pf-nick" name="nick" maxlength="16" autocomplete="nickname" required value="${esc(vals.nick || '')}" placeholder="Como você quer ser chamado"></label>
      <label>Usuário<input id="pf-user" name="user" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" required value="${esc(vals.user || '')}" placeholder="Para os amigos te acharem (letras e números)"></label>
      <p class="gate-err" role="alert">${esc(err)}</p>
      <button class="pri big" type="submit">Continuar</button>
      <button type="button" class="link" data-g="google-out">Usar outra forma de entrar</button></form>`);
  }
  function formCreate(err = '', vals = {}) {
    const c = cloud(), old = c && legacy();
    if (old && !vals.fresh) { vals = { nick: old.nick, user: old.user || '', ...vals }; }
    const migrating = !!(old && !vals.fresh);
    showGate(`<form class="gate-card" data-form="create" novalidate${migrating ? ' data-migrate="1"' : ''}>
      ${migrating ? `<span class="gate-face" style="${faceStyle(old.char, 'oculos-escuros')}"></span><p class="eyebrow">Novidade!</p><h2>Leve seu perfil para a nuvem</h2>
      <p class="gate-sub">Agora o DeepChess tem contas online: entre de qualquer aparelho, adicione amigos e jogue contra eles. Crie uma senha para o seu perfil. Seu personagem e seu progresso vêm junto.</p>` : `<img class="gate-cagnus" src="${POSE('boas-vindas')}" alt="">
      <p class="eyebrow">Novo jogador</p><h2>Crie seu perfil</h2>
      <p class="gate-sub">Para jogar no DeepChess você precisa de um perfil. É rapidinho.</p>`}
      ${migrating ? '' : googleBtn()}
      <label>Nickname<input id="pf-nick" name="nick" maxlength="16" autocomplete="nickname" required value="${esc(vals.nick || '')}" placeholder="Como você quer ser chamado"></label>
      <label>Usuário<input id="pf-user" name="user" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" required value="${esc(vals.user || '')}" placeholder="Para entrar no perfil (letras e números)"></label>
      <label>Senha<input id="pf-pass" name="pass" type="password" autocomplete="new-password" minlength="6" required placeholder="Mínimo de 6 caracteres"></label>
      <p class="gate-err" role="alert">${esc(err)}</p>
      <button class="pri big" type="submit">${migrating ? 'Salvar na nuvem' : c ? 'Criar conta' : 'Criar perfil'}</button>
      ${c ? '<button type="button" class="link" data-g="to-login">Já tenho conta: entrar</button>' + (migrating ? '<button type="button" class="link" data-g="fresh">Criar uma conta nova (sem o perfil deste aparelho)</button>' : '') : read() ? '<button type="button" class="link" data-g="to-login">Já tenho perfil neste aparelho: entrar</button>' : ''}
      <p class="gate-note">${c ? 'Sua conta fica salva na nuvem: use o mesmo usuário e senha em qualquer aparelho.' : 'O perfil fica salvo neste aparelho.'}</p></form>`);
  }
  function formLogin(err = '', email = '') {
    const p = read(), c = cloud();
    showGate(`<form class="gate-card" data-form="login" novalidate>
      ${p && p.char ? `<span class="gate-face" style="${faceStyle(p.char, 'piscadinha')}"></span>` : `<img class="gate-cagnus" src="${POSE('explicando')}" alt="">`}
      <p class="eyebrow">Bem-vindo de volta</p><h2>Entrar${p ? ', ' + esc(p.nick) : ''}</h2>
      ${googleBtn()}
      <label>Usuário<input id="pf-luser" name="user" autocomplete="username" autocapitalize="none" spellcheck="false" required value="${esc(email || (p && (p.user || p.email)) || '')}"></label>
      <label>Senha<input id="pf-lpass" name="pass" type="password" autocomplete="current-password" required></label>
      <p class="gate-err" role="alert">${esc(err)}</p>
      <button class="pri big" type="submit">Entrar</button>
      ${c ? '<button type="button" class="link" data-g="to-create">Ainda não tenho conta: criar</button>' : '<button type="button" class="link" data-g="to-create">Criar um novo perfil (substitui o deste aparelho)</button>'}</form>`);
  }
  async function onSubmit(e) {
    e.preventDefault();
    const f = e.target, kind = f.dataset.form, fd = new FormData(f);
    const c = cloud();
    if (c) return cloudSubmit(f, kind, fd, c);
    if (kind === 'create') {
      const nick = String(fd.get('nick') || '').trim(), user = String(fd.get('user') || '').trim().toLowerCase(), pass = String(fd.get('pass') || '');
      if (nick.length < 3) return formCreate('O nickname precisa ter pelo menos 3 caracteres.', { nick, user });
      if (!/^[a-z0-9._-]{3,20}$/.test(user)) return formCreate('O usuário precisa ter de 3 a 20 caracteres: letras, números, ponto, hífen ou _.', { nick, user });
      if (pass.length < 6) return formCreate('A senha precisa ter pelo menos 6 caracteres.', { nick, user });
      const salt = newSalt();
      write({ v: 2, nick, user, salt, hash: await hashPass(pass, salt), char: null, createdAt: new Date().toISOString() });
      setLogged(true);
      return openCast();
    }
    if (kind === 'login') {
      const p = read(), user = String(fd.get('user') || '').trim().toLowerCase(), pass = String(fd.get('pass') || '');
      if (!p) return formCreate();
      if (p.cloud) return formLogin('Sem conexão com o servidor de contas. Confira a internet e recarregue a página.', user);
      if (user !== (p.user || p.email) || (await hashPass(pass, p.salt)) !== p.hash) return formLogin('Usuário ou senha não conferem.', user);
      setLogged(true);
      if (!p.char) return openCast();
      hideGate(); refreshChip(); rerender();
    }
  }
  async function cloudSubmit(f, kind, fd, c) {
    const btn = f.querySelector('button[type="submit"]'), label = btn.textContent;
    const user = String(fd.get('user') || '').trim().toLowerCase(), pass = String(fd.get('pass') || '');
    const busy = on => { btn.disabled = on; btn.textContent = on ? 'Conectando…' : label; };
    if (kind === 'create') {
      const nick = String(fd.get('nick') || '').trim(), migrate = f.dataset.migrate === '1', old = legacy();
      const again = m => formCreate(m, { nick, user, fresh: !migrate });
      if (nick.length < 3) return again('O nickname precisa ter pelo menos 3 caracteres.');
      if (!/^[a-z0-9._-]{3,20}$/.test(user)) return again('O usuário precisa ter de 3 a 20 caracteres: letras, números, ponto, hífen ou _.');
      if (pass.length < 6) return again('A senha precisa ter pelo menos 6 caracteres.');
      busy(true);
      const r = await c.signUp(user, pass, nick);
      if (r.error) return again(r.error);
      if (migrate && old) await c.setChar(old.char);
      if (r.reload) return c.reload();
      if (c.me && c.me.char) { hideGate(); refreshChip(); rerender(); try { window.XadrezFeature && XadrezFeature.go('home'); } catch (_) {} return; }
      return openCast();
    }
    if (kind === 'finish') {
      const nick = String(fd.get('nick') || '').trim();
      const again = m => formFinish(m, { nick, user });
      if (nick.length < 3) return again('O nickname precisa ter pelo menos 3 caracteres.');
      if (!/^[a-z0-9._-]{3,20}$/.test(user)) return again('O usuário precisa ter de 3 a 20 caracteres: letras, números, ponto, hífen ou _.');
      busy(true);
      const old = legacy();
      const r = await c.finishProfile(user, nick);
      if (r.error) return again(r.error);
      if (old) await c.setChar(old.char);
      if (r.reload) return c.reload();
      if (c.me && c.me.char) { hideGate(); refreshChip(); rerender(); return; }
      return openCast();
    }
    if (kind === 'login') {
      busy(true);
      const r = await c.signIn(user, pass);
      if (r.error) return formLogin(r.error, user);
      if (r.reload) return c.reload();
      if (!c.me.char) return openCast();
      hideGate(); refreshChip(); rerender();
    }
  }
  let confirmReplace = 0;
  function onClick(e) {
    const b = e.target.closest('[data-g],[data-c]'); if (!b) return;
    const a = b.dataset.g;
    if (a === 'to-login') return formLogin();
    if (a === 'fresh') return formCreate('', { fresh: true });
    if (a === 'google') { const c = cloud(); if (!c) return; b.disabled = true; b.querySelector('span').textContent = 'Abrindo o Google…'; c.signInGoogle().then(r => { if (r && r.error) { b.disabled = false; const er = b.closest('form').querySelector('.gate-err'); if (er) er.textContent = r.error; b.querySelector('span').textContent = 'Entrar com Google'; } }); return; }
    if (a === 'google-out') { const c = cloud(); if (c) c.signOut().then(() => ensure()); return; }
    if (a === 'to-create') {
      if (cloud()) return formCreate('', { fresh: true });
      if (read() && !confirmReplace) { confirmReplace = 1; b.textContent = 'Tem certeza? O perfil e o personagem atuais serão apagados. Toque de novo.'; setTimeout(() => { confirmReplace = 0; }, 5000); return; }
      confirmReplace = 0; return formCreate();
    }
    if (b.dataset.c !== undefined) return castAction(b.dataset.c, b);
  }

  /* ---------- escolha de personagem com o Cagnus ---------- */
  let castState = null;
  // personagem secreto: Breno Lins só libera depois de vencer os 7 desafiantes
  const SECRET = { breno: true };
  const botsWon = () => { try { const b = JSON.parse(localStorage.getItem('xr_bots') || 'null'); return (b && Array.isArray(b.best) ? b.best.slice(0, 7) : []).filter(x => +x > 0).length; } catch (_) { return 0; } };
  // e todas as aulas concluídas (o jogo não conta isso pra ninguém)
  const lessonsDone = () => { try { const L = window.XADREZ_LESSONS || [], st = JSON.parse(localStorage.getItem('xadrezpro_features_v1') || 'null'), ids = new Set((st && st.lessons && st.lessons.completedIds) || []); return L.length > 0 && L.every(l => ids.has(l.id)); } catch (_) { return false; } };
  const allBots = () => { try { const d = window.DCBots && window.DCBots(); return d ? d.won >= d.total : false; } catch (_) { return false; } };
  const isLocked = id => !!SECRET[id] && !(allBots() && lessonsDone()) && !(castState && castState.from === id);
  function openCast(change) {
    const cur = change && (read() || {}).char;
    castState = { i: change ? Math.max(0, ORDER.indexOf(cur)) : -1, confirm: false, change: !!change, from: cur || null };
    ORDER.forEach(id => { const im = new Image(); im.src = avatarUrl(id); });
    renderCast();
  }
  function renderCast() {
    const s = castState, cur = s.i >= 0 ? ORDER[s.i] : null, c = cur ? CAST[cur] : null;
    const p = read() || {};
    const same = s.change && cur === s.from, locked = cur && isLocked(cur);
    const text = s.confirm
      ? (s.change ? `Trocando de visual? Então agora você vai ser <b>${esc(c.nome)}</b>?` : `Então é isso: você vai ser <b>${esc(c.nome)}</b>? Se um dia enjoar, dá pra trocar nas Configurações.`)
      : same ? `Esse é você hoje: <b>${esc(c.nome)}</b>. Passe pelos outros com as setas e escolha quem você quer ser agora.`
      : locked ? `Esse aqui é segredo… Nem eu posso contar quem é. Nem como se libera.`
      : cur ? c.intro
      : `Muito prazer, <b>${esc(p.nick || 'desafiante')}</b>! Agora a parte divertida: escolher quem vai ser VOCÊ no DeepChess. São 14 personagens, cada um com seu jeito. Vou apresentar todos. Se mudar de ideia depois, dá pra trocar nas Configurações.`;
    const pose = s.confirm ? 'alerta' : cur ? c.pose : 'boas-vindas';
    gateEl();
    gate.classList.add('cast-mode');
    showGate(`<div class="cast" data-cur="${cur || ''}">
      <div class="cast-strip" role="listbox" aria-label="Personagens">${ORDER.map((id, k) => `<button class="cast-tile ${id === cur ? 'on' : ''} ${cur && id !== cur ? 'dim' : ''} ${isLocked(id) ? 'locked' : ''}" data-c="go" data-i="${k}" role="option" aria-selected="${id === cur}" aria-label="${isLocked(id) ? '???' : esc(CAST[id].nome)}"><img src="${avatarUrl(id)}" alt="" width="96" height="96">${isLocked(id) ? '<span class="cast-lock-ico" aria-hidden="true">🔒</span>' : ''}</button>`).join('')}</div>
      <div class="cast-stage">${cur && locked ? `<div class="cast-hero is-secret"><img src="${avatarUrl(cur)}" alt="" width="384" height="384"><div class="cast-name"><b>???</b><span>Personagem secreto</span></div></div>` : cur ? `<div class="cast-hero"><img src="${avatarUrl(cur)}" alt="${esc(c.nome)}" width="384" height="384"><div class="cast-name"><b>${esc(c.nome)}</b><span>${esc(c.tipo)}</span></div><div class="cast-faces">${['risada', 'oculos-escuros', 'travessura', 'choro'].map(x => `<span class="face-sheet" style="${faceStyle(cur, x)}"></span>`).join('')}</div></div>` : `<div class="cast-hero cast-all">${ORDER.map(id => `<img src="${avatarUrl(id)}" alt="" width="96" height="96"${isLocked(id) ? ' class="is-secret"' : ''}>`).join('')}</div>`}</div>
      <img class="cast-cagnus" src="${POSE(pose)}" alt="Cagnus Marlsen">
      <div class="tut-bubble cast-bubble"><div class="tut-name">Cagnus Marlsen</div><div class="tut-text">${text}</div>
        <div class="tut-ctl">${s.confirm
          ? `<button data-c="back">Voltar</button><span class="tut-count"></span><button class="pri" data-c="pick">Sim, sou ${esc(c.nome)}!</button>`
          : `<button data-c="prev" aria-label="Anterior" ${s.i < 0 ? 'disabled' : ''}>◀</button><span class="tut-count">${s.i < 0 ? 'Apresentação' : (s.i + 1) + '/' + ORDER.length}</span>${s.change ? '<button data-c="cancel">Cancelar</button>' : ''}${same ? '<button class="pri" disabled>Personagem atual</button>' : locked ? '<button class="pri" disabled>🔒 Bloqueado</button>' : cur ? `<button class="pri" data-c="choose">Escolher ${esc(c.nome)}</button>` : ''}<button ${cur ? '' : 'class="pri"'} data-c="next" aria-label="Próximo">${cur ? '▶' : 'Conhecer o elenco ▶'}</button>`}</div></div></div>`);
    const on = gate.querySelector('.cast-tile.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }
  function castAction(a, b) {
    const s = castState; if (!s) return;
    if (a === 'go') { s.i = +b.dataset.i; s.confirm = false; }
    else if (a === 'next') { s.i = (s.i + 1) % ORDER.length; s.confirm = false; }
    else if (a === 'prev') { s.i = Math.max(0, s.i - 1); s.confirm = false; }
    else if (a === 'choose') { if (!isLocked(ORDER[s.i])) s.confirm = true; }
    else if (a === 'back') s.confirm = false;
    else if (a === 'cancel') {
      castState = null; gate.classList.remove('cast-mode'); hideGate(); return;
    }
    else if (a === 'done') {
      const ch = s.change; castState = null;
      if (ch) { gate.classList.remove('cast-mode'); hideGate(); refreshChip(); rerender(); try { const X = window.XadrezFeature; if (X && X.screen === 'settings') X.go('settings'); } catch (_) {} return; }
      gate.classList.remove('cast-mode'); hideGate(); refreshChip(); rerender();
      try { window.XadrezFeature && XadrezFeature.go('home'); } catch (_) {}
      return;
    }
    else if (a === 'pick' && isLocked(ORDER[s.i])) { s.confirm = false; }
    else if (a === 'pick') {
      const p = read(); if (!p) return formCreate();
      const c = cloud();
      if (c) { b.disabled = true; c.setChar(ORDER[s.i]).then(r => { if (r.error) { b.disabled = false; b.textContent = r.error; return; } castAction('done'); }); return; }
      p.char = ORDER[s.i]; p.pickedAt = new Date().toISOString(); write(p); setLogged(true);
      return castAction('done');
    }
    renderCast();
  }
  function onKey(e) {
    if (!castState || gate.hidden) return;
    if (e.key === 'Escape' && castState.change) { e.preventDefault(); castAction('cancel'); return; }
    if (e.key === 'ArrowRight') { e.preventDefault(); castAction('next'); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); castAction('prev'); }
  }
  addEventListener('keydown', onKey, true);

  /* ---------- chip do jogador no cabeçalho ---------- */
  function refreshChip() {
    const hr = document.querySelector('header .hr'); if (!hr) return;
    let chip = document.getElementById('me-chip');
    const p = read();
    if (!p || !p.char || !loggedIn()) { if (chip) chip.remove(); return; }
    if (!chip) { chip = document.createElement('button'); chip.id = 'me-chip'; chip.type = 'button'; hr.insertBefore(chip, hr.firstChild); chip.addEventListener('click', toggleMenu); }
    chip.innerHTML = `<span class="face-sheet" style="${faceStyle(p.char, 'risada')}"></span><span class="me-nick">${esc(p.nick)}</span>`;
    chip.title = `${p.nick} · ${CAST[p.char].nome}`;
  }
  function toggleMenu() {
    let m = document.getElementById('me-menu');
    if (m) { m.remove(); return; }
    const p = read(); if (!p) return;
    m = document.createElement('div'); m.id = 'me-menu'; m.className = 'card';
    m.innerHTML = `<div class="me-head"><img src="${avatarUrl(p.char)}" alt="" width="64" height="64"><div><b>${esc(p.nick)}</b><small>@${esc(p.user || p.email || '')}</small><small>Personagem: ${esc(CAST[p.char].nome)}</small>${cloud() ? '<small>Conta na nuvem ☁</small>' : ''}</div></div>${cloud() ? '<button data-me="profile">Meu perfil</button><button data-me="rename">✏️ Mudar nome</button><button data-me="friends">Amigos</button>' : ''}<button data-me="char">🎭 Trocar personagem</button><button data-me="logout">Sair do perfil</button>`;
    document.body.appendChild(m);
    m.addEventListener('click', async e => {
      const b = e.target.closest('[data-me]'); if (!b) return;
      const a = b.dataset.me; m.remove();
      if (a === 'profile') { try { window.DCOnline.openProfile(p.user); } catch (_) {} return; }
      if (a === 'friends') { try { XadrezFeature.go('friends'); } catch (_) {} return; }
      if (a === 'char') return changeChar();
      if (a === 'rename') { try { window.DCOnline.editName(); } catch (_) {} return; }
      if (a === 'logout') { const c = cloud(); if (c) await c.signOut(); setLogged(false); refreshChip(); ensure(); }
    });
    setTimeout(() => addEventListener('click', function off(ev) { if (!ev.target.closest('#me-menu,#me-chip')) { const x = document.getElementById('me-menu'); if (x) x.remove(); removeEventListener('click', off, true); } }, true), 0);
  }
  const rerender = () => { try { if (typeof render === 'function') render(); } catch (_) {} };

  /* ---------- fluxo ---------- */
  let cloudChecked = false;
  function ensure() {
    // espera o servidor de contas responder (ou falhar) antes de decidir
    if (window.DCCloud && !cloudChecked) { window.DCCloud.ready.then(() => { cloudChecked = true; ensure(); }); return false; }
    if (complete()) { hideGate(); refreshChip(); return true; }
    const c = cloud();
    if (c) {
      if (c.me && !c.me.char) { openCast(); return false; }
      if (!c.me && c.needsProfile) { formFinish(); return false; }
      if (legacy()) formCreate(); else if (read()) formLogin(); else formCreate();
      return false;
    }
    const p = read();
    if (!p) formCreate();
    else if (!loggedIn()) formLogin();
    else if (!p.char) openCast();
    return false;
  }
  function boot() {
    let tutDone = '1'; try { tutDone = localStorage.getItem('xr_tutorial_done'); } catch (_) {}
    if (!tutDone && window.DeepchessTutorial) return; // o tutorial chama ensure() ao terminar
    const go = () => /deepchess-(intro-active|intro-pending|video-active)/.test(document.documentElement.className) ? setTimeout(go, 150) : ensure(); go();
  }
  window.DeepchessCast = { CAST, ORDER, EXPR, faceStyle, avatarUrl, profile: read, complete };
  function changeChar() { if (complete()) openCast(true); }
  window.DeepchessProfile = { changeChar, ensure, after: () => setTimeout(ensure, 250), read, complete, refresh: () => refreshChip() };
  if (document.readyState === 'complete') setTimeout(boot, 500); else addEventListener('load', () => setTimeout(boot, 500));
})();
