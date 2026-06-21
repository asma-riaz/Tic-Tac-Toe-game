const boardEl = document.getElementById('board');
const statusText = document.getElementById('statusText');
const restartBtn = document.getElementById('restartBtn');
const soundToggleBtn = document.getElementById('soundToggle');
const soundCheckbox = document.getElementById('soundCheckbox');
const select = document.getElementById('difficultySelect');
const trigger = select.querySelector('.select-trigger');
const optionsList = select.querySelector('.select-options');
const label = select.querySelector('.selected-label');

const scorePlayerEl = document.getElementById('scorePlayer');
const scoreComputerEl = document.getElementById('scoreComputer');
const scoreDrawEl = document.getElementById('scoreDraw');

const clickSound = document.getElementById('clickSound');
const winSound = document.getElementById('winSound');
const loseSound = document.getElementById('loseSound');

let currentDifficulty = 'smart';

const initiallySelected = optionsList.querySelector('.option.selected') || optionsList.querySelector('.option');
if (initiallySelected) {
  currentDifficulty = initiallySelected.dataset.value;
  label.textContent = initiallySelected.textContent;
}

trigger.setAttribute('aria-haspopup', 'listbox');
trigger.setAttribute('aria-expanded', 'false');
optionsList.setAttribute('role', 'listbox');
optionsList.querySelectorAll('.option').forEach(opt => {
  opt.setAttribute('role', 'option');
  opt.setAttribute('aria-selected', opt.classList.contains('selected') ? 'true' : 'false');
  opt.tabIndex = 0;
});

function openOptions(){
  optionsList.classList.add('open');
  trigger.setAttribute('aria-expanded', 'true');
}
function closeOptions(){
  optionsList.classList.remove('open');
  trigger.setAttribute('aria-expanded', 'false');
}

trigger.addEventListener('click', () => {
  optionsList.classList.contains('open') ? closeOptions() : openOptions();
});

function selectOption(opt){
  currentDifficulty = opt.dataset.value;
  label.textContent = opt.textContent;
  optionsList.querySelectorAll('.option').forEach(o => {
    o.classList.remove('selected');
    o.setAttribute('aria-selected', 'false');
  });
  opt.classList.add('selected');
  opt.setAttribute('aria-selected', 'true');
  closeOptions();
}

optionsList.querySelectorAll('.option').forEach(opt => {
  opt.addEventListener('click', () => selectOption(opt));
  opt.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectOption(opt);
    }
  });
});

document.addEventListener('click', (e) => {
  if (!select.contains(e.target)) closeOptions();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeOptions();
});

/* -- Game state -- */
let cells = Array(9).fill('');
let gameOver = false;

const LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

const STORAGE_KEYS = {
  player: 'ttt_player_neon',
  computer: 'ttt_computer_neon',
  draw: 'ttt_draw_neon',
  sound: 'ttt_sound_neon'
};

let scores = {
  player: Number(localStorage.getItem(STORAGE_KEYS.player) || 0),
  computer: Number(localStorage.getItem(STORAGE_KEYS.computer) || 0),
  draw: Number(localStorage.getItem(STORAGE_KEYS.draw) || 0)
};

// Initialize sound preference
let soundOn = (localStorage.getItem(STORAGE_KEYS.sound) !== 'false'); // default true
soundCheckbox.checked = soundOn;
soundToggleBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');

updateScoreUI();
renderBoard();
updateStatus('Your turn | You are X');

// Build board UI
function renderBoard(){
  boardEl.innerHTML = '';
  cells.forEach((val, i) => {
    const cell = document.createElement('div');
    cell.className = 'cell' + (val ? ' ' + (val.toLowerCase()) : '');
    cell.setAttribute('role','gridcell');
    cell.setAttribute('aria-label', `cell ${i+1}`);
    cell.dataset.index = i;
    cell.tabIndex = 0;
    cell.textContent = val;
    cell.addEventListener('click', onCellClick);
    cell.addEventListener('keydown', (e) => {
      if(e.key === 'Enter' || e.key === ' ') onCellClick(e);
    });
    boardEl.appendChild(cell);
  });
}

// Player clicks
function onCellClick(e){
  const idx = Number(e.currentTarget.dataset.index);
  if(gameOver || cells[idx]) return;

  makeMove(idx, 'X');
  maybePlay(clickSound);
  if(checkWinner('X')) return finish('player');
  if(isDraw()) return finish('draw');

  // Computer turn
  updateStatus('Computer thinking...');
  setTimeout(() => {
    if(gameOver) return;
    if(currentDifficulty === 'easy') computerRandom();
    else computerSmart();
    maybePlay(clickSound);
    if(checkWinner('O')) return finish('computer');
    if(isDraw()) return finish('draw');
    updateStatus('Your turn | You are X');
  }, 350);
}

function makeMove(index, symbol){
  cells[index] = symbol;
  const cellEl = boardEl.querySelector(`[data-index="${index}"]`);
  cellEl.textContent = symbol;
  cellEl.classList.add(symbol.toLowerCase());
}

// Computer simple random (easy)
function computerRandom(){
  const empties = cells.map((v,i)=> v === '' ? i : null).filter(i=> i !== null);
  if(!empties.length) return;
  const pick = empties[Math.floor(Math.random()*empties.length)];
  makeMove(pick, 'O');
}

function computerSmart(){
  const best = minimax([...cells], 'O', 0);
  if (best && best.index !== undefined) makeMove(best.index, 'O');
}

function minimax(board, player, depth){
  const winnerX = lineWinner(board, 'X');
  const winnerO = lineWinner(board, 'O');
  if (winnerX) return { score: depth - 10 };
  if (winnerO) return { score: 10 - depth };

  const avail = board.map((v,i)=> v === '' ? i : null).filter(i => i !== null);
  if (avail.length === 0) return { score: 0 };

  const moves = [];
  for (const idx of avail){
    board[idx] = player;
    const result = minimax(board, player === 'O' ? 'X' : 'O', depth + 1);
    board[idx] = '';
    moves.push({ index: idx, score: result.score });
  }

  if (player === 'O'){
    return moves.reduce((best, m) => (m.score > best.score ? m : best));
  }
  return moves.reduce((best, m) => (m.score < best.score ? m : best));
}

function lineWinner(board, player){
  return LINES.some(([a,b,c]) => board[a] === player && board[b] === player && board[c] === player);
}

function checkWinner(player){
  for(const [a,b,c] of LINES){
    if(cells[a] === player && cells[b] === player && cells[c] === player){
      highlightWin([a,b,c]);
      return true;
    }
  }
  return false;
}

function highlightWin(indices){
  indices.forEach(i=>{
    const el = boardEl.querySelector(`[data-index="${i}"]`);
    if(el) el.classList.add('win-highlight');
  });
}

function isDraw(){
  return cells.every(c=> c !== '');
}

function finish(result){
  gameOver = true;
  if(result === 'player'){
    updateStatus('You Win!');
    scores.player++;
    maybePlay(winSound);
  } else if(result === 'computer'){
    updateStatus('Computer Wins!');
    scores.computer++;
    maybePlay(loseSound);
  } else {
    updateStatus("It's a draw!");
    scores.draw++;
    maybePlay(loseSound);
  }
  saveScores();
  updateScoreUI();
}

function restartGame(){
  cells = Array(9).fill('');
  gameOver = false;
  renderBoard();
  updateStatus('Your turn | You are X');
}

function updateStatus(text){
  statusText.textContent = text;
}

function updateScoreUI(){
  scorePlayerEl.textContent = scores.player;
  scoreComputerEl.textContent = scores.computer;
  scoreDrawEl.textContent = scores.draw;
}

function saveScores(){
  localStorage.setItem(STORAGE_KEYS.player, scores.player);
  localStorage.setItem(STORAGE_KEYS.computer, scores.computer);
  localStorage.setItem(STORAGE_KEYS.draw, scores.draw);
}

// Sound helper
function maybePlay(audioEl){
  if(soundCheckbox.checked) {
    try { audioEl.currentTime = 0; audioEl.play(); } catch(e) { /* ignore autoplay errors */ }
  }
}

/* Controls wiring */
restartBtn.addEventListener('click', ()=> {
  restartGame();
  restartBtn.animate([{ transform: 'scale(0.96)' }, { transform: 'scale(1)' }], { duration:120, easing:'ease-out' });
});

soundToggleBtn.addEventListener('click', ()=> {
  const newVal = !soundCheckbox.checked;
  soundCheckbox.checked = newVal;
  soundToggleBtn.setAttribute('aria-pressed', newVal ? 'true' : 'false');
  localStorage.setItem(STORAGE_KEYS.sound, newVal ? 'true' : 'false');
});
soundCheckbox.addEventListener('change', ()=> {
  soundToggleBtn.setAttribute('aria-pressed', soundCheckbox.checked ? 'true' : 'false');
  localStorage.setItem(STORAGE_KEYS.sound, soundCheckbox.checked ? 'true' : 'false');
});

// Keyboard: pressing "r" restarts 
document.addEventListener('keydown', (e) => {
  if(e.key.toLowerCase() === 'r' && e.target.tagName !== 'INPUT') {
    restartGame();
  }
});

// Double click restart to clear scores 
restartBtn.addEventListener('dblclick', ()=>{
  scores = { player:0, computer:0, draw:0 };
  saveScores();
  updateScoreUI();
  restartGame();
});
