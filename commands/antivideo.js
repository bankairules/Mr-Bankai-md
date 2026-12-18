// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - ANTIVIDEO
// 👤 Real - Blocks Videos, GIFs, Video Spam
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../antivideo-db.json');
const WARN_FILE = path.join(__dirname, '../antivideo-warns.json');

let db = {};
let warns = {};
try { if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch {}
try { if (fs.existsSync(WARN_FILE)) warns = JSON.parse(fs.readFileSync(WARN_FILE, 'utf8')); } catch {}

const save = () => {
  try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch {}
  try { fs.writeFileSync(WARN_FILE, JSON.stringify(warns, null, 2)); } catch {}
};

if (!global.__bankaiVideoCache) global.__bankaiVideoCache = new Map();
const vidCache = global.__bankaiVideoCache;

async function checkAntiVideo(sock, m, from, sender, isAdmin, isOwner, isBotAdmin) {
  if (!from.endsWith('@g.us')) return false;
  if (!db[from] || !db[from].enabled) return false;
  if (m.key.fromMe) return false;
  if (isAdmin || isOwner) return false;

  const vidMsg = m.message?.videoMessage;
  if (!vidMsg) return false;

  const caption = vidMsg.caption || '';
  const isGif = !!vidMsg.gifPlayback;
  const seconds = vidMsg.seconds || 0;
  const mode = db[from].action || 'warn';
  const blockType = db[from].blockType || 'all'; // all, spam, gif, long, caption

  const now = Date.now();
  const key = from + '_' + sender;
  if (!vidCache.has(key)) vidCache.set(key, []);
  let history = vidCache.get(key);
  history.push(now);
  history = history.filter(t => now - t < 10000);
  vidCache.set(key, history);

  let shouldBlock = false;
  let reason = 'Video';

  if (blockType === 'all') { shouldBlock = true; reason = isGif ? 'GIF' : 'Video'; }
  else if (blockType === 'spam' && history.length >= 2) { shouldBlock = true; reason = `Video Spam (${history.length} videos in 10 sec)`; }
  else if (blockType === 'gif' && isGif) { shouldBlock = true; reason = 'GIF'; }
  else if (blockType === 'long' && seconds > 30) { shouldBlock = true; reason = `Long Video (${seconds}s)`; }
  else if (blockType === 'caption' && caption.length > 0) { shouldBlock = true; reason = 'Video with caption'; }
  else if (blockType === 'nocaption' && !caption) { shouldBlock = true; reason = 'Video without caption'; }

  if (!shouldBlock) return false;

  // Real delete
  try { await sock.sendMessage(from, { delete: m.key }); } catch {}

  warns[key] = (warns[key] || 0) + 1;
  const count = warns[key];
  save();

  if (mode === 'delete') {
    await sock.sendMessage(from, { text: `🎥 @${sender.split('@')[0]} Video deleted!\n📵 *Reason:* ${reason}\n> *BANKAI AntiVideo* 👤`, mentions: [sender] });
    return true;
  }

  if (mode === 'kick' || count >= 3) {
    warns[key] = 0; save();
    vidCache.delete(key);
    if (isBotAdmin) {
      try { await sock.groupParticipantsUpdate(from, [sender], 'remove'); } catch {}
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} sent videos 3 times - *KICKED!*\n📵 *Reason:* ${reason}\n> *BANKAI AntiVideo* 👤`, mentions: [sender] });
    } else {
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} reached 3 video warns! Make me admin to kick.\n> *BANKAI AntiVideo* 👤`, mentions: [sender] });
    }
    return true;
  }

  await sock.sendMessage(from, { text: `⚠️ @${sender.split('@')[0]} Videos not allowed!\n🎥 *Reason:* ${reason}\n⏱️ *Length:* ${seconds}s\n📝 *Caption:* ${caption ? caption.slice(0, 50) : 'No caption'}\n⚠️ *Warn:* ${count}/3\n> *BANKAI AntiVideo* 👤`, mentions: [sender] });
  return true;
}

module.exports = {
  name: "antivideo",
  aliases: ["novideo", "antigif", "antivids"],
  desc: "Block videos - BANKAI",
  category: "Group",
  groupOnly: true,
  checkAntiVideo,

  execute: async ({ from, reply, isAdmin, isOwner, args }) => {
    if (!isAdmin && !isOwner) return reply("❌ *Only Admins!* 👤");
    const action = (args[0] || "").toLowerCase();

    if (!action) {
      const st = db[from];
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ 🎥 *ANTIVIDEO STATUS*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n🎥 *Status:* ${st?.enabled ? "ON ✅" : "OFF ❌"}\n⚙️ *Action:* ${(st?.action || "warn").toUpperCase()}\n🎯 *Block Type:* ${(st?.blockType || "all").toUpperCase()}\n\n*Block Types:*\n• all - Block ALL videos + GIFs\n• spam - Block only if 2 videos in 10 sec\n• gif - Block only GIFs\n• long - Block only >30 sec videos\n• caption - Block only with caption\n• nocaption - Block only without caption\n\n*Usage:*\n\`.antivideo on\` - Turn ON (block all)\n\`.antivideo off\` - Turn OFF\n\`.antivideo spam/gif/long/caption/nocaption\`\n\`.antivideo warn/delete/kick/reset\`\n\n> *BANKAI Protects This Group* 👤`);
    }
    if (action === "on") { db[from] = { enabled: true, action: db[from]?.action || "warn", blockType: "all" }; save(); return reply(`🎥 *ANTIVIDEO ON!* ✅\n> *ALL videos + GIFs will be deleted!* 👤`); }
    if (action === "off") { db[from] = { enabled: false, action: db[from]?.action || "warn", blockType: db[from]?.blockType || "all" }; save(); return reply(`🎥 *ANTIVIDEO OFF!* ❌`); }
    if (["spam","gif","long","caption","nocaption","all"].includes(action)) { if (!db[from]) db[from] = { enabled: true, action: "warn" }; db[from].blockType = action; db[from].enabled = true; save(); return reply(`🎯 *Block Type:* ${action.toUpperCase()} ✅\n🎥 *AntiVideo:* ON ✅`); }
    if (["warn","delete","kick"].includes(action)) { if (!db[from]) db[from] = { enabled: true, action: "warn", blockType: "all" }; db[from].action = action; db[from].enabled = true; save(); return reply(`⚙️ *Action:* ${action.toUpperCase()} ✅\n🎥 *AntiVideo:* ON ✅`); }
    if (action === "reset") { for (let k in warns) if (k.startsWith(from + "_")) delete warns[k]; vidCache.clear(); save(); return reply(`🔄 *AntiVideo reset!*`); }
    return reply("❌ Use: `.antivideo on/off/spam/gif/long/caption/nocaption/warn/delete/kick/reset`");
  }
};
