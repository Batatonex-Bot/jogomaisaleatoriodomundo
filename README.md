# O Jogo Mais Aleatório do Mundo

**Nada faz sentido. Esse é o objetivo.**

Arcade de exploração e sobrevivência em pixel art para navegador. A campanha tem 100 fases, dez setores, mapas gerados proceduralmente, mudanças de perspectiva, puzzles obrigatórios nos checkpoints e uma coleção pouco confiável de personagens.

## Jogar

O projeto é estático: não precisa de servidor de partida, banco de dados ou conta.

- **Servidor local:** rode `python -m http.server 8000` na pasta do projeto e abra `http://localhost:8000`.
- **GitHub Pages:** ative Pages em Settings → Pages → Build and deployment → GitHub Actions. O workflow `.github/workflows/pages.yml` publica o conteúdo de `main` depois dessa configuração inicial.
- **Controles superiores:** WASD/setas para andar, SPACE para o pulso, V perto do rasgo azul para alternar dimensão, ESC para pausar, R para reiniciar e M para som.
- **Controles laterais:** A/D ou setas para correr, SPACE para pular e V perto do portal de retorno.
- **Celular:** use o direcional na tela, o botão de pulo e o botão V.

## Campanha e mecânicas

- **100 fases em 10 biomas**, com título, mapa, obstáculos, itens e distribuição de criaturas gerados proceduralmente.
- **Dois pontos de vista:** exploração de cima, em estilo arcade, e plataformas de lado com gravidade e saltos. Todo nível possui um rasgo dimensional; encontrar a chave na sala lateral é obrigatório para liberar o portal principal.
- **Três fragmentos** por fase, criaturas perseguindo o jogador, três vidas e pulso de energia com recarga.
- **Chefes setoriais** nas fases 10, 20, 30... 100, com nome, cor e padrão de disparada próprios.
- **Portões de puzzle:** nos checkpoints, o portal também exige uma vitória no desafio do setor. A sequência alterna entre xadrez, damas e cubo mágico.
- **Xadrez:** regras legais completas com `chess.js`, contra Stockfish 19 Lite em WebAssembly. O motor normalmente escolhe sua melhor linha, mas pode escolher deliberadamente uma linha inferior e confessar a decisão. Se vencer, provoca; se perder, admite.
- **Damas:** captura obrigatória, sequência de capturas, coroação e damas que percorrem diagonais, contra um rival com busca minimax.
- **Cubo mágico:** seis faces com movimentos reais calculados por coordenadas 3D, embaralhamento, dica que desfaz o último movimento e verificação de solução.
- **Loja cosmética**, moedas, pontos, efeitos, sons sintetizados, controles móveis e progresso local.
- **PWA:** pode ser instalada e os arquivos principais ficam em cache para abrir offline. O motor de xadrez e as regras do xadrez são carregados de CDN sob demanda, então a primeira partida de xadrez exige internet.

## Progressão dos enigmas

| Checkpoint | Desafio exigido |
|---|---|
| Fase 10 | Xadrez |
| Fase 20 | Damas |
| Fase 30 | Cubo mágico |
| Fase 40 | Xadrez |
| Fase 50 | Damas |
| Fase 60 | Cubo mágico |
| Fase 70 | Xadrez |
| Fase 80 | Damas |
| Fase 90 | Cubo mágico |
| Fase 100 | Xadrez |

Os três jogos podem ser abertos pelo botão **ENIGMAS** a qualquer momento. Nos checkpoints, só vencer o desafio indicado libera o portão.

## Estrutura

| Arquivo | Função |
|---|---|
| `index.html` | Interface, HUD, controles e modais |
| `styles.css` | Identidade visual e layout responsivo |
| `game.js` | Campanha, mapas, física, inimigos, perspectivas e progressão |
| `challenge-games.js` | Xadrez, Stockfish, damas e cubo mágico |
| `manifest.webmanifest` | Metadados de instalação PWA |
| `sw.js` | Cache local dos arquivos do jogo |
| `favicon.svg` | Ícone pixel art |
| `PLANO_DO_JOGO.md` | Documento de conceito e progressão |
| `THIRD_PARTY_NOTICES.md` | Créditos e licenças de dependências |

## Salvamento e privacidade

O progresso, as moedas, cosméticos e checkpoints resolvidos ficam no `localStorage` do navegador. Não há contas, placar online nem envio de partidas para um servidor próprio.

O motor Stockfish e a biblioteca de regras do xadrez são baixados sob demanda de CDNs públicas. As posições da partida são enviadas ao Stockfish local no navegador por UCI; não há API própria para enviar suas jogadas.

## Peso do projeto

A arte e os mapas são gerados pelo próprio código. O jogo não precisa de 1 GB de imagens repetidas. O Stockfish Lite é o único download maior, feito apenas quando o jogador abre o xadrez.

## Publicação

Após ativar GitHub Pages em Settings → Pages → Build and deployment → GitHub Actions, o endereço padrão será:

`https://batatonex-bot.github.io/jogomaisaleatoriodomundo/`
