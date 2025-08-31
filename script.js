
(() => {
  const WIN_LINES = [
    [0,1,2],[3,4,5],[6,7,8], 
    [0,3,6],[1,4,7],[2,5,8], 
    [0,4,8],[2,4,6]         
  ];

  const msg = document.getElementById('msg');
  const boardEl = document.querySelector('.board');
  const cells = [...document.querySelectorAll('.cell')];
  const modeToggle = document.getElementById('mode');
  const restartBtn = document.getElementById('restart');

  let board, turn, vsAI, gameOver;

  function init(){
    board = Array(9).fill(null);
    turn = 'X'; 
    vsAI = modeToggle.checked;
    gameOver = false;
    cells.forEach(c => { c.textContent = ''; c.dataset.v = ''; c.disabled = false; });
    renderMsg(`${turn} to move`);
  }

  function renderMsg(text){ msg.textContent = text; }

  function winner(b){
    for (const [a,b2,c] of WIN_LINES){
      if (b[a] && b[a] === b[b2] && b[a] === b[c]) return b[a];
    }
    if (b.every(Boolean)) return 'draw';
    return null;
  }

  function move(i, mark){
    if (board[i] || gameOver) return false;
    board[i] = mark;
    const cell = cells[i];
    cell.textContent = mark;
    cell.dataset.v = mark;
    return true;
  }
  const memo = new Map();
  function key(b){ return b.map(v => v ?? '-').join(''); }

  function minimax(b, player){
    const k = key(b) + player;
    if (memo.has(k)) return memo.get(k);

    const res = winner(b);
    if (res === 'X') return { score: 1 };
    if (res === 'O') return { score: -1 };
    if (res === 'draw') return { score: 0 };

    const isMax = (player === 'X');
    let best = { score: isMax ? -Infinity : Infinity, idx: null };

    for (let i=0;i<9;i++){
      if (b[i]) continue;
      b[i] = player;
      const next = minimax(b, player === 'X' ? 'O' : 'X');
      b[i] = null;
      const score = next.score;
      if (isMax ? score > best.score : score < best.score){
        best = { score, idx: i };
      }
    }
    memo.set(k, best);
    return best;
  }

  function aiTurn(){
    const best = minimax([...board], 'O'); 
    const i = best.idx ?? board.findIndex(v => !v);
    move(i, 'O');
    afterMove();
  }

  function afterMove(){
    const res = winner(board);
    if (res){
      gameOver = true;
      cells.forEach(c => c.disabled = true);
      if (res === 'draw') renderMsg('Draw!');
      else renderMsg(`${res} wins!`);
      return;
    }
    turn = turn === 'X' ? 'O' : 'X';
    renderMsg(`${turn} to move`);
    if (vsAI && turn === 'O') {
      setTimeout(aiTurn, 180);
    }
  }

  boardEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.cell');
    if (!btn) return;
    const i = Number(btn.dataset.i);
    if (!move(i, turn)) return;
    afterMove();
  });

  modeToggle.addEventListener('change', () => {
    vsAI = modeToggle.checked;
    init();
  });
  restartBtn.addEventListener('click', init);

  init();
})();
