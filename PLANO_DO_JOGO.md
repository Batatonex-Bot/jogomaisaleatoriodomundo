# Plano de jogo — O Jogo Mais Aleatório do Mundo

## 1. Visão geral

**Título:** O Jogo Mais Aleatório do Mundo  
**Nome interno:** NADA FAZ SENTIDO  
**Gênero:** arcade de exploração, sobrevivência e caos procedural  
**Plataforma:** navegador desktop e celular  
**Direção visual:** pixel art colorida, humor absurdo, interface de terminal retrô  
**Estrutura:** campanha de 100 fases, dividida em 10 setores

### Premissa

O Departamento de Aleatoriedade perdeu o controle da realidade. Um personagem pixelizado precisa atravessar dez setores que não deveriam existir, recuperar três fragmentos por fase e encontrar um portal. Criaturas estranhas tentam impedir o expediente. O principal suspeito é um pombo com acesso administrativo.

Não existe uma grande explicação para tudo. A falta de explicação é parte da identidade do jogo.

## 2. Loop principal

1. Entrar em uma fase com um mapa gerado por semente.
2. Ler a anomalia que altera uma regra daquela rodada.
3. Encontrar três fragmentos espalhados pelo mapa.
4. Desviar das criaturas ou usar o pulso de energia para desativá-las.
5. Encontrar e atravessar o portal.
6. Receber moedas e pontos, desbloquear a próxima fase e avançar para outro cenário.

A limpeza de todos os inimigos é um objetivo opcional com recompensa extra. A campanha não exige derrotar todas as criaturas para avançar.

## 3. Campanha de 100 fases

Cada setor tem dez fases. A cada mudança de setor, muda a paleta, o cenário, o nome do chefe e seu padrão de disparada. Dentro de cada setor, o gerador altera a disposição dos obstáculos, itens, inimigos e anomalias.

| Fases | Setor | Chefe da fase 10 | Identidade |
|---|---|---|---|
| 01–10 | Quintal Cósmico | Pombo Fiscal | O primeiro contato com as regras quebradas |
| 11–20 | Supermercado Liminal | Carrinho de Compra | Corredores, produtos suspeitos e física instável |
| 21–30 | Deserto Molhado | Cacto do RH | Dunas úmidas, calor que não esquenta e burocracia |
| 31–40 | Escritório das Bananas | Gerente das Bananas | Um expediente inteiro administrado por frutas |
| 41–50 | Oceano de Concreto | Tubarão de Concreto | Mar sem água, blocos e criaturas aquáticas improváveis |
| 51–60 | Floresta de Gelatina | Geleia Real | Vegetação macia, chão traiçoeiro e cores saturadas |
| 61–70 | Estação do Wi-Fi | Roteador Supremo | Sinais instáveis e uma rede que não aceita visitantes |
| 71–80 | Castelo do Pão | Pão de Guerra | Arquitetura de padaria e um reino de migalhas |
| 81–90 | Planeta do Nada | Planeta Sem Senha | Gravidade duvidosa e objetos sem função conhecida |
| 91–100 | Dimensão Final do Absurdo | Auditor da Realidade | Mistura de temas e o confronto final com a aleatoriedade |

### Como as fases variam

- Os mapas são gerados novamente com uma semente por campanha e fase.
- Há um corredor garantido entre o ponto inicial e o portal; itens e inimigos são posicionados em áreas alcançáveis.
- A densidade de obstáculos cresce gradualmente.
- A quantidade de criaturas aumenta de duas até o limite de seis, além do chefe quando aplicável.
- A velocidade das criaturas escala lentamente com a fase.
- Cada fase sorteia uma anomalia. A cada décima fase existe um chefe setorial.

## 4. Anomalias

O conjunto atual contém treze anomalias especiais e uma condição normal:

| Anomalia | Regra |
|---|---|
| Teclado possuído | Inverte os controles |
| Pernas de foguete | Aumenta a velocidade do jogador |
| Gravidade de pudim | Diminui a velocidade |
| Piso de sabão | Mantém o movimento mesmo após soltar as teclas |
| Neblina do esquecimento | Reduz a visibilidade ao redor do mapa |
| Chuva de meteoros | Marca áreas antes de causar impacto |
| Direções em debate | Alterna o sentido dos controles |
| Modo formiga executiva | Reduz o tamanho do personagem |
| Inflação de moedas | Dobra o valor das moedas |
| Condomínio de gigantes | Aumenta as criaturas |
| Chão de chiclete | Diminui a velocidade em alguns pontos |
| Chuva de dinheiro suspeito | Faz moedas aparecerem durante a fase |
| Espelho mal calibrado | Inverte a direção horizontal |

A condição normal é propositalmente rara: o jogo precisa lembrar que a normalidade existe para poder estragá-la logo depois.

## 5. Combate e sobrevivência

- O jogador começa cada fase com três vidas.
- Encostar em uma criatura remove uma vida e concede um breve período de invulnerabilidade.
- O pulso de energia tem alcance em área e recarga de 4,5 segundos.
- Criaturas comuns são desativadas com um pulso.
- Chefes têm três pontos de resistência e precisam ser atingidos por três pulsos.
- Cada chefe possui nome, cor, intervalo de disparada e multiplicador de velocidade próprios.
- A derrota não apaga moedas nem fases já desbloqueadas.

O pulso serve para criar decisões: usá-lo cedo pode abrir caminho, mas também pode deixá-lo em recarga quando uma criatura se aproxima.

## 6. Progressão e economia

- Fragmentos: +50 pontos por coleta.
- Moedas no mapa: valor base de 1; fases múltiplas de cinco aumentam esse valor.
- Conclusão de fase: recompensa base de 25 moedas mais o número da fase.
- Anomalia de inflação: bônus de moedas.
- Limpar todas as criaturas: +30 moedas na conclusão, além dos ganhos por desativá-las.
- Loja: seis visuais comprados apenas com moedas conquistadas jogando.

Os visuais são cosméticos. Nenhum deles aumenta vida, velocidade, alcance ou poder. Não há vantagem paga nesta versão.

## 7. Identidade e apresentação

- Canvas com desenho procedural em blocos e formas de pixel art.
- Dez paletas de bioma, com variações de chão, paredes, criaturas e portais.
- Interface com aparência de terminal de arcade.
- Partículas, textos flutuantes, tremor de tela e animações simples.
- Efeitos sonoros sintetizados no próprio navegador.
- Frases aleatórias entre as fases para manter o humor sem sentido.
- Layout responsivo e controles de toque em celulares.

## 8. Salvamento e arquitetura

A versão atual é um jogo estático, sem servidor de partida:

- `index.html`: estrutura da página e interface.
- `styles.css`: estilo visual e responsividade.
- `game.js`: lógica, geração de fases, física, inimigos, combate, economia e áudio.
- `manifest.webmanifest`: configuração instalável.
- `sw.js`: cache dos arquivos para jogar offline depois do primeiro carregamento.
- `.github/workflows/pages.yml`: publicação no GitHub Pages.

O progresso é guardado no `localStorage` do navegador. Isso mantém a experiência simples e barata, mas significa que o progresso não sincroniza automaticamente entre dispositivos e não existe placar online nesta versão.

## 9. Roadmap de expansão

### Prioridade 1 — Mais conteúdo
- Padrões de ataque adicionais para cada chefe.
- Novas famílias de criaturas por setor.
- Efeitos ambientais próprios de cada bioma.
- Animações de vitória e derrota específicas para cada chefe.

### Prioridade 2 — Rejogabilidade
- Conquistas locais.
- Desafio diário com semente fixa.
- Modo infinito depois da fase 100.
- Editor simples de mapas e códigos para compartilhar fases.

### Prioridade 3 — Recursos online
- Conta opcional e sincronização de progresso.
- Placar global com proteção contra pontuação adulterada.
- Salas cooperativas e modo de dois jogadores.
- Estatísticas de campanha.

## 10. Critérios de qualidade

Uma versão é considerada pronta para publicação quando:

- As 100 fases podem ser geradas sem erros.
- Cada fase possui caminho alcançável até seus três fragmentos e portal.
- Os dez chefes aparecem nas fases corretas.
- O jogo funciona com teclado e controles de toque.
- Pausa, reinício, som, loja e seleção de fases funcionam.
- O progresso persiste ao recarregar a página.
- Os arquivos estáticos carregam sem depender de um backend.

**Princípio de produção:** aumentar o conteúdo e a variedade, não o peso do download. A arte procedural oferece um mundo visualmente rico sem obrigar o jogador a baixar 1 GB de arquivos repetidos.


## 11. Perspectiva dupla e puzzles dimensionais

Cada fase agora contém um rasgo dimensional e uma entre quatro variações da sala lateral. A área principal usa a perspectiva superior: o jogador explora o labirinto, coleta os três fragmentos, desvia das criaturas e procura o rasgo. Ao pressionar **V** perto dele, a câmera muda para uma sala lateral de plataforma.

Na perspectiva lateral, a gravidade entra em ação. O jogador corre, salta entre plataformas, evita pequenos perigos e alcança a chave dimensional localizada no alto. Depois precisa chegar ao portal de retorno e pressionar **V** para voltar à vista superior. A chave é obrigatória para abrir a saída principal.

Os controles são:
- Vista superior: WASD/setas e SPACE para o pulso.
- Vista lateral: A/D ou setas para correr, SPACE para pular e V no portal de retorno.
- Celular: direcional, botão de pulo e botão V.

A mudança de perspectiva é uma regra de progressão, não apenas uma opção visual.

## 12. Enigmas dos checkpoints

A cada décima fase, o jogador precisa vencer o chefe e resolver um jogo de tabuleiro ou lógica para abrir o portal do setor. O botão **ENIGMAS** também permite jogar os três desafios fora dos checkpoints.

| Fase | Enigma exigido |
|---|---|
| 10 | Xadrez |
| 20 | Damas |
| 30 | Cubo mágico |
| 40 | Xadrez |
| 50 | Damas |
| 60 | Cubo mágico |
| 70 | Xadrez |
| 80 | Damas |
| 90 | Cubo mágico |
| 100 | Xadrez |

### Xadrez contra o PomboBot

- O jogador joga de brancas.
- `chess.js` valida as jogadas, xeque, xeque-mate, roque, promoção e empate.
- Stockfish 19 Lite roda no navegador por WebAssembly e Web Worker.
- O motor pesquisa com MultiPV 3 e profundidade 13.
- Em algumas respostas, o motor escolhe intencionalmente a segunda ou terceira linha em vez da melhor e admite o erro em uma mensagem.
- Se o jogador perder por xeque-mate, o motor provoca. Se o motor perder, reconhece a derrota.
- O motor e as regras são carregados sob demanda; a primeira partida de xadrez requer conexão com a internet.

### Damas

- Tabuleiro 8×8 com 12 peças por lado.
- Captura obrigatória, captura múltipla e coroação.
- Damas podem percorrer várias casas na diagonal.
- O rival utiliza minimax com poda alfa-beta e avaliação de material/posição.

### Cubo mágico

- O estado é representado por adesivos em coordenadas tridimensionais.
- As faces U, D, L, R, F e B possuem giros nos dois sentidos.
- O embaralhamento usa uma sequência de movimentos válida.
- A dica aplica o inverso do último movimento registrado.
- A vitória só acontece quando as seis faces estão uniformes.

