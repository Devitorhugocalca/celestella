// --- ARENA PVP ---
function renderDuelRequests() {
    const container = document.getElementById('arena-requests-area'); if(!container) return; container.innerHTML = '';
    if(!myChallenges || myChallenges.length === 0) { container.innerHTML = '<div style="text-align:center;color:#666;font-size:0.8rem;padding:20px;">Nenhum desafio pendente.</div>'; return; }
    myChallenges.forEach(req => { container.innerHTML += `<div class="challenge-card"><div class="challenge-info"><div style="font-weight:bold;color:#fff;font-size:0.9rem;">${req.challenger}</div><div style="font-size:0.7rem;color:#888;">Tag: ${req.challengerTag}</div></div><div class="challenge-actions"><button class="btn-action" style="width:auto;margin:0;padding:5px 15px;background:var(--error-color);color:#fff;border:none;" onclick="acceptDuel('${req.challenger}')">ACEITAR</button><button class="btn-action" style="width:auto;margin:0;padding:5px 10px;background:transparent;border:1px solid #444;color:#666;" onclick="rejectDuel('${req.challenger}')">X</button></div></div>`; });
}
async function sendDuelInvite() {
    const name = document.getElementById('arena-target-name').value, tag = document.getElementById('arena-target-tag').value;
    if(!name || !tag) return showToast("Preencha Nome e Tag.", 'error'); if(userFragments < 50) return showToast("Precisa de 50 Frags.", 'error');
    const btn = event.target; const oldTxt = btn.innerText; btn.innerText = "...";
    try {
        const res = await fetch(`${API_URL}/api/arena/invite`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ targetName: name, targetTag: tag }) }); const d = await res.json();
        if(d.success) { showToast("Desafio enviado!"); document.getElementById('arena-target-name').value = ''; document.getElementById('arena-target-tag').value = ''; } else showToast(d.msg || "Erro", 'error');
    } catch(e) { showToast("Erro conexão", 'error'); } btn.innerText = oldTxt;
}
async function acceptDuel(challengerName) {
    document.getElementById('modal-arena').style.display = 'flex'; document.getElementById('arena-p1-img').style.backgroundImage = `url('${currentProfilePic || ''}')`;
    document.getElementById('arena-p1-name').innerText = currentUsername; document.getElementById('arena-p1-power').innerText = Math.floor((userAddedStats.str * 1) + (userAddedStats.tec * 1.5) + (userLevel * 2));
    document.getElementById('arena-p2-img').style.backgroundImage = 'none'; document.getElementById('arena-p2-name').innerText = challengerName; document.getElementById('arena-p2-power').innerText = "CALCULANDO...";
    document.getElementById('arena-log').innerHTML = '<div class="log-line sys">>> ESTABELECENDO CONEXÃO DE COMBATE...</div>'; document.getElementById('arena-result').style.display = 'none';
    try {
        const res = await fetch(`${API_URL}/api/arena/accept`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ challengerName: challengerName }) }); const d = await res.json();
        if(!d.success) { document.getElementById('arena-log').innerHTML += `<div class="log-line p2">ERRO: ${d.msg}</div>`; return; }
        const logs = d.logs; let i = 0;
        const interval = setInterval(() => {
            if(i >= logs.length) { clearInterval(interval); showArenaResult(d.winner === currentUsername, d.reward); userFragments = d.newFrags; userXp = d.newXp; myChallenges = myChallenges.filter(c => c.challenger !== challengerName); renderDuelRequests(); document.getElementById('frag-count').innerText = userFragments; return; }
            const line = logs[i]; let cssClass = line.includes(currentUsername) ? 'p1' : line.includes(challengerName) ? 'p2' : 'sys';
            const logBox = document.getElementById('arena-log'); logBox.innerHTML += `<div class="log-line ${cssClass}">${line}</div>`; logBox.scrollTop = logBox.scrollHeight; sfx.click(); i++;
        }, 800);
    } catch(e) { showToast("Erro conexão", 'error'); closeArena(); }
}
async function rejectDuel(challengerName) { try { const res = await fetch(`${API_URL}/api/arena/reject`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ challengerName: challengerName }) }); const d = await res.json(); if(d.success) { myChallenges = d.newChallenges; renderDuelRequests(); showToast("Recusado."); } } catch(e) {} }
function showArenaResult(win, reward) {
    const resBox = document.getElementById('arena-result'), title = document.getElementById('arena-outcome-title'), desc = document.getElementById('arena-outcome-desc'); resBox.style.display = 'block';
    if(win) { title.innerText = "VITÓRIA"; title.style.color = "#00ff00"; desc.innerHTML = `Inimigo neutralizado.<br><span style="color:#ffd700">+${reward.xp} XP | +${reward.frags} FRAGS</span>`; sfx.success(); }
    else { title.innerText = "DERROTA"; title.style.color = "#ff0055"; desc.innerHTML = `Sistema comprometido.<br><span style="color:#ff0055">Sua defesa falhou.</span>`; sfx.error(); }
}
function closeArena() { document.getElementById('modal-arena').style.display = 'none'; isBreaching = false; }

// --- ARCADE REWARDS ---
async function claimArcadeReward(game, score) {
    try {
        const res = await fetch(`${API_URL}/api/minigame/reward`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ game, score }) }); const d = await res.json();
        if(d.success && (d.xpReward > 0 || d.fragReward > 0)) { userXp = d.newXp; userFragments = d.newFrags; document.getElementById('frag-count').innerText = userFragments; const storeFragEl = document.getElementById('store-frag-display'); if(storeFragEl) storeFragEl.innerText = userFragments; updateXpBar(); setTimeout(() => { showToast(`+${d.xpReward} XP | +${d.fragReward} FRAGS`); }, 1000); }
    } catch(e) {}
}

function switchMinigameTab(tab) {
    document.querySelectorAll('.minigame-tab-content').forEach(e => e.style.display = 'none'); document.querySelectorAll('#view-minigames .nav-tab-btn').forEach(e => e.classList.remove('active')); document.getElementById('minigame-' + tab).style.display = 'block'; document.getElementById('tab-mini-' + tab).classList.add('active'); sfx.click();
    if(tab !== 'run' && typeof stopSpaceRun === 'function') stopSpaceRun(); if(tab !== 'memory' && typeof clearMemoryInterval === 'function') clearMemoryInterval(); if(tab !== 'crash' && typeof crashRunning !== 'undefined' && crashRunning) cashOutCrash();
}

// --- MINIGAME 1: CRASH ---
let crashSyncInterval = null, crashRunning = false, crashInterval = null, crashMultiplier = 1.00, currentBet = 0;
async function startCrashGame() {
    if(!isLoggedIn) return showToast("Logue primeiro.", 'error'); if(crashRunning) { cashOutCrash(); return; } 
    const bet = parseInt(document.getElementById('crash-bet-input').value); if(isNaN(bet) || bet <= 0) return showToast("Aposta inválida.", 'error'); if(bet > userFragments) return showToast("Saldo insuficiente.", 'error');
    const btn = document.getElementById('btn-crash-action'); btn.innerText = "INICIANDO..."; btn.classList.add('disabled');
    try {
        const res = await fetch(`${API_URL}/api/minigame/crash/start`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ bet: bet }) }); const d = await res.json();
        if(!d.success) { showToast(d.msg, 'error'); btn.innerText = "INICIAR MINERAÇÃO"; btn.classList.remove('disabled'); return; }
        crashRunning = true; currentBet = bet; crashMultiplier = 1.00; userFragments = d.newBalance; document.getElementById('frag-count').innerText = userFragments;
        document.getElementById('crash-display').innerText = "1.00x"; document.getElementById('crash-display').classList.remove('crashed'); document.getElementById('crash-display').style.color = "var(--term-accent)";
        document.getElementById('crash-status').innerText = "MINERANDO..."; document.getElementById('crash-status').style.color = "#00ff41";
        btn.innerText = "PARAR (CASHOUT)"; btn.style.borderColor = "#ffd700"; btn.style.color = "#ffd700"; btn.classList.remove('disabled');
        crashInterval = setInterval(() => { const growth = 1 + (0.01 * crashMultiplier); crashMultiplier += (growth - 1); document.getElementById('crash-display').innerText = crashMultiplier.toFixed(2) + "x"; }, 50);
        crashSyncInterval = setInterval(async () => { try { const sRes = await fetch(`${API_URL}/api/minigame/crash/status`, { headers: getAuthHeaders() }); const sData = await sRes.json(); if(sData.crashed) processCrashEnd(sData.crashPoint, false); } catch(err) {} }, 800); 
    } catch(e) { btn.innerText = "INICIAR MINERAÇÃO"; btn.classList.remove('disabled'); }
}
async function cashOutCrash() {
    if(!crashRunning) return; const btn = document.getElementById('btn-crash-action'); btn.innerText = "PROCESSANDO..."; btn.classList.add('disabled'); const frozenMultiplier = crashMultiplier; 
    try {
        const res = await fetch(`${API_URL}/api/minigame/crash/claim`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ multiplier: frozenMultiplier }) }); const d = await res.json();
        if(d.success) { userFragments = d.newBalance; document.getElementById('frag-count').innerText = userFragments; processCrashEnd(frozenMultiplier, true); } 
        else if (d.crashed) { processCrashEnd(d.crashPoint, false); } else { showToast(d.msg, 'error'); processCrashEnd(frozenMultiplier, false); }
    } catch(e) { showToast("Falha na rede.", 'error'); }
}
function processCrashEnd(finalPoint, won) {
    clearInterval(crashInterval); clearInterval(crashSyncInterval); crashRunning = false;
    const btn = document.getElementById('btn-crash-action'), status = document.getElementById('crash-status'), display = document.getElementById('crash-display'), history = document.getElementById('crash-history');
    display.innerText = finalPoint.toFixed(2) + "x";
    if (won) { const winAmount = Math.floor(currentBet * finalPoint); status.innerText = `SUCESSO! +${winAmount} Frags`; status.style.color = "#ffd700"; display.style.color = "#ffd700"; sfx.success(); history.innerHTML = `<div class="crash-pill win">${finalPoint.toFixed(2)}x</div>` + history.innerHTML; } 
    else { status.innerText = "SISTEMA CRASHOU!"; status.style.color = "#ff0055"; display.classList.add('crashed'); display.style.color = "#ff0055"; sfx.error(); history.innerHTML = `<div class="crash-pill loss">${finalPoint.toFixed(2)}x</div>` + history.innerHTML; }
    btn.innerText = "INICIAR MINERAÇÃO"; btn.style.borderColor = "#00ff41"; btn.style.color = "#00ff41"; btn.classList.remove('disabled');
}

// --- MINIGAME 2: QUICK DRAW ---
let drawState = 'idle', drawTimeout = null, drawStartTime = 0;
function startQuickDraw() {
    if(drawState === 'waiting') return;
    document.getElementById('draw-result-text').innerText = "Aguarde o sinal verde... Não atire antes!";
    const sig = document.getElementById('draw-status-text'); sig.innerText = "PREPARE-SE"; sig.className = "draw-signal wait";
    document.getElementById('btn-draw-fire').classList.remove('disabled'); drawState = 'waiting'; sfx.click();
    const delay = Math.floor(Math.random() * 3000) + 2000; 
    drawTimeout = setTimeout(() => { if(drawState === 'waiting') { drawState = 'fire'; sig.innerText = "ATIRE!"; sig.className = "draw-signal fire"; drawStartTime = Date.now(); sfx.up(); } }, delay);
}
function fireQuickDraw() {
    if(drawState === 'idle') return; const sig = document.getElementById('draw-status-text');
    if(drawState === 'waiting') {
        clearTimeout(drawTimeout); sig.innerText = "FALHOU"; sig.className = "draw-signal fail"; document.getElementById('draw-result-text').innerText = "Atirou muito cedo! Controle os nervos."; drawState = 'idle'; document.getElementById('btn-draw-fire').classList.add('disabled'); sfx.error();
    } else if (drawState === 'fire') {
        const reaction = Date.now() - drawStartTime;
        if(reaction < 400) { sig.innerText = "VITÓRIA"; sig.className = "draw-signal"; sig.style.color = "var(--gold-color)"; document.getElementById('draw-result-text').innerText = `Rápido no gatilho! Reação: ${reaction}ms.`; sfx.success(); claimArcadeReward('draw', 'win'); } 
        else { sig.innerText = "MORTO"; sig.className = "draw-signal fail"; document.getElementById('draw-result-text').innerText = `Você foi superado. Reação: ${reaction}ms. (Máx: 400ms)`; sfx.error(); }
        drawState = 'idle'; document.getElementById('btn-draw-fire').classList.add('disabled');
    }
}

// --- MINIGAME 3: SPACE RUN ---
let runCanvas, runCtx, runInterval = null, runFrames = 0, runScore = 0, runShip = { x: 50, y: 125, width: 20, height: 10, velocity: 0, gravity: 0.4, jump: -6 }, obstacles = [], runActive = false;
function initSpaceRun() { runCanvas = document.getElementById('runner-canvas'); runCtx = runCanvas.getContext('2d'); runCanvas.width = runCanvas.parentElement.clientWidth; runCanvas.height = 250; runCanvas.addEventListener('mousedown', () => { if(runActive) { runShip.velocity = runShip.jump; sfx.click(); }}); runCanvas.addEventListener('touchstart', (e) => { e.preventDefault(); if(runActive) { runShip.velocity = runShip.jump; sfx.click(); }}); }
function startSpaceRun() { document.getElementById('runner-overlay').style.display = 'none'; if(!runCanvas) initSpaceRun(); runShip.y = 125; runShip.velocity = 0; obstacles = []; runFrames = 0; runScore = 0; document.getElementById('runner-score').innerText = runScore; runActive = true; if(runInterval) clearInterval(runInterval); runInterval = setInterval(updateSpaceRun, 20); }
function stopSpaceRun() { runActive = false; if(runInterval) clearInterval(runInterval); }
function updateSpaceRun() {
    if(!runActive) return; runCtx.clearRect(0, 0, runCanvas.width, runCanvas.height); runShip.velocity += runShip.gravity; runShip.y += runShip.velocity;
    runCtx.fillStyle = '#00f7ff'; runCtx.fillRect(runShip.x, runShip.y, runShip.width, runShip.height); runCtx.fillStyle = '#ff6600'; runCtx.fillRect(runShip.x - 10, runShip.y + 2, 10, 6);
    if(runShip.y + runShip.height > runCanvas.height || runShip.y < 0) return gameOverRun();
    if(runFrames % 80 === 0) { let h = Math.floor(Math.random() * 120) + 30, isTop = Math.random() > 0.5; obstacles.push({ x: runCanvas.width, y: isTop ? 0 : runCanvas.height - h, width: 20, height: h }); }
    for(let i=0; i<obstacles.length; i++) { let o = obstacles[i]; o.x -= 4; runCtx.fillStyle = '#ff5555'; runCtx.fillRect(o.x, o.y, o.width, o.height); if(runShip.x < o.x + o.width && runShip.x + runShip.width > o.x && runShip.y < o.y + o.height && runShip.y + runShip.height > o.y) return gameOverRun(); }
    obstacles = obstacles.filter(o => o.x + o.width > 0); runFrames++; if(runFrames % 10 === 0) { runScore++; document.getElementById('runner-score').innerText = runScore; }
}
function gameOverRun() { stopSpaceRun(); sfx.error(); document.getElementById('runner-overlay').style.display = 'flex'; document.getElementById('runner-overlay').innerHTML = `<h3 style="color:#ff5555; margin-bottom:10px; font-weight:bold;">NAVE DESTRUÍDA</h3><p style="color:#fff; margin-bottom:20px; font-size:1.2rem;">Score Final: <span style="color:var(--term-accent)">${runScore}</span></p><button class="btn-action" style="max-width:200px;" onclick="startSpaceRun()">TENTAR NOVAMENTE</button>`; if (runScore > 10) claimArcadeReward('run', runScore); }

// --- MINIGAME 4: MEMORY MATRIX ---
let memoryIcons = ['fa-bug', 'fa-database', 'fa-microchip', 'fa-satellite', 'fa-server', 'fa-terminal', 'fa-wifi', 'fa-robot'], memoryCards = [], memoryFlipped = [], memoryMatched = 0, memoryTimer = 30, memoryInterval = null, memoryFlipsCount = 0, memoryActive = false;
function startMemoryMatrix() {
    document.getElementById('memory-start-screen').style.display = 'none'; document.getElementById('memory-board').style.display = 'grid'; memoryTimer = 30; memoryFlipsCount = 0; memoryMatched = 0; memoryFlipped = []; memoryActive = true;
    document.getElementById('memory-timer').innerText = memoryTimer; document.getElementById('memory-flips').innerText = memoryFlipsCount;
    let deck = [...memoryIcons, ...memoryIcons]; deck.sort(() => Math.random() - 0.5); memoryCards = deck;
    const board = document.getElementById('memory-board'); board.innerHTML = '';
    deck.forEach((icon, idx) => { board.innerHTML += `<div class="memory-card" id="mem-card-${idx}" onclick="flipMemoryCard(${idx})"><div class="memory-face memory-back">?</div><div class="memory-face memory-front"><i class="fas ${icon}"></i></div></div>`; });
    if(memoryInterval) clearInterval(memoryInterval);
    memoryInterval = setInterval(() => { memoryTimer--; document.getElementById('memory-timer').innerText = memoryTimer; if(memoryTimer <= 0) { clearInterval(memoryInterval); memoryActive = false; sfx.error(); openAlertModal("SISTEMA BLOQUEADO", "O tempo acabou."); resetMemoryMatrix(); } }, 1000); sfx.click();
}
function flipMemoryCard(idx) {
    if(!memoryActive) return; const card = document.getElementById(`mem-card-${idx}`); if(card.classList.contains('flipped') || memoryFlipped.length >= 2) return;
    card.classList.add('flipped'); memoryFlipped.push({ id: idx, icon: memoryCards[idx] }); sfx.click();
    if(memoryFlipped.length === 2) {
        memoryFlipsCount++; document.getElementById('memory-flips').innerText = memoryFlipsCount;
        if(memoryFlipped[0].icon === memoryFlipped[1].icon) {
            setTimeout(() => { document.getElementById(`mem-card-${memoryFlipped[0].id}`).classList.add('matched'); document.getElementById(`mem-card-${memoryFlipped[1].id}`).classList.add('matched'); memoryMatched += 2; memoryFlipped = []; sfx.up(); if(memoryMatched === 16) { clearInterval(memoryInterval); memoryActive = false; sfx.success(); openAlertModal("HACK CONCLUÍDO", `Acesso liberado em ${30 - memoryTimer}s!`); claimArcadeReward('memory', 'win'); resetMemoryMatrix(); } }, 500);
        } else { setTimeout(() => { document.getElementById(`mem-card-${memoryFlipped[0].id}`).classList.remove('flipped'); document.getElementById(`mem-card-${memoryFlipped[1].id}`).classList.remove('flipped'); memoryFlipped = []; }, 800); }
    }
}
function resetMemoryMatrix() { setTimeout(() => { document.getElementById('memory-start-screen').style.display = 'block'; document.getElementById('memory-board').style.display = 'none'; }, 2000); }
function clearMemoryInterval() { if(memoryInterval) clearInterval(memoryInterval); }