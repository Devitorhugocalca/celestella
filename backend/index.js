const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");
const nodemailer = require("nodemailer");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());

app.use(bodyParser.json({ limit: "50mb" }));
app.use(bodyParser.urlencoded({ limit: "50mb", extended: true }));

const JWT_SECRET =
  process.env.JWT_SECRET || "segredo_mestre_celestella_rpg_v72";

const mongoUri = process.env.MONGO_URI;
if (!mongoUri) {
  console.error("ERRO: MONGO_URI ausente!");
} else {
  mongoose
    .connect(mongoUri)
    .then(async () => {
      console.log("MONGODB ONLINE 🟢");

      const users = await User.find({ usernameLower: { $exists: false } });
      for (let u of users) {
        if (u.username) u.usernameLower = u.username.toLowerCase();
        if (u.email) u.emailLower = u.email.toLowerCase();
        await u.save();
      }
      if (users.length > 0) {
        console.log(
          `>> SUCESSO: ${users.length} agentes atualizados com o novo Radar Exato!`,
        );
      }
    })
    .catch((err) => console.error("Erro Mongo:", err));
}

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});
const verificationCodes = {};

app.post("/api/reset/request", async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ emailLower: email.toLowerCase() });

    if (!user)
      return res.status(400).json({
        success: false,
        msg: "Nenhum agente cadastrado com este email.",
      });
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetCode = code;
    user.resetCodeExpires = Date.now() + 15 * 60 * 1000;
    await user.save();

    await transporter.sendMail({
      from: "Celestella",
      to: email,
      subject: "[Celestella] Quebra de Segurança - Redefinição de Senha",
      html: `<h2>Sinal de Recuperação Recebido</h2><p>Seu código de anulação de segurança é: <strong style="font-size:24px; color:#d966ff;">${code}</strong></p><p>Use-o no terminal para forjar uma nova senha. O código expira em 15 minutos. Se você não solicitou isso, ignore esta mensagem.</p>`,
    });
    res.json({ success: true });
  } catch (e) {
    res
      .status(500)
      .json({ success: false, msg: "Erro na transmissão do email." });
  }
});

app.post("/api/reset/confirm", async (req, res) => {
  const { email, code, newPassword } = req.body;
  try {
    const user = await User.findOne({ emailLower: email.toLowerCase() });

    if (!user)
      return res
        .status(404)
        .json({ success: false, msg: "Agente não localizado." });
    if (
      user.resetCode !== code ||
      !user.resetCodeExpires ||
      Date.now() > user.resetCodeExpires
    ) {
      return res.status(400).json({
        success: false,
        msg: "Código de segurança inválido ou expirado.",
      });
    }
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetCode = null;
    user.resetCodeExpires = null;
    await user.save();

    res.json({ success: true });
  } catch (e) {
    res
      .status(500)
      .json({ success: false, msg: "Falha na reescrita de dados." });
  }
});

//               SCHEMAS
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  usernameLower: { type: String },
  password: { type: String, required: true },
  email: { type: String, required: true },
  emailLower: { type: String },
  resetCode: { type: String, default: null },
  crashGame: {
    active: { type: Boolean, default: false },
    bet: { type: Number, default: 0 },
    crashPoint: { type: Number, default: 0 },
    startTime: { type: Number, default: 0 },
  },
  resetCodeExpires: { type: Date, default: null },
  tag: String,
  profilePic: { type: String, default: "" },
  fragments: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  xp: { type: Number, default: 0 },
  xpToNextLevel: { type: Number, default: 1000 },
  friends: [{ username: String, tag: String }],
  friendRequestsSent: [String],
  friendRequestsReceived: [{ username: String, tag: String }],
  challengesReceived: [{ challenger: String, challengerTag: String }],
  postsCount: { type: Number, default: 0 },
  lastPostDate: { type: String, default: "" },
  lastLoginDate: { type: String, default: "" },
  lastWeeklyReset: { type: String, default: "" },
  completedTutorials: [String],
  completedClassMissions: [String],
  completedDaily: [String],
  completedWeekly: [String],
  bio: { type: String, default: "" },
  classId: { type: String, default: null },
  stats: { str: Number, agi: Number, int: Number, tec: Number },
  addedStats: {
    str: { type: Number, default: 0 },
    agi: { type: Number, default: 0 },
    int: { type: Number, default: 0 },
    tec: { type: Number, default: 0 },
  },
  inventory: [String],
  equippedBadges: [String],

  // --- SISTEMA DE EQUIPAMENTO E MOCHILA ---
  combatInventory: { type: [String], default: [] },
  materials: { type: Map, of: Number, default: {} },

  equipment: {
    head: { type: String, default: null },
    body: { type: String, default: null },
    legs: { type: String, default: null },
    feet: { type: String, default: null },
    hands: { type: String, default: null },
    mainHand: { type: String, default: null },
    offHand: { type: String, default: null },
  },

  clan: { type: String, default: null },
  clanRole: { type: String, default: null },
  clanInvites: [String],
  isAdmin: { type: Boolean, default: false },
});
const User = mongoose.model("User", UserSchema);

const ClanSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  tag: { type: String, required: true },
  icon: String,
  leader: String,
  members: [String],
  level: { type: Number, default: 1 },
  chat: [
    {
      author: String,
      text: String,
      timestamp: { type: Date, default: Date.now },
    },
  ],
  createdAt: { type: Date, default: Date.now },
});
const Clan = mongoose.model("Clan", ClanSchema);

const PostSchema = new mongoose.Schema({
  author: String,
  tag: String,
  authorPic: { type: String, default: "" },
  text: String,
  mediaUrl: String,
  mediaType: String,
  likes: { type: Number, default: 0 },
  likedBy: [String],
  reposts: { type: Number, default: 0 },
  isRepost: { type: Boolean, default: false },
  originalAuthor: String,
  originalPostId: String,
  isBounty: { type: Boolean, default: false },
  bountyAmount: { type: Number, default: 0 },
  bountyStatus: { type: String, default: "open" },
  bountyWinner: { type: String, default: "" },

  comments: {
    type: [
      {
        author: String,
        authorPic: String,
        text: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    default: [],
  },
  createdAt: { type: Date, default: Date.now },
});
const Post = mongoose.model("Post", PostSchema);

const RunSchema = new mongoose.Schema({
  username: String,
  active: { type: Boolean, default: true },
  depth: { type: Number, default: 1 },
  state: { type: String, default: "choosing" },
  paths: { type: Array, default: [] },
  currentRoom: { type: Object, default: null },
  playerHp: Number,
  playerMaxHp: Number,
  playerAtk: Number,
  playerDef: Number,
  loot: {
    frags: { type: Number, default: 0 },
    scrap_metal: { type: Number, default: 0 },
    copper_wire: { type: Number, default: 0 },
    titanium_plate: { type: Number, default: 0 },
    plasma_core: { type: Number, default: 0 },
  },
  log: [String],
});
const Run = mongoose.model("Run", RunSchema);

const BADGE_DB = {
  role_dev: 1000,
  role_art: 800,
  role_vid: 800,
  role_live: 1200,
  role_wri: 600,
  role_aud: 600,
  game_moba: 900,
  game_fps: 900,
  game_gacha: 1500,
  game_souls: 1200,
  game_retro: 700,
  game_comp: 2000,
  rpg_tank: 500,
  rpg_dps: 500,
  rpg_sup: 500,
  badge_vip: 2500,
  badge_mvp: 1500,
  badge_adm: 9999,
};

const EQUIPMENT_DB = {
  w_sword_starter: {
    name: "Lâmina de Carbono",
    type: "mainHand",
    atk: 12,
    req: { str: 5 },
  },
  w_greatsword_iron: {
    name: "Espadão de Ferro",
    type: "mainHand",
    atk: 28,
    req: { str: 20 },
  },
  w_katana_laser: {
    name: "Katana Laser",
    type: "mainHand",
    atk: 22,
    req: { agi: 18, tec: 10 },
  },
  w_sniper_proto: {
    name: "Rifle Gauss",
    type: "mainHand",
    atk: 35,
    req: { tec: 25, agi: 10 },
  },
  w_dagger_plasma: {
    name: "Adaga Plasma",
    type: "mainHand",
    atk: 15,
    req: { agi: 15 },
  },
  w_hammer_grav: {
    name: "Martelo Gravitacional",
    type: "mainHand",
    atk: 40,
    req: { str: 30 },
  },
  w_scythe_reaper: {
    name: "Foice Cibernética",
    type: "mainHand",
    atk: 26,
    req: { agi: 20, str: 10 },
  },
  o_shield_riot: {
    name: "Escudo de Tropa",
    type: "offHand",
    def: 12,
    req: { str: 10 },
  },
  o_dagger_parry: {
    name: "Adaga de Aparar",
    type: "offHand",
    atk: 5,
    def: 3,
    req: { agi: 15 },
  },
  a_head_cyber: {
    name: "Visor Tático",
    type: "head",
    def: 6,
    req: { int: 10 },
  },
  a_body_cyber: {
    name: "Peitoral de Kevlar",
    type: "body",
    def: 18,
    req: { str: 12 },
  },
  a_legs_cyber: {
    name: "Grevas Reforçadas",
    type: "legs",
    def: 10,
    req: { str: 10 },
  },
  a_feet_cyber: {
    name: "Botas Magnéticas",
    type: "feet",
    def: 6,
    req: { agi: 8 },
  },
  a_hands_cyber: {
    name: "Luvas de Hack",
    type: "hands",
    def: 4,
    req: { tec: 12 },
  },
};

const MATERIALS_DB = {
  scrap_metal: { name: "Sucata Cibernética", icon: "fa-cog" },
  copper_wire: { name: "Fio de Cobre", icon: "fa-plug" },
  titanium_plate: { name: "Placa de Titânio", icon: "fa-layer-group" },
  plasma_core: { name: "Núcleo de Plasma", icon: "fa-sun" },
};

const CRAFTING_RECIPES = {
  w_greatsword_iron: {
    cost: 300,
    mats: { scrap_metal: 5, titanium_plate: 2 },
  },
  w_katana_laser: {
    cost: 500,
    mats: { titanium_plate: 3, copper_wire: 2, plasma_core: 1 },
  },
  w_sniper_proto: {
    cost: 600,
    mats: { titanium_plate: 4, copper_wire: 3, plasma_core: 1 },
  },
  w_dagger_plasma: {
    cost: 300,
    mats: { scrap_metal: 2, copper_wire: 1, plasma_core: 1 },
  },
  w_hammer_grav: {
    cost: 800,
    mats: { scrap_metal: 10, titanium_plate: 5, plasma_core: 1 },
  },
  w_scythe_reaper: {
    cost: 1000,
    mats: { titanium_plate: 5, plasma_core: 2 },
  },
  o_shield_riot: { cost: 200, mats: { scrap_metal: 8, titanium_plate: 2 } },
  a_body_cyber: { cost: 500, mats: { titanium_plate: 5, copper_wire: 2 } },
};

const MONSTERS = {
  glitch_rat: {
    name: "Glitch Rat",
    hp: 60,
    atk: 10,
    def: 2,
    exp: 25,
    drops: [
      {
        type: "material",
        id: "scrap_metal",
        chance: 0.15,
        min: 1,
        max: 1,
      },
      {
        type: "material",
        id: "copper_wire",
        chance: 0.05,
        min: 1,
        max: 1,
      },
    ],
  },
  firewall_golem: {
    name: "Firewall Golem",
    hp: 180,
    atk: 20,
    def: 12,
    exp: 120,
    drops: [
      {
        type: "material",
        id: "scrap_metal",
        chance: 0.25,
        min: 1,
        max: 2,
      },
      {
        type: "material",
        id: "titanium_plate",
        chance: 0.1,
        min: 1,
        max: 1,
      },
      { type: "equip", id: "o_shield_riot", chance: 0.02 },
    ],
  },
  cyber_dragon: {
    name: "Cyber Dragon",
    hp: 600,
    atk: 50,
    def: 25,
    exp: 600,
    drops: [
      {
        type: "material",
        id: "plasma_core",
        chance: 0.3,
        min: 1,
        max: 1,
      },
      {
        type: "material",
        id: "titanium_plate",
        chance: 0.5,
        min: 1,
        max: 3,
      },
      { type: "equip", id: "w_katana_laser", chance: 0.05 },
      { type: "equip", id: "w_sniper_proto", chance: 0.05 },
    ],
  },
};

const MISSIONS_DATA = {
  tut_01: { type: "tutorial", reward: { xp: 100, frags: 50 } },
  tut_02: {
    type: "tutorial",
    reward: { xp: 150, frags: 100 },
    reqType: "post_count",
    reqMin: 1,
  },
  tut_03: {
    type: "tutorial",
    reward: { xp: 200, frags: 100 },
    reqType: "bio_length",
    reqMin: 5,
  },
  tut_04: {
    type: "tutorial",
    reward: { xp: 300, frags: 500 },
    reqType: "has_class",
  },
  daily_01: { type: "daily", reward: { xp: 50, frags: 25 } },
  daily_02: {
    type: "daily",
    reward: { xp: 75, frags: 50 },
    reqType: "post_today",
  },
  week_01: {
    type: "weekly",
    reward: { xp: 500, frags: 200 },
    reqType: "level_min",
    reqMin: 5,
  },
  class_titan_01: {
    type: "class",
    reqClass: "titan",
    reward: { xp: 1000, frags: 500 },
  },
};

function auth(req, res, next) {
  const token = req.header("auth-token");
  if (!token)
    return res.status(401).json({ success: false, msg: "Acesso Negado." });
  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ success: false, msg: "Token Inválido." });
  }
}

async function adminAuth(req, res, next) {
  auth(req, res, async () => {
    const u = await User.findById(req.user._id);
    if (u && u.isAdmin) {
      req.dbUser = u;
      next();
    } else {
      res.status(403).json({
        success: false,
        msg: "Acesso Negado. Mestre de Jogo Only.",
      });
    }
  });
}

function getCurrentMonday() {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff)).toISOString().split("T")[0];
}

function getXpForNextLevel(level) {
  if (level >= 50) return 999999999;
  return Math.floor(1000 * Math.pow(1.1, level - 1));
}

function generateRoom(depth) {
  if (depth % 5 === 0) return { type: "boss" };
  const rng = Math.random();
  if (rng < 0.2) return { type: "rest" };
  if (rng < 0.4) return { type: "event" };
  return { type: "battle" };
}

function getMonsterByDepth(depth, isBoss = false) {
  const scale = 1 + depth * 0.12;
  let mId = "glitch_rat";
  if (depth > 3) mId = Math.random() > 0.5 ? "firewall_golem" : "glitch_rat";
  if (depth > 8) mId = "cyber_dragon";
  if (isBoss) mId = "cyber_dragon";
  const base = MONSTERS[mId];
  return {
    id: mId,
    name: isBoss ? `BOSS: ${base.name}` : base.name,
    hp: Math.floor(base.hp * scale * (isBoss ? 2.5 : 1)),
    maxHp: Math.floor(base.hp * scale * (isBoss ? 2.5 : 1)),
    atk: Math.floor(base.atk * scale),
    def: Math.floor(base.def * scale),
    exp: Math.floor(base.exp * scale * (isBoss ? 4 : 1)),
  };
}
function getItemStats(itemId) {
  if (!itemId) return null;
  const parts = itemId.split("+");
  const baseId = parts[0];
  const lvl = parts.length > 1 ? parseInt(parts[1]) : 0;
  const baseItem = EQUIPMENT_DB[baseId];
  if (!baseItem) return null;

  return {
    ...baseItem,
    baseId: baseId,
    level: lvl,
    atk: baseItem.atk ? Math.floor(baseItem.atk * (1 + 0.15 * lvl)) : undefined,
    def: baseItem.def ? Math.floor(baseItem.def * (1 + 0.15 * lvl)) : undefined,
  };
}

function calculateCombatStats(user) {
  let totalStats = {
    atk: 0,
    def: 0,
    str: (user.stats.str || 5) + (user.addedStats.str || 0),
    agi: (user.stats.agi || 5) + (user.addedStats.agi || 0),
    int: (user.stats.int || 5) + (user.addedStats.int || 0),
    tec: (user.stats.tec || 5) + (user.addedStats.tec || 0),
  };
  totalStats.atk += totalStats.str * 2;
  totalStats.def += totalStats.int * 1;

  if (user.equipment) {
    for (const [slot, rawItemId] of Object.entries(user.equipment)) {
      const item = getItemStats(rawItemId);
      if (item) {
        let meetsReq = true;
        if (item.req) {
          if (item.req.str && totalStats.str < item.req.str) meetsReq = false;
          if (item.req.agi && totalStats.agi < item.req.agi) meetsReq = false;
          if (item.req.int && totalStats.int < item.req.int) meetsReq = false;
          if (item.req.tec && totalStats.tec < item.req.tec) meetsReq = false;
        }
        const penalty = meetsReq ? 1.0 : 0.7;
        if (item.atk) totalStats.atk += Math.floor(item.atk * penalty);
        if (item.def) totalStats.def += Math.floor(item.def * penalty);
      }
    }
  }
  return totalStats;
}

async function checkAndResetMissions(user) {
  const today = new Date().toISOString().split("T")[0];
  const monday = getCurrentMonday();
  let changed = false;

  if (user.lastLoginDate !== today) {
    user.completedDaily = [];
    user.lastLoginDate = today;
    changed = true;
  }
  if (user.lastWeeklyReset !== monday) {
    user.completedWeekly = [];
    user.lastWeeklyReset = monday;
    changed = true;
  }
  if (!user.addedStats) {
    user.addedStats = { str: 0, agi: 0, int: 0, tec: 0 };
    changed = true;
  }
  if (user.profilePic === undefined) {
    user.profilePic = "";
    changed = true;
  }
  if (!user.materials) {
    user.materials = {};
    changed = true;
  }

  const targetXp = getXpForNextLevel(user.level);
  if (user.xpToNextLevel !== targetXp && user.level < 50) {
    user.xpToNextLevel = targetXp;
    changed = true;
  }

  if (changed) {
    await user.save();
  }
  return user;
}

app.post("/api/forge/craft", auth, async (req, res) => {
  const username = req.user.username;
  const { itemId } = req.body;

  if (activeTransactions.has(username)) {
    return res.status(429).json({
      success: false,
      msg: "Transação em andamento. Não floode o sistema.",
    });
  }
  activeTransactions.add(username);

  try {
    const user = await User.findOne({ username });
    if (!user) return res.json({ success: false });

    const recipe = CRAFTING_RECIPES[itemId];
    if (!recipe)
      return res.json({
        success: false,
        msg: "Projeto de Forja inválido.",
      });

    if (user.fragments < recipe.cost)
      return res.json({ success: false, msg: "Frags insuficientes." });

    for (const [matId, qty] of Object.entries(recipe.mats)) {
      if (!user.materials || (user.materials.get(matId) || 0) < qty) {
        return res.json({
          success: false,
          msg: "Materiais insuficientes.",
        });
      }
    }
    user.fragments -= recipe.cost;
    for (const [matId, qty] of Object.entries(recipe.mats)) {
      let currentQty = user.materials.get(matId) || 0;
      user.materials.set(matId, currentQty - qty);
    }
    if (!user.combatInventory) user.combatInventory = [];
    user.combatInventory.push(itemId);

    await user.save();

    const matsObj = Object.fromEntries(user.materials);
    res.json({
      success: true,
      newBalance: user.fragments,
      newMats: matsObj,
      newInv: user.combatInventory,
    });
  } catch (e) {
    res.status(500).json({ success: false, msg: "Falha na forja." });
  } finally {
    activeTransactions.delete(username);
  }
});

app.post("/api/forge/upgrade", auth, async (req, res) => {
  const username = req.user.username;
  const { source, indexOrSlot } = req.body;

  if (activeTransactions.has(username)) {
    return res
      .status(429)
      .json({ success: false, msg: "Transação em andamento." });
  }
  activeTransactions.add(username);

  try {
    const user = await User.findOne({ username });
    if (!user) return res.json({ success: false });

    let rawItemId = null;
    if (source === "inventory") {
      rawItemId = user.combatInventory[indexOrSlot];
    } else if (source === "equipment") {
      rawItemId = user.equipment[indexOrSlot];
    }

    if (!rawItemId)
      return res.json({ success: false, msg: "Item não encontrado." });

    const parts = rawItemId.split("+");
    const baseId = parts[0];
    const currentLvl = parts.length > 1 ? parseInt(parts[1]) : 0;

    if (currentLvl >= 10)
      return res.json({
        success: false,
        msg: "Item no Nível Máximo (+10).",
      });

    const baseItem = EQUIPMENT_DB[baseId];
    if (!baseItem) return res.json({ success: false, msg: "Item corrompido." });

    const costFrags = 150 * (currentLvl + 1);
    const costScrap = 3 * (currentLvl + 1);
    const costCopper = 1 * (currentLvl + 1);

    if (user.fragments < costFrags)
      return res.json({
        success: false,
        msg: `Precisa de ${costFrags} Frags.`,
      });

    const pScrap = user.materials.get("scrap_metal") || 0;
    const pCopper = user.materials.get("copper_wire") || 0;

    if (pScrap < costScrap || pCopper < costCopper) {
      return res.json({
        success: false,
        msg: `Materiais insuficientes. Requer ${costScrap} Sucata e ${costCopper} Fio de Cobre.`,
      });
    }
    user.fragments -= costFrags;
    user.materials.set("scrap_metal", pScrap - costScrap);
    user.materials.set("copper_wire", pCopper - costCopper);

    const newItemId = `${baseId}+${currentLvl + 1}`;

    if (source === "inventory") {
      user.combatInventory[indexOrSlot] = newItemId;
      user.markModified("combatInventory");
    } else if (source === "equipment") {
      user.equipment[indexOrSlot] = newItemId;
      user.markModified("equipment");
    }

    user.markModified("materials");
    await user.save();

    const matsObj = Object.fromEntries(user.materials);
    res.json({
      success: true,
      newBalance: user.fragments,
      newMats: matsObj,
      newInv: user.combatInventory,
      equipment: user.equipment,
      upgradedTo: currentLvl + 1,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({
      success: false,
      msg: "Falha crítica na Forja.",
    });
  } finally {
    activeTransactions.delete(username);
  }
});

app.post("/api/admin/action", adminAuth, async (req, res) => {
  const { targetUser, action, amount } = req.body;
  try {
    const target = await User.findOne({
      usernameLower: targetUser.toLowerCase(),
    });

    if (!target)
      return res.status(404).json({
        success: false,
        msg: "Alvo não encontrado na Holonet.",
      });

    if (action === "add_frag") {
      const fragAmount = Number(amount);
      if (isNaN(fragAmount))
        return res.json({ success: false, msg: "Valor inválido." });

      target.fragments = (target.fragments || 0) + fragAmount;
      if (target.fragments < 0) target.fragments = 0;

      await target.save();
      return res.json({
        success: true,
        msg: `Saldo atualizado. Modificação de ${amount} Frags na conta de ${target.username}.`,
      });
    }

    if (action === "add_xp") {
      const xpAmount = Number(amount);
      if (isNaN(xpAmount))
        return res.json({ success: false, msg: "Valor inválido." });

      target.xp = (target.xp || 0) + xpAmount;
      target.level = target.level || 1;
      target.xpToNextLevel =
        target.xpToNextLevel || getXpForNextLevel(target.level);

      if (!target.stats) target.stats = { str: 5, agi: 5, int: 5, tec: 5 };

      if (target.xp < 0) target.xp = 0;

      while (target.xp >= target.xpToNextLevel && target.level < 50) {
        target.xp -= target.xpToNextLevel;
        target.level++;
        target.xpToNextLevel = getXpForNextLevel(target.level);

        target.stats.str = (target.stats.str || 5) + 1;
        target.stats.agi = (target.stats.agi || 5) + 1;
      }
      target.markModified("stats");
      await target.save();

      return res.json({
        success: true,
        msg: `XP Atualizado. Modificação de ${amount} XP na conta de ${target.username}.`,
      });
    }

    if (action === "ban_user") {
      if (target.isAdmin)
        return res.status(400).json({
          success: false,
          msg: "Protocolo negado. Você não pode banir um Mestre de Jogo.",
        });
      await Post.deleteMany({ author: target.username });
      await User.deleteOne({ username: target.username });
      if (target.clanRole === "Leader" && target.clan)
        await Clan.deleteOne({ name: target.clan });
      return res.json({
        success: true,
        msg: `Agente ${target.username} expulso permanentemente do servidor.`,
      });
    }

    res.json({ success: false, msg: "Ação de administrador inválida." });
  } catch (e) {
    console.error("ERRO NO PAINEL GM:", e);
    res.status(500).json({
      success: false,
      msg: "Falha crítica no servidor.",
    });
  }
});

app.post("/api/store/buy", auth, async (req, res) => {
  const username = req.user.username;
  const { badgeId } = req.body;

  if (activeTransactions.has(username)) {
    return res
      .status(429)
      .json({ success: false, msg: "Transação em andamento. Aguarde." });
  }

  activeTransactions.add(username);

  try {
    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ success: false });

    const price = BADGE_DB[badgeId];
    if (!price)
      return res.status(400).json({ success: false, msg: "Item inexistente" });

    if (user.fragments < price)
      return res
        .status(400)
        .json({ success: false, msg: "Frags insuficientes" });

    if (user.inventory.includes(badgeId))
      return res.status(400).json({ success: false, msg: "Já possui" });

    user.fragments -= price;
    user.inventory.push(badgeId);
    await user.save();

    res.json({ success: true, newBalance: user.fragments });
  } catch (e) {
    res.status(500).json({ success: false });
  } finally {
    activeTransactions.delete(username);
  }
});

app.post("/api/store/lootbox", auth, async (req, res) => {
  const username = req.user.username;
  if (activeTransactions.has(username))
    return res
      .status(429)
      .json({ success: false, msg: "Transação em andamento." });
  activeTransactions.add(username);

  try {
    const user = await User.findOne({ username });
    if (!user || user.fragments < 400)
      return res.json({ success: false, msg: "Frags insuficientes." });

    user.fragments -= 400;

    const BADGE_KEYS = Object.keys(BADGE_DB);
    const rareBadges = BADGE_KEYS.filter(
      (k) => BADGE_DB[k] >= 800 && BADGE_DB[k] !== 9999,
    );
    const unownedRares = rareBadges.filter((b) => !user.inventory.includes(b));

    const rng = Math.random();
    let prize = {};

    if (rng < 0.1 && unownedRares.length > 0) {
      const wonBadge =
        unownedRares[Math.floor(Math.random() * unownedRares.length)];
      user.inventory.push(wonBadge);
      user.markModified("inventory");
      prize = { type: "badge", id: wonBadge };
    } else {
      const mats = Object.keys(MATERIALS_DB);
      const wonMat = mats[Math.floor(Math.random() * mats.length)];
      const matQty = Math.floor(Math.random() * 5) + 2;

      if (!user.materials) user.materials = new Map();
      let currentQty = user.materials.get(wonMat) || 0;
      user.materials.set(wonMat, currentQty + matQty);
      user.markModified("materials");

      prize = { type: "material", id: wonMat, qty: matQty };
    }

    await user.save();
    const matsObj =
      user.materials instanceof Map
        ? Object.fromEntries(user.materials)
        : user.materials;
    res.json({
      success: true,
      newBalance: user.fragments,
      newMats: matsObj,
      newInv: user.inventory,
      prize,
    });
  } catch (e) {
    console.error("ERRO LOOTBOX:", e);
    res.status(500).json({
      success: false,
      msg: "Erro interno no servidor.",
    });
  } finally {
    activeTransactions.delete(username);
  }
});

app.get("/api/equipment/list", (req, res) => {
  res.json(EQUIPMENT_DB);
});

app.post("/api/equipment/equip", auth, async (req, res) => {
  const { itemId, slot } = req.body;
  try {
    const user = await User.findOne({ username: req.user.username });
    if (!user) return res.json({ success: false });
    if (!user.combatInventory || !user.combatInventory.includes(itemId))
      return res.json({
        success: false,
        msg: "Você não possui este item na mochila.",
      });

    const itemData = EQUIPMENT_DB[itemId];
    if (!itemData) return res.json({ success: false, msg: "Item inválido" });
    if (
      itemData.type !== slot &&
      !(itemData.type === "mainHand" && slot === "offHand")
    )
      return res.json({ success: false, msg: "Slot errado" });

    if (!user.equipment) user.equipment = {};
    user.equipment[slot] = itemId;
    user.markModified("equipment");
    await user.save();
    res.json({ success: true, equipment: user.equipment });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

app.post("/api/equipment/unequip", auth, async (req, res) => {
  const { slot } = req.body;
  try {
    const user = await User.findOne({ username: req.user.username });
    if (!user) return res.json({ success: false });
    if (user.equipment && user.equipment[slot]) {
      user.equipment[slot] = null;
      user.markModified("equipment");
      await user.save();
      res.json({ success: true, equipment: user.equipment });
    } else {
      res.json({ success: false, msg: "Slot vazio" });
    }
  } catch (e) {
    res.status(500).json({ success: false });
  }
});
function generatePaths(depth) {
  const paths = [];
  const types = [
    "battle",
    "battle",
    "battle",
    "elite",
    "rest",
    "event",
    "treasure",
  ];

  for (let i = 0; i < 2; i++) {
    let t = types[Math.floor(Math.random() * types.length)];
    if (depth === 1 && t === "elite") t = "battle";

    let desc = "";
    let icon = "";
    if (t === "battle") {
      desc = "Sinal Biológico Hostil";
      icon = "fa-biohazard";
    }
    if (t === "elite") {
      desc = "Ameaça de Nível Ômega";
      icon = "fa-skull-crossbones";
    }
    if (t === "rest") {
      desc = "Setor Seguro Isolado";
      icon = "fa-campground";
    }
    if (t === "event") {
      desc = "Anomalia Desconhecida";
      icon = "fa-question-circle";
    }
    if (t === "treasure") {
      desc = "Carga de Dados Abandonada";
      icon = "fa-box-open";
    }

    paths.push({ id: i, type: t, desc, icon });
  }
  return paths;
}

app.post("/api/pve/hunt", auth, async (req, res) => {
  const username = req.user.username;
  try {
    let run = await Run.findOne({ username, active: true });
    if (!run) {
      const user = await User.findOne({ username });
      const stats = calculateCombatStats(user);
      const pMaxHp = 100 + stats.str * 10;

      run = await Run.create({
        username,
        depth: 1,
        state: "choosing",
        playerHp: pMaxHp,
        playerMaxHp: pMaxHp,
        playerAtk: stats.atk,
        playerDef: stats.def,
        paths: generatePaths(1),
        log: [
          "> Inicializando Deep Dive... Sistema pronto.",
          "> Dois caminhos detectados no radar.",
        ],
      });
    }
    res.json({ success: true, run });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

app.post("/api/pve/choose", auth, async (req, res) => {
  const username = req.user.username;
  const { pathId } = req.body;
  try {
    const run = await Run.findOne({ username, active: true });
    if (!run || run.state !== "choosing")
      return res.json({
        success: false,
        msg: "Nenhuma escolha pendente.",
      });

    const chosenPath = run.paths[pathId];
    run.state = "in_room";
    run.currentRoom = { type: chosenPath.type, cleared: false };
    run.log.push(`> Rota selecionada: ${chosenPath.desc}`);

    if (chosenPath.type === "battle" || chosenPath.type === "elite") {
      const isElite = chosenPath.type === "elite";
      run.currentRoom.monsterName = isElite
        ? "Mecha-Behemoth"
        : "Drone Corrompido";
      run.currentRoom.monsterMaxHp = isElite
        ? 200 + run.depth * 20
        : 50 + run.depth * 10;
      run.currentRoom.monsterHp = run.currentRoom.monsterMaxHp;
      run.currentRoom.monsterAtk = isElite
        ? 25 + run.depth * 5
        : 10 + run.depth * 2;
      run.log.push(
        isElite
          ? ">> AVISO: AMEAÇA ELITE DETECTADA! <<"
          : "> Inimigo detectado na área.",
      );
    } else if (chosenPath.type === "rest") {
      run.log.push("> Área segura alcançada. Sistemas de reparo disponíveis.");
    } else if (chosenPath.type === "treasure") {
      run.log.push("> Um baú de dados criptografado foi encontrado!");
    } else if (chosenPath.type === "event") {
      run.log.push("> Uma anomalia no código... O que você fará?");
    }
    run.markModified("currentRoom");
    await run.save();
    res.json({ success: true, run });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

app.post("/api/pve/action", auth, async (req, res) => {
  const username = req.user.username;
  const { action } = req.body;
  try {
    const run = await Run.findOne({ username, active: true });
    if (!run || run.state !== "in_room" || run.currentRoom.cleared)
      return res.json({ success: false });

    let room = run.currentRoom;
    let log = run.log;

    if (room.type === "battle" || room.type === "elite") {
      if (action === "attack") {
        const dmg = Math.max(1, run.playerAtk - Math.floor(Math.random() * 5));
        room.monsterHp -= dmg;
        log.push(`> Você atacou causando ${dmg} de dano!`);

        if (room.monsterHp <= 0) {
          room.cleared = true;
          run.state = "choosing";
          run.depth += 1;
          run.paths = generatePaths(run.depth);

          const f =
            Math.floor(Math.random() * 30) + (room.type === "elite" ? 50 : 10);
          const s = Math.floor(Math.random() * 3) + 1;
          run.loot.frags += f;
          run.loot.scrap_metal += s;
          log.push(
            `> AMEAÇA ELIMINADA. Loot recolhido: +${f} Frags, +${s} Sucata.`,
          );

          if (room.type === "elite") {
            run.loot.titanium_plate += 1;
            log.push(`> LOOT RARO: +1 Placa de Titânio!`);
          }
          log.push(
            `> Desbravando para a Camada ${run.depth}... Selecione o próximo radar.`,
          );
        } else {
          const mobDmg = Math.max(
            1,
            room.monsterAtk - Math.floor(run.playerDef / 2),
          );
          run.playerHp -= mobDmg;
          log.push(
            `> ${room.monsterName} contra-atacou causando ${mobDmg} de dano.`,
          );

          if (run.playerHp <= 0) {
            run.active = false;
            log.push(
              "HP zerado. Conexão perdida. Todo o loot temporário foi destruído.",
            );
            await run.save();
            return res.json({
              success: true,
              runEnded: true,
              msg: "Você morreu na dungeon e perdeu os espólios.",
            });
          }
        }
      } else if (action === "run") {
        run.playerHp -= 15;
        if (run.playerHp <= 0) {
          run.active = false;
          await run.save();
          return res.json({
            success: true,
            runEnded: true,
            msg: "Abatido durante a fuga. Loot perdido.",
          });
        }
        room.cleared = true;
        run.state = "choosing";
        run.depth += 1;
        run.paths = generatePaths(run.depth);
        log.push("> Fuga bem sucedida. Você perdeu 15 HP nas costas.");
      }
    } else if (room.type === "rest" && action === "heal") {
      const heal = Math.floor(run.playerMaxHp * 0.4);
      run.playerHp = Math.min(run.playerMaxHp, run.playerHp + heal);
      room.cleared = true;
      run.state = "choosing";
      run.depth += 1;
      run.paths = generatePaths(run.depth);
      log.push(`> Sistemas reparados. HP restaurado em +${heal}.`);
    } else if (room.type === "treasure" && action === "loot") {
      const f = 100;
      const c = 2;
      run.loot.frags += f;
      run.loot.copper_wire += c;
      room.cleared = true;
      run.state = "choosing";
      run.depth += 1;
      run.paths = generatePaths(run.depth);
      log.push(`> Baú aberto! +${f} Frags, +${c} Fios de Cobre.`);
    } else if (room.type === "event" && action === "hack") {
      if (Math.random() > 0.5) {
        run.loot.plasma_core += 1;
        log.push("> HACK SUCESSO: Você extraiu 1 Núcleo de Plasma Intacto!");
      } else {
        run.playerHp -= 20;
        log.push(
          "> HACK FALHOU: Firewall detectado! Choque neural causou 20 de dano.",
        );
      }
      if (run.playerHp <= 0) {
        run.active = false;
        await run.save();
        return res.json({
          success: true,
          runEnded: true,
          msg: "Mente fritada pelo Firewall. Loot perdido.",
        });
      }
      room.cleared = true;
      run.state = "choosing";
      run.depth += 1;
      run.paths = generatePaths(run.depth);
    } else if (action === "ignore") {
      room.cleared = true;
      run.state = "choosing";
      run.depth += 1;
      run.paths = generatePaths(run.depth);
      log.push("> Sala ignorada. Avançando para o próximo radar.");
    }

    run.currentRoom = room;
    run.log = log;
    run.markModified("currentRoom");
    run.markModified("loot");
    await run.save();
    res.json({ success: true, run, runEnded: !run.active });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

app.post("/api/pve/extract", auth, async (req, res) => {
  const username = req.user.username;

  if (activeTransactions.has(username)) {
    return res
      .status(429)
      .json({ success: false, msg: "Extração em andamento. Aguarde." });
  }
  activeTransactions.add(username);

  try {
    const run = await Run.findOne({ username, active: true });
    if (!run) {
      return res.json({ success: false, msg: "Nenhuma sessão ativa." });
    }

    const user = await User.findOne({ username });

    if (!run.loot) {
      run.loot = {
        frags: 0,
        scrap_metal: 0,
        copper_wire: 0,
        titanium_plate: 0,
        plasma_core: 0,
      };
    }

    user.fragments += run.loot.frags || 0;

    const materiaisValidos = [
      "scrap_metal",
      "copper_wire",
      "titanium_plate",
      "plasma_core",
    ];

    materiaisValidos.forEach((key) => {
      if (run.loot[key] && run.loot[key] > 0) {
        if (!user.materials || !(user.materials instanceof Map)) {
          user.materials = new Map(Object.entries(user.materials || {}));
        }
        const currentQty = user.materials.get(key) || 0;
        user.materials.set(key, currentQty + run.loot[key]);
      }
    });

    const xpBonus = run.depth * 25;
    user.xp += xpBonus;
    while (user.xp >= user.xpToNextLevel && user.level < 50) {
      user.xp -= user.xpToNextLevel;
      user.level++;
      user.xpToNextLevel = getXpForNextLevel(user.level);
      user.stats.str += 1;
      user.stats.agi += 1;
    }

    user.markModified("materials");
    await user.save();

    run.active = false;
    await run.save();

    const matsObj =
      user.materials instanceof Map
        ? Object.fromEntries(user.materials)
        : user.materials;

    res.json({
      success: true,
      msg: `EXTRAÇÃO CONCLUÍDA! \nVocê levou todo o material e ganhou +${xpBonus} XP.`,
      newFrags: user.fragments,
      newXp: user.xp,
      newMats: matsObj,
    });
  } catch (e) {
    console.error("ERRO NA EXTRAÇÃO:", e);
    res.status(500).json({
      success: false,
      msg: "Erro no servidor ao tentar extrair os itens.",
    });
  } finally {
    activeTransactions.delete(username);
  }
});

app.post("/api/login", async (req, res) => {
  const { username, password, email, code } = req.body;
  try {
    if (code) {
      if (verificationCodes[email] !== code)
        return res.status(400).json({ success: false, msg: "Código Errado." });

      if (await User.findOne({ usernameLower: username.toLowerCase() }))
        return res.status(400).json({ success: false, msg: "User existe." });

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      const isFirstAdmin = email.toLowerCase() === "vitorhugocalca@gmail.com";

      const newUser = await User.create({
        username,
        usernameLower: username.toLowerCase(),
        password: hashedPassword,
        email,
        emailLower: email.toLowerCase(),
        tag: "#" + Math.floor(1000 + Math.random() * 9000),
        fragments: 1000,
        level: 1,
        xp: 0,
        xpToNextLevel: 1000,
        stats: { str: 5, agi: 5, int: 5, tec: 5 },
        lastLoginDate: new Date().toISOString().split("T")[0],
        lastWeeklyReset: getCurrentMonday(),
        isAdmin: isFirstAdmin,
        combatInventory: ["w_sword_starter"],
      });
      const token = jwt.sign(
        { _id: newUser._id, username: newUser.username },
        JWT_SECRET,
      );
      return res.json({ success: true, user: newUser, token });
    } else {
      let user = await User.findOne({ usernameLower: username.toLowerCase() });

      if (!user)
        return res
          .status(401)
          .json({ success: false, msg: "User não existe." });

      if (!(await bcrypt.compare(password, user.password)))
        return res.status(401).json({ success: false, msg: "Senha errada." });

      user = await checkAndResetMissions(user);

      const userObj = user.toObject();
      if (user.materials) {
        userObj.materials = Object.fromEntries(user.materials);
      }

      const token = jwt.sign(
        { _id: user._id, username: user.username },
        JWT_SECRET,
      );
      return res.json({ success: true, user: userObj, token });
    }
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, msg: "Erro servidor." });
  }
});

app.post("/api/send-code", async (req, res) => {
  const { email } = req.body;
  try {
    if (await User.findOne({ email }))
      return res.status(400).json({ success: false, msg: "Email em uso." });
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    verificationCodes[email] = code;
    await transporter.sendMail({
      from: "Celestella",
      to: email,
      subject: "Codigo",
      html: `<h1>${code}</h1>`,
    });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

app.post("/api/user/sync", auth, async (req, res) => {
  try {
    let user = await User.findOne({ username: req.user.username });
    if (user) {
      user = await checkAndResetMissions(user);
      const userObj = user.toObject();
      if (user.materials) {
        userObj.materials = Object.fromEntries(user.materials);
      }
      res.json({ success: true, user: userObj });
    } else {
      res.json({ success: false });
    }
  } catch (e) {
    res.json({ success: false });
  }
});

app.post("/api/user/update", auth, async (req, res) => {
  try {
    const user = await User.findOne({
      usernameLower: req.user.username.toLowerCase(),
    });

    if (user) {
      Object.assign(user, req.body);
      await user.save();

      if (req.body.profilePic) {
        await Post.updateMany(
          { author: user.username },
          { $set: { authorPic: req.body.profilePic } },
        );

        await Post.updateMany(
          { "comments.author": user.username },
          { $set: { "comments.$[elem].authorPic": req.body.profilePic } },
          { arrayFilters: [{ "elem.author": user.username }] },
        );

        io.emit("update_feed");
      }

      res.json({ success: true });
    }
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false });
  }
});

app.post("/api/user/inspect", auth, async (req, res) => {
  const { targetUsername } = req.body;
  try {
    const user = await User.findOne({
      usernameLower: targetUsername.toLowerCase(),
    }).select(
      "username tag level xp profilePic bio clan stats addedStats equippedBadges classId",
    );
    if (!user)
      return res.json({ success: false, msg: "Agente não encontrado." });
    res.json({ success: true, user });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

app.delete("/api/user/delete", auth, async (req, res) => {
  const username = req.user.username;
  try {
    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ success: false });
    await Post.deleteMany({ author: username });
    await User.deleteOne({ username });
    if (user.clanRole === "Leader" && user.clan)
      await Clan.deleteOne({ name: user.clan });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

app.post("/api/missions/claim", auth, async (req, res) => {
  const username = req.user.username;
  const { missionId } = req.body;
  try {
    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ success: false });
    const mission = MISSIONS_DATA[missionId];
    if (!mission) return res.status(400).json({ success: false });
    if (mission.type === "class" && user.classId !== mission.reqClass)
      return res.status(400).json({
        success: false,
        msg: `Requer classe: ${mission.reqClass.toUpperCase()}`,
      });

    let listToCheck;
    if (mission.type === "tutorial") listToCheck = user.completedTutorials;
    else if (mission.type === "daily") listToCheck = user.completedDaily;
    else if (mission.type === "weekly") listToCheck = user.completedWeekly;
    else if (mission.type === "class")
      listToCheck = user.completedClassMissions;

    if (listToCheck.includes(missionId))
      return res.status(400).json({ success: false, msg: "Já resgatada!" });

    const today = new Date().toISOString().split("T")[0];

    if (mission.reqType === "post_count" && user.postsCount < mission.reqMin)
      return res.status(400).json({ success: false, msg: `Falta postar!` });
    if (
      mission.reqType === "bio_length" &&
      (!user.bio || user.bio.length < mission.reqMin)
    )
      return res.status(400).json({ success: false, msg: "Bio curta!" });
    if (mission.reqType === "has_class" && !user.classId)
      return res
        .status(400)
        .json({ success: false, msg: "Escolha uma classe!" });
    if (mission.reqType === "post_today" && user.lastPostDate !== today)
      return res.status(400).json({ success: false, msg: "Poste algo hoje!" });
    if (mission.reqType === "level_min" && user.level < mission.reqMin)
      return res.status(400).json({
        success: false,
        msg: `Nível ${mission.reqMin} necessário!`,
      });

    if (mission.type === "tutorial") user.completedTutorials.push(missionId);
    else if (mission.type === "daily") user.completedDaily.push(missionId);
    else if (mission.type === "weekly") user.completedWeekly.push(missionId);
    else if (mission.type === "class")
      user.completedClassMissions.push(missionId);

    user.fragments += mission.reward.frags;
    user.xp += mission.reward.xp;

    let leveledUp = false;
    while (user.xp >= user.xpToNextLevel && user.level < 50) {
      user.xp -= user.xpToNextLevel;
      user.level++;
      user.xpToNextLevel = getXpForNextLevel(user.level);
      leveledUp = true;
    }
    await user.save();

    res.json({
      success: true,
      msg: leveledUp
        ? `LEVEL UP! (${user.level})`
        : `Recebido: +${mission.reward.frags}$`,
      newBalance: user.fragments,
      newXp: user.xp,
      newLevel: user.level,
      newXpTarget: user.xpToNextLevel,
      completedTutorials: user.completedTutorials,
      completedDaily: user.completedDaily,
      completedWeekly: user.completedWeekly,
      completedClassMissions: user.completedClassMissions,
    });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

app.post("/api/friends/request", auth, async (req, res) => {
  const myUsername = req.user.username;
  const { targetName, targetTag } = req.body;
  try {
    const me = await User.findOne({ username: myUsername });
    const target = await User.findOne({
      usernameLower: targetName.toLowerCase(),
      tag: targetTag,
    });
    if (!target)
      return res
        .status(404)
        .json({ success: false, msg: "Agente não encontrado." });
    if (target.username === me.username)
      return res.status(400).json({ success: false, msg: "Erro: Auto-envio." });
    me.friendRequestsSent.push(target.username);
    target.friendRequestsReceived.push({
      username: me.username,
      tag: me.tag,
    });
    await me.save();
    await target.save();
    res.json({ success: true, msg: "Solicitação enviada." });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

app.post("/api/friends/accept", auth, async (req, res) => {
  const myUsername = req.user.username;
  const { targetUsername } = req.body;
  try {
    const me = await User.findOne({ username: myUsername });
    const target = await User.findOne({ username: targetUsername });
    if (!me || !target) return res.status(404).json({ success: false });
    me.friends.push({ username: target.username, tag: target.tag });
    target.friends.push({ username: me.username, tag: me.tag });
    me.friendRequestsReceived = me.friendRequestsReceived.filter(
      (r) => r.username !== targetUsername,
    );
    target.friendRequestsSent = target.friendRequestsSent.filter(
      (u) => u !== myUsername,
    );
    await me.save();
    await target.save();
    res.json({
      success: true,
      msg: "Conexão estabelecida!",
      newFriends: me.friends,
      newRequests: me.friendRequestsReceived,
    });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

app.post("/api/friends/reject", auth, async (req, res) => {
  try {
    const me = await User.findOne({ username: req.user.username });
    me.friendRequestsReceived = me.friendRequestsReceived.filter(
      (r) => r.username !== req.body.targetUsername,
    );
    await me.save();
    res.json({ success: true, newRequests: me.friendRequestsReceived });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

app.post("/api/arena/invite", auth, async (req, res) => {
  const myUsername = req.user.username;
  const { myTag, targetName, targetTag } = req.body;
  try {
    const target = await User.findOne({
      usernameLower: targetName.toLowerCase(),
      tag: targetTag,
    });
    if (!target)
      return res
        .status(404)
        .json({ success: false, msg: "Alvo não encontrado." });
    target.challengesReceived.push({
      challenger: myUsername,
      challengerTag: myTag,
    });
    await target.save();
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

app.post("/api/arena/accept", auth, async (req, res) => {
  const myUsername = req.user.username;
  const { challengerName } = req.body;

  if (activeTransactions.has(myUsername)) {
    return res
      .status(429)
      .json({ success: false, msg: "Processando combate. Aguarde." });
  }
  activeTransactions.add(myUsername);

  try {
    const defender = await User.findOne({ username: myUsername });
    const attacker = await User.findOne({ username: challengerName });
    if (!defender || !attacker)
      return res.json({ success: false, msg: "Usuário sumiu." });

    const hasChallenge = defender.challengesReceived.some(
      (c) => c.challenger === challengerName,
    );
    if (!hasChallenge) {
      return res.json({
        success: false,
        msg: "Desafio não encontrado ou já processado.",
      });
    }

    defender.challengesReceived = defender.challengesReceived.filter(
      (c) => c.challenger !== challengerName,
    );

    if (attacker.fragments < 50)
      return res.json({ success: false, msg: "O atacante faliu!" });

    attacker.fragments -= 50;

    const getStat = (u, s) =>
      (u.stats[s] || 5) + (u.addedStats ? u.addedStats[s] || 0 : 0);

    const p1_atk = getStat(attacker, "str") * 1.5 + Math.random() * 20;
    const p2_def = getStat(defender, "agi") * 1.5 + Math.random() * 20;

    let win = false;
    let logs = [
      `Combate iniciado: ${attacker.username} vs ${defender.username}`,
    ];

    if (p1_atk > p2_def) {
      win = false;
      logs.push(`${attacker.username} venceu!`);
      attacker.fragments += 40;
      attacker.xp += 100;
      defender.xp += 25;
    } else {
      win = true;
      logs.push(`${defender.username} defendeu com sucesso!`);
      defender.fragments += 50;
      defender.xp += 100;
    }

    await attacker.save();
    await defender.save();

    res.json({
      success: true,
      logs,
      winner: win ? myUsername : challengerName,
      reward: { xp: 100, frags: 50 },
      newFrags: defender.fragments,
      newXp: defender.xp,
    });
  } catch (e) {
    res.status(500).json({ success: false });
  } finally {
    activeTransactions.delete(myUsername);
  }
});

app.post("/api/arena/reject", auth, async (req, res) => {
  try {
    const user = await User.findOne({ username: req.user.username });
    user.challengesReceived = user.challengesReceived.filter(
      (c) => c.challenger !== req.body.challengerName,
    );
    await user.save();
    res.json({ success: true, newChallenges: user.challengesReceived });
  } catch (e) {
    res.json({ success: false });
  }
});

const activeTransactions = new Set();

app.post("/api/minigame/crash/start", auth, async (req, res) => {
  const { bet } = req.body;
  const username = req.user.username;

  try {
    const user = await User.findOne({ usernameLower: username.toLowerCase() });
    if (bet > user.fragments || bet <= 0)
      return res
        .status(400)
        .json({ success: false, msg: "Saldo insuficiente." });

    if (user.crashGame && user.crashGame.active)
      return res
        .status(400)
        .json({ success: false, msg: "Conexão já em andamento." });

    user.fragments -= bet;

    const multiplier = 0.99 / (1 - Math.random());
    const finalCrashPoint = Math.max(1.0, Math.floor(multiplier * 100) / 100);

    user.crashGame = {
      active: true,
      bet,
      crashPoint: finalCrashPoint,
      startTime: Date.now(),
    };
    await user.save();

    res.json({ success: true, newBalance: user.fragments });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

app.get("/api/minigame/crash/status", auth, async (req, res) => {
  const username = req.user.username;
  try {
    const user = await User.findOne({ usernameLower: username.toLowerCase() });

    if (!user || !user.crashGame || !user.crashGame.active)
      return res.json({ active: false });

    const game = user.crashGame;
    const elapsedMs = Date.now() - game.startTime;
    const serverMultiplier = Math.pow(1.01, elapsedMs / 50);

    if (serverMultiplier >= game.crashPoint) {
      const finalPoint = game.crashPoint;
      user.crashGame.active = false;
      return res.json({ active: true, crashed: true, crashPoint: finalPoint });
    }

    res.json({ active: true, crashed: false });
  } catch (e) {
    res.json({ active: false });
  }
});

app.post("/api/minigame/crash/claim", auth, async (req, res) => {
  const { multiplier } = req.body;
  const username = req.user.username;

  try {
    const user = await User.findOne({ usernameLower: username.toLowerCase() });
    if (!user || !user.crashGame || !user.crashGame.active)
      return res
        .status(400)
        .json({ success: false, msg: "Sistema já crashou ou não iniciado." });

    const game = user.crashGame;
    const elapsedMs = Date.now() - game.startTime;
    const serverMaxMultiplier = Math.pow(1.01, elapsedMs / 50) + 0.5;

    if (multiplier > game.crashPoint || multiplier > serverMaxMultiplier) {
      const finalPoint = game.crashPoint;
      user.crashGame.active = false;
      await user.save();
      return res.json({
        success: false,
        crashed: true,
        crashPoint: finalPoint,
        msg: "Crashou antes do saque!",
      });
    }

    const winnings = Math.floor(game.bet * multiplier);
    user.fragments += winnings;
    user.crashGame.active = false;

    res.json({ success: true, newBalance: user.fragments });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

app.post("/api/minigame/reward", auth, async (req, res) => {
  const username = req.user.username;
  const { game, score } = req.body;

  if (activeTransactions.has(username))
    return res.status(429).json({ success: false });
  activeTransactions.add(username);

  try {
    const user = await User.findOne({ username });
    if (!user) return res.json({ success: false });

    let xpReward = 0;
    let fragReward = 0;

    if (game === "draw" && score === "win") {
      xpReward = 15;
      fragReward = 5;
    } else if (game === "run") {
      xpReward = Math.min(Math.floor(score / 5), 50);
      fragReward = Math.min(Math.floor(score / 10), 25);
    } else if (game === "memory" && score === "win") {
      xpReward = 20;
      fragReward = 10;
    }

    if (xpReward > 0 || fragReward > 0) {
      user.xp = (user.xp || 0) + xpReward;
      user.fragments = (user.fragments || 0) + fragReward;

      if (user.xp >= (user.xpToNextLevel || 1000)) {
        user.level += 1;
        user.xp -= user.xpToNextLevel || 1000;
        user.xpToNextLevel = Math.floor((user.xpToNextLevel || 1000) * 1.5);
      }

      await user.save();
    }

    res.json({
      success: true,
      newXp: user.xp,
      newFrags: user.fragments,
      xpReward,
      fragReward,
    });
  } catch (e) {
    res.status(500).json({ success: false });
  } finally {
    activeTransactions.delete(username);
  }
});

// --- CLÃS ---
app.post("/api/clan/create", auth, async (req, res) => {
  const { clanName, clanTag, clanIcon } = req.body;
  try {
    const user = await User.findOne({ username: req.user.username });
    if (user.clan || user.fragments < 500)
      return res.status(400).json({ success: false });
    if (
      await Clan.findOne({
        name: { $regex: new RegExp(`^${clanName}$`, "i") },
      })
    )
      return res.status(400).json({ success: false });

    await Clan.create({
      name: clanName,
      tag: clanTag,
      icon: clanIcon,
      leader: user.username,
      members: [user.username],
    });
    user.fragments -= 500;
    user.clan = clanName;
    user.clanRole = "Leader";
    await user.save();
    res.json({ success: true, newBalance: user.fragments });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

app.post("/api/clan/invite", auth, async (req, res) => {
  try {
    const me = await User.findOne({ username: req.user.username });

    const t = await User.findOne({
      usernameLower: req.body.targetUsername.toLowerCase(),
    });

    if (!me.clan || !t || t.clan)
      return res.status(400).json({ success: false });

    if (!t.clanInvites) t.clanInvites = [];
    t.clanInvites.push(me.clan);
    await t.save();

    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

app.post("/api/clan/join", auth, async (req, res) => {
  try {
    const u = await User.findOne({ username: req.user.username });
    const c = await Clan.findOne({ name: req.body.clanName });
    if (!u.clanInvites.includes(req.body.clanName))
      return res.status(400).json({ success: false });
    u.clan = req.body.clanName;
    u.clanRole = "Member";
    u.clanInvites = [];
    await u.save();
    c.members.push(u.username);
    await c.save();
    res.json({ success: true, clan: c });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

app.post("/api/clan/info", auth, async (req, res) => {
  try {
    const c = await Clan.findOne({ name: req.body.clanName });
    res.json({ success: true, members: c.members, chat: c.chat });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

app.post("/api/clan/chat", auth, async (req, res) => {
  try {
    const c = await Clan.findOne({ name: req.body.clanName });
    c.chat.push({ author: req.user.username, text: req.body.text });
    if (c.chat.length > 50) c.chat.shift();
    await c.save();
    res.json({ success: true });
  } catch (e) {}
});

// --- FEED ---
app.post("/api/feed", auth, async (req, res) => {
  try {
    let { tag, text, mediaUrl, mediaType, authorPic } = req.body;
    const user = await User.findOne({ username: req.user.username });
    if (!authorPic || authorPic.length < 50) {
      if (user && user.profilePic) authorPic = user.profilePic;
    }
    await Post.create({
      author: req.user.username,
      tag,
      text,
      mediaUrl,
      mediaType,
      authorPic,
    });
    if (user) {
      const today = new Date().toISOString().split("T")[0];
      user.postsCount = (user.postsCount || 0) + 1;
      user.lastPostDate = today;
      await user.save();
    }
    io.emit("update_feed");
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

app.get("/api/feed", async (req, res) => {
  try {
    const p = await Post.find().sort({ createdAt: -1 }).limit(30);
    res.json(p);
  } catch (e) {
    res.status(500).send("Erro");
  }
});

app.post("/api/feed/like", auth, async (req, res) => {
  try {
    const p = await Post.findById(req.body.postId);
    if (p.likedBy.includes(req.user.username)) {
      p.likes--;
      p.likedBy = p.likedBy.filter((u) => u !== req.user.username);
    } else {
      p.likes++;
      p.likedBy.push(req.user.username);
    }
    await p.save();
    io.emit("update_feed");
    res.json({ success: true });
  } catch (e) {}
});

app.post("/api/feed/comment", auth, async (req, res) => {
  try {
    const p = await Post.findById(req.body.postId);
    p.comments.push({
      author: req.user.username,
      authorPic: req.body.authorPic,
      text: req.body.text,
    });
    await p.save();
    io.emit("update_feed");
    res.json({ success: true });
  } catch (e) {}
});

app.post("/api/feed/repost", auth, async (req, res) => {
  try {
    const user = await User.findOne({ username: req.user.username });
    const o = await Post.findById(req.body.originalPostId);
    await Post.create({
      author: req.user.username,
      authorPic: user ? user.profilePic : "",
      text: o.text,
      isRepost: true,
      originalAuthor: o.author,
      originalPostId: o._id,
      tag: req.body.tag,
      mediaUrl: o.mediaUrl,
      mediaType: o.mediaType,
    });
    if (user) {
      const today = new Date().toISOString().split("T")[0];
      user.postsCount = (user.postsCount || 0) + 1;
      user.lastPostDate = today;
      await user.save();
    }
    io.emit("update_feed");
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

app.post("/api/feed/bounty", auth, async (req, res) => {
  const username = req.user.username;
  let { tag, text, bountyAmount, authorPic } = req.body;

  bountyAmount = Number(bountyAmount);
  if (isNaN(bountyAmount) || bountyAmount <= 0)
    return res.json({
      success: false,
      msg: "Valor inválido para o contrato.",
    });

  if (activeTransactions.has(username))
    return res.status(429).json({ success: false, msg: "Sistema ocupado." });
  activeTransactions.add(username);

  try {
    const user = await User.findOne({ username });
    if (user.fragments < bountyAmount) {
      return res.json({
        success: false,
        msg: "Frags insuficientes para a aposta.",
      });
    }
    user.fragments -= bountyAmount;
    const today = new Date().toISOString().split("T")[0];
    user.postsCount = (user.postsCount || 0) + 1;
    user.lastPostDate = today;
    await user.save();

    if (!authorPic || authorPic.length < 50) authorPic = user.profilePic || "";

    await Post.create({
      author: username,
      tag,
      text,
      authorPic,
      isBounty: true,
      bountyAmount,
      bountyStatus: "open",
    });

    io.emit("update_feed");
    res.json({ success: true, newBalance: user.fragments });
  } catch (e) {
    res.status(500).json({ success: false });
  } finally {
    activeTransactions.delete(username);
  }
});

app.post("/api/bounty/hunt", auth, async (req, res) => {
  const challengerName = req.user.username;
  const { postId } = req.body;

  if (activeTransactions.has(challengerName))
    return res
      .status(429)
      .json({ success: false, msg: "Transação em andamento." });
  activeTransactions.add(challengerName);

  try {
    const post = await Post.findById(postId);
    if (!post || !post.isBounty || post.bountyStatus !== "open") {
      return res.json({
        success: false,
        msg: "Contrato indisponível ou já encerrado.",
      });
    }

    if (post.author === challengerName) {
      return res.json({
        success: false,
        msg: "Você não pode caçar a si mesmo, Space Cowboy.",
      });
    }

    const challenger = await User.findOne({ username: challengerName });
    const target = await User.findOne({ username: post.author });

    if (challenger.fragments < post.bountyAmount) {
      return res.json({
        success: false,
        msg: "Você precisa cobrir a aposta para aceitar o contrato.",
      });
    }

    challenger.fragments -= post.bountyAmount;

    const getStat = (u, s) =>
      (u.stats[s] || 5) + (u.addedStats ? u.addedStats[s] || 0 : 0);
    const p1_atk = getStat(challenger, "str") * 1.5 + Math.random() * 20;
    const p2_def = getStat(target, "agi") * 1.5 + Math.random() * 20;

    let win = false;
    let logs = [
      `>>> SINAL DE CAÇADA INTERCEPTADO <<<`,
      `Caçador: ${challenger.username}`,
      `Alvo: ${target.username}`,
      `Recompensa Total: ${post.bountyAmount * 2} Frags`,
    ];

    post.bountyStatus = "closed";

    if (p1_atk > p2_def) {
      win = true;
      logs.push(`Disparo preciso! O alvo foi neutralizado.`);
      logs.push(`${challenger.username} recolheu a recompensa.`);
      challenger.fragments += post.bountyAmount * 2;
      challenger.xp += 150;
      post.bountyWinner = challenger.username;
    } else {
      win = false;
      logs.push(`O alvo escapou em sua nave e contra-atacou!`);
      logs.push(`${target.username} sobreviveu e ficou com a sua aposta.`);
      target.fragments += post.bountyAmount * 2;
      target.xp += 150;
      post.bountyWinner = target.username;
      await target.save();
    }

    await post.save();
    await challenger.save();

    io.emit("update_feed");
    res.json({
      success: true,
      logs,
      win,
      newBalance: challenger.fragments,
      postWinner: post.bountyWinner,
    });
  } catch (e) {
    res.status(500).json({ success: false });
  } finally {
    activeTransactions.delete(challengerName);
  }
});

app.get("/api/ranking", async (req, res) => {
  try {
    const topUsers = await User.find()
      .sort({ level: -1, xp: -1 })
      .limit(10)
      .select("username tag level xp profilePic clan");
    const topClans = await User.aggregate([
      { $match: { clan: { $ne: null } } },
      {
        $group: {
          _id: "$clan",
          totalXp: { $sum: "$xp" },
          membersCount: { $sum: 1 },
        },
      },
      { $sort: { totalXp: -1 } },
      { $limit: 5 },
    ]);
    res.json({ success: true, topUsers, topClans });
  } catch (e) {
    res.status(500).json({ success: false });
  }
});

server.listen(3000, () =>
  console.log("SERVIDOR RODANDO COM WEBSOCKETS - CELESTELLA WEB (V78.3) 🚀"),
);
