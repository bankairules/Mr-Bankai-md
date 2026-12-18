// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - ANTIIMAGE
// 👤 Real - Blocks Images, Image Spam, Image With Caption
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../antimage-db.json');
const WARN_FILE = path.join(__dirname, '../antimage-warns.json');

let db = {};
let warns = {};
try { if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch {}
try { if (fs.existsSync(WARN_FILE)) warns = JSON.parse(fs.readFileSync(WARN_FILE, 'utf8')); } catch {}

const save = () => {
  try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch {}
  try { fs.writeFileSync(WARN_FILE, JSON.stringify(warns, null, 2)); } catch {}
};

// Track image spam - 3 images in 10 sec = spam
if (!global.__bankaiImageCache) global.__bankaiImageCache = new Map();
const imgCache = global.__bankaiImageCache;

async function checkAntiImage(sock, m, from, sender, isAdmin, isOwner, isBotAdmin) {
  if (!from.endsWith('@g.us')) return false;
  if (!db[from] || !db[from].enabled) return false;
  if (m.key.fromMe) return false;
  if (isAdmin || isOwner) return false;

  const imgMsg = m.message?.imageMessage;
  if (!imgMsg) return false;

  const caption = imgMsg.caption || '';
  const mode = db[from].action || 'warn';
  const blockType = db[from].blockType || 'all'; // all, spam, caption

  const now = Date.now();
  const key = from + '_' + sender;
  if (!imgCache.has(key)) imgCache.set(key, []);
  let history = imgCache.get(key);
  history.push(now);
  history = history.filter(t => now - t < 10000);
  imgCache.set(key, history);

  // Check if should block
  let shouldBlock = false;
  let reason = 'Image';

  if (blockType === 'all') {
    shouldBlock = true;
    reason = 'Images not allowed';
  } else if (blockType === 'spam' && history.length >= 3) {
    shouldBlock = true;
    reason = `Image Spam (${history.length} images in 10 sec)`;
  } else if (blockType === 'caption' && caption.length > 0) {
    shouldBlock = true;
    reason = 'Image with caption';
  } else if (blockType === 'nocaption' && !caption) {
    shouldBlock = true;
    reason = 'Image without caption';
  }

  if (!shouldBlock) return false;

  // Real delete
  try { await sock.sendMessage(from, { delete: m.key }); } catch {}

  warns[key] = (warns[key] || 0) + 1;
  const count = warns[key];
  save();

  if (mode === 'delete') {
    await sock.sendMessage(from, { text: `🖼️ @${sender.split('@')[0]} Image deleted!\n📵 *Reason:* ${reason}\n> *BANKAI AntiImage* 👤`, mentions: [sender] });
    return true;
  }

  if (mode === 'kick' || count >= 3) {
    warns[key] = 0; save();
    imgCache.delete(key);
    if (isBotAdmin) {
      try { await sock.groupParticipantsUpdate(from, [sender], 'remove'); } catch {}
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} sent images 3 times - *KICKED!*\n📵 *Reason:* ${reason}\n> *BANKAI AntiImage* 👤`, mentions: [sender] });
    } else {
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} reached 3 image warns! Make me admin to kick.\n> *BANKAI AntiImage* 👤`, mentions: [sender] });
    }
    return true;
  }

  await sock.sendMessage(from, { text: `⚠️ @${sender.split('@')[0]} Images not allowed!\n🖼️ *Reason:* ${reason}\n📝 *Caption:* ${caption ? caption.slice(0, 50) : 'No caption'}\n⚠️ *Warn:* ${count}/3\n> *BANKAI AntiImage* 👤`, mentions: [sender] });
  return true;
}

module.exports = {
  name: "antimage",
  aliases: ["noimage", "antipic", "antiphoto"],
  desc: "Block images - BANKAI",
  category: "Group",
  groupOnly: true,
  checkAntiImage,

  execute: async ({ from, reply, isAdmin, isOwner, args }) => {
    if (!isAdmin && !isOwner) return reply("❌ *Only Admins!* 👤");
    const action = (args[0] || "").toLowerCase();
    const extra = (args[1] || "").toLowerCase();

    if (!action) {
      const st = db[from];
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ 🖼️ *ANTIIMAGE STATUS*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n🖼️ *Status:* ${st?.enabled ? "ON ✅" : "OFF ❌"}\n⚙️ *Action:* ${(st?.action || "warn").toUpperCase()}\n🎯 *Block Type:* ${(st?.blockType || "all").toUpperCase()}\n\n*Block Types:*\n• all - Block ALL images\n• spam - Block only if 3 images in 10 sec\n• caption - Block only images WITH caption\n• nocaption - Block only images WITHOUT caption\n\n*Usage:*\n\`.antimage on\` - Turn ON (block all)\n\`.antimage off\` - Turn OFF\n\`.antimage spam\` - Block only spam\n\`.antimage caption\` - Block only with caption\n\`.antimage nocaption\` - Block only without caption\n\`.antimage warn/delete/kick/reset\`\n\n> *BANKAI Protects This Group* 👤`);
    }
    if (action === "on") { db[from] = { enabled: true, action: db[from]?.action || "warn", blockType: "all" }; save(); return reply(`🖼️ *ANTIIMAGE ON!* ✅\n> *ALL images will be deleted!* 👤`); }
    if (action === "off") { db[from] = { enabled: false, action: db[from]?.action || "warn", blockType: db[from]?.blockType || "all" }; save(); return reply(`🖼️ *ANTIIMAGE OFF!* ❌`); }
    if (["spam","caption","nocaption","all"].includes(action)) { if (!db[from]) db[from] = { enabled: true, action: "warn" }; db[from].blockType = action; db[from].enabled = true; save(); return reply(`🎯 *Block Type:* ${action.toUpperCase()} ✅\n🖼️ *AntiImage:* ON ✅`); }
    if (["warn","delete","kick"].includes(action)) { if (!db[from]) db[from] = { enabled: true, action: "warn", blockType: "all" }; db[from].action = action; db[from].enabled = true; save(); return reply(`⚙️ *Action:* ${action.toUpperCase()} ✅\n🖼️ *AntiImage:* ON ✅`); }
    if (action === "reset") { for (let k in warns) if (k.startsWith(from + "_")) delete warns[k]; imgCache.clear(); save(); return reply(`🔄 *AntiImage reset!*`); }
    return reply("❌ Use: `.antimage on/off/spam/caption/nocaption/warn/delete/kick/reset`");
  }
};
