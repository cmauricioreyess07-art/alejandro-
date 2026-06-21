const $ = (id) => document.getElementById(id);

const intro = $('intro');
const messageOne = $('messageOne');
const skyStage = $('skyStage');
const finalCard = $('finalCard');
const startBtn = $('startBtn');
const nextBtn = document.querySelector('.nextBtn');
const finalBtn = $('finalBtn');
const restartBtn = $('restartBtn');

function show(section) {
  [intro, messageOne, skyStage, finalCard].forEach(el => el.classList.add('hidden'));
  section.classList.remove('hidden');
  if (section === skyStage) {
    resizeConstellation();
    startConstellation();
  }
}

startBtn.addEventListener('click', () => show(messageOne));
nextBtn.addEventListener('click', () => show(skyStage));
finalBtn.addEventListener('click', () => show(finalCard));
restartBtn.addEventListener('click', () => location.reload());

// Fondo de estrellas suaves
const space = $('space');
const sctx = space.getContext('2d');
let bgStars = [];

function resizeSpace() {
  space.width = innerWidth * devicePixelRatio;
  space.height = innerHeight * devicePixelRatio;
  sctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  bgStars = Array.from({ length: Math.floor(innerWidth * innerHeight / 7600) }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: Math.random() * 1.25 + .25,
    a: Math.random() * .55 + .12,
    tw: Math.random() * .025 + .006
  }));
}

function drawSpace() {
  const g = sctx.createRadialGradient(innerWidth / 2, innerHeight / 2, 0, innerWidth / 2, innerHeight / 2, innerWidth);
  g.addColorStop(0, '#111844');
  g.addColorStop(.55, '#07091f');
  g.addColorStop(1, '#02030c');
  sctx.fillStyle = g;
  sctx.fillRect(0, 0, innerWidth, innerHeight);

  bgStars.forEach(star => {
    star.a += star.tw * (Math.random() > .5 ? 1 : -1);
    star.a = Math.max(.10, Math.min(.72, star.a));
    sctx.beginPath();
    sctx.fillStyle = `rgba(255,255,255,${star.a})`;
    sctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    sctx.fill();
  });
  requestAnimationFrame(drawSpace);
}

window.addEventListener('resize', resizeSpace);
resizeSpace();
drawSpace();

// Constelación nueva: sin contornos gigantes. Letras limpias hechas con estrellas.
const canvas = $('constellation');
const ctx = canvas.getContext('2d');
let constPoints = [];
let constLines = [];
let guideStars = [];
let progress = 0;
let animating = false;

const letterMap = {
  A: {
    p: [[0,1],[.5,0],[1,1],[.23,.58],[.77,.58]],
    l: [[0,1],[1,2],[3,4],[0,3],[2,4]]
  },
  L: {
    p: [[0,0],[0,1],[.9,1]],
    l: [[0,1],[1,2]]
  },
  E: {
    p: [[.92,0],[0,0],[0,.5],[.68,.5],[0,1],[.92,1]],
    l: [[0,1],[1,2],[2,4],[2,3],[4,5]]
  },
  J: {
    p: [[0,0],[1,0],[.66,0],[.66,.72],[.48,1],[.18,.88]],
    l: [[0,1],[2,3],[3,4],[4,5]]
  },
  N: {
    p: [[0,1],[0,0],[1,1],[1,0]],
    l: [[0,1],[1,2],[2,3]]
  },
  D: {
    p: [[0,0],[0,1],[.70,.88],[1,.55],[.78,.16]],
    l: [[0,1],[1,2],[2,3],[3,4],[4,0]]
  },
  R: {
    p: [[0,1],[0,0],[.72,0],[.92,.30],[.66,.55],[0,.55],[.92,1]],
    l: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,1],[5,6]]
  },
  O: {
    p: [[.5,0],[.86,.15],[1,.5],[.86,.85],[.5,1],[.14,.85],[0,.5],[.14,.15]],
    l: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,0]]
  }
};

const word = 'ALEJANDRO';

function buildConstellation() {
  constPoints = [];
  constLines = [];
  guideStars = [];
  progress = 0;

  const margin = Math.max(18, innerWidth * .035);
  const available = innerWidth - margin * 2;
  const gapRatio = innerWidth < 560 ? .30 : .42;
  const unit = Math.min(64, Math.max(28, available / (word.length + gapRatio * (word.length - 1))));
  const gap = unit * gapRatio;
  const letterW = unit;
  const letterH = unit * 1.42;
  const totalW = word.length * letterW + (word.length - 1) * gap;
  const startX = (innerWidth - totalW) / 2;
  const baseY = innerHeight * (innerHeight < 430 ? .54 : .55) - letterH / 2;

  word.split('').forEach((ch, idx) => {
    const shape = letterMap[ch];
    const ox = startX + idx * (letterW + gap);
    const oy = baseY + Math.sin(idx * .8) * unit * .07;
    const offsetIndex = constPoints.length;

    shape.p.forEach(([x, y], pointIndex) => {
      const jitter = pointIndex === 0 ? 0 : 1.2;
      constPoints.push({
        x: ox + x * letterW + (Math.random() - .5) * jitter,
        y: oy + y * letterH + (Math.random() - .5) * jitter,
        r: Math.max(2.4, unit * .075) + Math.random() * 1.3,
        glow: .86 + Math.random() * .14,
        tw: Math.random() * .8
      });
    });

    shape.l.forEach(([a, b]) => constLines.push([offsetIndex + a, offsetIndex + b]));
  });

  // Estrellas decorativas alejadas del nombre para que no ensucien la lectura.
  for (let i = 0; i < 28; i++) {
    const topBand = Math.random() > .5;
    guideStars.push({
      x: Math.random() * innerWidth,
      y: topBand ? Math.random() * innerHeight * .28 : innerHeight * .72 + Math.random() * innerHeight * .22,
      r: Math.random() * 1.2 + .35,
      a: Math.random() * .35 + .15
    });
  }
}

function resizeConstellation() {
  canvas.width = innerWidth * devicePixelRatio;
  canvas.height = innerHeight * devicePixelRatio;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  buildConstellation();
}

function drawStar(x, y, r, alpha = 1) {
  ctx.save();
  ctx.beginPath();
  ctx.fillStyle = `rgba(255,255,255,${alpha})`;
  ctx.shadowColor = 'rgba(190,220,255,1)';
  ctx.shadowBlur = r * 5.2;
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = `rgba(255,255,255,${alpha * .55})`;
  ctx.lineWidth = .7;
  ctx.beginPath();
  ctx.moveTo(x - r * 2.1, y);
  ctx.lineTo(x + r * 2.1, y);
  ctx.moveTo(x, y - r * 2.1);
  ctx.lineTo(x, y + r * 2.1);
  ctx.stroke();
  ctx.restore();
}

function drawConstellation() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);

  const centerY = innerHeight * .56;
  const fade = ctx.createRadialGradient(innerWidth/2, centerY, 30, innerWidth/2, centerY, Math.min(innerWidth, innerHeight) * .78);
  fade.addColorStop(0, 'rgba(0, 2, 14, .54)');
  fade.addColorStop(.62, 'rgba(0, 2, 14, .26)');
  fade.addColorStop(1, 'rgba(0, 2, 14, 0)');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, innerWidth, innerHeight);

  guideStars.forEach(s => drawStar(s.x, s.y, s.r, s.a));

  const visibleLines = Math.floor(constLines.length * progress);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = 0; i < visibleLines; i++) {
    const [a, b] = constLines[i];
    const p1 = constPoints[a];
    const p2 = constPoints[b];
    ctx.save();
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(155,205,255,.78)';
    ctx.lineWidth = Math.max(1.1, innerWidth * .0018);
    ctx.shadowColor = 'rgba(100,175,255,.95)';
    ctx.shadowBlur = 10;
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
    ctx.restore();
  }

  const visiblePoints = Math.floor(constPoints.length * Math.min(1, progress + .18));
  for (let i = 0; i < visiblePoints; i++) {
    const p = constPoints[i];
    const pulse = Math.sin(Date.now() / 420 + p.tw) * .08;
    drawStar(p.x, p.y, p.r + pulse, p.glow);
  }

  // Nombre limpio abajo, pequeño, para que se entienda sin arruinar la constelación.
  if (progress > .72) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (progress - .72) / .25);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${Math.min(22, Math.max(14, innerWidth * .025))}px Segoe UI, system-ui, sans-serif`;
    ctx.letterSpacing = '6px';
    ctx.fillStyle = 'rgba(235,244,255,.82)';
    ctx.shadowColor = 'rgba(160,205,255,.70)';
    ctx.shadowBlur = 18;
    ctx.fillText('A L E J A N D R O', innerWidth / 2, innerHeight * .72);
    ctx.restore();
  }

  progress += .010;
  if (progress < 1.03 && animating) requestAnimationFrame(drawConstellation);
  if (progress >= 1.03 && animating) requestAnimationFrame(drawConstellation);
}

function startConstellation() {
  animating = false;
  progress = 0;
  setTimeout(() => {
    animating = true;
    drawConstellation();
  }, 120);
}

window.addEventListener('resize', () => {
  resizeConstellation();
  if (!skyStage.classList.contains('hidden')) drawConstellation();
});
