
'use strict';
const $ = (id) => document.getElementById(id);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function clamp(n, min, max){ return Math.max(min, Math.min(max, n)); }
function drawRect(c, color, x, y, w, h){ c.fillStyle = color; c.fillRect(x,y,w,h); }
function drawLine(c, color, w, x1,y1,x2,y2){ c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke(); }
function drawCircle(c, color, x, y, r){ c.fillStyle = color; c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill(); }
function setText(id, value){ const el = $(id); if (el) el.textContent = value; }

const hoopFacts = [
  'Green Bay’s Common Council is the elected body that passes city ordinances.',
  'Residents can follow local decisions by checking public meeting agendas online.',
  'The City Clerk’s Office helps administer elections and keeps official city records.',
  'Parks, Recreation & Forestry helps care for parks, trails, and public green spaces.',
  'Public Works helps maintain streets, sidewalks, and essential infrastructure.'
];
const runnerFacts = [
  'Green Bay publishes meeting agendas so residents can see what is coming up.',
  'Municipal government handles many local basics, from roads to local ordinances.',
  'Public comments help residents share feedback with local boards and councils.',
  'City departments each handle different parts of daily life, like parks or engineering.',
  'Libraries, parks, and trails are part of what makes a city feel welcoming and alive.'
];
const ballotFacts = [
  'MyVote Wisconsin helps voters check registration, polling place, and absentee status.',
  'Early voting and accessible polling places help more people take part in elections.',
  'Clear election information makes voting easier for first-time and longtime voters alike.',
  'Local election administration matters because it affects how smooth and accessible voting feels.',
  'Civic participation is more than Election Day: it also includes meetings, volunteering, and public input.'
];

// Civic Hoops
(() => {
  const ctx = $('hoop-canvas').getContext('2d');
  let marker = 0, markerDir = 1, running = false, score = 0, timeLeft = 30, facts = 0, combo = 0;
  let last = 0, shot = null, timerAcc = 0, factIndex = 0;
  function unlockFact(){ facts += 1; setText('hoop-facts', facts); setText('hoop-fact-text', hoopFacts[factIndex % hoopFacts.length]); factIndex += 1; }
  function reset(){ running = false; score = 0; timeLeft = 30; facts = 0; combo = 0; timerAcc = 0; shot = null; factIndex = 0; setText('hoop-score', 0); setText('hoop-time', 30); setText('hoop-facts', 0); setText('hoop-status', 'Start a round, then time your shot when the marker reaches the green band.'); setText('hoop-fact-text', hoopFacts[0]); $('hoop-shoot').disabled = true; $('hoop-start').textContent = 'Start round'; }
  function start(){ running = true; score = 0; timeLeft = 30; facts = 0; combo = 0; timerAcc = 0; shot = null; factIndex = 0; setText('hoop-score', 0); setText('hoop-time', 30); setText('hoop-facts', 0); setText('hoop-status', 'Keep the rhythm going. Shoot when the marker crosses the green zone.'); setText('hoop-fact-text', hoopFacts[0]); $('hoop-shoot').disabled = false; $('hoop-start').textContent = 'Restart round'; }
  function drawCourt(ballX=120, ballY=240){ drawRect(ctx, '#D8EEF5', 0, 0, 720, 320); drawCircle(ctx, '#FFE49A', 84, 54, 28); drawRect(ctx, '#F4D6AD', 0, 262, 720, 58); drawLine(ctx, '#FFF8EF', 4, 0, 286, 720, 286); drawRect(ctx, '#243A46', 620, 78, 8, 176); drawRect(ctx, '#FFFFFF', 549, 68, 74, 60); ctx.strokeStyle = '#243A46'; ctx.lineWidth = 3; ctx.strokeRect(549,68,74,60); ctx.strokeRect(571,86,28,21); drawLine(ctx, '#B84835', 6, 553, 128, 603, 128); for(let i=0;i<5;i++) drawLine(ctx, '#fff', 2, 555 + i * 11, 130, 566 + i * 7, 159); drawLine(ctx, '#fff', 2, 566, 159, 591, 159); drawCircle(ctx, '#E58A43', ballX, ballY, 16); ctx.strokeStyle = '#6F3A1E'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ballX, ballY, 16, 0, Math.PI*2); ctx.stroke(); drawLine(ctx, '#6F3A1E', 2, ballX-15, ballY, ballX+15, ballY); ctx.beginPath(); ctx.ellipse(ballX, ballY, 7, 16, 0, 0, Math.PI*2); ctx.stroke(); ctx.fillStyle = '#243A46'; ctx.font = 'bold 18px Trebuchet MS'; ctx.fillText(`Combo ${combo}`, 24, 30); }
  function shoot(){ if(!running || shot) return; const good = marker >= .41 && marker <= .59; shot = { start: performance.now(), hit: good }; if(reducedMotion){ finishShot(good); shot = null; } }
  function finishShot(hit){ if(hit){ score += 1; combo += 1; setText('hoop-score', score); setText('hoop-status', combo >= 3 ? `Nice streak! ${combo} in a row.` : 'Bucket! Keep shooting.'); if(score % 3 === 0) unlockFact(); } else { combo = 0; setText('hoop-status', 'Missed that one. Try to catch the middle band.'); } }
  $('hoop-start').addEventListener('click', start); $('hoop-shoot').addEventListener('click', shoot); $('hoop-reset').addEventListener('click', reset);
  document.addEventListener('keydown', (e) => { if(document.activeElement && ['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) return; if(e.code === 'Space' && running){ e.preventDefault(); shoot(); } });
  function frame(t){ const dt = last ? Math.min(.033, (t-last)/1000) : 0; last = t; if(running){ marker += markerDir * dt * 1.2; if(marker >= 1){ marker = 1; markerDir = -1; } if(marker <= 0){ marker = 0; markerDir = 1; } $('hoop-marker').style.left = `${marker * 100}%`; timerAcc += dt; if(timerAcc >= 1){ timerAcc -= 1; timeLeft -= 1; setText('hoop-time', timeLeft); if(timeLeft <= 0){ running = false; $('hoop-shoot').disabled = true; setText('hoop-status', `Round over! Final score: ${score}. Start another round any time.`); } } } if(shot){ const a = Math.min(1, (t - shot.start) / 540); const bx = 120 + (shot.hit ? 450 : 365) * a; const by = 240 + (shot.hit ? -102 : -18) * a - 175 * 4 * a * (1 - a); drawCourt(bx, by); if(a >= 1){ finishShot(shot.hit); shot = null; } } else { drawCourt(); } requestAnimationFrame(frame); }
  reset(); requestAnimationFrame(frame);
})();

// Riverfront Runner
(() => {
  const ctx = $('run-canvas').getContext('2d');
  let state = 'idle', dist = 0, best = 0, facts = 0, factIndex = 0;
  let y = 0, vy = 0, obstacles = [], spawn = 1.6, nextFact = 65, last = 0, toast = runnerFacts[0], toastTimer = 0;
  function setStatus(msg){ setText('run-status', msg); }
  function showFact(){ facts += 1; const message = runnerFacts[factIndex % runnerFacts.length]; factIndex += 1; setText('run-facts', facts); setText('run-fact-text', message); toast = message; toastTimer = 3.4; }
  function reset(){ state = 'idle'; dist = 0; y = 0; vy = 0; obstacles = []; spawn = 1.6; nextFact = 65; facts = 0; factIndex = 0; toast = runnerFacts[0]; toastTimer = 0; setText('run-distance', 0); setText('run-facts', 0); setText('run-fact-text', runnerFacts[0]); $('run-jump').disabled = true; $('run-pause').disabled = true; $('run-pause').textContent = 'Pause'; setStatus('Press Start Run, then use Space or Jump to hop over obstacles.'); }
  function start(){ state = 'running'; dist = 0; y = 0; vy = 0; obstacles = []; spawn = 1.6; nextFact = 65; facts = 0; factIndex = 0; toast = runnerFacts[0]; toastTimer = 0; setText('run-distance', 0); setText('run-facts', 0); setText('run-fact-text', runnerFacts[0]); $('run-jump').disabled = false; $('run-pause').disabled = false; $('run-pause').textContent = 'Pause'; setStatus('Run as far as you can. Watch for quick fact signs along the trail.'); }
  function jump(){ if(state === 'running' && y === 0) vy = 340; }
  $('run-start').addEventListener('click', start); $('run-jump').addEventListener('click', jump); $('run-pause').addEventListener('click', () => { if(state === 'running'){ state = 'paused'; $('run-pause').textContent = 'Resume'; setStatus('Paused.'); } else if(state === 'paused'){ state = 'running'; $('run-pause').textContent = 'Pause'; setStatus('Back on the trail!'); } });
  document.addEventListener('keydown', (e) => { if(document.activeElement && ['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) return; if(e.code === 'Space' && ['running','paused'].includes(state)){ e.preventDefault(); if(state === 'running') jump(); } });
  document.addEventListener('visibilitychange', () => { if(document.hidden && state === 'running'){ state = 'paused'; $('run-pause').textContent = 'Resume'; setStatus('Paused.'); } });
  function draw(){ drawRect(ctx, '#D6EEF5', 0, 0, 720, 280); drawCircle(ctx, '#FFE49A', 618, 44, 24); for(let i=0;i<8;i++){ const x = ((i * 110 - dist * 8) % 860 + 860) % 860 - 90; drawRect(ctx, ['#F3B6A1','#F7DB9A','#D8EEDB'][i % 3], x, 92 - (i % 3) * 16, 70, 92); drawRect(ctx, '#FFF7EC', x + 10, 108 - (i % 3) * 16, 15, 20); drawRect(ctx, '#FFF7EC', x + 34, 108 - (i % 3) * 16, 15, 20); } drawRect(ctx, '#79B9CE', 0, 165, 720, 42); drawRect(ctx, '#BADCAB', 0, 207, 720, 22); drawRect(ctx, '#D7C0A2', 0, 229, 720, 51); for(let i=0;i<16;i++){ const x = ((i * 54 - dist * 9) % 860 + 860) % 860 - 50; drawRect(ctx, '#FBF0E2', x, 252, 26, 3); } obstacles.forEach((ob) => { drawRect(ctx, '#9B6B47', ob.x, 229 - ob.h, ob.w, ob.h); drawLine(ctx, '#F1D4AC', 2, ob.x+4, 229-ob.h+5, ob.x+ob.w-4, 225); drawLine(ctx, '#F1D4AC', 2, ob.x+ob.w-4, 229-ob.h+5, ob.x+4, 225); }); const px = 96, py = 229 - y; drawRect(ctx, '#447E58', px, py - 35, 38, 30); drawRect(ctx, '#447E58', px + 24, py - 53, 27, 24); drawRect(ctx, '#447E58', px + 40, py - 39, 17, 11); drawRect(ctx, '#447E58', px - 12, py - 28, 18, 9); drawRect(ctx, '#447E58', px + 5, py - 8, 9, 8); drawRect(ctx, '#447E58', px + 24, py - 8, 9, 8); drawRect(ctx, '#fff', px + 40, py - 48, 6, 6); drawRect(ctx, '#243A46', px + 43, py - 47, 3, 3); if(toastTimer > 0){ ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.strokeStyle = '#243A46'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(18, 16, 430, 52, 15); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#243A46'; ctx.font = 'bold 16px Trebuchet MS'; ctx.fillText(toast, 34, 47, 398); } }
  function frame(t){ const dt = last ? Math.min(.033, (t-last)/1000) : 0; last = t; if(state === 'running'){ dist += dt * 12; y = Math.max(0, y + vy * dt); vy -= dt * 780; if(y === 0 && vy < 0) vy = 0; spawn -= dt; if(spawn <= 0){ obstacles.push({x: 740, w: 28, h: 28 + Math.random()*12}); spawn = 1.45 + Math.random() * .55; } obstacles.forEach(ob => ob.x -= dt * 235); obstacles = obstacles.filter(ob => ob.x + ob.w > -5); if(obstacles.some(ob => ob.x < 140 && ob.x + ob.w > 96 && y < ob.h - 2)){ state = 'over'; best = Math.max(best, Math.floor(dist)); setText('run-best', best); $('run-jump').disabled = true; $('run-pause').disabled = true; setStatus(`Run over! You made it ${Math.floor(dist)} meters.`); } if(dist >= nextFact){ nextFact += 65; showFact(); } setText('run-distance', Math.floor(dist)); } if(toastTimer > 0) toastTimer -= dt; draw(); requestAnimationFrame(frame); }
  reset(); requestAnimationFrame(frame);
})();

// Ballot Box Blitz
(() => {
  const ctx = $('ballot-canvas').getContext('2d');
  let running = false, score = 0, facts = 0, factIndex = 0, timeLeft = 30, timerAcc = 0, last = 0;
  let playerX = 320, moveLeft = false, moveRight = false, items = []; let spawn = 0.55;
  function unlockFact(){ facts += 1; setText('ballot-facts', facts); setText('ballot-fact-text', ballotFacts[factIndex % ballotFacts.length]); factIndex += 1; }
  function reset(){ running = false; score = 0; facts = 0; factIndex = 0; timeLeft = 30; timerAcc = 0; playerX = 320; items = []; spawn = 0.55; setText('ballot-score', 0); setText('ballot-time', 30); setText('ballot-facts', 0); setText('ballot-fact-text', ballotFacts[0]); $('ballot-left').disabled = true; $('ballot-right').disabled = true; $('ballot-start').textContent = 'Start round'; setText('ballot-status', 'Catch ballots, dodge clutter, and move with the arrow keys or buttons.'); }
  function start(){ running = true; score = 0; facts = 0; factIndex = 0; timeLeft = 30; timerAcc = 0; playerX = 320; items = []; spawn = 0.55; setText('ballot-score', 0); setText('ballot-time', 30); setText('ballot-facts', 0); setText('ballot-fact-text', ballotFacts[0]); $('ballot-left').disabled = false; $('ballot-right').disabled = false; $('ballot-start').textContent = 'Restart round'; setText('ballot-status', 'Catch the good stuff and avoid the clutter.'); }
  $('ballot-start').addEventListener('click', start); $('ballot-reset').addEventListener('click', reset);
  $('ballot-left').addEventListener('pointerdown', () => moveLeft = true); $('ballot-right').addEventListener('pointerdown', () => moveRight = true); ['pointerup','pointerleave','pointercancel'].forEach(type => { $('ballot-left').addEventListener(type, () => moveLeft = false); $('ballot-right').addEventListener(type, () => moveRight = false); });
  document.addEventListener('keydown', (e) => { if(e.key === 'ArrowLeft') moveLeft = true; if(e.key === 'ArrowRight') moveRight = true; }); document.addEventListener('keyup', (e) => { if(e.key === 'ArrowLeft') moveLeft = false; if(e.key === 'ArrowRight') moveRight = false; });
  function spawnItem(){ const good = Math.random() > 0.28; items.push({x: 40 + Math.random() * 620, y: -28, vy: 100 + Math.random() * 100, good}); }
  function draw(){ drawRect(ctx, '#EAF6FB', 0, 0, 720, 300); drawCircle(ctx, '#FFE49A', 78, 48, 24); drawRect(ctx, '#CFE8D1', 0, 235, 720, 65); drawRect(ctx, '#B9D4E7', 0, 205, 720, 30); for(let i=0;i<9;i++){ const x = i * 84; drawRect(ctx, ['#F7DB9A','#F3B6A1','#D8EEDB'][i % 3], x, 92 + (i % 2) * 10, 56, 110); drawRect(ctx, '#FFF7EC', x + 10, 112 + (i % 2) * 10, 12, 18); drawRect(ctx, '#FFF7EC', x + 30, 112 + (i % 2) * 10, 12, 18); } drawRect(ctx, '#B84835', playerX, 247, 70, 38); drawRect(ctx, '#FFF7EC', playerX + 10, 255, 50, 8); drawRect(ctx, '#243A46', playerX + 28, 241, 14, 8); items.forEach(it => { if(it.good){ drawRect(ctx, '#FFFDF7', it.x, it.y, 20, 26); drawLine(ctx, '#243A46', 2, it.x + 5, it.y + 8, it.x + 15, it.y + 8); drawLine(ctx, '#243A46', 2, it.x + 5, it.y + 14, it.x + 15, it.y + 14); drawLine(ctx, '#243A46', 2, it.x + 5, it.y + 20, it.x + 15, it.y + 20); } else { drawRect(ctx, '#F68E76', it.x, it.y, 18, 18); drawLine(ctx, '#243A46', 2, it.x + 4, it.y + 4, it.x + 14, it.y + 14); drawLine(ctx, '#243A46', 2, it.x + 14, it.y + 4, it.x + 4, it.y + 14); } }); ctx.fillStyle = '#243A46'; ctx.font = 'bold 17px Trebuchet MS'; ctx.fillText('Arrow keys also work.', 18, 28); }
  function frame(t){ const dt = last ? Math.min(.033, (t-last)/1000) : 0; last = t; if(running){ if(moveLeft) playerX -= 280 * dt; if(moveRight) playerX += 280 * dt; playerX = clamp(playerX, 0, 720 - 70); spawn -= dt; if(spawn <= 0){ spawnItem(); spawn = 0.45 + Math.random() * 0.4; } items.forEach(it => it.y += it.vy * dt); items = items.filter(it => { const caught = it.y + 26 >= 247 && it.x + 20 >= playerX && it.x <= playerX + 70; if(caught){ if(it.good){ score += 1; setText('ballot-score', score); setText('ballot-status', 'Nice catch. Keep it going!'); if(score % 5 === 0) unlockFact(); } else { score = Math.max(0, score - 1); setText('ballot-score', score); setText('ballot-status', 'That was clutter, not a ballot.'); } return false; } return it.y < 320; }); timerAcc += dt; if(timerAcc >= 1){ timerAcc -= 1; timeLeft -= 1; setText('ballot-time', timeLeft); if(timeLeft <= 0){ running = false; $('ballot-left').disabled = true; $('ballot-right').disabled = true; setText('ballot-status', `Round over! You caught ${score} ballots.`); } } } draw(); requestAnimationFrame(frame); }
  reset(); requestAnimationFrame(frame);
})();
