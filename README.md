# O Jogo Mais Aleatório do Mundo

**Nada faz sentido. Esse é o objetivo.**

Um jogo de exploração e sobrevivência em pixel art, feito para navegador. A missão muda de humor a cada fase: pegue três fragmentos, evite as criaturas e encontre o portal. São **100 fases**, dez setores temáticos, anomalias que modificam as regras e chefes em todas as décimas fases.

## Jogar

O projeto é estático: não precisa de Node, banco de dados, conta ou servidor de jogo. Basta publicar os arquivos em qualquer hospedagem estática ou abrir por um servidor local.

- **GitHub Pages:** o workflow em `.github/workflows/pages.yml` publica o conteúdo de `main`. É necessário ativar Pages uma vez em Settings → Pages → Build and deployment → GitHub Actions. A integração deste projeto não tem permissão para criar essa configuração automaticamente.
- **Servidor local:** rode `python -m http.server 8000` na pasta do projeto e abra `http://localhost:8000`.
- **Controles:** WASD ou setas. ESC pausa. R reinicia a fase. M alterna o som. No celular aparecem controles de toque.

## O que existe no jogo

- 100 fases distribuídas em 10 biomas, com título, mapa, distribuição de itens e combinação de perigos gerados por semente.
- 10 setores: Quintal Cósmico, Supermercado Liminal, Deserto Molhado, Escritório das Bananas, Oceano de Concreto, Floresta de Gelatina, Estação do Wi-Fi, Castelo do Pão, Planeta do Nada e Dimensão Final do Absurdo.
- 13 anomalias especiais: teclado possuído, pernas de foguete, gravidade de pudim, piso de sabão, neblina, chuva de meteoros, direções em debate, modo formiga, inflação de moedas, criaturas gigantes, chão de chiclete, chuva de dinheiro e espelho mal calibrado, além de fases normais.
- Inimigos com perseguição, colisão, três vidas por fase e dez chefes setoriais com nomes, cores e padrões de disparada próprios nas fases 10, 20, 30... 100.
- Pulso de energia com recarga: desativa criaturas comuns, enfraquece chefes e permite uma recompensa bônus por limpar a arena.
- Fragmentos, moedas, pontuação, recompensas por fase, desbloqueio progressivo e seleção de fases liberadas.
- Loja de cosméticos com seis visuais. Os itens são cosméticos: não aumentam velocidade, vida ou poder.
- Efeitos, partículas, tremor de tela e áudio sintetizado pela Web Audio API.
- Interface adaptada para desktop e celular, controles de toque, modo instalável (PWA) e cache para jogar offline depois do primeiro carregamento.
- Salvamento local de progresso, recordes, moedas e cosméticos via `localStorage`.

O documento de visão e progressão das 100 fases está em [`PLANO_DO_JOGO.md`](./PLANO_DO_JOGO.md).

## Estrutura

| Arquivo | Função |
|---|---|
| `index.html` | Interface, HUD, modais e canvas |
| `styles.css` | Layout responsivo e identidade visual |
| `game.js` | Motor, mapas, fases, física, inimigos, itens, loja e áudio |
| `manifest.webmanifest` | Metadados de instalação PWA |
| `sw.js` | Cache dos arquivos para uso offline |
| `favicon.svg` | Ícone pixel art |
| `.github/workflows/pages.yml` | Publicação automática no GitHub Pages |
| `PLANO_DO_JOGO.md` | Documento de conceito, progressão e roadmap |

## Decisões técnicas

A arte é desenhada proceduralmente no Canvas e os efeitos sonoros são sintetizados no navegador. Isso mantém o projeto leve e elimina downloads enormes de imagens repetidas. O objetivo é oferecer bastante conteúdo e variedade, não ocupar 1 GB do armazenamento do jogador à toa.

Não há backend nem multiplayer nesta versão. O progresso pertence ao navegador/dispositivo em que a pessoa joga; limpar os dados do site ou trocar de navegador pode apagar esse progresso.

## Próximas expansões possíveis

- placar online e sincronização de progresso;
- modo cooperativo;
- editor e compartilhamento de fases;
- mais chefes com padrões próprios;
- desafios diários e conquistas.

## Licença

Uso e distribuição deste projeto ficam sujeitos à licença definida pelo proprietário do repositório.
