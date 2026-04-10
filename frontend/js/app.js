// Variáveis Globais de Estado
let isLoggedIn = false, isLoginMode = false, isResetMode = false, currentUsername = null, currentClan = null;
let userFragments = 0, userLevel = 1, userXp = 0, userXpTarget = 1000, currentProfilePic = "";
let userPostsCount = 0, userLastPostDate = "", pendingMediaData = null; 
let compTutorial = [], compDaily = [], compWeekly = [], compClass = [];
let availableAttributePoints = 0, currentClassId = null, userAddedStats = { str: 0, agi: 0, int: 0, tec: 0 };
let myInventory = [], equippedSlots = [null, null, null, null]; 
let activeSlotIndex = null, pendingConfirmAction = null, chatInterval = null;
let currentClassPage = 0, selectedClanIcon = 'fa-shield-alt';
let currentMissionTab = 'tutorial', currentNetworkTab = 'guild', currentStoreFilter = 'all';
let myFriends = [], myFriendRequests = [], myChallenges = [], openCommentsIds = [];
let isBreaching = false, isUserAdmin = false;
let myCombatInventory = [], myMaterials = {}, myEquipment = {}, equipmentDB = EQUIPMENT_DB_STATIC; 

// --- CONTROLE DE TELAS (NAVEGAÇÃO) ---
function switchView(v,e){
    if(v!=='feed'&&!isLoggedIn){showToast("Restrito",'error');openLoginModal();return;}
    document.querySelectorAll('.menu-item, .mobile-nav-item').forEach(el=>el.classList.remove('active'));
    if(e) e.classList.add('active');
    document.querySelectorAll('.view-section').forEach(el=>el.classList.remove('active-view'));
    document.getElementById('view-'+v).classList.add('active-view');
    
    const body = document.body;
    if(v === 'profile') body.classList.add('profile-view-active');
    else body.classList.remove('profile-view-active');

    if(v==='profile')initProfileClasses();
    if(v==='missions')renderMissions();
    if(v==='ranking')loadRanking('users');
    if(v==='arena') renderDuelRequests(); 
    if(v==='store') initStoreView();
    
    // Limpeza de Minigames se sair da tela
    if(v !== 'minigames') {
        if(typeof stopSpaceRun === 'function') { stopSpaceRun(); runActive = false; document.getElementById('runner-overlay').style.display = 'flex'; }
        if(typeof clearMemoryInterval === 'function') { clearMemoryInterval(); memoryActive = false; document.getElementById('memory-start-screen').style.display = 'block'; document.getElementById('memory-board').style.display = 'none';}
        if(typeof drawState !== 'undefined' && (drawState === 'waiting' || drawState === 'fire')) { clearTimeout(drawTimeout); drawState = 'idle'; document.getElementById('draw-status-text').innerText = "PREPARE-SE"; document.getElementById('btn-draw-fire').classList.add('disabled');}
    }
    
    if(v==='connections'){ if(currentClan&&currentNetworkTab==='guild'){ loadClanData(); if(!chatInterval)chatInterval=setInterval(loadClanData,3000); } }
    else{ if(chatInterval){clearInterval(chatInterval);chatInterval=null;} }
    sfx.click();
}

// --- LOGIN & AUTH ---
function openLoginModal(){ document.getElementById('modal-login').style.display='flex'; isLoginMode=true; isResetMode=false; document.getElementById('reg-pass').value = ''; updateAuthUI(); sfx.click(); }
function closeLoginModal(){ document.getElementById('modal-login').style.display='none'; sfx.click(); }
function toggleAuthMode(){ isLoginMode=!isLoginMode; isResetMode = false; document.getElementById('reg-pass').value = ''; updateAuthUI(); sfx.click(); }
function toggleResetMode() { isResetMode = true; isLoginMode = false; document.getElementById('reg-pass').value = ''; updateAuthUI(); sfx.click(); }

function updateAuthUI(){
    const t=document.getElementById('auth-title'), b=document.getElementById('btn-register-submit'), r=document.getElementById('pass-reqs'), e=document.getElementById('group-email-container'), mt=document.getElementById('toggle-msg-text'), at=document.getElementById('toggle-action-text'), fp = document.getElementById('forgot-pass-link'), nameGroup = document.getElementById('reg-name').parentElement;
    if (isResetMode) {
        t.innerText="RECUPERAÇÃO DE DADOS"; b.innerText="[ REDEFINIR SENHA ]"; nameGroup.style.display = 'none'; e.style.display='block'; document.getElementById('group-code').style.display='none'; r.style.display='block'; if(fp) fp.style.display = 'none'; if(mt) mt.innerText="Lembrou o acesso? "; if(at) at.innerText="VOLTAR"; checkPass(document.getElementById('reg-pass').value);
    } else if(isLoginMode){ 
        t.innerText="IDENTIFICAÇÃO"; b.innerText="[ CONECTAR ]"; b.classList.remove('btn-locked'); b.style.opacity="1"; b.style.cursor="pointer"; nameGroup.style.display = 'block'; r.style.display='none'; e.style.display='none'; if(fp) fp.style.display = 'block'; if(mt)mt.innerText="Novo por aqui? "; if(at)at.innerText="CRIAR CONTA"; 
    } else { 
        t.innerText="NOVO AGENTE"; b.innerText="[ REGISTRAR ]"; nameGroup.style.display = 'block'; r.style.display='block'; e.style.display='block'; document.getElementById('group-code').style.display='none'; if(fp) fp.style.display = 'none'; if(mt)mt.innerText="Já tem conta? "; if(at)at.innerText="ENTRAR"; checkPass(document.getElementById('reg-pass').value);
    } 
}

function checkPass(p){
    if (isLoginMode) return; 
    const hasLen = p.length >= 8, hasNum = /\d/.test(p), hasUpper = /[A-Z]/.test(p), hasSpec = /[^A-Za-z0-9]/.test(p);
    const l = document.getElementById('req-len'), n = document.getElementById('req-num'), u = document.getElementById('req-upper'), s = document.getElementById('req-spec');
    if(l) hasLen ? l.classList.add('req-met') : l.classList.remove('req-met');
    if(n) hasNum ? n.classList.add('req-met') : n.classList.remove('req-met');
    if(u) hasUpper ? u.classList.add('req-met') : u.classList.remove('req-met');
    if(s) hasSpec ? s.classList.add('req-met') : s.classList.remove('req-met');
    const b = document.getElementById('btn-register-submit');
    if(hasLen && hasNum && hasUpper && hasSpec){ b.classList.remove('btn-locked'); b.style.opacity = "1"; b.style.cursor = "pointer"; } else { b.classList.add('btn-locked'); b.style.opacity = "0.5"; b.style.cursor = "not-allowed"; }
}

async function sendVerificationCode(){
    const e = document.getElementById('reg-email').value;
    if(!e.includes('@')) return showToast("Email inválido", 'error');
    const endpoint = isResetMode ? '/api/reset/request' : '/api/send-code';
    try {
        const res = await fetch(`${API_URL}${endpoint}`,{ method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({email: e}) });
        const d = await res.json();
        if(d.success) { showToast("Código de segurança enviado!"); document.getElementById('group-code').style.display='block'; sfx.success(); } else { showToast(d.msg, 'error'); }
    } catch(err) { showToast("Erro na conexão.", 'error'); }
}

async function performAuth(){
    const n=document.getElementById('reg-name').value, p=document.getElementById('reg-pass').value, em=document.getElementById('reg-email').value, cd=document.getElementById('reg-code').value;
    const b=document.getElementById('btn-register-submit'), old=b.innerText;
    
    if(isResetMode) {
        if(!em || !cd || !p) return showToast("Preencha o email, o código e a nova senha.",'error');
        b.innerText="PROCESSANDO...";
        try {
            const res = await fetch(`${API_URL}/api/reset/confirm`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({email:em, code:cd, newPassword:p}) });
            const d = await res.json();
            if(d.success) { showToast("Senha forjada com sucesso!"); sfx.success(); document.getElementById('reg-pass').value=''; document.getElementById('reg-code').value=''; isLoginMode = false; toggleAuthMode(); } else { showToast(d.msg, 'error'); sfx.error(); }
        } catch(err) { showToast("Erro no servidor", 'error'); }
        b.innerText=old; return;
    }

    if(isLoginMode && (!n||!p)) return showToast("Preencha Codinome e Senha",'error');
    if(!isLoginMode && (!n||!p||!em||!cd)) return showToast("Preencha todos os campos",'error');

    b.innerText="...";
    try{
        const body={username:n,password:p};
        if(!isLoginMode){ body.email=em; body.code=cd; }
        const res=await fetch(`${API_URL}/api/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
        const d=await res.json();
        if(d.success){
            isLoggedIn=true;sfx.success();
            if(d.token) localStorage.setItem('auth-token', d.token);
            currentUsername=d.user.username; userFragments=d.user.fragments||0; userLevel=d.user.level||1;
            if(d.user.addedStats)userAddedStats=d.user.addedStats;
            if(d.user.classId)currentClassId=d.user.classId;
            if(d.user.inventory)myInventory=d.user.inventory; 
            if(d.user.combatInventory) myCombatInventory = d.user.combatInventory; 
            if(d.user.materials) myMaterials = d.user.materials; 
            if(d.user.bio){ const bioEl = document.getElementById('profile-bio-input'); if(bioEl) bioEl.value=d.user.bio; }
            
            if(d.user.profilePic && d.user.profilePic.length > 20){
                currentProfilePic = d.user.profilePic;
                const p1 = document.getElementById('profile-img-display'), p2 = document.getElementById('feed-creator-img-display'), p3 = document.getElementById('config-preview-img');
                if(p1) { p1.style.backgroundImage = `url('${d.user.profilePic}')`; p1.innerHTML = ''; }
                if(p2) { p2.style.backgroundImage = `url('${d.user.profilePic}')`; p2.innerHTML = ''; }
                if(p3) { p3.style.backgroundImage = `url('${d.user.profilePic}')`; p3.innerHTML = ''; }
                const defIcon = document.getElementById('default-profile-icon');
                if(defIcon) defIcon.style.display = 'none';
            }

            if(d.user.equippedBadges && d.user.equippedBadges.length>=4) equippedSlots=d.user.equippedBadges; else equippedSlots=[null,null,null,null];
            if(d.user.equipment) updatePaperDoll(d.user.equipment);

            userPostsCount = d.user.postsCount || 0; userLastPostDate = d.user.lastPostDate || "";
            userXp=d.user.xp||0; userXpTarget=d.user.xpToNextLevel||1000;
            compTutorial=d.user.completedTutorials||[]; compDaily=d.user.completedDaily||[]; compWeekly=d.user.completedWeekly||[]; compClass=d.user.completedClassMissions||[];
            myFriends = d.user.friends || []; myFriendRequests = d.user.friendRequestsReceived || []; myChallenges = d.user.challengesReceived || []; 
            const used=userAddedStats.str+userAddedStats.agi+userAddedStats.int+userAddedStats.tec; availableAttributePoints=(userLevel*3)-used; if(availableAttributePoints<0)availableAttributePoints=0;
            
            if (d.user.isAdmin) { isUserAdmin = true; document.body.classList.add('is-admin'); } else { isUserAdmin = false; document.body.classList.remove('is-admin'); }
            
            document.getElementById('profile-display-name').innerText=d.user.username.toUpperCase();
            document.getElementById('profile-tag').innerText=d.user.tag;
            document.getElementById('frag-count').innerText=userFragments;
            updateXpBar(); calculateFrontendCombatStats(); renderBackpack();
            
            if(d.user.clan){currentClan=d.user.clan;setupClanUI(d.user.clan);} else if(d.user.clanInvites&&d.user.clanInvites.length>0)renderInvites(d.user.clanInvites);
            document.querySelectorAll('.restricted-menu').forEach(e=>{e.style.display='flex'; if(e.classList.contains('mobile-nav') && window.innerWidth > 950) e.style.display='none';});
            document.getElementById('login-area').style.display='none';
            document.getElementById('user-stats-area').style.display='flex'; 
            closeLoginModal(); 
            renderFeed(); renderBadgeSlots(); renderFriendList(); renderFriendRequests(); renderDuelRequests();
            try { if(currentClassId)showProfileSheet();else initProfileClasses(); } catch(e){}
            checkTutorialProgress(); renderMissions();
            showToast("ACESSO AUTORIZADO.");
            startAutoRefresh();
        }else{showToast(d.msg,'error');sfx.error();}
    }catch(e){showToast("Erro: " + e.message,'error');}
    b.innerText=old;
}
function logout(){ openConfirmModal("Desconectar do sistema?", () => { isLoggedIn = false; currentUsername = null; localStorage.removeItem('auth-token'); document.querySelectorAll('.restricted-menu').forEach(e => {e.style.display='none';}); document.getElementById('login-area').style.display='block'; document.getElementById('user-stats-area').style.display='none'; document.body.classList.remove('is-admin'); showToast("Sessão encerrada."); sfx.click(); switchView('feed', document.querySelector('.menu-list li:first-child')); }); }
function deleteMyAccount(){ openConfirmModal("ATENÇÃO: ISSO É IRREVERSÍVEL. APAGAR CONTA?", async () => { try { const res = await fetch(`${API_URL}/api/user/delete`, { method: 'DELETE', headers: getAuthHeaders() }); const d = await res.json(); if(d.success){ showToast("Conta deletada."); localStorage.clear(); location.reload(); } else { showToast("Erro ao deletar.", 'error'); } } catch(e) { showToast("Erro de conexão.", 'error'); } }); }

// --- ATUALIZAÇÃO EM BACKGROUND (SYNC) ---
let refreshInterval;
function startAutoRefresh() {
    if(refreshInterval) clearInterval(refreshInterval);
    refreshInterval = setInterval(() => {
        syncGameState(); 
        const rankingView = document.getElementById('view-ranking');
        if (rankingView && rankingView.classList.contains('active-view')) {
            const isUserTab = document.getElementById('tab-rank-users').classList.contains('active');
            loadRanking(isUserTab ? 'users' : 'clans');
        }
    }, 10000); 
}
function stopAutoRefresh() { if(refreshInterval) clearInterval(refreshInterval); }

async function syncGameState() {
    if(!isLoggedIn) return;
    try {
        const res = await fetch(`${API_URL}/api/user/sync`, { method: 'POST', headers: getAuthHeaders() });
        const d = await res.json();
        if(d.success && d.user) {
            if(!crashRunning) {
                userFragments = d.user.fragments;
                const fragEl = document.getElementById('frag-count'), storeFragEl = document.getElementById('store-frag-display');
                if(fragEl) fragEl.innerText = userFragments; if(storeFragEl) storeFragEl.innerText = userFragments;
            }
            userLevel = d.user.level; userXp = d.user.xp;
            myFriends = d.user.friends || []; myFriendRequests = d.user.friendRequestsReceived || [];
            if(d.user.challengesReceived) { myChallenges = d.user.challengesReceived; if(document.getElementById('view-arena').classList.contains('active-view')) renderDuelRequests(); }
            if(d.user.inventory) myInventory = d.user.inventory; 
            if(d.user.materials) myMaterials = d.user.materials;
            if(d.user.combatInventory) { myCombatInventory = d.user.combatInventory; if (document.getElementById('view-pve').classList.contains('active-view')) renderBackpack(); } 
            
            if (d.user.isAdmin) { document.body.classList.add('is-admin'); isUserAdmin = true; } else { document.body.classList.remove('is-admin'); isUserAdmin = false; }
            
            compTutorial = d.user.completedTutorials || []; compDaily = d.user.completedDaily || []; compWeekly = d.user.completedWeekly || []; compClass = d.user.completedClassMissions || [];
            userPostsCount = d.user.postsCount || 0; userLastPostDate = d.user.lastPostDate || "";
            const used=userAddedStats.str+userAddedStats.agi+userAddedStats.int+userAddedStats.tec; availableAttributePoints=(userLevel*3)-used; if(availableAttributePoints<0)availableAttributePoints=0;
            updateXpBar();
            const pointsEl = document.getElementById('attr-points-val'); if(pointsEl) pointsEl.innerText = availableAttributePoints;
            document.querySelectorAll('.stat-plus-btn').forEach(btn=>{if(availableAttributePoints>0)btn.classList.remove('disabled');else btn.classList.add('disabled');});
            calculateFrontendCombatStats();

            if(currentNetworkTab === 'agents' && document.getElementById('view-connections').classList.contains('active-view')) { renderFriendList(); renderFriendRequests(); }
            checkTutorialProgress();
            if(document.getElementById('view-missions').classList.contains('active-view')) renderMissions();
            if(document.getElementById('pve-tab-forge').style.display === 'block') { if(document.getElementById('btn-sub-craft').classList.contains('active')) renderForge(); else renderUpgradeStation(); }
        }
    } catch(e) {}
}

function updateXpBar(){
    const lvlEl = document.getElementById('sidebar-level');
    if(lvlEl) lvlEl.innerText = userLevel;
    const xpAtual = Math.floor(userXp), xpObjetivo = Math.floor(userXpTarget);
    let pct = (xpAtual / xpObjetivo) * 100;
    if(pct > 100) pct = 100;
    const bar = document.querySelector('.level-bar-fill');
    if(bar) { bar.style.width = pct + '%'; bar.parentElement.title = `Progresso: ${xpAtual} / ${xpObjetivo} XP`; }
    const tooltip = document.getElementById('xp-tooltip-display');
    if(tooltip) tooltip.innerText = `${xpAtual} / ${xpObjetivo} XP`;
}

// --- CONFIGURAÇÃO DE PERFIL E UPLOAD ---
document.getElementById('config-pic-upload').addEventListener('change', async function(e){
    const file = e.target.files[0];
    if(!file) return;
    try {
        const compressedBase64 = await compressImage(file, 150, 0.7);
        const p1 = document.getElementById('profile-img-display'), p2 = document.getElementById('feed-creator-img-display'), p3 = document.getElementById('config-preview-img');
        if(p1) { p1.style.backgroundImage = `url('${compressedBase64}')`; p1.innerHTML = ''; }
        if(p2) { p2.style.backgroundImage = `url('${compressedBase64}')`; p2.innerHTML = ''; }
        if(p3) { p3.style.backgroundImage = `url('${compressedBase64}')`; p3.innerHTML = ''; }
        const defIcon = document.getElementById('default-profile-icon');
        if(defIcon) defIcon.style.display = 'none';
        currentProfilePic = compressedBase64;
        saveProfileData(true); 
        showToast("Foto leve e salva!");
    } catch(err) { showToast("Erro ao processar imagem", 'error'); }
});

async function saveProfileData(silent = false){
    if(!isLoggedIn)return;
    const btn = document.getElementById('btn-save-profile'); let old = "";
    if(btn && !silent) { old = btn.innerText; btn.innerText = "SALVANDO..."; }
    try{
        const bioEl = document.getElementById('profile-bio-input');
        const bioVal = bioEl ? bioEl.value : "";
        const res = await fetch(`${API_URL}/api/user/update`, { method:'POST', headers: getAuthHeaders(), body:JSON.stringify({ bio: bioVal, classId: currentClassId, profilePic: currentProfilePic, addedStats: userAddedStats, equippedBadges: equippedSlots, inventory: myInventory }) });
        const d = await res.json();
        if(d.success){ if(!silent) { showToast("PERFIL SALVO!"); sfx.success(); } renderMissions(); calculateFrontendCombatStats(); } 
        else { if(!silent) showToast("Erro ao salvar", 'error'); }
    }catch(e){ if(!silent) showToast("Erro conexão", 'error'); }
    if(btn && !silent) { btn.innerText = "SALVO!"; setTimeout(() => btn.innerText = old || "[ SALVAR DADOS DO PERFIL ]", 2000); }
}

async function inspectUser(targetUser) {
    if(!targetUser) return;
    try {
        const res = await fetch(`${API_URL}/api/user/inspect`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ targetUsername: targetUser }) });
        const d = await res.json();
        if(d.success && d.user) {
            const u = d.user;
            document.getElementById('inspect-name').innerText = u.username.toUpperCase(); document.getElementById('inspect-tag').innerText = u.tag;
            document.getElementById('inspect-clan').innerText = u.clan ? `[${u.clan}]` : 'Sem Clã'; document.getElementById('inspect-bio').innerText = u.bio || "Nenhum dado disponível.";
            const img = document.getElementById('inspect-img');
            if(u.profilePic && u.profilePic.length > 20) { img.style.backgroundImage = `url('${u.profilePic}')`; img.innerHTML = ''; } 
            else { img.style.backgroundImage = 'none'; img.innerHTML = '<i class="fas fa-user" style="color:#666;font-size:2rem;display:flex;align-items:center;justify-content:center;height:100%;"></i>'; }
            document.getElementById('inspect-lvl').innerText = u.level;
            const cObj = classes.find(c => c.id === u.classId); document.getElementById('inspect-class').innerText = cObj ? cObj.name : 'Recruta';
            const baseStats = cObj ? cObj.stats : {str:5,agi:5,int:5,tec:5}, added = u.addedStats || {str:0,agi:0,int:0,tec:0};
            document.getElementById('inspect-str').innerText = baseStats.str + added.str; document.getElementById('inspect-agi').innerText = baseStats.agi + added.agi;
            document.getElementById('inspect-int').innerText = baseStats.int + added.int; document.getElementById('inspect-tec').innerText = baseStats.tec + added.tec;
            const badgeContainer = document.getElementById('inspect-badges-container'); badgeContainer.innerHTML = '';
            if(u.equippedBadges && u.equippedBadges.length > 0) {
                u.equippedBadges.forEach(bid => {
                    if(bid) { const bItem = storeItems.find(x => x.id === bid); if(bItem) badgeContainer.innerHTML += `<div class="inspect-badge-slot"><i class="fas ${bItem.icon}"></i></div>`; } 
                    else { badgeContainer.innerHTML += `<div class="inspect-badge-slot" style="opacity:0.3;">-</div>`; }
                });
            } else { badgeContainer.innerHTML = '<span style="color:#666;font-size:0.7rem;">Nenhuma insígnia visível.</span>'; }
            document.getElementById('modal-inspect-profile').style.display = 'flex'; sfx.click();
        } else { showToast("Erro ao acessar dossiê.", 'error'); }
    } catch(e) { showToast("Falha na rede.", 'error'); }
}
function closeInspect() { document.getElementById('modal-inspect-profile').style.display = 'none'; sfx.click(); }

// --- PAINEL DE ADMINISTRAÇÃO ---
function sendAdminAction(action) {
    const target = document.getElementById('admin-target').value;
    let amount = document.getElementById('admin-amount').value;
    if(!target) return showToast("Defina um alvo!", 'error');
    if(action !== 'ban_user' && (!amount || amount == "")) return showToast("Defina uma quantidade!", 'error');
    if(action === 'ban_user') amount = 0; 

    const confirmMsg = action === 'ban_user' ? `Deseja realmente BANIR e APAGAR a conta de ${target.toUpperCase()}?` : `Executar ${action.toUpperCase()} com valor ${amount} em ${target.toUpperCase()}?`;
    openConfirmModal(confirmMsg, async () => {
        try {
            const res = await fetch(`${API_URL}/api/admin/action`, { method: "POST", headers: getAuthHeaders(), body: JSON.stringify({ targetUser: target, action: action, amount: amount }) });
            const data = await res.json();
            if (data.success) { showToast(data.msg); syncGameState(); } else { showToast(data.msg, "error"); }
        } catch(e) { showToast("Erro de conexão.", 'error'); }
    });
}