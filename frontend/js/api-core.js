let currentRun = null;
let API_URL = "https://4c2ff398-2ee2-4a64-b0df-15a3e1f6f4a3-00-3j39wgpzocu2g.worf.replit.dev".trim(); 
if(API_URL.endsWith('/')) API_URL = API_URL.slice(0, -1);
console.log("CONECTADO EM:", API_URL);

// --- LIGAÇÃO WEBSOCKET ---
const socket = io(API_URL);
socket.on("update_feed", () => {
    if (document.getElementById('view-feed').classList.contains('active-view')) renderFeed(true);
});

function getAuthHeaders() {
    return { 'Content-Type': 'application/json', 'auth-token': localStorage.getItem('auth-token') || '' };
}

// --- SISTEMAS GERAIS & AUDIO ---
const audioCtx = new (window.AudioContext||window.webkitAudioContext)();
let masterGain = audioCtx.createGain(); 
masterGain.connect(audioCtx.destination); 
masterGain.gain.value = 0.5;

function playBeep(f,t,d){
    if(masterGain.gain.value===0)return;
    if(audioCtx.state==='suspended')audioCtx.resume();
    const o=audioCtx.createOscillator();
    const g=audioCtx.createGain();
    o.type=t;o.frequency.value=f;
    g.gain.setValueAtTime(0.1,audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,audioCtx.currentTime+d);
    o.connect(g);g.connect(masterGain);o.start();o.stop(audioCtx.currentTime+d);
}
const sfx={
    click:()=>playBeep(1200,'triangle',0.1),
    success:()=>playBeep(800,'square',0.1),
    error:()=>playBeep(150,'sawtooth',0.3),
    up:()=>playBeep(1500,'sine',0.3)
};

function updateVolume(val){ masterGain.gain.value = val / 100; if(val > 0) isMuted = false; }
let isMuted = false;
function toggleMute(){isMuted=!isMuted;masterGain.gain.value=isMuted?0:0.5;sfx.click();}

// --- UI UTILS ---
function showToast(m,t='info'){
    const e=document.getElementById('toast-notification');
    document.getElementById('toast-msg').innerText=m;
    e.className=`celestella-toast show ${t==='error'?'error':''}`;
    setTimeout(()=>e.classList.remove('show'),3000);
}
function openConfirmModal(m,a){document.getElementById('confirm-msg').innerText=m;document.getElementById('modal-confirm').style.display='flex';pendingConfirmAction=a;sfx.click();}
function closeConfirmModal(){document.getElementById('modal-confirm').style.display='none';pendingConfirmAction=null;sfx.click();}
function executeConfirm(){if(pendingConfirmAction)pendingConfirmAction();closeConfirmModal();}
function openAlertModal(title, msg) { document.getElementById('alert-title').innerText = title; document.getElementById('alert-msg').innerHTML = msg; document.getElementById('modal-alert').style.display = 'flex'; sfx.click(); }
function closeAlertModal() { document.getElementById('modal-alert').style.display = 'none'; sfx.click(); }
function toggleCRT(enabled){ const overlay = document.getElementById('crt-overlay'); if(enabled) overlay.classList.remove('hidden'); else overlay.classList.add('hidden'); sfx.click(); }
function changeTheme(n,b){document.querySelectorAll('.theme-btn').forEach(btn=>btn.classList.remove('active'));b.classList.add('active');const r=document.documentElement;let bg,c,a;if(n==='neon'){bg='#050505';c='#d966ff';a='#00f7ff';}else if(n==='matrix'){bg='#000500';c='#00ff41';a='#00ff41';}else if(n==='sith'){bg='#050000';c='#ff0000';a='#ff4500';}r.style.setProperty('--term-bg',bg);r.style.setProperty('--term-color',c);r.style.setProperty('--term-accent',a);sfx.click();}

// --- COMPRESSÃO DE IMAGENS NATIVA ---
function compressImage(file, maxWidth, quality) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = function(event) {
            if (file.type === 'image/gif') { resolve(event.target.result); return; }
            const img = new Image();
            img.src = event.target.result;
            img.onload = function() {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                let width = img.width, height = img.height;
                if (width > maxWidth) { height *= maxWidth / width; width = maxWidth; }
                canvas.width = width; canvas.height = height;
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', quality));
            };
            img.onerror = error => reject(error);
        };
        reader.onerror = error => reject(error);
    });
}let currentRun = null;
let API_URL = "https://4c2ff398-2ee2-4a64-b0df-15a3e1f6f4a3-00-3j39wgpzocu2g.worf.replit.dev".trim(); 
if(API_URL.endsWith('/')) API_URL = API_URL.slice(0, -1);
console.log("CONECTADO EM:", API_URL);

// --- LIGAÇÃO WEBSOCKET ---
const socket = io(API_URL);
socket.on("update_feed", () => {
    if (document.getElementById('view-feed').classList.contains('active-view')) renderFeed(true);
});

function getAuthHeaders() {
    return { 'Content-Type': 'application/json', 'auth-token': localStorage.getItem('auth-token') || '' };
}

// --- SISTEMAS GERAIS & AUDIO ---
const audioCtx = new (window.AudioContext||window.webkitAudioContext)();
let masterGain = audioCtx.createGain(); 
masterGain.connect(audioCtx.destination); 
masterGain.gain.value = 0.5;

function playBeep(f,t,d){
    if(masterGain.gain.value===0)return;
    if(audioCtx.state==='suspended')audioCtx.resume();
    const o=audioCtx.createOscillator();
    const g=audioCtx.createGain();
    o.type=t;o.frequency.value=f;
    g.gain.setValueAtTime(0.1,audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,audioCtx.currentTime+d);
    o.connect(g);g.connect(masterGain);o.start();o.stop(audioCtx.currentTime+d);
}
const sfx={
    click:()=>playBeep(1200,'triangle',0.1),
    success:()=>playBeep(800,'square',0.1),
    error:()=>playBeep(150,'sawtooth',0.3),
    up:()=>playBeep(1500,'sine',0.3)
};

function updateVolume(val){ masterGain.gain.value = val / 100; if(val > 0) isMuted = false; }
let isMuted = false;
function toggleMute(){isMuted=!isMuted;masterGain.gain.value=isMuted?0:0.5;sfx.click();}

// --- UI UTILS ---
function showToast(m,t='info'){
    const e=document.getElementById('toast-notification');
    document.getElementById('toast-msg').innerText=m;
    e.className=`celestella-toast show ${t==='error'?'error':''}`;
    setTimeout(()=>e.classList.remove('show'),3000);
}
function openConfirmModal(m,a){document.getElementById('confirm-msg').innerText=m;document.getElementById('modal-confirm').style.display='flex';pendingConfirmAction=a;sfx.click();}
function closeConfirmModal(){document.getElementById('modal-confirm').style.display='none';pendingConfirmAction=null;sfx.click();}
function executeConfirm(){if(pendingConfirmAction)pendingConfirmAction();closeConfirmModal();}
function openAlertModal(title, msg) { document.getElementById('alert-title').innerText = title; document.getElementById('alert-msg').innerHTML = msg; document.getElementById('modal-alert').style.display = 'flex'; sfx.click(); }
function closeAlertModal() { document.getElementById('modal-alert').style.display = 'none'; sfx.click(); }
function toggleCRT(enabled){ const overlay = document.getElementById('crt-overlay'); if(enabled) overlay.classList.remove('hidden'); else overlay.classList.add('hidden'); sfx.click(); }
function changeTheme(n,b){document.querySelectorAll('.theme-btn').forEach(btn=>btn.classList.remove('active'));b.classList.add('active');const r=document.documentElement;let bg,c,a;if(n==='neon'){bg='#050505';c='#d966ff';a='#00f7ff';}else if(n==='matrix'){bg='#000500';c='#00ff41';a='#00ff41';}else if(n==='sith'){bg='#050000';c='#ff0000';a='#ff4500';}r.style.setProperty('--term-bg',bg);r.style.setProperty('--term-color',c);r.style.setProperty('--term-accent',a);sfx.click();}

// --- COMPRESSÃO DE IMAGENS NATIVA ---
function compressImage(file, maxWidth, quality) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = function(event) {
            if (file.type === 'image/gif') { resolve(event.target.result); return; }
            const img = new Image();
            img.src = event.target.result;
            img.onload = function() {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                let width = img.width, height = img.height;
                if (width > maxWidth) { height *= maxWidth / width; width = maxWidth; }
                canvas.width = width; canvas.height = height;
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', quality));
            };
            img.onerror = error => reject(error);
        };
        reader.onerror = error => reject(error);
    });
}