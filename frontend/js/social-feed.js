// --- UPLOAD E PREVIEW DE MÍDIA ---
function triggerFileUpload() { document.getElementById('feed-file-upload').click(); }
document.getElementById('feed-file-upload').addEventListener('change', async function(e) {
    const file = e.target.files[0];
    if (!file) return;
    if(file.size > 5 * 1024 * 1024) { showToast("Arquivo muito grande (Max 5MB)", 'error'); this.value = ""; return; }
    try {
        const compressedBase64 = await compressImage(file, 800, 0.7);
        pendingMediaData = compressedBase64; 
        const previewContainer = document.getElementById('media-preview-container');
        const previewImg = document.getElementById('media-preview-img');
        previewImg.src = pendingMediaData;
        previewContainer.style.display = 'block';
    } catch (err) { showToast("Erro ao processar imagem", 'error'); this.value = ""; }
});
function clearFileUpload() { document.getElementById('feed-file-upload').value = ""; pendingMediaData = null; document.getElementById('media-preview-container').style.display = 'none'; }

// --- FEED PRINCIPAL ---
function toggleBountyInput() {
    const container = document.getElementById('bounty-input-container');
    container.style.display = container.style.display === 'none' ? 'block' : 'none';
    sfx.click();
}

async function publishPost(){
    if(!isLoggedIn){showToast("Login necessário.",'error');return;}
    const t = document.getElementById('new-post-text').value;
    const bountyContainer = document.getElementById('bounty-input-container');
    const isBounty = bountyContainer.style.display === 'block';
    const bountyAmount = document.getElementById('bounty-amount-input').value;

    if(!t && !pendingMediaData) return showToast("Escreva ou anexe algo...",'error');
    if(isBounty && (!bountyAmount || bountyAmount <= 0)) return showToast("Valor do contrato inválido.", 'error');
    if(isBounty && userFragments < bountyAmount) return showToast("Frags insuficientes para o contrato.", 'error');

    const btn = event.target; const oldTxt = btn.innerText; btn.innerText = "ENVIANDO...";
    try{
        let endpoint = isBounty ? '/api/feed/bounty' : '/api/feed';
        let bodyData = { tag:document.getElementById('profile-tag').innerText, authorPic: currentProfilePic, text:t, mediaUrl: pendingMediaData, mediaType: pendingMediaData ? 'image' : null };
        if(isBounty) bodyData.bountyAmount = Number(bountyAmount);

        const r = await fetch(`${API_URL}${endpoint}`,{ method:'POST', headers: getAuthHeaders(), body:JSON.stringify(bodyData) });
        const d = await r.json();
        if(d.success){
            document.getElementById('new-post-text').value=''; 
            document.getElementById('bounty-amount-input').value='';
            bountyContainer.style.display = 'none';
            clearFileUpload(); 
            if(isBounty) {
                userFragments = d.newBalance; document.getElementById('frag-count').innerText = userFragments;
                const storeFragEl = document.getElementById('store-frag-display'); if(storeFragEl) storeFragEl.innerText = userFragments;
            }
            renderFeed(true); sfx.success(); showToast("Enviado!");
            userPostsCount++; userLastPostDate=new Date().toISOString().split('T')[0];
            renderMissions(); 
        }else showToast(d.msg || "Erro.",'error');
    }catch(e){showToast("Erro ao enviar.",'error');}
    btn.innerText = oldTxt;
}

async function renderFeed(silent = false){
    if(document.activeElement && document.activeElement.tagName === 'INPUT' && document.activeElement.classList.contains('comment-input')) return;
    const c=document.getElementById('feed-container');
    if(!silent) c.innerHTML='<div style="text-align:center;padding:20px;color:#666;">Buscando sinal...</div>';
    try{
        const r=await fetch(`${API_URL}/api/feed`); const p=await r.json(); 
        c.innerHTML='';
        if(p.length===0){c.innerHTML='<div style="text-align:center;color:#444;">Frequência silenciosa.</div>';return;}
        p.forEach(x=>{
            let m='';
            if(x.mediaUrl){ if(x.mediaType==='image') m=`<img src="${x.mediaUrl}" class="feed-img">`; else if(x.mediaType==='video'){const vidId=x.mediaUrl.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/)?.[1];m=`<iframe class="feed-video-frame" src="https://www.youtube.com/embed/${vidId}"></iframe>`;}}
            let avatarHTML = `<div class="feed-avatar" style="display:flex;align-items:center;justify-content:center;"><i class="fas fa-user" style="color:#666;"></i></div>`;
            if(x.authorPic && x.authorPic.length > 20) { avatarHTML = `<div class="feed-avatar" onclick="inspectUser('${x.author}')" style="cursor:pointer;background-image:url('${x.authorPic}');background-size:cover;background-position:center;"></div>`; }
            else { avatarHTML = `<div class="feed-avatar" onclick="inspectUser('${x.author}')" style="cursor:pointer;display:flex;align-items:center;justify-content:center;"><i class="fas fa-user" style="color:#666;"></i></div>`; }
            let commentsHTML = '';
            if(x.comments && x.comments.length > 0) {
                x.comments.forEach(com => {
                    let comAvatar = `<div class="comment-avatar" style="display:flex;align-items:center;justify-content:center;"><i class="fas fa-user" style="color:#666;font-size:0.8rem;"></i></div>`;
                    if(com.authorPic && com.authorPic.length > 20) comAvatar = `<div class="comment-avatar" style="background-image:url('${com.authorPic}');background-size:cover;background-position:center;"></div>`;
                    commentsHTML += `<div class="comment-item">${comAvatar}<div class="comment-content"><div class="comment-author" onclick="inspectUser('${com.author}')" style="cursor:pointer;">${com.author}</div><div style="color:#ccc;">${com.text}</div></div></div>`;
                });
            } else { commentsHTML = '<div style="text-align:center;color:#666;font-size:0.7rem;padding:10px;">Sem comentários ainda.</div>'; }
            const isLiked = x.likedBy && x.likedBy.includes(currentUsername);
            const likeIconClass = isLiked ? 'fas fa-heart' : 'far fa-heart', likeBtnClass = isLiked ? 'action-icon liked' : 'action-icon';
            let repostHeader = ''; if(x.isRepost) repostHeader = `<div style="font-size:0.7rem;color:var(--gold-color);margin-bottom:5px;"><i class="fas fa-retweet"></i> Repostado de ${x.originalAuthor || 'Desconhecido'}</div>`;
            const isOpen = openCommentsIds.includes(x._id) ? 'open' : '';

            let isBountyCard = x.isBounty ? 'bounty-card' : ''; let bountyHtml = '';
            if(x.isBounty) {
                let huntBtn = '';
                if(x.bountyStatus === 'open') huntBtn = `<button class="btn-hunt" onclick="acceptBounty('${x._id}', '${x.author}')">ACEITAR CONTRATO (${x.bountyAmount}$)</button>`;
                else huntBtn = `<button class="btn-hunt closed" disabled>CONTRATO ENCERRADO</button><div class="bounty-winner">VENCEDOR: ${x.bountyWinner || 'Desconhecido'}</div>`;
                bountyHtml = `<div style="margin-top:15px; background:rgba(0,0,0,0.5); padding:15px; border-radius:8px;"><div class="bounty-header">WANTED</div><div class="bounty-reward"><i class="fas fa-skull"></i> RECOMPENSA TOTAL: ${x.bountyAmount * 2} FRAGS</div>${huntBtn}</div>`;
            }

            c.innerHTML+=`
            <div class="feed-item ${isBountyCard}">
                ${repostHeader}
                ${x.isBounty && x.bountyStatus === 'open' ? '<div style="color:#ff6600;font-size:0.7rem;margin-bottom:10px;"><i class="fas fa-broadcast-tower"></i> SINAL DE CAÇADA INTERCEPTADO</div>' : ''}
                <div class="feed-header">
                    ${avatarHTML}
                    <div>
                        <div style="font-weight:bold;color:var(--term-accent);cursor:pointer;" onclick="inspectUser('${x.author}')">${x.author} <span style="font-size:0.7rem;color:#888;">${x.tag}</span></div>
                        <div style="font-size:0.7rem;color:#555;">${new Date(x.createdAt).toLocaleTimeString()}</div>
                    </div>
                </div>
                <div style="color:#ddd;white-space:pre-wrap;">${x.text}</div>${m}
                ${bountyHtml}
                <div class="feed-actions">
                    <div class="feed-btn-group">
                        <div class="${likeBtnClass}" onclick="likePost('${x._id}')"><i class="${likeIconClass}"></i> ${x.likes || 0}</div>
                        <div class="action-icon" onclick="toggleComments('${x._id}')"><i class="far fa-comment"></i> ${x.comments ? x.comments.length : 0}</div>
                        <div class="action-icon" onclick="repostPost('${x._id}')"><i class="fas fa-retweet"></i> ${x.reposts || 0}</div>
                    </div>
                </div>
                <div id="comments-${x._id}" class="comments-section ${isOpen}">
                    <div class="comment-input-box">
                        <input type="text" id="input-comment-${x._id}" class="comment-input" placeholder="Comentar..." onfocus="stopAutoRefresh()" onblur="startAutoRefresh()">
                        <button class="btn-action" style="width:auto;margin:0;padding:5px 10px;" onclick="submitComment('${x._id}')"><i class="fas fa-paper-plane"></i></button>
                    </div>
                    <div class="comment-list">${commentsHTML}</div>
                </div>
            </div>`;
        });
    }catch(e){if(!silent) c.innerHTML='Erro no feed.';}
}

function toggleComments(id) {
    const el = document.getElementById(`comments-${id}`);
    if(el.classList.contains('open')) { el.classList.remove('open'); openCommentsIds = openCommentsIds.filter(pid => pid !== id); } 
    else { el.classList.add('open'); if(!openCommentsIds.includes(id)) openCommentsIds.push(id); }
}

async function submitComment(postId) {
    if(!isLoggedIn) return showToast("Logue para comentar", 'error');
    const input = document.getElementById(`input-comment-${postId}`), text = input.value; if(!text) return;
    input.value = ""; 
    const list = document.querySelector(`#comments-${postId} .comment-list`);
    if(list) {
        if(list.innerHTML.includes('Sem comentários ainda')) list.innerHTML = '';
        let myAvatar = `<div class="comment-avatar" style="display:flex;align-items:center;justify-content:center;"><i class="fas fa-user" style="color:#666;font-size:0.8rem;"></i></div>`;
        if(currentProfilePic && currentProfilePic.length > 20) myAvatar = `<div class="comment-avatar" style="background-image:url('${currentProfilePic}');background-size:cover;background-position:center;"></div>`;
        list.innerHTML += `<div class="comment-item" style="border-left: 2px solid var(--term-accent);">${myAvatar}<div class="comment-content"><div class="comment-author" style="color:var(--term-accent);">${currentUsername}</div><div style="color:#ccc;">${text}</div></div></div>`;
        const commentBtn = document.querySelector(`[onclick="toggleComments('${postId}')"]`);
        if(commentBtn) { let count = parseInt(commentBtn.innerText.trim()) || 0; commentBtn.innerHTML = `<i class="far fa-comment"></i> ${count + 1}`; }
    }
    try { await fetch(`${API_URL}/api/feed/comment`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ postId: postId, text: text, authorPic: currentProfilePic }) }); showToast("Comentado!"); } catch(e) { showToast("Erro de rede", 'error'); }
}

async function likePost(id) { 
    if(!isLoggedIn) return showToast("Logue para curtir", 'error'); 
    const btn = document.querySelector(`[onclick="likePost('${id}')"]`);
    if(btn) {
        const icon = btn.querySelector('i'); let count = parseInt(btn.innerText.trim()) || 0;
        if(btn.classList.contains('liked')) { btn.classList.remove('liked'); icon.className = 'far fa-heart'; count = Math.max(0, count - 1); } 
        else { btn.classList.add('liked'); icon.className = 'fas fa-heart'; count++; }
        btn.innerHTML = `<i class="${icon.className}"></i> ${count}`;
    }
    try { await fetch(`${API_URL}/api/feed/like`, { method:'POST', headers: getAuthHeaders(), body:JSON.stringify({postId: id}) }); } catch(e) {} 
}

async function repostPost(id) { 
    if(!isLoggedIn) return showToast("Logue para repostar", 'error'); 
    openConfirmModal("Repostar isso no seu perfil?", async () => { 
        const btn = document.querySelector(`[onclick="repostPost('${id}')"]`);
        if(btn) { let count = parseInt(btn.innerText.trim()) || 0; btn.innerHTML = `<i class="fas fa-retweet"></i> ${count + 1}`; btn.style.color = "var(--gold-color)"; }
        showToast("Sinal Repostado!");
        const feedContainer = document.getElementById('feed-container');
        if(feedContainer) {
            const tempCard = document.createElement('div'); tempCard.className = 'feed-item'; tempCard.style.opacity = '0.6'; tempCard.style.textAlign = 'center'; tempCard.style.borderLeft = '2px solid var(--gold-color)';
            tempCard.innerHTML = '<i class="fas fa-satellite-dish fa-spin" style="color:var(--gold-color); margin-right:8px;"></i> <span style="color:#aaa;">Retransmitindo sinal pela Holonet...</span>';
            feedContainer.prepend(tempCard); document.getElementById('view-feed').scrollTo({ top: 0, behavior: 'smooth' });
        }
        try { await fetch(`${API_URL}/api/feed/repost`, { method:'POST', headers: getAuthHeaders(), body:JSON.stringify({originalPostId: id, tag: document.getElementById('profile-tag').innerText}) }); } catch(e) {} 
    }); 
}

// --- MISSÕES ---
function checkTutorialProgress(){
    const tt=MISSIONS_LIST.filter(m=>m.type==='tutorial').length,dc=compTutorial.length,tb=document.querySelectorAll('.mission-tab-btn')[0];
    if(tb)tb.innerHTML=`TUTORIAL (${dc}/${tt})`;
    if(dc>=tt){
        document.getElementById('tab-daily').classList.replace('locked','unlocked'); document.getElementById('tab-daily').innerHTML='DIÁRIAS';
        document.getElementById('tab-weekly').classList.replace('locked','unlocked'); document.getElementById('tab-weekly').innerHTML='SEMANAIS';
        document.getElementById('tab-class').classList.replace('locked','unlocked'); document.getElementById('tab-class').innerHTML='CLASSE';
    }
}
function switchMissionTab(tab, btn){
    if(tab!=='tutorial'){const tm=MISSIONS_LIST.filter(m=>m.type==='tutorial'),tt=tm.length;if(compTutorial.length<tt){const missing=tm.find(m=>!compTutorial.includes(m.id));showToast(missing?`Falta: ${missing.title}`:"Complete o Tutorial!",'error');sfx.error();return;}}
    currentMissionTab=tab; document.querySelectorAll('.mission-tab-btn').forEach(b=>b.classList.remove('active'));
    if(btn){btn.classList.add('active');}else{if(tab==='tutorial')document.querySelectorAll('.mission-tab-btn')[0].classList.add('active');if(tab==='daily')document.getElementById('tab-daily').classList.add('active');if(tab==='weekly')document.getElementById('tab-weekly').classList.add('active');if(tab==='class')document.getElementById('tab-class').classList.add('active');}
    renderMissions(); sfx.click();
}
function renderMissions(){
    const c=document.getElementById('missions-list-container'); c.innerHTML='';
    const f=MISSIONS_LIST.filter(m=>m.type===currentMissionTab);
    if(f.length===0){c.innerHTML='<div style="text-align:center;padding:20px;color:#666;">Nada aqui.</div>';return;}
    f.forEach(m=>{
        if(m.type==='class'&&m.reqClass!==currentClassId)return;
        let id=false; if(m.type==='tutorial')id=compTutorial.includes(m.id); if(m.type==='daily')id=compDaily.includes(m.id); if(m.type==='weekly')id=compWeekly.includes(m.id); if(m.type==='class')id=compClass.includes(m.id);
        let b='',s='';
        if(id){s='completed';b=`<button class="btn-done"><i class="fas fa-check"></i> COMPLETA</button>`;}
        else{
            let cc=false; const td=new Date().toISOString().split('T')[0];
            if(m.id==='tut_01')cc=true; if(m.id==='tut_02')cc=(userPostsCount>0);
            const bioCheck = document.getElementById('profile-bio-input'); if(m.id==='tut_03') cc = (bioCheck && bioCheck.value.trim().length >= 5); 
            if(m.id==='tut_04')cc=(currentClassId!==null); if(m.id==='daily_01')cc=true; if(m.id==='daily_02')cc=(userLastPostDate===td);
            if(m.id==='week_01')cc=(userLevel>=5); if(m.type==='class')cc=true;
            if(cc){s='available';b=`<button class="btn-claim" onclick="claimMission('${m.id}')">RESGATAR</button>`;} else{b=`<button class="btn-done" style="color:#666;border-color:#333;">PENDENTE</button>`;}
        }
        c.innerHTML+=`<div class="mission-card ${s}"><div class="mission-info"><h4>${m.title}</h4><p>${m.desc}</p><div class="mission-rewards"><i class="fas fa-gift"></i> ${m.reward.frags || 0}F | ${m.reward.xp || 0}XP</div></div><div>${b}</div></div>`;
    });
}

async function claimMission(id) {
    const btn = event.target; const txt = btn.innerText; btn.innerText = "PROCESSANDO..."; btn.classList.add('disabled'); 
    try {
        const r = await fetch(`${API_URL}/api/missions/claim`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ missionId: id }) });
        const d = await r.json();
        if (d.success) {
            sfx.success(); showToast(d.msg || "Recompensa Resgatada!");
            if (d.newBalance !== undefined) userFragments = d.newBalance; if (d.newXp !== undefined) userXp = d.newXp; if (d.newLevel !== undefined) userLevel = d.newLevel; if (d.newXpTarget !== undefined) userXpTarget = d.newXpTarget;
            if (id.startsWith('tut_') && !compTutorial.includes(id)) compTutorial.push(id); if (id.startsWith('daily_') && !compDaily.includes(id)) compDaily.push(id); if (id.startsWith('week_') && !compWeekly.includes(id)) compWeekly.push(id); if (id.startsWith('class_') && !compClass.includes(id)) compClass.push(id);
            const used = userAddedStats.str + userAddedStats.agi + userAddedStats.int + userAddedStats.tec; availableAttributePoints = (userLevel * 3) - used; if (availableAttributePoints < 0) availableAttributePoints = 0;
            const fragCountEl = document.getElementById('frag-count'); if (fragCountEl) fragCountEl.innerText = userFragments;
            const attrPointsEl = document.getElementById('attr-points-val'); if (attrPointsEl) attrPointsEl.innerText = availableAttributePoints;
            updateXpBar(); checkTutorialProgress(); renderMissions(); updateStatsUI(); syncGameState(); 
        } else { showToast(d.msg, 'error'); sfx.error(); btn.innerText = txt; btn.classList.remove('disabled'); }
    } catch (e) { showToast("Erro comunicação", 'error'); btn.innerText = txt; btn.classList.remove('disabled'); }
}

// --- RANKING ---
async function switchRankingTab(type) {
    document.querySelectorAll('#view-ranking .nav-tab-btn').forEach(btn => btn.classList.remove('active'));
    if(type === 'users') document.getElementById('tab-rank-users').classList.add('active');
    else document.getElementById('tab-rank-clans').classList.add('active');
    loadRanking(type);
}
async function loadRanking(type = 'users') {
    const c = document.getElementById('ranking-container');
    try {
        const res = await fetch(`${API_URL}/api/ranking`); const data = await res.json();
        if(data.success) {
            c.innerHTML = ''; const list = (type === 'users') ? data.topUsers : data.topClans;
            if(list.length === 0) { c.innerHTML = '<div style="text-align:center;color:#666;padding:20px;">Nenhum registro encontrado.</div>'; return; }
            list.forEach((item, index) => {
                let rankClass = index === 0 ? 'rank-1' : index === 1 ? 'rank-2' : index === 2 ? 'rank-3' : '';
                let avatar = '', name = '', details = '', score = '';
                if(type === 'users') {
                    let bg = '#222'; if(item.profilePic && item.profilePic.length > 20) bg = `url('${item.profilePic}')`;
                    avatar = `<div class="rank-avatar" onclick="inspectUser('${item.username}')" style="cursor:pointer;background-image:${bg}; background-size:cover; display:flex; align-items:center; justify-content:center;">${(bg==='#222')?'<i class="fas fa-user" style="color:#666;font-size:0.8rem;"></i>':''}</div>`;
                    name = item.username; details = `<div><span style="cursor:pointer;" onclick="inspectUser('${item.username}')">${name}</span> <span style="font-size:0.7rem;color:#666;">${item.tag}</span></div><div>${item.clan ? '['+item.clan+']' : 'Sem Clã'}</div>`; score = `LVL ${item.level}`;
                } else {
                    avatar = `<div class="rank-avatar" style="display:flex;align-items:center;justify-content:center;font-size:1.2rem;color:var(--gold-color);"><i class="fas fa-crown"></i></div>`;
                    name = item._id; details = `<div>${name}</div><div>${item.membersCount} Membros</div>`; score = `<i class="fas fa-star" style="font-size:0.7rem;"></i> ${item.totalXp}`;
                }
                c.innerHTML += `<div class="rank-card ${rankClass}"><div class="rank-pos">#${index + 1}</div><div class="rank-info">${avatar}<div class="rank-details">${details}</div></div><div class="rank-score">${score}</div></div>`;
            });
        }
    } catch(e) { c.innerHTML = '<div style="text-align:center;color:#666;padding:20px;">Falha na conexão com a Holonet.</div>'; }
}

// INICIALIZADOR GLOBAL
window.onload = function() { 
    renderFeed(); 
    loadEquipmentDB();
    startAutoRefresh(); 
    console.log("Celestella ON."); 
};