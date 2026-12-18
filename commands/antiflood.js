// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - ANTIFLOOD
// 👤 Real - Blocks Flood, Caps Flood, Emoji Flood, Long Flood
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../antiflood-db.json');
const FLOOD_FILE = path.join(__dirname, '../antiflood-data.json');

let db = {};
let floodData = {};
try { if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch {}
try { if (fs.existsSync(FLOOD_FILE)) floodData = JSON.parse(fs.readFileSync(FLOOD_FILE, 'utf8')); } catch {}

const save = () => {
  try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch {}
  try { fs.writeFileSync(FLOOD_FILE, JSON.stringify(floodData, null, 2)); } catch {}
};

const MAX_MSGS_5SEC = 4;   // 4 msgs in 5 sec = flood
const MAX_MSGS_10SEC = 7;  // 7 msgs in 10 sec = flood
const MAX_LENGTH = 1500;   // >1500 chars = flood
const MAX_EMOJI = 20;      // >20 emojis in one msg = flood
const MAX_CAPS_PERCENT = 80; // >80% caps = flood
const MAX_SAME_CHAR = 10;  // aaaaaaaaaa (10 same char) = flood
const MAX_LINES = 30;      // >30 lines = flood

function countEmoji(str) {
  const m = str.match(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/gu);
  return m ? m.length : 0;
}
function capsPercent(str) {
  const letters = str.replace(/[^a-zA-Z]/g, '');
  if (letters.length < 10) return 0;
  const caps = letters.replace(/[^A-Z]/g, '').length;
  return (caps / letters.length) * 100;
}
function hasSameCharFlood(str) {
  return /(.)\1{9,}/.test(str); // 10 same char in a row
}

async function checkAntiFlood(sock, m, from, sender, isAdmin, isOwner, isBotAdmin) {
  if (!from.endsWith('@g.us')) return false;
  if (!db[from] || !db[from].enabled) return false;
  if (m.key.fromMe) return false;
  if (isAdmin || isOwner) return false;

  const now = Date.now();
  const key = from + '_' + sender;
  if (!floodData[key]) floodData[key] = { msgs: [], warns: 0, mutedUntil: 0 };
  const user = floodData[key];

  if (user.mutedUntil > now) {
    try { await sock.sendMessage(from, { delete: m.key }); } catch {}
    return true;
  }

  const text = m.message?.conversation || m.message?.extendedTextMessage?.text || m.message?.imageMessage?.caption || m.message?.videoMessage?.caption || '';

  user.msgs.push(now);
  user.msgs = user.msgs.filter(t => now - t < 10000);

  const msgs5 = user.msgs.filter(t => now - t < 5000).length;
  const msgs10 = user.msgs.length;

  // Check all flood types
  const isMsgFlood = msgs5 >= MAX_MSGS_5SEC || msgs10 >= MAX_MSGS_10SEC;
  const isLongFlood = text.length > MAX_LENGTH;
  const isEmojiFlood = countEmoji(text) > MAX_EMOJI;
  const isCapsFlood = capsPercent(text) > MAX_CAPS_PERCENT && text.length > 20;
  const isCharFlood = hasSameCharFlood(text);
  const isLineFlood = text.split('\n').length > MAX_LINES;

  if (!isMsgFlood && !isLongFlood && !isEmojiFlood && !isCapsFlood && !isCharFlood && !isLineFlood) { save(); return false; }

  user.msgs = [];
  user.warns = (user.warns || 0) + 1;
  const warns = user.warns;
  save();

  const mode = db[from].action || 'warn';

  // Real delete
  try { await sock.sendMessage(from, { delete: m.key }); } catch {}

  let reason = 'Message Flood';
  if (isLongFlood) reason = `Long Flood (${text.length} chars)`;
  if (isEmojiFlood) reason = `Emoji Flood (${countEmoji(text)} emojis)`;
  if (isCapsFlood) reason = `Caps Flood (${Math.round(capsPercent(text))}% caps)`;
  if (isCharFlood) reason = 'Same Char Flood (aaaaaaa...)';
  if (isLineFlood) reason = `Line Flood (${text.split('\n').length} lines)`;

  if (mode === 'delete') {
    await sock.sendMessage(from, { text: `🌊 @${sender.split('@')[0]} Flood deleted!\n📵 *Reason:* ${reason}\n> *BANKAI AntiFlood* 👤`, mentions: [sender] });
    return true;
  }

  if (warns === 1) {
    await sock.sendMessage(from, { text: `⚠️ @${sender.split('@')[0]} STOP FLOODING!\n🌊 *Reason:* ${reason}\n⚠️ *Warn:* 1/3\n> *BANKAI AntiFlood* 👤`, mentions: [sender] });
    return true;
  }

  if (warns === 2) {
    user.mutedUntil = now + 60000;
    save();
    await sock.sendMessage(from, { text: `🔇 @${sender.split('@')[0]} MUTED 60 sec for flooding!\n🌊 *Reason:* ${reason}\n⚠️ *Warn:* 2/3\n> *Next = Kick*\n> *BANKAI AntiFlood* 👤`, mentions: [sender] });
    return true;
  }

  if (warns >= 3) {
    user.warns = 0; user.mutedUntil = 0; save();
    if (isBotAdmin) {
      try { await sock.groupParticipantsUpdate(from, [sender], 'remove'); } catch {}
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} flooded 3 times - *KICKED!*\n🌊 *Reason:* ${reason}\n> *BANKAI AntiFlood* 👤`, mentions: [sender] });
    } else {
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} reached 3 flood warns! Make me admin to kick.\n> *BANKAI AntiFlood* 👤`, mentions: [sender] });
    }
    return true;
  }
  return true;
}

module.exports = {
  name: "antiflood",
  aliases: ["noflood", "antispam2"],
  desc: "Block flood - BANKAI",
  category: "Group",
  groupOnly: true,
  checkAntiFlood,

  execute: async ({ from, reply, isAdmin, isOwner, args }) => {
    if (!isAdmin && !isOwner) return reply("❌ *Only Admins!* 👤");
    const action = (args[0] || "").toLowerCase();

    if (!action) {
      const st = db[from];
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ 🌊 *ANTIFLOOD STATUS*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n🌊 *Status:* ${st?.enabled ? "ON ✅" : "OFF ❌"}\n⚙️ *Action:* ${(st?.action || "warn").toUpperCase()}\n\n*What it blocks:*\n• 4 msgs in 5 sec\n• 7 msgs in 10 sec\n• >1500 chars\n• >20 emojis in one msg\n• >80% CAPS\n• aaaaaaaaaa (10 same char)\n• >30 lines\n\n*Punishment:* 1st Warn → 2nd Mute 60s → 3rd Kick\n\n*Usage:*\n\`.antiflood on\` - Turn ON\n\`.antiflood off\` - Turn OFF\n\`.antiflood warn/delete/kick/reset\`\n\n> *BANKAI Protects This Group* 👤`);
    }
    if (action === "on") { db[from] = { enabled: true, action: db[from]?.action || "warn" }; save(); return reply(`🌊 *ANTIFLOOD ON!* ✅\n> *Flooding will be deleted!* 👤`); }
    if (action === "off") { db[from] = { enabled: false, action: db[from]?.action || "warn" }; save(); return reply(`🌊 *ANTIFLOOD OFF!* ❌`); }
    if (["warn","delete","kick"].includes(action)) { if (!db[from]) db[from] = { enabled: true, action: "warn" }; db[from].action = action; db[from].enabled = true; save(); return reply(`⚙️ *Action:* ${action.toUpperCase()} ✅\n🌊 *AntiFlood:* ON ✅`); }
    if (action === "reset") { for (let k in floodData) if (k.startsWith(from + "_")) delete floodData[k]; save(); return reply(`🔄 *AntiFlood reset!*`); }
    return reply("❌ Use: `.antiflood on/off/warn/delete/kick/reset`");
  }
};
