const classes = [
    {id:'titan', name:'Titan', icon:'fa-shield-alt', desc:'Muralha de Ferro.', stats:{str:15,agi:2,int:5,tec:8}},
    {id:'bastion', name:'Holo-Bastion', icon:'fa-cube', desc:'Fortaleza Digital.', stats:{str:10,agi:5,int:8,tec:12}},
    {id:'saint', name:'Saint', icon:'fa-notes-medical', desc:'Milagre Médico.', stats:{str:3,agi:5,int:15,tec:12}},
    {id:'chem', name:'Chem-Doc', icon:'fa-prescription-bottle-alt', desc:'Alquimista Tóxico.', stats:{str:5,agi:10,int:10,tec:8}},
    {id:'psy', name:'Psy', icon:'fa-brain', desc:'Mente Mestra.', stats:{str:3,agi:8,int:15,tec:5}},
    {id:'glitch', name:'Glitch', icon:'fa-bug', desc:'Fantasma do Sistema.', stats:{str:2,agi:10,int:12,tec:15}},
    {id:'sheriff', name:'Sheriff', icon:'fa-hat-cowboy', desc:'A Lei do Gatilho.', stats:{str:10,agi:15,int:5,tec:5}},
    {id:'sniper', name:'Sniper', icon:'fa-crosshairs', desc:'Um Tiro, Um Abate.', stats:{str:5,agi:12,int:10,tec:12}},
    {id:'drone', name:'Drone', icon:'fa-robot', desc:'Enxame Mecânico.', stats:{str:2,agi:5,int:12,tec:15}},
    {id:'tamer', name:'Tamer', icon:'fa-dragon', desc:'Mestre das Feras.', stats:{str:12,agi:8,int:10,tec:5}},
    {id:'idol', name:'Idol', icon:'fa-microphone-alt', desc:'A Voz que Guia.', stats:{str:5,agi:10,int:15,tec:8}},
    {id:'broker', name:'Broker', icon:'fa-user-secret', desc:'Mercador de Info.', stats:{str:5,agi:8,int:15,tec:12}},
    {id:'fist', name:'Fist', icon:'fa-fist-raised', desc:'Fúria dos Punhos.', stats:{str:15,agi:8,int:3,tec:5}},
    {id:'reflex', name:'Reflex', icon:'fa-running', desc:'Velocidade da Luz.', stats:{str:8,agi:15,int:5,tec:5}},
    {id:'time', name:'Time', icon:'fa-hourglass-half', desc:'Senhor do Tempo.', stats:{str:5,agi:12,int:8,tec:15}},
    {id:'shadow', name:'Shadow', icon:'fa-skull-crossbones', desc:'Lâmina na Sombra.', stats:{str:8,agi:15,int:10,tec:5}}
];

const MATERIALS_DB_STATIC = {
    'scrap_metal': { name: 'Sucata Cibernética', icon: 'fa-cog' },
    'copper_wire': { name: 'Fio de Cobre', icon: 'fa-plug' },
    'titanium_plate': { name: 'Placa de Titânio', icon: 'fa-layer-group' },
    'plasma_core': { name: 'Núcleo de Plasma', icon: 'fa-sun' }
};

const storeItems = [
    { id: 'role_dev', cat: 'role', rarity: 'epic', name: 'Code Sorcerer', price: 1000, icon: 'fa-terminal', desc: 'Dev Fullstack.' },
    { id: 'role_art', cat: 'role', rarity: 'rare', name: 'Pixel Artisan', price: 800, icon: 'fa-paint-brush', desc: 'Designer / UI.' },
    { id: 'role_vid', cat: 'role', rarity: 'rare', name: 'Frame Master', price: 800, icon: 'fa-film', desc: 'Editor de Vídeo.' },
    { id: 'role_live', cat: 'role', rarity: 'epic', name: 'Holonet Star', price: 1200, icon: 'fa-headset', desc: 'Streamer / Host.' },
    { id: 'role_wri', cat: 'role', rarity: 'common', name: 'Lore Keeper', price: 600, icon: 'fa-book-open', desc: 'Roteirista / Writer.' },
    { id: 'role_aud', cat: 'role', rarity: 'common', name: 'Sound Wave', price: 600, icon: 'fa-music', desc: 'Produtor de Áudio.' },
    { id: 'game_moba', cat: 'game', rarity: 'rare', name: 'Rift Legend', price: 900, icon: 'fa-dragon', desc: 'Dominador de rotas.' },
    { id: 'game_fps', cat: 'game', rarity: 'rare', name: 'Click Head', price: 900, icon: 'fa-bullseye', desc: 'Mira precisa.' },
    { id: 'game_gacha', cat: 'game', rarity: 'epic', name: 'Star Traveler', price: 1500, icon: 'fa-meteor', desc: 'Explorador de mundos.' },
    { id: 'game_souls', cat: 'game', rarity: 'epic', name: 'Bonfire Lit', price: 1200, icon: 'fa-fire', desc: 'Sobrevivente Hardcore.' },
    { id: 'game_retro', cat: 'game', rarity: 'common', name: '8-Bit Hero', price: 700, icon: 'fa-gamepad', desc: 'Amante de Retrô.' },
    { id: 'game_comp', cat: 'game', rarity: 'legendary', name: 'Platinum God', price: 2000, icon: 'fa-medal', desc: '100% Completionist.' },
    { id: 'rpg_tank', cat: 'rpg', rarity: 'common', name: 'Iron Wall', price: 500, icon: 'fa-shield-alt', desc: 'Tank inquebrável.' },
    { id: 'rpg_dps', cat: 'rpg', rarity: 'common', name: 'Crit Hunter', price: 500, icon: 'fa-crosshairs', desc: 'Dano massivo.' },
    { id: 'rpg_sup', cat: 'rpg', rarity: 'common', name: 'Angel Link', price: 500, icon: 'fa-plus-square', desc: 'Suporte / Healer.' },
    { id: 'badge_vip', cat: 'badge', rarity: 'legendary', name: 'Neon Noble', price: 2500, icon: 'fa-crown', desc: 'Apoiador VIP.' },
    { id: 'badge_mvp', cat: 'badge', rarity: 'epic', name: 'Pro Player', price: 1500, icon: 'fa-trophy', desc: 'Jogador de Elite.' },
    { id: 'badge_adm', cat: 'badge', rarity: 'legendary', name: 'Sys Admin', price: 9999, icon: 'fa-fingerprint', desc: 'Acesso Raiz.' }
];

const EQUIPMENT_DB_STATIC = {
    'w_sword_starter': { name: 'Lâmina de Carbono', type: 'mainHand', atk: 12, req: { str: 5 } },
    'w_greatsword_iron': { name: 'Espadão de Ferro', type: 'mainHand', atk: 28, req: { str: 20 } },
    'w_katana_laser': { name: 'Katana Laser', type: 'mainHand', atk: 22, req: { agi: 18, tec: 10 } },
    'w_sniper_proto': { name: 'Rifle Gauss', type: 'mainHand', atk: 35, req: { tec: 25, agi: 10 } },
    'w_dagger_plasma': { name: 'Adaga Plasma', type: 'mainHand', atk: 15, req: { agi: 15 } },
    'w_hammer_grav': { name: 'Martelo Gravitacional', type: 'mainHand', atk: 40, req: { str: 30 } },
    'w_scythe_reaper': { name: 'Foice Cibernética', type: 'mainHand', atk: 26, req: { agi: 20, str: 10 } },
    'o_shield_riot': { name: 'Escudo de Tropa', type: 'offHand', def: 12, req: { str: 10 } },
    'o_dagger_parry': { name: 'Adaga de Aparar', type: 'offHand', atk: 5, def: 3, req: { agi: 15 } },
    'a_head_cyber': { name: 'Visor Tático', type: 'head', def: 6, req: { int: 10 } },
    'a_body_cyber': { name: 'Peitoral de Kevlar', type: 'body', def: 18, req: { str: 12 } },
    'a_legs_cyber': { name: 'Grevas Reforçadas', type: 'legs', def: 10, req: { str: 10 } },
    'a_feet_cyber': { name: 'Botas Magnéticas', type: 'feet', def: 6, req: { agi: 8 } },
    'a_hands_cyber': { name: 'Luvas de Hack', type: 'hands', def: 4, req: { tec: 12 } }
};

const CRAFTING_RECIPES = {
    w_greatsword_iron: { cost: 300, mats: { scrap_metal: 5, titanium_plate: 2 } },
    w_katana_laser: { cost: 500, mats: { titanium_plate: 3, copper_wire: 2, plasma_core: 1 } },
    w_sniper_proto: { cost: 600, mats: { titanium_plate: 4, copper_wire: 3, plasma_core: 1 } },
    w_dagger_plasma: { cost: 300, mats: { scrap_metal: 2, copper_wire: 1, plasma_core: 1 } },
    w_hammer_grav: { cost: 800, mats: { scrap_metal: 10, titanium_plate: 5, plasma_core: 1 } },
    w_scythe_reaper: { cost: 1000, mats: { titanium_plate: 5, plasma_core: 2 } },
    o_shield_riot: { cost: 200, mats: { scrap_metal: 8, titanium_plate: 2 } },
    a_body_cyber: { cost: 500, mats: { titanium_plate: 5, copper_wire: 2 } }
};

const MISSIONS_LIST = [
    { id: 'tut_01', type: 'tutorial', title: 'Iniciação Neural', desc: 'Conecte-se ao sistema.', reward: { frags: 50, xp: 100 } },
    { id: 'tut_02', type: 'tutorial', title: 'Primeira Transmissão', desc: 'Faça 1 post no Feed.', reward: { frags: 100, xp: 150 } },
    { id: 'tut_03', type: 'tutorial', title: 'Identidade Visual', desc: 'Escreva e Salve sua Bio.', reward: { frags: 100, xp: 200 } },
    { id: 'tut_04', type: 'tutorial', title: 'Escolha seu Caminho', desc: 'Selecione uma Classe.', reward: { frags: 500, xp: 300 } },
    { id: 'daily_01', type: 'daily', title: 'Login Diário', desc: 'Acesse o sistema hoje.', reward: { frags: 25, xp: 50 } },
    { id: 'daily_02', type: 'daily', title: 'Voz da Comunidade', desc: 'Poste algo hoje.', reward: { frags: 50, xp: 75 } },
    { id: 'week_01', type: 'weekly', title: 'Veterano (Nível 5)', desc: 'Alcance o nível 5.', reward: { frags: 200, xp: 500 } },
    { id: 'class_titan_01', type: 'class', reqClass: 'titan', title: 'Muralha de Ferro', desc: 'Equipe a classe Titan.', reward: { frags: 500, xp: 1000 } },
    { id: 'class_bastion_01', type: 'class', reqClass: 'bastion', title: 'Fortaleza Digital', desc: 'Equipe a classe Bastion.', reward: { frags: 500, xp: 1000 } }
];const classes = [
    {id:'titan', name:'Titan', icon:'fa-shield-alt', desc:'Muralha de Ferro.', stats:{str:15,agi:2,int:5,tec:8}},
    {id:'bastion', name:'Holo-Bastion', icon:'fa-cube', desc:'Fortaleza Digital.', stats:{str:10,agi:5,int:8,tec:12}},
    {id:'saint', name:'Saint', icon:'fa-notes-medical', desc:'Milagre Médico.', stats:{str:3,agi:5,int:15,tec:12}},
    {id:'chem', name:'Chem-Doc', icon:'fa-prescription-bottle-alt', desc:'Alquimista Tóxico.', stats:{str:5,agi:10,int:10,tec:8}},
    {id:'psy', name:'Psy', icon:'fa-brain', desc:'Mente Mestra.', stats:{str:3,agi:8,int:15,tec:5}},
    {id:'glitch', name:'Glitch', icon:'fa-bug', desc:'Fantasma do Sistema.', stats:{str:2,agi:10,int:12,tec:15}},
    {id:'sheriff', name:'Sheriff', icon:'fa-hat-cowboy', desc:'A Lei do Gatilho.', stats:{str:10,agi:15,int:5,tec:5}},
    {id:'sniper', name:'Sniper', icon:'fa-crosshairs', desc:'Um Tiro, Um Abate.', stats:{str:5,agi:12,int:10,tec:12}},
    {id:'drone', name:'Drone', icon:'fa-robot', desc:'Enxame Mecânico.', stats:{str:2,agi:5,int:12,tec:15}},
    {id:'tamer', name:'Tamer', icon:'fa-dragon', desc:'Mestre das Feras.', stats:{str:12,agi:8,int:10,tec:5}},
    {id:'idol', name:'Idol', icon:'fa-microphone-alt', desc:'A Voz que Guia.', stats:{str:5,agi:10,int:15,tec:8}},
    {id:'broker', name:'Broker', icon:'fa-user-secret', desc:'Mercador de Info.', stats:{str:5,agi:8,int:15,tec:12}},
    {id:'fist', name:'Fist', icon:'fa-fist-raised', desc:'Fúria dos Punhos.', stats:{str:15,agi:8,int:3,tec:5}},
    {id:'reflex', name:'Reflex', icon:'fa-running', desc:'Velocidade da Luz.', stats:{str:8,agi:15,int:5,tec:5}},
    {id:'time', name:'Time', icon:'fa-hourglass-half', desc:'Senhor do Tempo.', stats:{str:5,agi:12,int:8,tec:15}},
    {id:'shadow', name:'Shadow', icon:'fa-skull-crossbones', desc:'Lâmina na Sombra.', stats:{str:8,agi:15,int:10,tec:5}}
];

const MATERIALS_DB_STATIC = {
    'scrap_metal': { name: 'Sucata Cibernética', icon: 'fa-cog' },
    'copper_wire': { name: 'Fio de Cobre', icon: 'fa-plug' },
    'titanium_plate': { name: 'Placa de Titânio', icon: 'fa-layer-group' },
    'plasma_core': { name: 'Núcleo de Plasma', icon: 'fa-sun' }
};

const storeItems = [
    { id: 'role_dev', cat: 'role', rarity: 'epic', name: 'Code Sorcerer', price: 1000, icon: 'fa-terminal', desc: 'Dev Fullstack.' },
    { id: 'role_art', cat: 'role', rarity: 'rare', name: 'Pixel Artisan', price: 800, icon: 'fa-paint-brush', desc: 'Designer / UI.' },
    { id: 'role_vid', cat: 'role', rarity: 'rare', name: 'Frame Master', price: 800, icon: 'fa-film', desc: 'Editor de Vídeo.' },
    { id: 'role_live', cat: 'role', rarity: 'epic', name: 'Holonet Star', price: 1200, icon: 'fa-headset', desc: 'Streamer / Host.' },
    { id: 'role_wri', cat: 'role', rarity: 'common', name: 'Lore Keeper', price: 600, icon: 'fa-book-open', desc: 'Roteirista / Writer.' },
    { id: 'role_aud', cat: 'role', rarity: 'common', name: 'Sound Wave', price: 600, icon: 'fa-music', desc: 'Produtor de Áudio.' },
    { id: 'game_moba', cat: 'game', rarity: 'rare', name: 'Rift Legend', price: 900, icon: 'fa-dragon', desc: 'Dominador de rotas.' },
    { id: 'game_fps', cat: 'game', rarity: 'rare', name: 'Click Head', price: 900, icon: 'fa-bullseye', desc: 'Mira precisa.' },
    { id: 'game_gacha', cat: 'game', rarity: 'epic', name: 'Star Traveler', price: 1500, icon: 'fa-meteor', desc: 'Explorador de mundos.' },
    { id: 'game_souls', cat: 'game', rarity: 'epic', name: 'Bonfire Lit', price: 1200, icon: 'fa-fire', desc: 'Sobrevivente Hardcore.' },
    { id: 'game_retro', cat: 'game', rarity: 'common', name: '8-Bit Hero', price: 700, icon: 'fa-gamepad', desc: 'Amante de Retrô.' },
    { id: 'game_comp', cat: 'game', rarity: 'legendary', name: 'Platinum God', price: 2000, icon: 'fa-medal', desc: '100% Completionist.' },
    { id: 'rpg_tank', cat: 'rpg', rarity: 'common', name: 'Iron Wall', price: 500, icon: 'fa-shield-alt', desc: 'Tank inquebrável.' },
    { id: 'rpg_dps', cat: 'rpg', rarity: 'common', name: 'Crit Hunter', price: 500, icon: 'fa-crosshairs', desc: 'Dano massivo.' },
    { id: 'rpg_sup', cat: 'rpg', rarity: 'common', name: 'Angel Link', price: 500, icon: 'fa-plus-square', desc: 'Suporte / Healer.' },
    { id: 'badge_vip', cat: 'badge', rarity: 'legendary', name: 'Neon Noble', price: 2500, icon: 'fa-crown', desc: 'Apoiador VIP.' },
    { id: 'badge_mvp', cat: 'badge', rarity: 'epic', name: 'Pro Player', price: 1500, icon: 'fa-trophy', desc: 'Jogador de Elite.' },
    { id: 'badge_adm', cat: 'badge', rarity: 'legendary', name: 'Sys Admin', price: 9999, icon: 'fa-fingerprint', desc: 'Acesso Raiz.' }
];

const EQUIPMENT_DB_STATIC = {
    'w_sword_starter': { name: 'Lâmina de Carbono', type: 'mainHand', atk: 12, req: { str: 5 } },
    'w_greatsword_iron': { name: 'Espadão de Ferro', type: 'mainHand', atk: 28, req: { str: 20 } },
    'w_katana_laser': { name: 'Katana Laser', type: 'mainHand', atk: 22, req: { agi: 18, tec: 10 } },
    'w_sniper_proto': { name: 'Rifle Gauss', type: 'mainHand', atk: 35, req: { tec: 25, agi: 10 } },
    'w_dagger_plasma': { name: 'Adaga Plasma', type: 'mainHand', atk: 15, req: { agi: 15 } },
    'w_hammer_grav': { name: 'Martelo Gravitacional', type: 'mainHand', atk: 40, req: { str: 30 } },
    'w_scythe_reaper': { name: 'Foice Cibernética', type: 'mainHand', atk: 26, req: { agi: 20, str: 10 } },
    'o_shield_riot': { name: 'Escudo de Tropa', type: 'offHand', def: 12, req: { str: 10 } },
    'o_dagger_parry': { name: 'Adaga de Aparar', type: 'offHand', atk: 5, def: 3, req: { agi: 15 } },
    'a_head_cyber': { name: 'Visor Tático', type: 'head', def: 6, req: { int: 10 } },
    'a_body_cyber': { name: 'Peitoral de Kevlar', type: 'body', def: 18, req: { str: 12 } },
    'a_legs_cyber': { name: 'Grevas Reforçadas', type: 'legs', def: 10, req: { str: 10 } },
    'a_feet_cyber': { name: 'Botas Magnéticas', type: 'feet', def: 6, req: { agi: 8 } },
    'a_hands_cyber': { name: 'Luvas de Hack', type: 'hands', def: 4, req: { tec: 12 } }
};

const CRAFTING_RECIPES = {
    w_greatsword_iron: { cost: 300, mats: { scrap_metal: 5, titanium_plate: 2 } },
    w_katana_laser: { cost: 500, mats: { titanium_plate: 3, copper_wire: 2, plasma_core: 1 } },
    w_sniper_proto: { cost: 600, mats: { titanium_plate: 4, copper_wire: 3, plasma_core: 1 } },
    w_dagger_plasma: { cost: 300, mats: { scrap_metal: 2, copper_wire: 1, plasma_core: 1 } },
    w_hammer_grav: { cost: 800, mats: { scrap_metal: 10, titanium_plate: 5, plasma_core: 1 } },
    w_scythe_reaper: { cost: 1000, mats: { titanium_plate: 5, plasma_core: 2 } },
    o_shield_riot: { cost: 200, mats: { scrap_metal: 8, titanium_plate: 2 } },
    a_body_cyber: { cost: 500, mats: { titanium_plate: 5, copper_wire: 2 } }
};

const MISSIONS_LIST = [
    { id: 'tut_01', type: 'tutorial', title: 'Iniciação Neural', desc: 'Conecte-se ao sistema.', reward: { frags: 50, xp: 100 } },
    { id: 'tut_02', type: 'tutorial', title: 'Primeira Transmissão', desc: 'Faça 1 post no Feed.', reward: { frags: 100, xp: 150 } },
    { id: 'tut_03', type: 'tutorial', title: 'Identidade Visual', desc: 'Escreva e Salve sua Bio.', reward: { frags: 100, xp: 200 } },
    { id: 'tut_04', type: 'tutorial', title: 'Escolha seu Caminho', desc: 'Selecione uma Classe.', reward: { frags: 500, xp: 300 } },
    { id: 'daily_01', type: 'daily', title: 'Login Diário', desc: 'Acesse o sistema hoje.', reward: { frags: 25, xp: 50 } },
    { id: 'daily_02', type: 'daily', title: 'Voz da Comunidade', desc: 'Poste algo hoje.', reward: { frags: 50, xp: 75 } },
    { id: 'week_01', type: 'weekly', title: 'Veterano (Nível 5)', desc: 'Alcance o nível 5.', reward: { frags: 200, xp: 500 } },
    { id: 'class_titan_01', type: 'class', reqClass: 'titan', title: 'Muralha de Ferro', desc: 'Equipe a classe Titan.', reward: { frags: 500, xp: 1000 } },
    { id: 'class_bastion_01', type: 'class', reqClass: 'bastion', title: 'Fortaleza Digital', desc: 'Equipe a classe Bastion.', reward: { frags: 500, xp: 1000 } }
];