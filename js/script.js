// ════════════════════════════════════════════════════
//  ▼▼▼  COLOQUE OS LINKS DAS FOTOS TROLL AQUI  ▼▼▼
// ════════════════════════════════════════════════════
const TROLL_IMG_1 = './fotos/troll1.jpeg';
const TROLL_IMG_2 = './fotos/troll2.jpeg';

// ── POSE POOL (sorteia 7 aleatórias) ──────────────
const POOL = [
  {icon:'ti-flame', title:'Vilão', desc:'Faça uma pose de maldade'},
  {icon:'ti-bolt', title:'Assustado', desc:'Reagindo as graças do Leo'},
  {icon:'ti-wand', title:'Louco', desc:'A mais estranha que conseguir'},
  {icon:'ti-star', title:'Estiloso', desc:'Desfile pela passarela'},
  {icon:'ti-cloud-rain', title:'Perdedor', desc:'Cara de quem tirou I na prova'},
  {icon:'ti-mood-smile', title:'Animado', desc:'Feliz que não tem prova hoje'},
  {icon:'ti-crown', title:'Feliz', desc:'Yara faltou'},
  {icon:'ti-alien', title:'Alienígena', desc:'Recém chegado de outro planeta'},
  {icon:'ti-robot', title:'Robô', desc:'Esperando o Chat responder'},
  {icon:'ti-moon', title:'Sonolento', desc:'Depois de 3 aulas da Cida'},
  {icon:'ti-heart', title:'Apaixonado', desc:'Foto pa(o) novinha(o)'},
  {icon:'ti-spy', title:'Espião', desc:'Missão ultra secreta'},
  {icon:'ti-devil', title:'Capeta', desc:'Fique normal'},
  {icon:'ti-ghost', title:'Fantasma', desc:'Você acabou de acordar'},
  {icon:'ti-trophy', title:'Já Ganhou', desc:'Pose de quem ganhou antes de jogar'},
];

// ── STATE ──────────────────────────────────────────
let names = ['Jogador 1', 'Jogador 2'];
let photos = new Array(7).fill(null);
let winnerPhoto = null, loserPhoto = null;
let selectedPoses = [];
let curPose = 0, tempPhoto = null, tempWinner = null, tempLoser = null;
let scores = [0, 0], player = 0, flipped = [], matched = 0;
let attempts = 0, locked = false, gameWinner = -1;
const TOTAL = 7;

// ── FUNÇÃO DE EMBARALHAR MELHORADA (Fisher-Yates) ──
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// ── MONTAGEM DO BARALHO COM EMBARALHAMENTO TOTAL ──
function buildDeck() {
  let deck = [];
  
  // Adiciona os 7 pares (14 cartas)
  for (let i = 0; i < photos.length; i++) {
    deck.push({ id: i, photo: photos[i], uid: i + '-a', isTroll: false });
    deck.push({ id: i, photo: photos[i], uid: i + '-b', isTroll: false });
  }
  
  // Adiciona as 2 cartas troll
  deck.push({ id: 'troll1', isTroll: true, photo: TROLL_IMG_1, uid: 'troll-a' });
  deck.push({ id: 'troll2', isTroll: true, photo: TROLL_IMG_2, uid: 'troll-b' });
  
  // Embaralha várias vezes para garantir distribuição aleatória
  deck = shuffleArray(deck);
  deck = shuffleArray(deck);
  deck = shuffleArray(deck);
  
  return deck;
}

// ── NAVIGATION ─────────────────────────────────────
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function goHome() {
  document.getElementById('go-ov').style.display = 'none';
  photos = new Array(7).fill(null);
  winnerPhoto = null;
  loserPhoto = null;
  document.getElementById('name1').value = '';
  document.getElementById('name2').value = '';
  showScreen('s-splash');
}

function goBackFromReady() {
  curPose = 6;
  renderPose();
  showScreen('s-upload');
}

// ── UPLOAD ─────────────────────────────────────────
function startUpload() {
  names[0] = document.getElementById('name1').value.trim() || 'Jogador 1';
  names[1] = document.getElementById('name2').value.trim() || 'Jogador 2';
  photos = new Array(7).fill(null);
  selectedPoses = [...POOL].sort(() => Math.random() - 0.5).slice(0, 7).map((p, i) => ({ ...p, id: i }));
  curPose = 0;
  tempPhoto = null;
  renderPose();
  showScreen('s-upload');
}

function renderPose() {
  const p = selectedPoses[curPose];
  const pct = Math.round((curPose / 7) * 100);
  document.getElementById('step-n').textContent = curPose + 1;
  document.getElementById('step-pct').textContent = pct + '%';
  document.getElementById('prog-bar').style.width = pct + '%';
  document.getElementById('pose-icon').className = 'ti ' + p.icon;
  document.getElementById('pose-title').textContent = p.title;
  document.getElementById('pose-desc').textContent = p.desc;
  document.getElementById('btn-pose-prev').disabled = curPose === 0;
  document.getElementById('pose-file').value = '';
  tempPhoto = null;
  const bn = document.getElementById('btn-pose-next');
  bn.innerHTML = curPose === 6 ? 'Ver todas as fotos <i class="ti ti-check"></i>' : 'Próxima pose <i class="ti ti-arrow-right"></i>';
  if (photos[curPose]) setPosePreview(photos[curPose]);
  else clearPosePreview();
}

function clearPosePreview() {
  document.getElementById('pose-up-ph').style.display = 'flex';
  document.getElementById('pose-up-prev').style.display = 'none';
  document.getElementById('btn-pose-next').disabled = true;
}

function setPosePreview(url) {
  document.getElementById('pose-photo').src = url;
  document.getElementById('pose-up-ph').style.display = 'none';
  document.getElementById('pose-up-prev').style.display = 'block';
  document.getElementById('btn-pose-next').disabled = false;
  tempPhoto = url;
}

document.getElementById('pose-file').addEventListener('change', e => {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = ev => setPosePreview(ev.target.result);
  r.readAsDataURL(f);
});

function nextPose() {
  if (tempPhoto) photos[curPose] = tempPhoto;
  if (curPose === 6) {
    renderReady();
    showScreen('s-ready');
  } else {
    curPose++;
    renderPose();
  }
}

function prevPose() {
  if (tempPhoto) photos[curPose] = tempPhoto;
  curPose--;
  renderPose();
}

// ── READY ──────────────────────────────────────────
function renderReady() {
  const g = document.getElementById('photos-preview');
  g.innerHTML = '';
  photos.forEach((url, i) => {
    const d = document.createElement('div');
    d.className = 'pt';
    d.innerHTML = `<img src="${url}" alt="${selectedPoses[i].title}"><div class="pt-lbl">${selectedPoses[i].title}</div>`;
    g.appendChild(d);
  });
}

// ── GAME ───────────────────────────────────────────
function startGame() {
  document.getElementById('pn1').textContent = names[0];
  document.getElementById('pn2').textContent = names[1];
  document.getElementById('fl1').textContent = names[0];
  document.getElementById('fl2').textContent = names[1];
  scores = [0, 0];
  player = 0;
  flipped = [];
  matched = 0;
  attempts = 0;
  locked = false;
  gameWinner = -1;
  document.getElementById('troll-ov').style.display = 'none';
  document.getElementById('go-ov').style.display = 'none';
  const grid = document.getElementById('grid');
  grid.innerHTML = '';
  buildDeck().forEach(card => grid.appendChild(createCard(card)));
  gameUpdateUI();
  showScreen('s-game');
}

function restartGame() {
  document.getElementById('go-ov').style.display = 'none';
  scores = [0, 0];
  player = 0;
  flipped = [];
  matched = 0;
  attempts = 0;
  locked = false;
  gameWinner = -1;
  const grid = document.getElementById('grid');
  grid.innerHTML = '';
  buildDeck().forEach(card => grid.appendChild(createCard(card)));
  gameUpdateUI();
  showScreen('s-game');
}

function createCard(data) {
  const c = document.createElement('div');
  c.className = 'card';
  const front = `<img src="${data.photo}" class="card-photo" alt="${data.isTroll ? 'troll' : 'pose'}" onerror="this.style.opacity='.3'">`;
  c.innerHTML = `<div class="card-inner">
    <div class="card-face card-back"><span class="card-back-lbl">PM</span></div>
    <div class="card-face card-front">${front}</div>
  </div>`;
  c.addEventListener('click', () => cardClick(c, data));
  return c;
}

function cardClick(c, data) {
  if (locked || c.classList.contains('matched') || flipped.length >= 2) return;
  if (flipped.some(f => f.c === c)) return;
  
  if (data.isTroll) {
    c.classList.add('flipped');
    locked = true;
    if (flipped.length === 1) {
      flipped[0].c.classList.remove('flipped');
      flipped = [];
    }
    const phrases = ['👻 CAIU NO MEU PAPIN!', '🕷️ PRESO NA TEIA!', ' OI BB 💀!', '😈 BOA TENTATIVA, PERDEDOR!', '🔥 PRESENTE PARA VOCÊ!'];
    setTimeout(() => {
      const phrase = phrases[Math.floor(Math.random() * phrases.length)];
      document.getElementById('troll-phrase').textContent = phrase;
      document.getElementById('troll-ov-img').src = data.photo;
      document.getElementById('troll-ov').style.display = 'flex';
      c.classList.add('troll-burnt');
    }, 500);
    return;
  }
  
  c.classList.add('flipped');
  flipped.push({ c, data });
  if (flipped.length === 2) {
    attempts++;
    locked = true;
    setTimeout(checkMatch, 900);
  }
}

function checkMatch() {
  const [a, b] = flipped;
  if (a.data.id === b.data.id) {
    a.c.classList.add('matched');
    b.c.classList.add('matched');
    matched++;
    flipped = [];
    scores[player]++;
    locked = false;
    gameUpdateUI();
    if (matched === TOTAL) {
      locked = true;
      setTimeout(showGameOver, 500);
    }
  } else {
    setTimeout(() => {
      a.c.classList.remove('flipped');
      b.c.classList.remove('flipped');
      flipped = [];
      locked = false;
      player = 1 - player;
      gameUpdateUI();
    }, 450);
  }
}

function gameUpdateUI() {
  document.getElementById('sc1').textContent = scores[0];
  document.getElementById('sc2').textContent = scores[1];
  document.getElementById('turn-nm').textContent = names[player];
  document.getElementById('p1b').className = 'pm-player' + (player === 0 ? ' active' : '');
  document.getElementById('p2b').className = 'pm-player' + (player === 1 ? ' active' : '');
  document.getElementById('pleft').textContent = (TOTAL - matched) + ' pares restantes';
  document.getElementById('atts').textContent = attempts + ' tentativas';
}

function closeTroll() {
  document.getElementById('troll-ov').style.display = 'none';
  locked = false;
  player = 1 - player;
  gameUpdateUI();
  if (matched === TOTAL) {
    locked = true;
    setTimeout(showGameOver, 300);
  }
}

function showGameOver() {
  const [p1, p2] = scores;
  gameWinner = p1 === p2 ? -1 : p1 > p2 ? 0 : 1;
  document.getElementById('win-nm').textContent = p1 === p2 ? 'Empate!' : names[gameWinner];
  document.getElementById('win-sub').textContent = p1 === p2 ? 'Ninguém leva a fama hoje' : 'venceu a partida 🎉';
  document.getElementById('fn1').textContent = p1;
  document.getElementById('fn2').textContent = p2;
  document.getElementById('go-ov').style.display = 'flex';
}

// ── PÓS-JOGO ───────────────────────────────────────
function goToWinnerPhoto() {
  document.getElementById('go-ov').style.display = 'none';
  if (gameWinner === -1) {
    showTieResult();
    return;
  }
  document.getElementById('winner-photo-title').textContent = `Foto do Campeão, ${names[gameWinner]}! 🏆`;
  resetUp('winner-up-ph', 'winner-up-prev', 'winner-file');
  document.getElementById('btn-winner-next').disabled = true;
  tempWinner = null;
  showScreen('s-winner-photo');
}

document.getElementById('winner-file').addEventListener('change', e => {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = ev => {
    tempWinner = ev.target.result;
    document.getElementById('winner-photo-img').src = tempWinner;
    document.getElementById('winner-up-ph').style.display = 'none';
    document.getElementById('winner-up-prev').style.display = 'block';
    document.getElementById('btn-winner-next').disabled = false;
  };
  r.readAsDataURL(f);
});

function goToLoserPhoto() {
  if (tempWinner) winnerPhoto = tempWinner;
  const li = 1 - gameWinner;
  document.getElementById('loser-photo-title').textContent = `Hora da foto, ${names[li]}! 💀`;
  resetUp('loser-up-ph', 'loser-up-prev', 'loser-file');
  document.getElementById('btn-loser-next').disabled = true;
  tempLoser = null;
  showScreen('s-loser-photo');
}

document.getElementById('loser-file').addEventListener('change', e => {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = ev => {
    tempLoser = ev.target.result;
    document.getElementById('loser-photo-img').src = tempLoser;
    document.getElementById('loser-up-ph').style.display = 'none';
    document.getElementById('loser-up-prev').style.display = 'block';
    document.getElementById('btn-loser-next').disabled = false;
  };
  r.readAsDataURL(f);
});

function resetUp(phId, prevId, fileId) {
  document.getElementById(phId).style.display = 'flex';
  document.getElementById(prevId).style.display = 'none';
  document.getElementById(fileId).value = '';
}

function showFinalResult() {
  if (tempLoser) loserPhoto = tempLoser;
  const li = 1 - gameWinner;
  document.getElementById('rc-date').textContent = new Date().toLocaleDateString('pt-BR');
  document.getElementById('rc-winner-name').textContent = names[gameWinner];
  document.getElementById('rc-winner-score').textContent = scores[gameWinner];
  document.getElementById('rc-loser-name').textContent = names[li];
  document.getElementById('rc-loser-score').textContent = scores[li];
  document.getElementById('rc-winner-img').src = winnerPhoto;
  document.getElementById('rc-loser-img').src = loserPhoto;
  document.getElementById('rc-winner-lbl').textContent = '🏆 ' + names[gameWinner];
  document.getElementById('rc-loser-lbl').textContent = '💀 ' + names[li];
  document.getElementById('rc-photos').style.display = 'grid';
  showScreen('s-result');
}

function showTieResult() {
  document.getElementById('rc-date').textContent = new Date().toLocaleDateString('pt-BR');
  document.getElementById('rc-winner-name').textContent = 'Empate!';
  document.getElementById('rc-winner-score').textContent = scores[0];
  document.getElementById('rc-loser-name').textContent = names[1];
  document.getElementById('rc-loser-score').textContent = scores[1];
  document.getElementById('rc-photos').style.display = 'none';
  showScreen('s-result');
}