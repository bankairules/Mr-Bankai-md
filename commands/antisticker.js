// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - ANTISTICKER
// 👤 Real - Blocks Stickers, Sticker Spam
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../antisticker-db.json');
const WARN_FILE = path.join(__dirname, '../antisticker-warns.json');

let db = {};
let warns = {};
try { if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch {}
try { if (fs.existsSync(WARN_FILE)) warns = JSON.parse(fs.readFileSync(WARN_FILE, 'utf8')); } catch {}

const save = () => {
  try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch {}
  try { fs.writeFileSync(WARN_FILE, JSON.stringify(warns, null, 2)); } catch {}
};

if (!global.__bankaiStickerCache) global.__bankaiStickerCache = new Map();
const stickerCache = global.__bankaiStickerCache;

async function checkAntiSticker(sock, m, from, sender, isAdmin, isOwner, isBotAdmin) {
  if (!from.endsWith('@g.us')) return false;
  if (!db[from] || !db[from].enabled) return false;
  if (m.key.fromMe) return false;
  if (isAdmin || isOwner) return false;

  const stickerMsg = m.message?.stickerMessage;
  if (!stickerMsg) return false;

  const isAnimated = !!stickerMsg.isAnimated;
  const mode = db[from].action || 'warn';
  const blockType = db[from].blockType || 'all'; // all, spam, animated, static

  const now = Date.now();
  const key = from + '_' + sender;
  if (!stickerCache.has(key)) stickerCache.set(key, []);
  let history = stickerCache.get(key);
  history.push(now);
  history = history.filter(t => now - t < 10000);
  stickerCache.set(key, history);

  let shouldBlock = false;
  let reason = 'Sticker';

  if (blockType === 'all') { shouldBlock = true; reason = isAnimated ? 'Animated Sticker' : 'Sticker'; }
  else if (blockType === 'spam' && history.length >= 3) { shouldBlock = true; reason = `Sticker Spam (${history.length} stickers in 10 sec)`; }
  else if (blockType === 'animated' && isAnimated) { shouldBlock = true; reason = 'Animated Sticker'; }
  else if (blockType === 'static' && !isAnimated) { shouldBlock = true; reason = 'Static Sticker'; }

  if (!shouldBlock) return false;

  // Real delete
  try { await sock.sendMessage(from, { delete: m.key }); } catch {}

  warns[key] = (warns[key] || 0) + 1;
  const count = warns[key];
  save();

  if (mode === 'delete') {
    await sock.sendMessage(from, { text: `😂 @${sender.split('@')[0]} Sticker deleted!\n📵 *Reason:* ${reason}\n> *BANKAI AntiSticker* 👤`, mentions: [sender] });
    return true;
  }

  if (mode === 'kick' || count >= 3) {
    warns[key] = 0; save();
    stickerCache.delete(key);
    if (isBotAdmin) {
      try { await sock.groupParticipantsUpdate(from, [sender], 'remove'); } catch {}
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} sent stickers 3 times - *KICKED!*\n📵 *Reason:* ${reason}\n> *BANKAI AntiSticker* 👤`, mentions: [sender] });
    } else {
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} reached 3 sticker warns! Make me admin to kick.\n> *BANKAI AntiSticker* 👤`, mentions: [sender] });
    }
    return true;
  }

  await sock.sendMessage(from, { text: `⚠️ @${sender.split('@')[0]} Stickers not allowed!\n😂 *Reason:* ${reason}\n⚠️ *Warn:* ${count}/3\n> *BANKAI AntiSticker* 👤`, mentions: [sender] });
  return true;
}

module.exports = {
  name: "antisticker",
  aliases: ["nosticker", "antistickers"],
  desc: "Block stickers - BANKAI",
  category: "Group",
  groupOnly: true,
  checkAntiSticker,

  execute: async ({ from, reply, isAdmin, isOwner, args }) => {
    if (!isAdmin && !isOwner) return reply("❌ *Only Admins!* 👤");
    const action = (args[0] || "").toLowerCase();

    if (!action) {
      const st = db[from];
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ 😂 *ANTISTICKER STATUS*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n😂 *Status:* ${st?.enabled ? "ON ✅" : "OFF ❌"}\n⚙️ *Action:* ${(st?.action || "warn").toUpperCase()}\n🎯 *Block Type:* ${(st?.blockType || "all").toUpperCase()}\n\n*Block Types:*\n• all - Block ALL stickers\n• spam - Block only if 3 stickers in 10 sec\n• animated - Block only animated stickers\n• static - Block only static stickers\n\n*Usage:*\n\`.antisticker on\` - Turn ON (block all)\n\`.antisticker off\` - Turn OFF\n\`.antisticker spam/animated/static\`\n\`.antisticker warn/delete/kick/reset\`\n\n> *BANKAI Protects This Group* 👤`);
    }
    if (action === "on") { db[from] = { enabled: true, action: db[from]?.action || "warn", blockType: "all" }; save(); return reply(`😂 *ANTISTICKER ON!* ✅\n> *ALL stickers will be deleted!* 👤`); }
    if (action === "off") { db[from] = { enabled: false, action: db[from]?.action || "warn", blockType: db[from]?.blockType || "all" }; save(); return reply(`😂 *ANTISTICKER OFF!* ❌`); }
    if (["spam","animated","static","all"].includes(action)) { if (!db[from]) db[from] = { enabled: true, action: "warn" }; db[from].blockType = action; db[from].enabled = true; save(); return reply(`🎯 *Block Type:* ${action.toUpperCase()} ✅\n😂 *AntiSticker:* ON ✅`); }
    if (["warn","delete","kick"].includes(action)) { if (!db[from]) db[from] = { enabled: true, action: "warn", blockType: "all" }; db[from].action = action; db[from].enabled = true; save(); return reply(`⚙️ *Action:* ${action.toUpperCase()} ✅\n😂 *AntiSticker:* ON ✅`); }
    if (action === "reset") { for (let k in warns) if (k.startsWith(from + "_")) delete warns[k]; stickerCache.clear(); save(); return reply(`🔄 *AntiSticker reset!*`); }
    return reply("❌ Use: `.antisticker on/off/spam/animated/static/warn/delete/kick/reset`");
  }
};
