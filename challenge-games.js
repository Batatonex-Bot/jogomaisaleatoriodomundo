(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const ENGINE_BASE = "https://cdn.jsdelivr.net/npm/stockfish@19.0.1/bin/";
  const ENGINE_FILE = "stockfish-19-lite-single.js";
  const PIECES = {w:{k:"♔",q:"♕",r:"♖",b:"♗",n:"♘",p:"♙"},b:{k:"♚",q:"♛",r:"♜",b:"♝",n:"♞",p:"♟"}};
  const state = {
    activeTab:"chess",requiredType:null,requiredLevel:0,Chess:null,chess:null,chessSelected:null,chessTargets:[],
    engine:null,engineReady:false,engineLoading:false,engineThinking:false,engineIgnoreNextBestmove:false,engineLines:new Map(),chessPlies:0,chessHistory:[],
    checkers:null,cube:null,cubeHistory:[]
  };

  function dispatchWin(type) {
    const detail={type,level:state.requiredLevel || window.NadaGame?.getLevel?.() || 1};
    window.dispatchEvent(new CustomEvent("nada:challenge-complete",{detail}));
    if(state.requiredType===type&&state.requiredLevel===detail.level)$("challengeGateLabel").textContent="ENIGMA VENCIDO. O portal recebeu a notícia e está fingindo surpresa.";
  }
  function openChallenges(type,level) {
    const currentLevel=level||window.NadaGame?.getLevel?.()||1;
    state.requiredLevel=currentLevel;
    state.requiredType=type||window.NadaGame?.getRequiredChallenge?.()||null;
    const names={chess:"Xadrez",checkers:"Damas",cube:"Cubo mágico"};
    $("challengeGateLabel").textContent=state.requiredType
      ?"FASE "+state.requiredLevel+" · PARA LIBERAR O PORTAL, VENÇA: "+(names[state.requiredType]||state.requiredType.toUpperCase())+"."
      :"Escolha um desafio. O pombo está julgando suas decisões.";
    $("challengeModal").hidden=false;
    window.dispatchEvent(new CustomEvent("nada:challenge-open",{detail:{type:state.requiredType,level:state.requiredLevel}}));
    switchTab(type||state.activeTab);
  }
  function switchTab(tab) {
    state.activeTab=tab;
    document.querySelectorAll("[data-challenge-tab]").forEach(btn=>btn.classList.toggle("active",btn.dataset.challengeTab===tab));
    ["chess","checkers","cube"].forEach(name=>$(name+"Panel").hidden=name!==tab);
    if(tab==="chess"){if(!state.chess)newChessGame();if(!state.engineReady&&!state.engineLoading)loadEngine();}
    if(tab==="checkers"&&!state.checkers)newCheckersGame();
    if(tab==="cube"&&!state.cube)newCubeGame();
  }
  $("challengeButton")?.addEventListener("click",()=>openChallenges());
  function closeChallengeModal(){
    if($("challengeModal").hidden)return;
    $("challengeModal").hidden=true;
    window.dispatchEvent(new CustomEvent("nada:challenge-close"));
  }
  $("closeChallenge")?.addEventListener("click",closeChallengeModal);
  $("challengeModal")?.addEventListener("click",e=>{if(e.target===$("challengeModal"))closeChallengeModal();});
  document.querySelectorAll("[data-challenge-tab]").forEach(btn=>btn.addEventListener("click",()=>switchTab(btn.dataset.challengeTab)));
  window.addEventListener("nada:open-challenges",e=>openChallenges(e.detail?.type,e.detail?.level));

  // XADREZ: chess.js validates every move; Stockfish supplies the strong opponent.
  async function loadChessRules() {
    if(state.Chess)return state.Chess;
    $("chessStatus").textContent="Baixando as regras completas do xadrez...";
    const lib=await import("https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm");
    state.Chess=lib.Chess;
    return state.Chess;
  }
  function createEngineWorker() {
    const bootstrap =
      "self.Module = self.Module || {};" +
      "self.Module.locateFile = function(path){return new URL(path,"+JSON.stringify(ENGINE_BASE)+").href;};" +
      "importScripts("+JSON.stringify(ENGINE_BASE+ENGINE_FILE)+");";
    const blob=new Blob([bootstrap],{type:"text/javascript"});
    const url=URL.createObjectURL(blob);
    const worker=new Worker(url);
    worker._bootstrapUrl=url;
    return worker;
  }
  function loadEngine() {
    if(state.engineLoading||state.engineReady)return;
    state.engineLoading=true;
    $("engineLevel").textContent="STOCKFISH 19 · CARREGANDO";
    $("chessStatus").textContent="Carregando Stockfish 19 Lite. O motor está aquecendo os neurônios.";
    try {
      state.engine=createEngineWorker();
      state.engine.onmessage=event=>handleEngineLine(String(event.data||""));
      state.engine.onerror=()=>{
        state.engineLoading=false;state.engineThinking=false;
        $("engineLevel").textContent="MOTOR INDISPONÍVEL";
        $("chessStatus").textContent="O motor remoto não carregou. Verifique a conexão e tente novamente.";
        $("chessCommentary").textContent="“Eu poderia pensar sozinho, mas hoje não trouxe meu cérebro reserva.”";
        renderChess();
      };
      state.engine.postMessage("uci");
      state.engine._timeout=setTimeout(()=>{
        if(!state.engineReady){$("engineLevel").textContent="MOTOR DEMORANDO";$("chessStatus").textContent="O motor está demorando para baixar. A partida começará quando estiver pronto.";}
      },15000);
    } catch(error) {
      state.engineLoading=false;
      $("engineLevel").textContent="MOTOR INDISPONÍVEL";
      $("chessStatus").textContent="Não foi possível iniciar o motor neste navegador.";
    }
  }
  function handleEngineLine(line) {
    if(line==="uciok") {
      state.engine.postMessage("setoption name Threads value 1");
      state.engine.postMessage("setoption name Hash value 32");
      state.engine.postMessage("setoption name MultiPV value 3");
      state.engine.postMessage("isready");return;
    }
    if(line==="readyok") {
      state.engineReady=true;state.engineLoading=false;clearTimeout(state.engine?._timeout);
      $("engineLevel").textContent="STOCKFISH 19 LITE · FORTE";
      $("chessStatus").textContent="Motor pronto. Você joga de brancas. Boa sorte, por motivos estatísticos.";
      if(state.chess&&state.chess.turn()==="b"&&state.engineThinking)requestEngineMove();
      return;
    }
    if(line.startsWith("info ")) {
      const depth=Number((line.match(/\bdepth (\d+)/)||[])[1]||0);
      const multipv=Number((line.match(/\bmultipv (\d+)/)||[])[1]||1);
      const pv=(line.match(/\bpv ([a-h][1-8][a-h][1-8][qrbn]?)/)||[])[1];
      const cp=(line.match(/\bscore cp (-?\d+)/)||[])[1];
      const mate=(line.match(/\bscore mate (-?\d+)/)||[])[1];
      if(pv&&depth>=8){const old=state.engineLines.get(multipv);if(!old||depth>=old.depth)state.engineLines.set(multipv,{depth,pv,cp:cp?Number(cp):null,mate:mate?Number(mate):null});}
      return;
    }
    if(line.startsWith("bestmove ")) {
      if(state.engineIgnoreNextBestmove){state.engineIgnoreNextBestmove=false;state.engineThinking=false;state.engineLines.clear();renderChess();return;}
      const best=(line.split(/\s+/)[1]||"");
      if(!best||best==="(none)"){finishChessIfNeeded();state.engineThinking=false;return;}
      let chosen=best,deliberate=false;
      const bestLine=state.engineLines.get(1);
      const weaker=state.engineLines.get(Math.random()<0.5?2:3);
      if(weaker&&weaker.pv!==best&&state.chessPlies>0&&Math.random()<0.24){chosen=weaker.pv;deliberate=true;}
      const from=chosen.slice(0,2),to=chosen.slice(2,4),promotion=chosen[4];
      try {
        const move=state.chess.move({from,to,promotion:promotion||"q"});
        if(move) {
          state.chessPlies++;state.chessHistory.push("Motor: "+move.san);
          $("chessCommentary").textContent=deliberate
            ?"“Erro proposital confessado: eu tinha "+(bestLine?.pv||best)+" e escolhi "+chosen+". Sim, eu acabei de admitir.”"
            :engineCommentary(move);
        }
      } catch(_) {$("chessCommentary").textContent="“Meu movimento foi rejeitado. O árbitro claramente é um abacaxi.”";}
      state.engineThinking=false;state.engineLines.clear();renderChess();finishChessIfNeeded();
    }
  }
  function engineCommentary(move) {
    const phrases=[
      "Seu rei está numa situação administrativa delicada.",
      "Eu calculei isso antes de você aprender a mover o cavalo.",
      "Uma jogada limpa. Quase fiquei impressionado.",
      "Não é pessoal. É apenas geometria com consequências.",
      "Seu bispo pediu transferência para outro tabuleiro.",
      "Esse lance foi aprovado por 4 de 5 pombos.",
      "Estou jogando em velocidade reduzida para não assustar os peões."
    ];
    return "“"+move.san+". "+phrases[Math.floor(Math.random()*phrases.length)]+"”";
  }
  function newChessGame() {
    if(!state.Chess){loadChessRules().then(()=>newChessGame()).catch(()=>{$("chessStatus").textContent="Não foi possível carregar as regras do xadrez. Verifique sua conexão.";});return;}
    const stopPending=!!(state.engineReady&&state.engineThinking);
    if(stopPending){state.engineIgnoreNextBestmove=true;state.engine.postMessage("stop");}
    state.chess=new state.Chess();state.chessSelected=null;state.chessTargets=[];state.chessPlies=0;state.chessHistory=[];state.engineThinking=stopPending;state.engineLines.clear();
    $("chessCommentary").textContent="“Você tem brancas. Eu tenho um motor que ocupa mais neurônios que o seu pombo.”";
    $("chessStatus").textContent=state.engineReady?"Partida iniciada. Sua vez.":"Partida preparada. Aguardando Stockfish.";
    if(state.engineReady)state.engine.postMessage("ucinewgame");
    renderChess();$("chessTurn").textContent="SUA VEZ · BRANCAS";
    if(state.engineReady)$("engineLevel").textContent="STOCKFISH 19 LITE · PROFUNDIDADE 13";
  }
  function renderChess() {
    if(!state.chess)return;
    const board=$("chessBoard");board.innerHTML="";
    const rows=state.chess.board();
    for(let r=0;r<8;r++)for(let c=0;c<8;c++){
      const square="abcdefgh"[c]+(8-r),piece=rows[r][c],btn=document.createElement("button");
      btn.className="board-square "+((r+c)%2?"dark":"light");
      if(state.chessSelected===square)btn.classList.add("selected");
      if(state.chessTargets.includes(square))btn.classList.add(piece?"capture-target":"target");
      btn.setAttribute("aria-label",square+(piece?", "+piece.color+" "+piece.type:""));
      if(piece){const span=document.createElement("span");span.className="chess-piece "+(piece.color==="w"?"white":"black");span.textContent=PIECES[piece.color][piece.type];btn.appendChild(span);}
      if(c===0){const coord=document.createElement("span");coord.className="board-coord";coord.textContent=8-r;btn.appendChild(coord);}
      btn.addEventListener("click",()=>clickChess(square));board.appendChild(btn);
    }
    const moves=state.chess.history();
    $("chessMoves").textContent=moves.length?moves.map((m,i)=>(i%2===0?Math.floor(i/2)+1+". ":"")+m).join("  "):"Nenhum movimento ainda.";
    $("chessTurn").textContent=state.chess.isGameOver()?"PARTIDA ENCERRADA":state.chess.turn()==="w"?"SUA VEZ · BRANCAS":"MOTOR PENSANDO · PRETAS";
    $("chessUndo").disabled=!moves.length||state.engineThinking;
  }
  function clickChess(square) {
    if(!state.chess||state.chess.isGameOver()||state.engineThinking||state.chess.turn()!=="w")return;
    const board=state.chess.board(),r=8-Number(square[1]),c="abcdefgh".indexOf(square[0]),piece=board[r][c];
    if(state.chessSelected&&state.chessTargets.includes(square)) {
      try {
        const result=state.chess.move({from:state.chessSelected,to:square,promotion:"q"});
        state.chessSelected=null;state.chessTargets=[];state.chessPlies++;state.chessHistory.push("Você: "+result.san);
        $("chessCommentary").textContent="“Registrado. Vou fingir que esse movimento me surpreendeu.”";
        renderChess();finishChessIfNeeded();if(!state.chess.isGameOver())requestEngineMove();return;
      }catch(_){}
    }
    if(piece&&piece.color==="w"){state.chessSelected=square;state.chessTargets=state.chess.moves({square,verbose:true}).map(m=>m.to);}
    else{state.chessSelected=null;state.chessTargets=[];}
    renderChess();
  }
  function requestEngineMove() {
    if(!state.chess||state.chess.isGameOver())return;
    if(!state.engineReady){state.engineThinking=true;$("chessStatus").textContent="Seu lance foi registrado. Stockfish ainda está carregando; a resposta vem assim que o motor estiver pronto.";renderChess();return;}
    state.engineThinking=true;state.engineLines.clear();renderChess();
    $("chessStatus").textContent="Stockfish está calculando. Não cutuque o cérebro do pombo.";
    $("chessTurn").textContent="MOTOR PENSANDO · PRETAS";
    state.engine.postMessage("position fen "+state.chess.fen());
    state.engine.postMessage("go depth 13");
  }
  function finishChessIfNeeded() {
    if(!state.chess||!state.chess.isGameOver())return;
    state.engineThinking=false;
    if(state.chess.isCheckmate()) {
      if(state.chess.turn()==="b") {
        $("chessStatus").textContent="XEQUE-MATE. Você venceu o motor.";
        $("chessCommentary").textContent="“Eu perdi. Não foi a posição, foi a cadeira. E talvez minha avaliação. Tá, você jogou bem.”";
        dispatchWin("chess");
      } else {
        $("chessStatus").textContent="XEQUE-MATE. O motor venceu.";
        $("chessCommentary").textContent="“XEQUE-MATE. Você deixou seu rei sem saída. Eu até considerei jogar com uma mão, mas não tenho mãos.”";
      }
    } else {
      $("chessStatus").textContent="Empate. O portal exige uma vitória, não um acordo diplomático.";
      $("chessCommentary").textContent="“Empate? Eu queria uma vitória. Vou registrar como uma falha da burocracia.”";
    }
    renderChess();
  }
  $("chessNew").addEventListener("click",newChessGame);
  $("chessUndo").addEventListener("click",()=>{
    if(!state.chess||!state.chess.history().length||state.engineThinking)return;
    state.chess.undo();if(state.chess.turn()==="b")state.chess.undo();
    state.chessSelected=null;state.chessTargets=[];renderChess();$("chessStatus").textContent="Último turno desfeito.";
  });

  // DAMAS: captures are mandatory, kings fly along diagonals, and multiple jumps are supported.
  function cloneCheckersBoard(board){return board.map(row=>row.slice());}
  function inBoard(r,c){return r>=0&&r<8&&c>=0&&c<8;}
  function checkerCapturesFrom(board,r,c,side) {
    const piece=board[r][c],moves=[];
    if(!piece||Math.sign(piece)!==side)return moves;
    const king=Math.abs(piece)===2;
    for(const [dr,dc] of [[-1,-1],[-1,1],[1,-1],[1,1]]) {
      if(!king) {
        const mr=r+dr,mc=c+dc,tr=r+2*dr,tc=c+2*dc;
        if(inBoard(tr,tc)&&board[mr][mc]&&Math.sign(board[mr][mc])===-side&&!board[tr][tc])moves.push({from:[r,c],to:[tr,tc],capture:[mr,mc]});
      } else {
        let nr=r+dr,nc=c+dc;
        while(inBoard(nr,nc)&&!board[nr][nc]){nr+=dr;nc+=dc;}
        if(!inBoard(nr,nc)||Math.sign(board[nr][nc])===side)continue;
        const captured=[nr,nc];nr+=dr;nc+=dc;
        while(inBoard(nr,nc)&&!board[nr][nc]){moves.push({from:[r,c],to:[nr,nc],capture:captured});nr+=dr;nc+=dc;}
      }
    }
    return moves;
  }
  function checkerMoves(board,side,forcedFrom=null) {
    const captures=[];
    for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(board[r][c]&&Math.sign(board[r][c])===side&&(!forcedFrom||forcedFrom[0]===r&&forcedFrom[1]===c))captures.push(...checkerCapturesFrom(board,r,c,side));
    if(captures.length)return captures;
    if(forcedFrom)return [];
    const quiet=[];
    for(let r=0;r<8;r++)for(let c=0;c<8;c++) {
      const p=board[r][c];if(!p||Math.sign(p)!==side)continue;
      const dirs=Math.abs(p)===2?[[-1,-1],[-1,1],[1,-1],[1,1]]:[[side===1?-1:1,-1],[side===1?-1:1,1]];
      for(const [dr,dc] of dirs){let nr=r+dr,nc=c+dc;while(inBoard(nr,nc)&&!board[nr][nc]){quiet.push({from:[r,c],to:[nr,nc],capture:null});if(Math.abs(p)!==2)break;nr+=dr;nc+=dc;}}
    }
    return quiet;
  }
  function applyChecker(board,move,side) {
    const next=cloneCheckersBoard(board),[r,c]=move.from,[tr,tc]=move.to;
    let piece=next[r][c];next[r][c]=0;
    if(move.capture)next[move.capture[0]][move.capture[1]]=0;
    const promoted=(side===1&&tr===0||side===-1&&tr===7)&&Math.abs(piece)===1;
    if(promoted)piece=side*2;
    next[tr][tc]=piece;
    const forced=move.capture&&!promoted&&checkerCapturesFrom(next,tr,tc,side).length?[tr,tc]:null;
    return {board:next,turn:forced?side:-side,forced};
  }
  function evalCheckers(board) {
    let score=0;
    for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=board[r][c];if(!p)continue;const sign=Math.sign(p),king=Math.abs(p)===2;score+=sign*(king?300:100);if(!king)score+=sign*(7-r)*3;if(c===0||c===7)score+=sign*3;}
    return score;
  }
  function minimaxCheckers(board,side,depth,alpha,beta,forced=null) {
    const moves=checkerMoves(board,side,forced);
    if(depth===0)return evalCheckers(board);
    if(!moves.length)return side===1?-10000:10000;
    if(side===-1){let best=Infinity;for(const m of moves){const n=applyChecker(board,m,side),v=minimaxCheckers(n.board,n.turn,depth-1,alpha,beta,n.forced);best=Math.min(best,v);beta=Math.min(beta,best);if(beta<=alpha)break;}return best;}
    let best=-Infinity;for(const m of moves){const n=applyChecker(board,m,side),v=minimaxCheckers(n.board,n.turn,depth-1,alpha,beta,n.forced);best=Math.max(best,v);alpha=Math.max(alpha,best);if(beta<=alpha)break;}return best;
  }
  function newCheckersBoard() {
    const board=Array.from({length:8},()=>Array(8).fill(0));
    for(let r=0;r<3;r++)for(let c=0;c<8;c++)if((r+c)%2===1)board[r][c]=-1;
    for(let r=5;r<8;r++)for(let c=0;c<8;c++)if((r+c)%2===1)board[r][c]=1;
    return board;
  }
  function newCheckersGame() {
    state.checkers={board:newCheckersBoard(),turn:1,selected:null,targets:[],forced:null,over:false,history:[],thinking:false};
    $("checkersCommentary").textContent="“Eu conto até três. Depois, conto suas peças.”";
    $("checkersStatus").textContent="Sua vez. Capturas são obrigatórias.";renderCheckers();
  }
  function renderCheckers() {
    const g=state.checkers;if(!g)return;
    const el=$("checkersBoard");el.innerHTML="";
    for(let r=0;r<8;r++)for(let c=0;c<8;c++) {
      const square=document.createElement("button");square.className="board-square "+((r+c)%2?"dark":"light");
      const piece=g.board[r][c];
      if(g.selected&&g.selected[0]===r&&g.selected[1]===c)square.classList.add("selected");
      if(g.targets.some(m=>m.to[0]===r&&m.to[1]===c))square.classList.add(g.board[r][c]?"capture-target":"target");
      if(piece){const disc=document.createElement("span");disc.className="checker-piece "+(piece>0?"white":"black")+(Math.abs(piece)===2?" king":"");square.appendChild(disc);}
      square.addEventListener("click",()=>clickCheckers(r,c));el.appendChild(square);
    }
    $("checkersTurn").textContent=g.over?"JOGO ENCERRADO":g.turn===1?"SUA VEZ · CLARAS":"RIVAL · ESCURAS";
    $("checkersUndo").disabled=!g.history.length||g.thinking;
  }
  function clickCheckers(r,c) {
    const g=state.checkers;if(!g||g.over||g.turn!==1||g.thinking)return;
    const target=g.targets.find(m=>m.to[0]===r&&m.to[1]===c);
    if(target){makeCheckersMove(target);return;}
    if(g.board[r][c]&&g.board[r][c]>0){g.selected=[r,c];g.targets=checkerMoves(g.board,1,g.forced).filter(m=>m.from[0]===r&&m.from[1]===c);}
    else{g.selected=null;g.targets=[];}
    renderCheckers();
  }
  function makeCheckersMove(move) {
    const g=state.checkers,prev={board:cloneCheckersBoard(g.board),turn:g.turn,forced:g.forced};
    g.history.push(prev);
    const next=applyChecker(g.board,move,g.turn);g.board=next.board;g.turn=next.turn;g.forced=next.forced;g.selected=null;g.targets=[];
    const black=g.board.flat().filter(x=>x<0).length,white=g.board.flat().filter(x=>x>0).length;
    if(!black||!checkerMoves(g.board,-1).length){
      g.over=true;$("checkersStatus").textContent="VOCÊ VENCEU AS DAMAS.";
      $("checkersCommentary").textContent="“Impossível. Você derrubou minhas peças e minha autoestima. O portal está aberto.”";
      renderCheckers();dispatchWin("checkers");return;
    }
    if(!white||!checkerMoves(g.board,1).length&&g.turn===1){
      g.over=true;$("checkersStatus").textContent="O RIVAL VENCEU.";
      $("checkersCommentary").textContent="“Foi uma partida bonita. Para mim. Você perdeu. Acontece nas melhores famílias de pedrinhas.”";
      renderCheckers();return;
    }
    renderCheckers();
    if(g.turn===-1)setTimeout(checkerAiMove,260);
    else if(g.forced){$("checkersStatus").textContent="Continue a captura com a mesma peça.";$("checkersCommentary").textContent="“Você ainda não terminou. A diagonal está cobrando.”";}
    else $("checkersStatus").textContent="Sua vez. A captura é obrigatória quando existir.";
  }
  function checkerAiMove() {
    const g=state.checkers;if(!g||g.over||g.turn!==-1)return;
    g.thinking=true;let moves=checkerMoves(g.board,-1,g.forced);
    if(!moves.length){g.over=true;$("checkersStatus").textContent="VOCÊ VENCEU.";renderCheckers();dispatchWin("checkers");return;}
    let best=moves[0],bestScore=Infinity;
    for(const m of moves){const n=applyChecker(g.board,m,-1),v=minimaxCheckers(n.board,n.turn,4,-Infinity,Infinity,n.forced);if(v<bestScore){bestScore=v;best=m;}}
    g.thinking=false;
    $("checkersCommentary").textContent="“Movimento calculado. "+(best.capture?"Uma captura a menos para você.":"A geometria está do meu lado.")+"”";
    makeCheckersMove(best);
  }
  $("checkersNew").addEventListener("click",newCheckersGame);
  $("checkersUndo").addEventListener("click",()=>{
    const g=state.checkers;if(!g||!g.history.length||g.thinking)return;
    let prev=g.history.pop();g.board=prev.board;g.turn=prev.turn;g.forced=prev.forced;g.over=false;g.selected=null;g.targets=[];
    if(g.turn===-1&&g.history.length){prev=g.history.pop();g.board=prev.board;g.turn=prev.turn;g.forced=prev.forced;}
    $("checkersStatus").textContent="Último turno desfeito.";renderCheckers();
  });

  // CUBO MÁGICO: every sticker is a 3D coordinate and real face turns permute the stickers.
  const FACE_INFO={
    U:{n:[0,1,0],pos:(r,c)=>[c-1,1,1-r]},
    D:{n:[0,-1,0],pos:(r,c)=>[c-1,-1,r-1]},
    F:{n:[0,0,1],pos:(r,c)=>[c-1,1-r,1]},
    B:{n:[0,0,-1],pos:(r,c)=>[1-c,1-r,-1]},
    R:{n:[1,0,0],pos:(r,c)=>[1,1-r,1-c]},
    L:{n:[-1,0,0],pos:(r,c)=>[-1,1-r,c-1]}
  };
  const FACE_COLORS={U:"#f4f3eb",D:"#f1d74e",F:"#36c887",B:"#3988e8",R:"#e85b50",L:"#f29a47"};
  function solvedCube() {
    const stickers=[];
    for(const face of Object.keys(FACE_INFO)){const info=FACE_INFO[face];for(let r=0;r<3;r++)for(let c=0;c<3;c++)stickers.push({p:info.pos(r,c),n:info.n.slice(),color:FACE_COLORS[face]});}
    return stickers;
  }
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  function turnVector(v,n,dir) {
    const cr=cross(n,v),d=dot(n,v);
    return dir===1?[-cr[0]+n[0]*d,-cr[1]+n[1]*d,-cr[2]+n[2]*d]:[cr[0]+n[0]*d,cr[1]+n[1]*d,cr[2]+n[2]*d];
  }
  function rotateCube(cube,move) {
    const n=FACE_INFO[move[0]].n,dir=move.endsWith("'")?-1:1;
    for(const sticker of cube)if(dot(sticker.p,n)===1){sticker.p=turnVector(sticker.p,n,dir);sticker.n=turnVector(sticker.n,n,dir);}
  }
  function cubeFaces(cube) {
    const out={};for(const face of Object.keys(FACE_INFO))out[face]=Array(9).fill("#000");
    for(const s of cube){
      let r=0,c=0;
      if(s.n[1]===1){r=1-s.p[2];c=s.p[0]+1;out.U[r*3+c]=s.color;}
      else if(s.n[1]===-1){r=s.p[2]+1;c=s.p[0]+1;out.D[r*3+c]=s.color;}
      else if(s.n[2]===1){r=1-s.p[1];c=s.p[0]+1;out.F[r*3+c]=s.color;}
      else if(s.n[2]===-1){r=1-s.p[1];c=1-s.p[0];out.B[r*3+c]=s.color;}
      else if(s.n[0]===1){r=1-s.p[1];c=1-s.p[2];out.R[r*3+c]=s.color;}
      else if(s.n[0]===-1){r=1-s.p[1];c=s.p[2]+1;out.L[r*3+c]=s.color;}
    }
    return out;
  }
  function cubeSolved(cube){return Object.values(cubeFaces(cube)).every(arr=>arr.every(x=>x===arr[0]));}
  function inverseMove(move){return move.endsWith("'")?move[0]:move[0]+"'";}
  function renderCube() {
    const faces=cubeFaces(state.cube),net=$("cubeNet");net.innerHTML="";
    for(const face of ["U","L","F","R","B","D"]){
      const box=document.createElement("div");box.className="cube-face";box.dataset.face=face;
      for(const color of faces[face]){const sticker=document.createElement("span");sticker.className="cube-sticker";sticker.style.background=color;box.appendChild(sticker);}
      net.appendChild(box);
    }
    $("cubeStatus").textContent=cubeSolved(state.cube)?"CUBO RESOLVIDO. O UNIVERSO ESTÁ EM PAZ.":"Movimentos: "+state.cubeHistory.length+" · Faces com cores misturadas: "+Object.values(faces).filter(arr=>!arr.every(x=>x===arr[0])).length+"/6.";
  }
  function cubeMove(move,fromHint=false) {
    if(!state.cube)return;rotateCube(state.cube,move);
    if(fromHint)state.cubeHistory.pop();else state.cubeHistory.push(move);
    renderCube();
    if(cubeSolved(state.cube)){$("cubeHint").textContent="“Você resolveu. Eu não sei se devo comemorar ou pedir demissão.”";$("cubeStatus").textContent="CUBO RESOLVIDO. ENIGMA VENCIDO.";dispatchWin("cube");}
    else $("cubeHint").textContent=fromHint?"Dica aplicada: "+move+". O próximo passo é menos misterioso.":"O cubo girou. A geladeira continua imóvel.";
  }
  function newCubeGame() {
    state.cube=solvedCube();state.cubeHistory=[];
    const faces=["U","D","L","R","F","B"];let previous="";
    for(let i=0;i<19;i++){let face=faces[Math.floor(Math.random()*faces.length)];while(face===previous)face=faces[Math.floor(Math.random()*faces.length)];previous=face;const move=face+(Math.random()<0.5?"'":"");rotateCube(state.cube,move);state.cubeHistory.push(move);}
    $("cubeHint").textContent="“Eu embaralhei 19 vezes. Minha mão está cansada. Não tenho mão.”";
    $("cubeStatus").textContent="Cubo embaralhado. Boa sorte, quadradinho.";renderCube();
  }
  $("cubeMoves").addEventListener("click",e=>{const btn=e.target.closest("[data-cube-move]");if(btn)cubeMove(btn.dataset.cubeMove);});
  $("cubeScramble").addEventListener("click",newCubeGame);
  $("cubeReset").addEventListener("click",()=>{state.cube=solvedCube();state.cubeHistory=[];renderCube();$("cubeHint").textContent="Cubo restaurado. O caos foi temporariamente cancelado.";});
  $("cubeHintButton").addEventListener("click",()=>{if(!state.cubeHistory.length)return;cubeMove(inverseMove(state.cubeHistory[state.cubeHistory.length-1]),true);});

})();