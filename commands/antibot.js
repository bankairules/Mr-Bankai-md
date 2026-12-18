// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - ANTIBOT
// 👤 Real - Kicks Other Bots, Keeps Only BANKAI
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../antibot-db.json');
const KNOWN_FILE = path.join(__dirname, '../antibot-known.json');

let db = {};
let knownBots = {}; // group -> [botJids]
try { if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch {}
try { if (fs.existsSync(KNOWN_FILE)) knownBots = JSON.parse(fs.readFileSync(KNOWN_FILE, 'utf8')); } catch {}

const save = () => {
  try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch {}
  try { fs.writeFileSync(KNOWN_FILE, JSON.stringify(knownBots, null, 2)); } catch {}
};

// Real bot detection patterns - other bots use these
const BOT_PATTERNS = [
  '🤖', 'bot', 'md', 'menu', 'ping', 'alive',
  'ᴛʜɪs ɪs', 'this is', 'i am a bot',
  'bot md', 'whatsapp bot', 'created by',
  '©', 'powered by', 'made by'
];

const BOT_PREFIXES = ['.', '!', '#', '/', '$', '%', '&', '*', '+', ','];

function isBotMessage(m, sender, text) {
  // 1. Baileys bot messages have ID starting with BAE5 or 3EB0
  const msgId = m.key?.id || '';
  if (msgId.startsWith('BAE5') || msgId.startsWith('3EB0')) {
    // Check if it's OUR bot - our bot has fromMe = true, so ignore
    if (m.key.fromMe) return false;
    return true;
  }

  // 2. Message looks like bot menu / bot reply
  const lower = text.toLowerCase();
  const botSigns = [
    '┏', '┗', '╭', '╰', '┃', '╋', '╭─', '╰─',
    '*menu*', '*ping*', '*alive*', 'total commands',
    'bot is online', 'bot online', 'uptime:'
  ];
  let score = 0;
  for (const s of botSigns) if (lower.includes(s.toLowerCase())) score++;
  if (score >= 2) return true;

  // 3. Known bot JID list
  for (const gid in knownBots) {
    if (knownBots[gid].includes(sender)) return true;
  }

  return false;
}

async function checkAntiBot(sock, m, from, sender, isAdmin, isOwner, isBotAdmin) {
  if (!from.endsWith('@g.us')) return false;
  if (!db[from] || !db[from].enabled) return false;
  if (m.key.fromMe) return false; // never kick BANKAI itself
  if (isOwner) return false; // owner bypass

  const text = m.message?.conversation || m.message?.extendedTextMessage?.text || m.message?.imageMessage?.caption || m.message?.videoMessage?.caption || '';

  // If sender is admin, don't kick, just warn (admins can have bots)
  // If you want to kick admins too, remove this check
  if (isAdmin) return false;

  if (!isBotMessage(m, sender, text)) return false;

  const mode = db[from].action || 'kick';

  // Mark as known bot
  if (!knownBots[from]) knownBots[from] = [];
  if (!knownBots[from].includes(sender)) knownBots[from].push(sender);
  save();

  // Real delete bot message
  try { await sock.sendMessage(from, { delete: m.key }); } catch {}

  if (mode === 'delete') {
    await sock.sendMessage(from, { text: `🤖 @${sender.split('@')[0]} Bot message deleted!\n> *BANKAI AntiBot* 👤`, mentions: [sender] });
    return true;
  }

  if (mode === 'warn') {
    await sock.sendMessage(from, { text: `⚠️ @${sender.split('@')[0]} Other bots not allowed here!\n⚠️ This is BANKAI group only.\n> *BANKAI AntiBot* 👤`, mentions: [sender] });
    return true;
  }

  // kick mode - real kick
  if (isBotAdmin) {
    try { await sock.groupParticipantsUpdate(from, [sender], 'remove'); } catch {}
    await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} was a BOT - *KICKED!*\n🤖 Only BANKAI allowed here!\n> *BANKAI AntiBot* 👤`, mentions: [sender] });
  } else {
    await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} is a BOT! Make me admin to kick it.\n> *BANKAI AntiBot* 👤`, mentions: [sender] });
  }
  return true;
}

// Real check when someone ADDS a bot - group-participants.update
async function checkBotJoin(sock, id, user, isBotAdmin) {
  if (!db[id] || !db[id].enabled) return false;
  // If new member's JID looks like bot? We can't know 100%, so check if they send bot message quickly
  // This function is called from participants.update - we just log
  return false;
}

module.exports = {
  name: "antibot",
  aliases: ["nobots", "antibots"],
  desc: "Kick other bots - BANKAI only",
  category: "Group",
  groupOnly: true,
  checkAntiBot,
  checkBotJoin,
  isBotMessage,

  execute: async ({ from, sock, reply, isAdmin, isOwner, args }) => {
    if (!isAdmin && !isOwner) return reply("❌ *Only Admins!* 👤");

    const action = (args[0] || "").toLowerCase();

    if (!action) {
      const st = db[from];
      const bots = knownBots[from] || [];
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ 🤖 *ANTIBOT STATUS*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n🤖 *Status:* ${st?.enabled ? "ON ✅" : "OFF ❌"}\n⚙️ *Action:* ${(st?.action || "kick").toUpperCase()}\n🚨 *Bots Caught:* ${bots.length}\n\n*What it does:*\n• Detects BAE5 / 3EB0 bot messages\n• Detects bot menu / bot replies\n• Deletes bot message\n• Kicks the bot\n\n*Usage:*\n\`.antibot on\` - Turn ON\n\`.antibot off\` - Turn OFF\n\`.antibot warn\` - Warn only\n\`.antibot delete\` - Delete only\n\`.antibot kick\` - Kick instantly\n\`.antibot list\` - See caught bots\n\`.antibot reset\` - Clear list\n\n> *ONLY BANKAI ALLOWED* 👤`);
    }

    if (action === "on") {
      db[from] = { enabled: true, action: db[from]?.action || "kick" };
      save();
      return reply(`🤖 *ANTIBOT ON!* ✅\n\n⚙️ *Action:* ${(db[from].action).toUpperCase()}\n👤 *By:* BANKAI\n> *Other bots will be kicked!*`);
    }

    if (action === "off") {
      db[from] = { enabled: false, action: db[from]?.action || "kick" };
      save();
      return reply(`🤖 *ANTIBOT OFF!* ❌\n> *Bots allowed now* 👤`);
    }

    if (["warn", "delete", "kick"].includes(action)) {
      if (!db[from]) db[from] = { enabled: true, action: "kick" };
      db[from].action = action;
      db[from].enabled = true;
      save();
      return reply(`⚙️ *Action set to:* ${action.toUpperCase()} ✅\n🤖 *AntiBot:* ON ✅\n> *BANKAI* 👤`);
    }

    if (action === "list") {
      const bots = knownBots[from] || [];
      if (bots.length === 0) return reply("✅ *No bots caught yet* 👤");
      let txt = `🤖 *CAUGHT BOTS (${bots.length}):*\n\n`;
      bots.forEach((b, i) => txt += `${i + 1}. @${b.split('@')[0]}\n`);
      return reply(txt);
    }

    if (action === "reset") {
      delete db[from];
      delete knownBots[from];
      save();
      return reply(`🔄 *AntiBot reset!*\nCaught bots list cleared.`);
    }

    return reply("❌ Use: `.antibot on/off/warn/delete/kick/list/reset`")
  }
};
