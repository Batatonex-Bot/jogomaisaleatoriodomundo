(() => {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  const W = 768, H = 416, TILE = 32, COLS = 24, ROWS = 13;
  const SAVE_KEY = "nada-faz-sentido-save-v1";
  const $ = (id) => document.getElementById(id);

  const biomes = [
    { name:"QUINTAL CÓSMICO", sky:"#111d35", floor:"#263a50", floor2:"#2b4359", wall:"#56647e", wall2:"#35465e", accent:"#83e3d2", enemy:"#ff7b9e", portal:"#a58bff" },
    { name:"SUPERMERCADO LIMINAR", sky:"#282044", floor:"#3e3456", floor2:"#4b3b61", wall:"#82708e", wall2:"#5e4f73", accent:"#ffdc72", enemy:"#f47fbd", portal:"#72e5d5" },
    { name:"DESERTO MOLHADO", sky:"#263348", floor:"#5c4b4b", floor2:"#72565a", wall:"#b48a77", wall2:"#795f65", accent:"#ffce7d", enemy:"#8de2d2", portal:"#ff89bf" },
    { name:"ESCRITÓRIO DAS BANANAS", sky:"#1b2639", floor:"#334b4c", floor2:"#3c5954", wall:"#647a76", wall2:"#435d5a", accent:"#e5e979", enemy:"#f19c74", portal:"#ad9cff" },
    { name:"OCEANO DE CONCRETO", sky:"#102d43", floor:"#1b4b62", floor2:"#20586b", wall:"#5c8393", wall2:"#315f74", accent:"#6de5e0", enemy:"#ff9bb6", portal:"#c0a0ff" },
    { name:"FLORESTA DE GELATINA", sky:"#202b42", floor:"#345444", floor2:"#41634e", wall:"#718b60", wall2:"#4f694f", accent:"#d0f17b", enemy:"#ff92b4", portal:"#80dcff" },
    { name:"ESTAÇÃO DO WI-FI", sky:"#171c3a", floor:"#2a3159", floor2:"#323b68", wall:"#606e9c", wall2:"#3e4d78", accent:"#75c9ff", enemy:"#ff83c5", portal:"#e5e17a" },
    { name:"CASTELO DO PÃO", sky:"#3b2635", floor:"#684b44", floor2:"#76554a", wall:"#b78e66", wall2:"#8f6e58", accent:"#ffd58b", enemy:"#9be1bc", portal:"#b99bff" },
    { name:"PLANETA DO NADA", sky:"#1c1d36", floor:"#34334e", floor2:"#41405e", wall:"#77758c", wall2:"#51516e", accent:"#ff9fde", enemy:"#ffe27b", portal:"#77f0df" },
    { name:"DIMENSÃO FINAL DO ABSURDO", sky:"#251b3a", floor:"#43304f", floor2:"#56375b", wall:"#946b91", wall2:"#65456c", accent:"#fff08a", enemy:"#84e9ee", portal:"#ff89b8" }
  ];

  const anomalies = [
    { id:"normal", name:"A física está de férias", desc:"Sem regra especial. Aproveite os raros 12 segundos de normalidade.", tag:"RISCO: BAIXO" },
    { id:"invert", name:"Teclado possuído", desc:"Os controles foram invertidos. O teclado nega qualquer envolvimento.", tag:"RISCO: MÉDIO" },
    { id:"turbo", name:"Pernas de foguete", desc:"Você está rápido demais para a própria documentação.", tag:"RISCO: ALTO" },
    { id:"slow", name:"Gravidade de pudim", desc:"Tudo parece acontecer em câmera lenta. Inclusive o arrependimento.", tag:"RISCO: MÉDIO" },
    { id:"ice", name:"Piso de sabão", desc:"Solte as teclas e continue deslizando. Não confie nos seus sapatos.", tag:"RISCO: ALTO" },
    { id:"fog", name:"Neblina do esquecimento", desc:"A visibilidade foi terceirizada. Fique perto do personagem.", tag:"RISCO: ALTO" },
    { id:"meteor", name:"Previsão: batatas celestes", desc:"Marcas vermelhas anunciam impactos. Saia delas antes da explosão.", tag:"RISCO: EXTREMO" },
    { id:"chaos", name:"Direções em debate", desc:"A cada poucos segundos, a realidade troca o sentido das coisas.", tag:"RISCO: ALTO" },
    { id:"tiny", name:"Modo formiga executiva", desc:"Você ficou menor. A autoestima continua do mesmo tamanho.", tag:"RISCO: MÉDIO" },
    { id:"double", name:"Inflação de moedas", desc:"Moedas valem o dobro. A economia continua sem explicação.", tag:"RISCO: BAIXO" },
    { id:"giant", name:"Condomínio de gigantes", desc:"As criaturas cresceram. Ninguém avisou a administração.", tag:"RISCO: EXTREMO" },
    { id:"sticky", name:"Chão de chiclete", desc:"O piso tenta manter você por perto. Literalmente.", tag:"RISCO: ALTO" },
    { id:"coins", name:"Chuva de dinheiro suspeito", desc:"Moedas aparecem do nada. O contador financeiro está confuso.", tag:"RISCO: BAIXO" },
    { id:"mirror", name:"Espelho mal calibrado", desc:"A esquerda e a direita resolveram trocar de identidade.", tag:"RISCO: MÉDIO" }
  ];

  const levelAdjectives = ["Quase","Muito","Pouco","Absolutamente","Suspeitamente","Desnecessariamente","Ultra","Meio","Incrivelmente","Provavelmente","Totalmente","Levemente","Ilegalmente","Amargamente","Cósmico","Radioativo","Molhado","Quadrado","Tímido","Barulhento"];
  const levelNouns = ["Picles","Pombo","Liquidificador","Chinelo","Abacaxi","Wi-Fi","Parafuso","Travesseiro","Dinossauro","Boleto","Elevador","Macarrão","Geladeira","Cacto","Teclado","Biscoito","Satélite","Bigode","Carregador","Capivara"];
  const bossNames = ["Pombo Fiscal","Carrinho de Compra","Cacto do RH","Gerente das Bananas","Tubarão de Concreto","Geleia Real","Roteador Supremo","Pão de Guerra","Planeta Sem Senha","Auditor da Realidade"];
  const bossDashMultipliers = [2.1,1.7,2.4,1.8,2.0,2.3,1.75,2.2,1.9,2.5];
  const bossDashIntervals = [3.2,4.4,3.6,5.0,3.8,4.6,3.4,4.2,3.7,3.1];

  const quotes = [
    "A geladeira não está pronta para essa conversa.",
    "O pombo tem um plano. Ele não compartilhou.",
    "Se a porta não abrir, negocie com a maçaneta.",
    "A matemática pediu para não ser envolvida.",
    "O chão é apenas uma parede deitada.",
    "Nunca confie em um abacaxi com crachá.",
    "A próxima fase foi aprovada por três batatas.",
    "Você não está perdido. O mapa que está confuso.",
    "O sindicato dos pixels exige férias.",
    "A realidade está em manutenção desde terça-feira.",
    "Não é um bug se o universo fizer isso de propósito.",
    "O portal aceita moedas, desculpas e cupons vencidos."
  ];
  const introLines = [
    "Um pombo abriu uma empresa e agora cobra pedágio.",
    "O universo atualizou e esqueceu de ler os próprios termos.",
    "A missão parece simples. Isso é um péssimo sinal.",
    "Três fragmentos sumiram. A geladeira é suspeita.",
    "O departamento de aleatoriedade deseja boa sorte.",
    "Há uma banana no comando. Não faça perguntas."
  ];

  const skins = [
    { id:"classic", name:"Funcionário padrão", cost:0, color:"#f7d65c", detail:"O uniforme oficial do caos." },
    { id:"mint", name:"Gelatina executiva", cost:90, color:"#76ebc9", detail:"Elegância com consistência duvidosa." },
    { id:"berry", name:"Pombo de luxo", cost:160, color:"#ff79b5", detail:"Chegou atrasado, mas chegou bonito." },
    { id:"blue", name:"Erro 404", cost:240, color:"#77bfff", detail:"A aparência não foi encontrada." },
    { id:"violet", name:"Fantasma do boleto", cost:340, color:"#b69aff", detail:"Assombra contas em aberto." },
    { id:"orange", name:"Batata radioativa", cost:500, color:"#ff9c56", detail:"Brilha sem motivo aparente." }
  ];

  function readSave() {
    const fallback = { unlocked:1, coins:0, best:1, completed:0, runs:0, lastLevel:1, owned:["classic"], skin:"classic", score:0, muted:false, gates:[] };
    try {
      const data = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
      if (!data || typeof data !== "object") return fallback;
      return {
        unlocked: Math.max(1, Math.min(100, Number(data.unlocked) || 1)),
        coins: Math.max(0, Number(data.coins) || 0),
        best: Math.max(1, Math.min(100, Number(data.best) || 1)),
        completed: Math.max(0, Number(data.completed) || 0),
        runs: Math.max(0, Number(data.runs) || 0),
        lastLevel: Math.max(1, Math.min(100, Number(data.lastLevel) || 1)),
        owned: Array.isArray(data.owned) ? data.owned : ["classic"],
        skin: typeof data.skin === "string" ? data.skin : "classic",
        score: Math.max(0, Number(data.score) || 0),
        muted: Boolean(data.muted),
        gates: Array.isArray(data.gates) ? data.gates.filter(n => Number.isInteger(n) && n >= 10 && n <= 100) : []
      };
    } catch (_) { return fallback; }
  }

  let save = readSave();
  let audioContext = null;
  let toastTimeout = 0;
  let frameTime = 0;
  let lastFrame = 0;
  let animationId = 0;
  let game = {
    active:false, paused:true, level:1, score:0, lives:3, collected:0, seed:0,
    world:null, player:null, overlayMode:"intro", particles:[], floating:[], shake:0,
    meteorClock:0, meteor:null, flipClock:0, coinClock:0, lastQuote:0, pulseCooldown:0, pulseFx:null,
    viewMode:"top", sidePlayer:null, sideKey:false, sidePromptClock:0, challengeResume:false
  };
  const held = new Set();
  const dirs = { up:["ArrowUp","KeyW"], down:["ArrowDown","KeyS"], left:["ArrowLeft","KeyA"], right:["ArrowRight","KeyD"] };

  function persist() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
      $("saveStatus").textContent = "● SALVO LOCALMENTE";
    } catch (_) {
      $("saveStatus").textContent = "● SALVAMENTO INDISPONÍVEL";
    }
    updateRecords();
  }

  function randomSeed() {
    return (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
  }

  function hashSeed(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function rngFrom(seed) {
    let value = seed >>> 0;
    return function() {
      value += 0x6D2B79F5;
      let t = value;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pick(array, rng) {
    return array[Math.floor(rng() * array.length)];
  }

  function levelName(level, rng) {
    const a = levelAdjectives[(level * 7 + Math.floor(rng() * 11)) % levelAdjectives.length];
    const b = levelNouns[(level * 13 + Math.floor(rng() * 17)) % levelNouns.length];
    const endings = ["em greve","de outro planeta","com sentimentos","sem manual","versão pastel","do apocalipse","com Wi-Fi ruim","que paga aluguel","em horário comercial","e uma missão"];
    return a + " " + b + " " + endings[(level * 3 + Math.floor(rng() * endings.length)) % endings.length];
  }

  function worldCell(x, y) {
    if (!game.world || x < 0 || y < 0 || x >= COLS || y >= ROWS) return 1;
    return game.world.grid[y][x];
  }

  function isWallAt(x, y, radius) {
    const r = radius || 8;
    const points = [[x-r,y-r],[x+r,y-r],[x-r,y+r],[x+r,y+r],[x,y]];
    for (const p of points) {
      if (worldCell(Math.floor(p[0] / TILE), Math.floor(p[1] / TILE)) === 1) return true;
    }
    return false;
  }

  function flood(grid, sx, sy) {
    const queue = [[sx,sy]], seen = new Set([sx + "," + sy]), result = [];
    for (let i = 0; i < queue.length; i++) {
      const [x,y] = queue[i];
      result.push({x,y});
      const next = [[x+1,y],[x-1,y],[x,y+1],[x,y-1]];
      for (const [nx,ny] of next) {
        const key = nx + "," + ny;
        if (nx <= 0 || ny <= 0 || nx >= COLS-1 || ny >= ROWS-1 || grid[ny][nx] === 1 || seen.has(key)) continue;
        seen.add(key); queue.push([nx,ny]);
      }
    }
    return result;
  }

  function generateWorld(level, seed) {
    const rng = rngFrom(hashSeed(seed + ":" + level));
    const biomeIndex = Math.min(9, Math.floor((level - 1) / 10));
    const biome = biomes[biomeIndex];
    const anomaly = level % 10 === 0 ? pick(anomalies.filter(a => a.id !== "normal"), rng) : pick(anomalies, rng);
    const grid = Array.from({length:ROWS}, (_, y) => Array.from({length:COLS}, (_, x) => (x===0 || y===0 || x===COLS-1 || y===ROWS-1) ? 1 : 0));
    const start = {x:2,y:10}, exit = {x:21,y:2};

    for (let y = 2; y < ROWS-2; y++) {
      for (let x = 2; x < COLS-2; x++) {
        const nearStart = Math.abs(x-start.x) + Math.abs(y-start.y) < 4;
        const nearExit = Math.abs(x-exit.x) + Math.abs(y-exit.y) < 4;
        if (!nearStart && !nearExit && rng() < (0.055 + Math.min(level,80)*0.0008)) grid[y][x] = 1;
      }
    }

    // Um corredor torto garante que sempre exista um caminho até a saída.
    let cx = start.x, cy = start.y;
    while (cx !== exit.x || cy !== exit.y) {
      grid[cy][cx] = 0;
      if (cx !== exit.x && (cy === exit.y || rng() < 0.56)) cx += cx < exit.x ? 1 : -1;
      else cy += cy < exit.y ? 1 : -1;
    }
    grid[exit.y][exit.x] = 0;

    const reachable = flood(grid, start.x, start.y);
    let candidates = reachable.filter(p => (p.x !== start.x || p.y !== start.y) && (p.x !== exit.x || p.y !== exit.y));
    const farCandidates = candidates.filter(p => Math.abs(p.x-start.x) + Math.abs(p.y-start.y) > 4);
    if (farCandidates.length > 15) candidates = farCandidates;

    const used = new Set();
    function takeCell(minDistance) {
      let pool = candidates.filter(p => !used.has(p.x + "," + p.y) && Math.abs(p.x-start.x) + Math.abs(p.y-start.y) >= (minDistance || 0));
      if (!pool.length) pool = candidates.filter(p => !used.has(p.x + "," + p.y));
      if (!pool.length) return {x:5,y:5};
      const cell = pick(pool, rng);
      used.add(cell.x + "," + cell.y);
      return {x:cell.x*TILE+TILE/2, y:cell.y*TILE+TILE/2, cx:cell.x, cy:cell.y};
    }

    const shards = [takeCell(5),takeCell(5),takeCell(5)].map((p,i)=>({x:p.x,y:p.y,phase:rng()*6.28,id:i,alive:true}));
    const coins = [];
    const coinCount = 4 + Math.floor(level / 12);
    for (let i=0;i<coinCount;i++) {
      const p = takeCell(2);
      coins.push({x:p.x,y:p.y,alive:true,phase:rng()*6.28});
    }

    const enemies = [];
    const enemyCount = Math.min(6, 2 + Math.floor(level / 20));
    for (let i=0;i<enemyCount;i++) {
      const p = takeCell(5);
      enemies.push({x:p.x,y:p.y,r:anomaly.id==="giant"?14:9, speed:(46 + level*0.34 + rng()*18) * (anomaly.id==="slow"?0.9:1), phase:rng()*6.28, boss:false, hp:1, alive:true, stun:0});
    }
    if (level % 10 === 0) {
      const p = takeCell(8);
      enemies.push({x:p.x,y:p.y,r:18,speed:48+level*0.2,phase:0,boss:true,bossName:bossNames[biomeIndex],bossIndex:biomeIndex,dash:0,dashClock:1.4,hp:3,alive:true,stun:0});
    }

    const specialTiles = [];
    for (let i=0;i<7;i++) {
      const p = pick(reachable, rng);
      specialTiles.push({x:p.x,y:p.y});
    }
    const riftCell = takeCell(7);

    return {
      biome, anomaly, grid, start:{x:start.x*TILE+16,y:start.y*TILE+16},
      exit:{x:exit.x*TILE+16,y:exit.y*TILE+16,phase:0},
      shards, coins, enemies, specialTiles, rift:{x:riftCell.x,y:riftCell.y,phase:rng()*6.28}, sideVariant:Math.floor(rng()*4), reachable, time:0,
      title:"FASE "+String(level).padStart(2,"0")+" · "+levelName(level,rng), intro:pick(introLines,rng), quote:pick(quotes,rng),
      rng, meteor:null, coinRainClock:0, eventClock:0, visualSeed:Math.floor(rng()*100000)
    };
  }

  function currentSkin() {
    return skins.find(s => s.id === save.skin) || skins[0];
  }

  function updateRecords() {
    $("bestLevel").textContent = String(save.best).padStart(2,"0");
    $("completedLevels").textContent = String(save.completed);
    $("runs").textContent = String(save.runs);
    $("coins").textContent = String(save.coins);
    $("shopCoins").textContent = String(save.coins);
  }

  function gateTypeForLevel(level) {
    if (level % 10 !== 0) return null;
    const order = ["chess","checkers","cube"];
    return order[(Math.floor(level / 10) - 1) % order.length];
  }

  function updateHud() {
    if (!game.world) return;
    const world = game.world;
    $("levelNumber").innerHTML = String(game.level).padStart(2,"0") + "<span>/100</span>";
    $("biomeChip").textContent = world.biome.name;
    $("levelProgress").style.width = Math.max(1,game.level) + "%";
    $("lives").textContent = "♥ ".repeat(game.lives).trim() || "—";
    $("shards").textContent = game.collected + "/3";
    $("score").textContent = String(game.score).padStart(6,"0").slice(-6);
    $("missionTitle").textContent = world.title;
    $("missionText").textContent = world.intro + " Pegue os 3 fragmentos e encontre a saída.";
    $("anomalyName").textContent = world.anomaly.name;
    $("anomalyText").textContent = world.anomaly.desc;
    $("anomalyTag").textContent = world.anomaly.tag;
    $("objectiveOne").classList.toggle("done",game.collected>=3);
    $("objectiveOne").querySelector("i").textContent = game.collected>=3 ? "✓" : game.collected + "/3";
    $("objectiveTwo").classList.toggle("done",game.sideKey);
    $("objectiveTwo").querySelector("i").textContent = game.sideKey ? "✓" : "V";
    const allEnemiesCleared = world.enemies.every(e=>!e.alive);
    $("objectiveThree").classList.toggle("done",allEnemiesCleared);
    $("objectiveThree").querySelector("i").textContent = allEnemiesCleared ? "✓" : String(world.enemies.filter(e=>e.alive).length);
    const gateType = gateTypeForLevel(game.level);
    const gateCleared = !gateType || save.gates.includes(game.level);
    $("objectiveFour").classList.toggle("done",game.collected>=3 && game.sideKey && gateCleared);
    $("objectiveFour").querySelector("i").textContent = game.collected>=3 && game.sideKey && gateCleared ? "✓" : "○";
    $("objectiveFive").hidden = !gateType;
    if (gateType) {
      const gateName = gateType==="chess" ? "Vencer no xadrez" : gateType==="checkers" ? "Vencer nas damas" : "Resolver o cubo mágico";
      $("objectiveFive").querySelector("b").textContent = gateName;
      $("objectiveFive").classList.toggle("done",gateCleared);
      $("objectiveFive").querySelector("i").textContent = gateCleared ? "✓" : "✧";
    }
    $("missionText").textContent = world.intro + " Pegue os 3 fragmentos, atravesse o rasgo dimensional (V) e encontre o portal.";
    $("quoteText").textContent = world.quote;
    $("frameCaption").textContent = "REALIDADE.EXE · FASE " + String(game.level).padStart(2,"0");
    updateRecords();
  }

  function showOverlay(mode, title, text, button, kicker, icon) {
    game.overlayMode = mode;
    game.paused = true;
    const overlay = $("overlay");
    overlay.classList.remove("hidden");
    $("overlayKicker").textContent = kicker || "DEPARTAMENTO DE ALEATORIEDADE";
    $("overlayIcon").textContent = icon || "✳";
    $("overlayTitle").textContent = title;
    $("overlayText").textContent = text;
    $("overlayAction").innerHTML = button + " <span>→</span>";
    $("overlayFoot").textContent = mode==="intro" ? "WASD ou setas para andar · SPACE usa o pulso · ESC para pausar" : "Seu progresso fica salvo neste navegador";
    updatePulseUI();
  }

  function hideOverlay() {
    $("overlay").classList.add("hidden");
    game.paused = false;
    updatePulseUI();
  }

  function notify(message) {
    const el = $("toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(()=>el.classList.remove("show"),2100);
  }

  function announce(message) {
    const el = $("levelToast");
    el.textContent = message;
    el.classList.add("show");
    setTimeout(()=>el.classList.remove("show"),1900);
  }

  function beep(freq, duration, type, volume) {
    if (save.muted) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioContext) audioContext = new AC();
      if (audioContext.state === "suspended") audioContext.resume();
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc.type = type || "square";
      osc.frequency.setValueAtTime(freq, audioContext.currentTime);
      gain.gain.setValueAtTime(volume || 0.045, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
      osc.connect(gain); gain.connect(audioContext.destination);
      osc.start(); osc.stop(audioContext.currentTime + duration);
    } catch (_) {}
  }

  function startLevel(level) {
    game.level = Math.max(1,Math.min(100,level));
    game.world = generateWorld(game.level,game.seed);
    game.player = {x:game.world.start.x,y:game.world.start.y,vx:0,vy:0,r:game.world.anomaly.id==="tiny"?5:9,invulnerable:0,blink:0};
    game.viewMode = "top";
    $("canvasWrap").classList.remove("side-view");
    game.sidePlayer = null;
    game.sideKey = false;
    game.sidePromptClock = 0;
    game.lives = 3;
    game.collected = 0;
    game.active = true;
    game.particles = [];
    game.floating = [];
    game.shake = 0;
    game.meteorClock = 2.2;
    game.meteor = null;
    game.flipClock = 0;
    game.coinClock = 0;
    game.pulseCooldown = 0;
    game.pulseFx = null;
    held.clear();
    save.lastLevel = game.level;
    persist();
    updateHud();
    hideOverlay();
    announce("FASE " + String(game.level).padStart(2,"0") + " · " + game.world.biome.name);
    beep(440,0.08,"square",0.025);
  }

  function beginGame() {
    game.seed = randomSeed();
    game.score = 0;
    save.runs += 1;
    persist();
    startLevel(Math.max(1,Math.min(save.lastLevel,save.unlocked)));
    notify("A simulação foi iniciada. Ninguém assinou a responsabilidade.");
  }

  function restartLevel() {
    if (!game.world) return;
    startLevel(game.level);
    notify("A fase foi reiniciada. A memória do pombo também.");
  }

  function pauseGame() {
    if (!game.active) return;
    if (game.paused) {
      hideOverlay();
      $("pauseButton").textContent = "Ⅱ PAUSAR";
    } else {
      showOverlay("pause","Pausa técnica","A realidade está aguardando. As criaturas também, infelizmente.","CONTINUAR","INTERVALO NÃO AUTORIZADO","Ⅱ");
      $("pauseButton").textContent = "▶ CONTINUAR";
    }
  }

  function winLevel() {
    if (!game.active || game.paused) return;
    const requiredGate = gateTypeForLevel(game.level);
    if (requiredGate && !save.gates.includes(game.level)) {
      const name = requiredGate === "chess" ? "XADREZ" : requiredGate === "checkers" ? "DAMAS" : "CUBO MÁGICO";
      showOverlay("gate","PORTAL DO SETOR BLOQUEADO","O chefe perdeu, mas o fiscal da realidade exige uma partida de "+name+". Vença o desafio para continuar.","ABRIR ENIGMA","PENDÊNCIA DO DEPARTAMENTO","✧");
      window.dispatchEvent(new CustomEvent("nada:open-challenges",{detail:{type:requiredGate,level:game.level}}));
      return;
    }
    game.active = false;
    held.clear();
    const clearedArena = game.world.enemies.every(e=>!e.alive);
    const reward = 25 + game.level + (game.world.anomaly.id==="double" ? 20 : 0) + (clearedArena ? 30 : 0);
    save.coins += reward;
    save.completed = Math.max(save.completed,game.level);
    save.unlocked = Math.max(save.unlocked,Math.min(100,game.level+1));
    save.best = Math.max(save.best,game.level);
    save.lastLevel = Math.min(100,game.level+1);
    save.score = Math.max(save.score,game.score+100);
    game.score += 100 + game.level*10;
    persist();
    for (let i=0;i<30;i++) burst(game.world.exit.x,game.world.exit.y,game.world.biome.accent);
    beep(660,0.12,"triangle",0.05); setTimeout(()=>beep(880,0.18,"triangle",0.045),100);
    updateHud();
    if (game.level >= 100) {
      showOverlay("victory","Você venceu o nada.","100 fases concluídas. O pombo foi promovido e a realidade pediu demissão. Seu placar final: " + game.score + " pontos.","JOGAR DE NOVO","FINAL ABSOLUTAMENTE INESPERADO","★");
    } else {
      showOverlay("levelwin","A fase foi derrotada.","+" + reward + " moedas. Você também ganhou " + (100+game.level*10) + " pontos. A próxima fase já está fazendo perguntas.","PRÓXIMA FASE","OBJETIVO CUMPRIDO","✓");
    }
  }

  function loseGame() {
    game.active = false;
    held.clear();
    save.lastLevel = Math.min(game.level,save.unlocked);
    persist();
    beep(145,0.3,"sawtooth",0.045);
    showOverlay("dead","O pombo venceu.","Você chegou à fase " + game.level + " com " + game.score + " pontos. O universo está decepcionado, mas oferece uma segunda tentativa.","TENTAR DE NOVO","RELATÓRIO DE FALHA","×");
  }

  function collectShard(shard) {
    shard.alive = false;
    game.collected += 1;
    game.score += 50;
    burst(shard.x,shard.y,game.world.biome.accent);
    floatText(shard.x,shard.y-10,"+50",game.world.biome.accent);
    beep(700 + game.collected*120,0.11,"triangle",0.04);
    updateHud();
    if (game.collected === 3) {
      notify("Portal liberado. Não pergunte para onde ele vai.");
      beep(980,0.2,"sine",0.05);
    }
  }

  function collectCoin(coin) {
    coin.alive = false;
    const mult = game.world.anomaly.id==="double" ? 2 : 1;
    const amount = mult * (1 + (game.level % 5 === 0 ? 1 : 0));
    save.coins += amount;
    game.score += 12 * amount;
    persist();
    floatText(coin.x,coin.y-7,"+"+amount+" ◈","#f7d65c");
    burst(coin.x,coin.y,"#f7d65c",5);
    beep(520,0.055,"square",0.022);
  }

  function burst(x,y,color,count) {
    const n = count || 10;
    for (let i=0;i<n;i++) {
      const angle = Math.random()*Math.PI*2;
      const speed = 25+Math.random()*100;
      game.particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:0.35+Math.random()*0.45,max:0.8,size:2+Math.random()*3,color});
    }
  }

  function floatText(x,y,text,color) {
    game.floating.push({x,y,text,color,life:1});
  }

  function moveEntity(entity, dx, dy, radius) {
    const r = radius || entity.r || 8;
    if (dx && !isWallAt(entity.x + dx,entity.y,r)) entity.x += dx;
    if (dy && !isWallAt(entity.x,entity.y + dy,r)) entity.y += dy;
  }

  function update(dt) {
    if (!game.active || game.paused || !game.world || !game.player) return;
    const world = game.world, player = game.player, mod = world.anomaly.id;
    world.time += dt;
    if (game.viewMode === "side") {
      updateSideView(dt);
      game.shake = Math.max(0,game.shake-dt*18);
      for (const p of game.particles) { p.x+=p.vx*dt; p.y+=p.vy*dt; p.vx*=0.96; p.vy*=0.96; p.life-=dt; }
      game.particles=game.particles.filter(p=>p.life>0);
      for (const f of game.floating) { f.y-=25*dt; f.life-=dt; }
      game.floating=game.floating.filter(f=>f.life>0);
      return;
    }
    game.pulseCooldown = Math.max(0,game.pulseCooldown-dt);
    if (game.pulseFx) { game.pulseFx.time += dt; if (game.pulseFx.time > 0.42) game.pulseFx = null; }
    updatePulseUI();
    player.invulnerable = Math.max(0,player.invulnerable-dt);
    player.blink += dt;
    game.shake = Math.max(0,game.shake-dt*18);
    game.flipClock += dt;
    const keys = {up:held.has("ArrowUp")||held.has("KeyW"),down:held.has("ArrowDown")||held.has("KeyS"),left:held.has("ArrowLeft")||held.has("KeyA"),right:held.has("ArrowRight")||held.has("KeyD")};
    let dx = (keys.right?1:0)-(keys.left?1:0);
    let dy = (keys.down?1:0)-(keys.up?1:0);
    if (mod==="invert" || mod==="mirror") dx = -dx;
    if (mod==="invert") dy = -dy;
    if (mod==="chaos" && Math.floor(world.time/4)%2===1) { dx=-dx; dy=-dy; }
    if (dx && dy) { dx*=0.7071; dy*=0.7071; }
    let speed = 160;
    if (mod==="turbo") speed *= 1.43;
    if (mod==="slow") speed *= 0.66;
    if (mod==="tiny") speed *= 1.08;
    if (mod==="sticky") speed *= 0.73;
    const onSpecial = world.specialTiles.some(p=>Math.floor(player.x/TILE)===p.x && Math.floor(player.y/TILE)===p.y);
    if (mod==="ice") {
      if (dx) player.vx = player.vx*0.82 + dx*speed*0.25;
      else player.vx *= 0.985;
      if (dy) player.vy = player.vy*0.82 + dy*speed*0.25;
      else player.vy *= 0.985;
      const limit = speed*1.12;
      player.vx = Math.max(-limit,Math.min(limit,player.vx));
      player.vy = Math.max(-limit,Math.min(limit,player.vy));
    } else {
      player.vx = dx*speed;
      player.vy = dy*speed;
    }
    if (mod==="sticky" && onSpecial) { player.vx*=0.55; player.vy*=0.55; }
    moveEntity(player,player.vx*dt,0,player.r);
    moveEntity(player,0,player.vy*dt,player.r);

    for (const shard of world.shards) {
      if (shard.alive && Math.hypot(player.x-shard.x,player.y-shard.y)<20) collectShard(shard);
    }
    for (const coin of world.coins) {
      if (coin.alive && Math.hypot(player.x-coin.x,player.y-coin.y)<18) collectCoin(coin);
    }

    for (const enemy of world.enemies) {
      if (!enemy.alive) continue;
      if (enemy.stun>0) { enemy.stun-=dt; continue; }
      const vx = player.x-enemy.x, vy = player.y-enemy.y;
      const length = Math.max(1,Math.hypot(vx,vy));
      let es = enemy.speed * (enemy.boss?0.78:1);
      if(enemy.boss){
        enemy.dashClock-=dt;
        if(enemy.dashClock<=0){enemy.dash=0.62;enemy.dashClock=bossDashIntervals[enemy.bossIndex%bossDashIntervals.length];}
        if(enemy.dash>0){enemy.dash=Math.max(0,enemy.dash-dt);es*=bossDashMultipliers[enemy.bossIndex%bossDashMultipliers.length];}
      }
      const ex = (vx/length)*es*dt, ey=(vy/length)*es*dt;
      const oldX=enemy.x,oldY=enemy.y;
      moveEntity(enemy,ex,0,enemy.r);
      moveEntity(enemy,0,ey,enemy.r);
      if (Math.abs(enemy.x-oldX)+Math.abs(enemy.y-oldY)<0.1) {
        moveEntity(enemy,-ey,ex,enemy.r);
      }
      if (Math.hypot(player.x-enemy.x,player.y-enemy.y)<player.r+enemy.r+2 && player.invulnerable<=0) {
        game.lives--;
        player.invulnerable=1.45;
        player.x=world.start.x; player.y=world.start.y; player.vx=0; player.vy=0;
        game.shake=7;
        burst(player.x,player.y,"#ff6f91",17);
        floatText(player.x,player.y-18,"-1 VIDA","#ff7b9e");
        beep(150,0.22,"sawtooth",0.05);
        updateHud();
        if (game.lives<=0) { loseGame(); return; }
      }
    }

    if (mod==="meteor") {
      game.meteorClock-=dt;
      if (!game.meteor && game.meteorClock<=0) {
        const cell=pick(world.reachable,world.rng);
        game.meteor={x:cell.x*TILE+16,y:cell.y*TILE+16,t:1.05,phase:0};
        game.meteorClock=2.8+world.rng()*1.4;
      }
      if (game.meteor) {
        game.meteor.t-=dt;
        if (game.meteor.t<=0) {
          const m=game.meteor;
          burst(m.x,m.y,"#ff775f",20);
          game.shake=5;
          if (Math.hypot(player.x-m.x,player.y-m.y)<42 && player.invulnerable<=0) {
            game.lives--; player.invulnerable=1.3; player.x=world.start.x; player.y=world.start.y;
            updateHud(); beep(120,0.2,"sawtooth",0.05);
            if (game.lives<=0) { loseGame(); return; }
          }
          game.meteor=null;
        }
      }
    }

    if (mod==="coins") {
      game.coinClock += dt;
      if (game.coinClock>4.5) {
        game.coinClock=0;
        const cell=pick(world.reachable,world.rng);
        world.coins.push({x:cell.x*TILE+16,y:cell.y*TILE+16,alive:true,phase:Math.random()*6.28});
        if (world.coins.length>18) world.coins=world.coins.filter(c=>c.alive).slice(-12);
      }
    }

    for (const p of game.particles) { p.x+=p.vx*dt; p.y+=p.vy*dt; p.vx*=0.96; p.vy*=0.96; p.life-=dt; }
    game.particles=game.particles.filter(p=>p.life>0);
    for (const f of game.floating) { f.y-=25*dt; f.life-=dt; }
    game.floating=game.floating.filter(f=>f.life>0);

    if (game.collected>=3 && game.sideKey && Math.hypot(player.x-world.exit.x,player.y-world.exit.y)<24) winLevel();
    else if (game.collected>=3 && Math.hypot(player.x-world.exit.x,player.y-world.exit.y)<24 && !game.sideKey && game.sidePromptClock<=0) {
      notify("O portal está sem chave. Encontre o rasgo azul e troque de dimensão com V.");
      game.sidePromptClock=2.5;
    }
    game.sidePromptClock=Math.max(0,game.sidePromptClock-dt);
  }


  function updatePulseUI() {
    const button=$("pulseButton");
    const touch=$("pulseTouchButton");
    const cooling=game.pulseCooldown>0,side=game.viewMode==="side";
    const label=side?"↑ PULO":cooling ? "✹ PULSO " + game.pulseCooldown.toFixed(1) + "s" : "✹ PULSO";
    if(button){button.textContent=label;button.disabled=side||cooling||!game.active||game.paused;}
    if(touch){touch.disabled=side||cooling||!game.active||game.paused;touch.style.opacity=side||cooling?".45":"1";}
  }

  function activatePulse() {
    if(!game.active || game.paused || !game.player || game.viewMode!=="top") return;
    if(game.pulseCooldown>0){notify("O pulso ainda está recarregando.");return;}
    game.pulseCooldown=4.5;
    game.pulseFx={x:game.player.x,y:game.player.y,time:0};
    let affected=0, defeated=0, gained=0;
    for(const enemy of game.world.enemies) {
      if(!enemy.alive || Math.hypot(game.player.x-enemy.x,game.player.y-enemy.y)>108) continue;
      affected++;
      enemy.stun=1.8;
      if(enemy.boss) {
        enemy.hp--;
        if(enemy.hp<=0) {
          enemy.alive=false; defeated++; gained+=35; game.score+=250;
          floatText(enemy.x,enemy.y-25,"CHEFE DERROTADO!","#ffe17a");
          burst(enemy.x,enemy.y,"#ff657f",25);
        } else {
          floatText(enemy.x,enemy.y-22,"-1 ESCUDO","#ffe17a");
          burst(enemy.x,enemy.y,"#ff9e82",12);
          game.score+=35;
        }
      } else {
        enemy.alive=false; defeated++; gained+=5; game.score+=70;
        burst(enemy.x,enemy.y,game.world.biome.enemy,13);
        floatText(enemy.x,enemy.y-18,"DESLIGADO","#b7ffe5");
      }
    }
    if(gained>0){save.coins+=gained;persist();}
    game.shake=affected?3:0;
    beep(affected?420:240,0.18,"triangle",0.05);
    updateHud();
    if(defeated>0) notify(defeated+" criatura(s) desativada(s). A paz durou pouco.");
    else if(affected>0) notify("Chefe atordoado. Continue usando o pulso.");
    else notify("Pulso disparado. Nenhum pombo foi convencido.");
  }

  function drawPixelCharacter(x,y,color,scale,skinId,blink) {
    const s=scale||1, c=color;
    ctx.save();
    ctx.translate(Math.round(x),Math.round(y));
    if (blink) ctx.globalAlpha=0.35;
    ctx.fillStyle="#0009"; ctx.fillRect(-8*s+2,9*s,16*s,4*s);
    ctx.fillStyle="#30364f"; ctx.fillRect(-7*s,-8*s,14*s,18*s);
    ctx.fillStyle=c; ctx.fillRect(-6*s,-7*s,12*s,14*s);
    ctx.fillStyle="#fff1d8"; ctx.fillRect(-5*s,-13*s,10*s,7*s);
    ctx.fillStyle="#fff"; ctx.fillRect(-3*s,-11*s,2*s,2*s); ctx.fillRect(2*s,-11*s,2*s,2*s);
    ctx.fillStyle="#252238"; ctx.fillRect(-2*s,-10*s,1.5*s,2*s); ctx.fillRect(3*s,-10*s,1.5*s,2*s);
    ctx.fillStyle="#f18e91"; ctx.fillRect(-1*s,-7*s,3*s,2*s);
    ctx.fillStyle="#f2eee1"; ctx.fillRect(-8*s,5*s,5*s,5*s); ctx.fillRect(3*s,5*s,5*s,5*s);
    ctx.fillStyle="#34344e"; ctx.fillRect(-7*s,9*s,5*s,3*s); ctx.fillRect(3*s,9*s,5*s,3*s);
    if (skinId==="berry") { ctx.fillStyle="#ff79b5";ctx.fillRect(-7*s,-16*s,14*s,3*s);ctx.fillRect(-4*s,-19*s,8*s,4*s); }
    else if (skinId==="mint") { ctx.fillStyle="#b7ffe5";ctx.fillRect(-8*s,-15*s,16*s,2*s);ctx.fillRect(-3*s,-18*s,6*s,3*s); }
    else if (skinId==="blue") { ctx.fillStyle="#e7f5ff";ctx.fillRect(-7*s,-16*s,14*s,3*s);ctx.fillRect(-2*s,-19*s,4*s,3*s); }
    else if (skinId==="violet") { ctx.fillStyle="#c9b9ff";ctx.fillRect(-8*s,-15*s,16*s,3*s);ctx.fillRect(-5*s,-19*s,10*s,4*s); }
    else if (skinId==="orange") { ctx.fillStyle="#ffbe71";ctx.fillRect(-8*s,-15*s,16*s,3*s);ctx.fillRect(-3*s,-20*s,6*s,5*s); }
    else { ctx.fillStyle="#f7d65c";ctx.fillRect(-7*s,-15*s,14*s,3*s);ctx.fillRect(-3*s,-18*s,6*s,3*s); }
    ctx.restore();
  }

  function drawEnemy(enemy, time) {
    ctx.save();
    ctx.translate(Math.round(enemy.x),Math.round(enemy.y));
    const bob=Math.sin(time*5+enemy.phase)*1.5;
    ctx.fillStyle="#0007";ctx.fillRect(-enemy.r,enemy.r-1,enemy.r*2+4,4);
    const bossColors=["#ff627d","#ffa45f","#9be46d","#f0cf63","#68d8ed","#f48db4","#87a6ff","#f6b66d","#c69aff","#ff7cd1"];
    const main=enemy.boss?bossColors[enemy.bossIndex%bossColors.length]:game.world.biome.enemy;
    ctx.fillStyle=main;
    ctx.fillRect(-enemy.r,-enemy.r+bob,enemy.r*2,enemy.r*2);
    ctx.fillStyle="#ffe8d7";
    ctx.fillRect(-enemy.r+3,-enemy.r+4+bob,4,4);ctx.fillRect(enemy.r-7,-enemy.r+4+bob,4,4);
    ctx.fillStyle="#24233d";
    ctx.fillRect(-enemy.r+4,-enemy.r+5+bob,2,2);ctx.fillRect(enemy.r-6,-enemy.r+5+bob,2,2);
    ctx.fillStyle="#3a2948";
    ctx.fillRect(-enemy.r+4,3+bob,enemy.r*2-8,3);
    if (enemy.boss) {
      ctx.fillStyle="#ffd86c";ctx.fillRect(-7,-enemy.r-7+bob,14,4);
      ctx.fillStyle="#fff2a3";ctx.fillRect(-4,-enemy.r-10+bob,8,4);
      if(enemy.dash>0){ctx.fillStyle="#ffffff44";ctx.fillRect(-enemy.r-4,-enemy.r-4,enemy.r*2+8,enemy.r*2+8);}
      ctx.fillStyle="#fff";ctx.font="8px monospace";ctx.textAlign="center";ctx.fillText((enemy.bossName||"CHEFE").toUpperCase().slice(0,19),0,-enemy.r-13+bob);
      for(let i=0;i<enemy.hp;i++){ctx.fillStyle="#ff667e";ctx.fillRect(-9+i*7,enemy.r+4,5,3);}
    }
    ctx.restore();
  }

  function render() {
    const world=game.world;
    ctx.imageSmoothingEnabled=false;
    ctx.fillStyle=world?world.biome.sky:"#111a31";
    ctx.fillRect(0,0,W,H);
    if (!world) {
      for(let i=0;i<40;i++){ctx.fillStyle=i%2?"#26344e":"#202b43";ctx.fillRect((i*79)%W,(i*47)%H,3,3);}
      return;
    }
    if (game.viewMode === "side") { renderSideView(); return; }
    const time=world.time, biome=world.biome;
    ctx.save();
    if (game.shake>0) ctx.translate((Math.random()-.5)*game.shake,(Math.random()-.5)*game.shake);
    for(let y=0;y<ROWS;y++) {
      for(let x=0;x<COLS;x++) {
        const px=x*TILE,py=y*TILE;
        if(world.grid[y][x]===1) {
          ctx.fillStyle=biome.wall2;ctx.fillRect(px,py,TILE,TILE);
          ctx.fillStyle=biome.wall;ctx.fillRect(px+2,py+2,TILE-4,TILE-6);
          ctx.fillStyle="#ffffff16";ctx.fillRect(px+3,py+3,TILE-6,3);
          ctx.fillStyle="#00000025";ctx.fillRect(px+3,py+TILE-6,TILE-6,3);
          ctx.fillStyle="#ffffff14";ctx.fillRect(px+8,py+10,3,3);ctx.fillRect(px+22,py+21,4,3);
        } else {
          const alt=((x*13+y*7+world.visualSeed)%5===0);
          ctx.fillStyle=alt?biome.floor2:biome.floor;ctx.fillRect(px,py,TILE,TILE);
          ctx.fillStyle="#ffffff0b";ctx.fillRect(px+((x*7+y*3)%23)+3,py+((x*11+y*5)%23)+3,2,2);
          ctx.fillStyle="#00000010";ctx.fillRect(px,py+TILE-2,TILE,2);
        }
      }
    }
    if(world.anomaly.id==="ice" || world.anomaly.id==="sticky") {
      for(let i=0;i<world.specialTiles.length;i++) {
        const p=world.specialTiles[i],x=p.x*TILE,y=p.y*TILE;
        ctx.fillStyle=world.anomaly.id==="ice"?"#7deaff2b":"#a4e56b33";
        ctx.fillRect(x+3,y+3,TILE-6,TILE-6);
        ctx.fillStyle=world.anomaly.id==="ice"?"#d4fbff55":"#e1ff9b55";
        ctx.fillRect(x+7,y+7,3,3);ctx.fillRect(x+22,y+20,3,3);
      }
    }

    // Rasgo dimensional: só a perspectiva lateral revela a chave que falta.
    const rift=world.rift;
    ctx.save();ctx.translate(rift.x,rift.y);
    const riftPulse=0.72+Math.sin(time*5+rift.phase)*0.18;
    ctx.globalAlpha=riftPulse;ctx.fillStyle="#5fe8e0";ctx.fillRect(-13,-13,26,26);
    ctx.fillStyle="#172b43";ctx.fillRect(-8,-8,16,16);
    ctx.strokeStyle="#a4fff1";ctx.lineWidth=2;ctx.strokeRect(-6,-6,12,12);
    ctx.fillStyle="#fff";ctx.font="bold 9px monospace";ctx.textAlign="center";ctx.fillText("V",0,3);
    ctx.restore();

    // Moldura do portal; ele só funciona quando fragmentos e chave dimensional foram reunidos.
    const portal=world.exit, pulse=0.75+Math.sin(time*5)*0.18;
    const gateType=gateTypeForLevel(game.level);
    const portalReady=game.collected>=3 && game.sideKey && (!gateType || save.gates.includes(game.level));
    ctx.save();ctx.translate(portal.x,portal.y);
    ctx.fillStyle=portalReady?"#fff4":"#0005";ctx.fillRect(-16,-16,32,32);
    ctx.strokeStyle=biome.portal;ctx.lineWidth=4;ctx.globalAlpha=portalReady?pulse:0.35;
    ctx.beginPath();ctx.arc(0,0,11+Math.sin(time*4)*2,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle=biome.portal;ctx.fillRect(-4,-7,8,14);
    ctx.restore();

    for(const shard of world.shards) {
      if(!shard.alive)continue;
      const bob=Math.sin(time*5+shard.phase)*3;
      ctx.save();ctx.translate(shard.x,shard.y+bob);
      ctx.fillStyle=biome.accent;ctx.globalAlpha=.22;ctx.fillRect(-13,-13,26,26);
      ctx.globalAlpha=1;ctx.fillStyle="#fff3b1";ctx.fillRect(-3,-10,6,5);
      ctx.fillStyle=biome.accent;ctx.fillRect(-6,-5,12,11);ctx.fillRect(-3,6,6,5);
      ctx.fillStyle="#ffffff99";ctx.fillRect(-2,-7,3,8);
      ctx.restore();
    }

    for(const coin of world.coins) {
      if(!coin.alive)continue;
      const bob=Math.sin(time*4+coin.phase)*2;
      ctx.fillStyle="#a56a30";ctx.fillRect(coin.x-6,coin.y-6+bob,13,13);
      ctx.fillStyle="#f7d65c";ctx.fillRect(coin.x-5,coin.y-7+bob,11,11);
      ctx.fillStyle="#fff0a1";ctx.fillRect(coin.x-2,coin.y-4+bob,4,6);
      ctx.fillStyle="#b17c31";ctx.fillRect(coin.x-1,coin.y-2+bob,2,3);
    }

    for(const enemy of world.enemies)if(enemy.alive)drawEnemy(enemy,time);
    if(game.pulseFx) {
      const t=game.pulseFx.time/0.42, radius=18+t*100;
      ctx.save();ctx.globalAlpha=1-t;ctx.strokeStyle=biome.accent;ctx.lineWidth=4-t*2;
      ctx.beginPath();ctx.arc(game.pulseFx.x,game.pulseFx.y,radius,0,Math.PI*2);ctx.stroke();
      ctx.strokeStyle="#ffffff";ctx.lineWidth=1;ctx.beginPath();ctx.arc(game.pulseFx.x,game.pulseFx.y,radius-7,0,Math.PI*2);ctx.stroke();ctx.restore();
    }
    if(game.meteor) {
      const m=game.meteor;
      const blink=Math.sin(time*26)>0;
      ctx.fillStyle=blink?"#ff4c5b88":"#ffad4c55";ctx.fillRect(m.x-18,m.y-18,36,36);
      ctx.strokeStyle="#ff6c5e";ctx.lineWidth=2;ctx.strokeRect(m.x-14,m.y-14,28,28);
      ctx.fillStyle="#ffb66a";ctx.fillRect(m.x-3,m.y-3,6,6);
    }
    for(const p of game.particles) {
      ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,p.size,p.size);
    }
    ctx.globalAlpha=1;
    for(const f of game.floating) {
      ctx.globalAlpha=Math.min(1,f.life*1.5);ctx.fillStyle=f.color;ctx.font="bold 12px monospace";ctx.textAlign="center";ctx.fillText(f.text,f.x,f.y);
    }
    ctx.globalAlpha=1;
    const player=game.player;
    if(player && !(player.invulnerable>0 && Math.floor(player.blink*15)%2===0)) {
      const color=currentSkin().color;
      drawPixelCharacter(player.x,player.y,color,world.anomaly.id==="tiny"?.74:1,save.skin,false);
    }

    if(world.anomaly.id==="fog") {
      ctx.fillStyle="#090d1acc";ctx.fillRect(0,0,W,H);
      ctx.globalCompositeOperation="destination-out";
      const grad=ctx.createRadialGradient(player.x,player.y,35,player.x,player.y,145);
      grad.addColorStop(0,"rgba(0,0,0,1)");grad.addColorStop(1,"rgba(0,0,0,0)");
      ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
      ctx.globalCompositeOperation="source-over";
      ctx.fillStyle="#ffffffaa";ctx.fillRect(player.x-2,player.y-2,4,4);
    }
    if(world.anomaly.id==="chaos" && Math.floor(time/4)%2===1) {
      ctx.fillStyle="#ff79b512";ctx.fillRect(0,0,W,H);
    }
    if(game.collected<3) {
      ctx.fillStyle="#ffffffaa";ctx.font="10px monospace";ctx.textAlign="left";
      ctx.fillText("FRAGMENTOS: "+game.collected+"/3",13,19);
    } else if (!game.sideKey) {
      ctx.fillStyle="#8ffff0";ctx.font="bold 10px monospace";ctx.textAlign="left";
      ctx.fillText("CHAVE DIMENSIONAL: PENDENTE",13,19);
    } else {
      ctx.fillStyle=biome.accent;ctx.font="bold 10px monospace";ctx.textAlign="left";
      ctx.fillText("PORTAL LIBERADO →",13,19);
    }
    ctx.restore();
  }

  function loop(timestamp) {
    const dt=Math.min(0.035,(timestamp-lastFrame)/1000 || 0);
    lastFrame=timestamp;
    update(dt);
    render();
    animationId=requestAnimationFrame(loop);
  }


  function togglePerspective() {
    if (!game.active || game.paused || !game.world || !game.player) return;
    if (game.viewMode === "top") {
      const distance = Math.hypot(game.player.x-game.world.rift.x,game.player.y-game.world.rift.y);
      if (distance > 34) { notify("Chegue perto do rasgo azul para atravessar dimensões."); return; }
      game.viewMode = "side";
      $("canvasWrap").classList.add("side-view");
      updatePulseUI();
      game.sidePlayer = {x:62,y:350,vx:0,vy:0,w:18,h:24,onGround:false,anim:0,jumpWasDown:false};
      held.clear();
      announce("PERSPECTIVA LATERAL · GRAVIDADE ATIVADA");
      $("frameCaption").textContent = "REALIDADE.EXE · PERSPECTIVA LATERAL";
      $("viewButton").textContent = "V VOLTAR";
      $("viewTouchButton").textContent = "V";
      notify("Pegue a chave no alto e alcance o portal do outro lado.");
      return;
    }
    const p = game.sidePlayer;
    if (!p || Math.hypot(p.x-728,p.y-350)>62) {
      notify(game.sideKey ? "O portal de retorno fica no canto direito." : "A chave dimensional está no alto. Depois, alcance o portal à direita.");
      return;
    }
    if (!game.sideKey) { notify("Ainda falta a chave que fica no alto da sala."); return; }
    game.viewMode = "top";
    $("canvasWrap").classList.remove("side-view");
    updatePulseUI();
    game.player.x = game.world.rift.x;
    game.player.y = game.world.rift.y;
    game.player.vx = 0; game.player.vy = 0;
    held.clear();
    $("frameCaption").textContent = "REALIDADE.EXE · FASE " + String(game.level).padStart(2,"0");
    $("viewButton").textContent = "V MUDAR DIMENSÃO";
    updateHud();
    announce("CHAVE DIMENSIONAL OBTIDA");
    notify("Você voltou à vista de cima. O portal principal já pode ser aberto.");
  }

  function sidePlatforms() {
    const layouts = [
      [{x:218,y:322,w:104,h:16},{x:365,y:270,w:96,h:16},{x:500,y:218,w:94,h:16},{x:615,y:158,w:112,h:16}],
      [{x:216,y:326,w:116,h:16},{x:370,y:274,w:100,h:16},{x:490,y:220,w:104,h:16},{x:612,y:158,w:116,h:16}],
      [{x:232,y:314,w:100,h:16},{x:368,y:260,w:104,h:16},{x:498,y:212,w:96,h:16},{x:610,y:158,w:118,h:16}],
      [{x:214,y:320,w:108,h:16},{x:356,y:276,w:110,h:16},{x:500,y:224,w:96,h:16},{x:616,y:158,w:112,h:16}]
    ];
    const variant = game.world ? game.world.sideVariant : 0;
    return [
      {x:0,y:380,w:205,h:36},{x:300,y:380,w:210,h:36},{x:560,y:380,w:208,h:36},
      ...layouts[variant % layouts.length]
    ];
  }

  function updateSideView(dt) {
    const p=game.sidePlayer;
    game.sidePromptClock = Math.max(0,game.sidePromptClock-dt);
    if(!p)return;
    p.anim+=dt;
    const left=held.has("ArrowLeft")||held.has("KeyA");
    const right=held.has("ArrowRight")||held.has("KeyD");
    const jump=held.has("Space")||held.has("ArrowUp")||held.has("KeyW");
    const jumpPressed=jump&&!p.jumpWasDown;
    p.jumpWasDown=jump;
    const wasGrounded=p.onGround;
    p.vx=((right?1:0)-(left?1:0))*190;
    p.x=Math.max(p.w/2,Math.min(W-p.w/2,p.x+p.vx*dt));
    if(jumpPressed&&p.onGround){p.vy=-365;p.onGround=false;beep(500,0.07,"square",0.03);}
    const oldBottom=p.y+p.h/2;
    p.vy=Math.min(620,p.vy+900*dt);
    p.y+=p.vy*dt;
    p.onGround=false;
    const newBottom=p.y+p.h/2;
    for(const platform of sidePlatforms()){
      const horizontal=p.x+p.w/2>platform.x && p.x-p.w/2<platform.x+platform.w;
      if(horizontal&&p.vy>=0&&oldBottom<=platform.y+2&&newBottom>=platform.y){
        p.y=platform.y-p.h/2;p.vy=0;p.onGround=true;break;
      }
    }
    if(p.y>H+50){p.x=62;p.y=350;p.vx=0;p.vy=0;game.shake=5;notify("Você caiu na burocracia. Recomeçando a sala.");}
    if(!game.sideKey&&Math.hypot(p.x-666,p.y-126)<25){
      game.sideKey=true;burst(666,126,"#9dfff1",20);floatText(666,108,"CHAVE OBTIDA","#9dfff1");
      updateHud();beep(850,0.2,"triangle",0.05);announce("CHAVE DIMENSIONAL · OBRIGATÓRIA");
    }
    if(game.sideKey&&Math.hypot(p.x-728,p.y-350)<31&&game.sidePromptClock<=0){
      notify("Aperte V para voltar à perspectiva superior.");game.sidePromptClock=2;
    }
    $("viewButton").textContent="V VOLTAR";
    $("viewTouchButton").textContent="V";
    if(wasGrounded&&!p.onGround&&p.vy>0)beep(110,0.03,"square",0.01);
  }

  function renderSideView() {
    const world=game.world,p=game.sidePlayer;
    const biome=world.biome,t=world.time;
    const sky=ctx.createLinearGradient(0,0,0,H);
    sky.addColorStop(0,biome.sky);sky.addColorStop(1,"#111525");
    ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    for(let i=0;i<22;i++){
      const x=(i*53+(world.visualSeed%67))%W,y=30+(i*71)%260;
      ctx.fillStyle="#ffffff22";ctx.fillRect(x,y,2+(i%3),2+(i%2));
    }
    for(let i=0;i<8;i++){
      const x=i*105-22;
      ctx.fillStyle=biome.wall2;ctx.fillRect(x,250-(i%3)*27,74,160);
      ctx.fillStyle=biome.wall;ctx.fillRect(x+8,260-(i%3)*27,58,150);
      ctx.fillStyle="#ffffff18";ctx.fillRect(x+14,270-(i%3)*27,8,22);
    }
    ctx.fillStyle="#ffffff12";ctx.fillRect(0,384,W,32);
    for(const platform of sidePlatforms()){
      ctx.fillStyle="#0008";ctx.fillRect(platform.x,platform.y+7,platform.w,platform.h);
      ctx.fillStyle=biome.wall;ctx.fillRect(platform.x,platform.y,platform.w,platform.h);
      ctx.fillStyle=biome.accent;ctx.fillRect(platform.x,platform.y,platform.w,4);
      ctx.fillStyle="#ffffff20";for(let x=platform.x+8;x<platform.x+platform.w-4;x+=18)ctx.fillRect(x,platform.y+7,3,3);
    }
    // Small, visible hazard strips make jumps matter without hiding the route.
    ctx.fillStyle="#ff7b9e";
    ctx.fillRect(330,374,25,6);ctx.fillRect(524,374,23,6);
    ctx.fillStyle="#ffb2c6";ctx.fillRect(334,373,4,3);ctx.fillRect(529,373,4,3);
    if(!game.sideKey){
      ctx.save();ctx.translate(666,126+Math.sin(t*4)*4);
      ctx.fillStyle="#9dfff1";ctx.globalAlpha=.2;ctx.fillRect(-17,-17,34,34);
      ctx.globalAlpha=1;ctx.fillStyle="#7ce7dd";ctx.fillRect(-5,-13,10,26);ctx.fillRect(-12,-5,24,10);
      ctx.fillStyle="#fff";ctx.fillRect(-2,-10,4,5);ctx.restore();
    }
    ctx.save();ctx.translate(728,350);
    ctx.strokeStyle=game.sideKey?"#85ffe7":"#67718d";ctx.lineWidth=4;
    ctx.globalAlpha=game.sideKey?.85:.4;ctx.beginPath();ctx.arc(0,0,17+Math.sin(t*5)*2,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle=game.sideKey?"#6ee8d6":"#5a6381";ctx.fillRect(-5,-9,10,18);ctx.restore();
    if(p)drawPixelCharacter(p.x,p.y,currentSkin().color,1,save.skin,false);
    ctx.fillStyle="#ffffffdc";ctx.font="bold 11px monospace";ctx.textAlign="left";
    ctx.fillText("PERSPECTIVA LATERAL · SALTE ENTRE PLATAFORMAS",14,20);
    ctx.fillStyle=game.sideKey?"#9dfff1":"#ffd878";ctx.fillText(game.sideKey?"CHAVE DIMENSIONAL: OK":"OBJETIVO: ALCANCE A CHAVE NO ALTO",14,38);
    ctx.fillStyle="#ffffff99";ctx.font="9px monospace";ctx.fillText("A/D OU ←/→: ANDAR   SPACE: PULAR   V: VOLTAR NO PORTAL",14,H-10);
    for(const part of game.particles){ctx.globalAlpha=Math.max(0,part.life/part.max);ctx.fillStyle=part.color;ctx.fillRect(part.x,part.y,part.size,part.size);}
    ctx.globalAlpha=1;
  }

  window.addEventListener("nada:challenge-open",()=>{
    game.challengeResume = game.active && !game.paused;
    if(game.challengeResume) game.paused = true;
  });
  window.addEventListener("nada:challenge-close",()=>{
    if(game.challengeResume && game.active) game.paused = false;
    game.challengeResume = false;
  });

  window.addEventListener("nada:challenge-complete",event=>{
    const detail=event.detail||{},required=gateTypeForLevel(game.level);
    if(detail.level!==game.level||detail.type!==required)return;
    if(!save.gates.includes(game.level))save.gates.push(game.level);
    persist();updateHud();
    game.challengeResume=false;
    $("challengeModal").hidden=true;
    window.dispatchEvent(new CustomEvent("nada:challenge-close"));
    showOverlay("gatecleared","ENIGMA VENCIDO.","O fiscal assinou o documento. O portal do setor foi liberado. Volte ao jogo e atravesse a saída.","CONTINUAR","CARIMBO OFICIAL","✓");
  });

  window.NadaGame = {
    getLevel:()=>game.level,
    getRequiredChallenge:()=>gateTypeForLevel(game.level),
    getView:()=>game.viewMode,
    getProgress:()=>({shards:game.collected,sideKey:game.sideKey,gateCleared:save.gates.includes(game.level)})
  };

  function renderLevelGrid() {
    const grid=$("levelGrid");
    grid.innerHTML="";
    for(let i=1;i<=100;i++) {
      const btn=document.createElement("button");
      btn.className="level-cell"+(i===game.level?" current":"");
      btn.textContent=String(i).padStart(2,"0");
      btn.disabled=i>save.unlocked;
      btn.title=i>save.unlocked?"Fase bloqueada":"Ir para a fase "+i;
      btn.addEventListener("click",()=>{
        $("levelModal").hidden=true;
        game.seed=randomSeed();
        if(!game.active){game.score=0;save.runs+=1;persist();}
        startLevel(i);
        notify("Você escolheu a fase "+i+". O destino foi avisado.");
      });
      grid.appendChild(btn);
    }
  }

  function renderShop() {
    const grid=$("shopGrid");
    grid.innerHTML="";
    for(const skin of skins) {
      const owned=save.owned.includes(skin.id);
      const selected=save.skin===skin.id;
      const item=document.createElement("div");
      item.className="shop-item";
      const swatch=document.createElement("div");swatch.className="shop-swatch";swatch.style.background=skin.color;
      const info=document.createElement("div");
      const name=document.createElement("b");name.textContent=skin.name;
      const detail=document.createElement("small");detail.textContent=skin.detail;
      info.append(name,detail);
      const button=document.createElement("button");
      button.textContent=selected?"EQUIPADO":owned?"EQUIPAR":skin.cost+" ◈";
      button.disabled=selected || (!owned && save.coins<skin.cost);
      button.addEventListener("click",()=>{
        if(!save.owned.includes(skin.id)) {
          if(save.coins<skin.cost)return;
          save.coins-=skin.cost;save.owned.push(skin.id);
        }
        save.skin=skin.id;persist();renderShop();
        notify("Visual equipado: "+skin.name+". Nenhuma vantagem suspeita detectada.");
        beep(680,0.08,"triangle",0.035);
      });
      item.append(swatch,info,button);
      grid.appendChild(item);
    }
    $("shopCoins").textContent=save.coins;
  }

  function openModal(id) {
    $(id).hidden=false;
    if(id==="levelModal")renderLevelGrid();
    if(id==="shopModal")renderShop();
  }

  function closeModals() {
    const challengeWasOpen = !$("challengeModal").hidden;
    for(const id of ["levelModal","shopModal","helpModal","challengeModal"])$(id).hidden=true;
    if(challengeWasOpen) window.dispatchEvent(new CustomEvent("nada:challenge-close"));
  }

  $("overlayAction").addEventListener("click",()=>{
    const mode=game.overlayMode;
    if(mode==="intro") beginGame();
    else if(mode==="victory") { save.lastLevel=1; beginGame(); }
    else if(mode==="pause") { hideOverlay(); $("pauseButton").textContent="Ⅱ PAUSAR"; }
    else if(mode==="levelwin") startLevel(Math.min(100,game.level+1));
    else if(mode==="gate") window.dispatchEvent(new CustomEvent("nada:open-challenges",{detail:{type:gateTypeForLevel(game.level),level:game.level}}));
    else if(mode==="gatecleared") { hideOverlay(); $("pauseButton").textContent="Ⅱ PAUSAR"; }
    else if(mode==="dead") { game.seed=randomSeed();game.score=0;startLevel(Math.min(game.level,save.unlocked)); }
  });
  $("pauseButton").addEventListener("click",pauseGame);
  $("restartButton").addEventListener("click",restartLevel);
  $("pulseButton").addEventListener("click",activatePulse);
  $("pulseTouchButton").addEventListener("click",activatePulse);
  $("levelsButton").addEventListener("click",()=>openModal("levelModal"));
  $("shopButton").addEventListener("click",()=>openModal("shopModal"));
  $("viewButton").addEventListener("click",togglePerspective);
  $("viewTouchButton").addEventListener("click",togglePerspective);
  $("jumpTouchButton").addEventListener("pointerdown",e=>{e.preventDefault();held.add("Space");e.currentTarget.setPointerCapture(e.pointerId);});
  ["pointerup","pointercancel","lostpointercapture"].forEach(type=>$("jumpTouchButton").addEventListener(type,()=>held.delete("Space")));
  $("helpButton").addEventListener("click",()=>openModal("helpModal"));
  $("soundButton").addEventListener("click",()=>{
    save.muted=!save.muted;persist();
    $("soundButton").textContent=save.muted?"♫̸":"♫";
    $("soundButton").title=save.muted?"Ativar som":"Desativar som";
    if(!save.muted)beep(600,0.08,"triangle",0.03);
  });
  $("recordsReset").addEventListener("click",()=>{
    if(!window.confirm("Zerar moedas, recordes e fases desbloqueadas? Esta ação não pode ser desfeita."))return;
    save={unlocked:1,coins:0,best:1,completed:0,runs:0,lastLevel:1,owned:["classic"],skin:"classic",score:0,muted:save.muted,gates:[]};
    game.score=0;persist();updateHud();renderShop();renderLevelGrid();
    notify("Registro apagado. A história começa de novo.");
  });
  document.querySelectorAll("[data-close]").forEach(btn=>btn.addEventListener("click",()=>$(btn.dataset.close).hidden=true));
  document.querySelectorAll(".modal-backdrop").forEach(backdrop=>backdrop.addEventListener("click",e=>{if(e.target===backdrop)backdrop.hidden=true;}));

  window.addEventListener("keydown",e=>{
    if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(e.code))e.preventDefault();
    if(e.code==="Escape") {
      if(!$("levelModal").hidden||!$("shopModal").hidden||!$("helpModal").hidden||!$("challengeModal").hidden)closeModals();
      else pauseGame();
      return;
    }
    if(e.code==="KeyR" && game.active){restartLevel();return;}
    if(e.code==="KeyV"){if(!e.repeat)togglePerspective();return;}
    if(e.code==="Space"){
      if(game.viewMode==="side")held.add(e.code);
      else if(!e.repeat)activatePulse();
      return;
    }
    if(e.code==="KeyM"){save.muted=!save.muted;persist();$("soundButton").textContent=save.muted?"♫̸":"♫";return;}
    held.add(e.code);
  });
  window.addEventListener("keyup",e=>held.delete(e.code));
  window.addEventListener("blur",()=>{held.clear();if(game.active&&!game.paused)pauseGame();});
  document.querySelectorAll("[data-dir]").forEach(btn=>{
    const mapping={up:"ArrowUp",down:"ArrowDown",left:"ArrowLeft",right:"ArrowRight"};
    const code=mapping[btn.dataset.dir];
    btn.addEventListener("pointerdown",e=>{e.preventDefault();held.add(code);btn.setPointerCapture(e.pointerId);});
    const release=()=>held.delete(code);
    btn.addEventListener("pointerup",release);btn.addEventListener("pointercancel",release);btn.addEventListener("lostpointercapture",release);
  });
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden&&game.active&&!game.paused)pauseGame();
  });

  $("soundButton").textContent=save.muted?"♫̸":"♫";
  updateRecords();
  game.seed=randomSeed();
  render();
  showOverlay("intro","A realidade pediu demissão.","Colete os 3 fragmentos, encontre o portal e tente não discutir com os objetos. São 100 fases, 10 biomas e uma quantidade preocupante de pombos.","COMEÇAR O CAOS","APRESENTA","?");
  animationId=requestAnimationFrame(loop);
  window.addEventListener("beforeunload",()=>cancelAnimationFrame(animationId));
})();