// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - ANTIFORWARD
// 👤 Real - Blocks Forwarded Messages
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../antiforward-db.json');
const WARN_FILE = path.join(__dirname, '../antiforward-warns.json');

let db = {};
let warns = {};
try { if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch {}
try { if (fs.existsSync(WARN_FILE)) warns = JSON.parse(fs.readFileSync(WARN_FILE, 'utf8')); } catch {}

const save = () => {
  try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch {}
  try { fs.writeFileSync(WARN_FILE, JSON.stringify(warns, null, 2)); } catch {}
};

async function checkAntiForward(sock, m, from, sender, isAdmin, isOwner, isBotAdmin) {
  if (!from.endsWith('@g.us')) return false;
  if (!db[from] || !db[from].enabled) return false;
  if (m.key.fromMe) return false;
  if (isAdmin || isOwner) return false;

  // Real forwarded detection - WhatsApp marks forwarded messages
  const ctx = m.message?.extendedTextMessage?.contextInfo
    || m.message?.imageMessage?.contextInfo
    || m.message?.videoMessage?.contextInfo
    || m.message?.stickerMessage?.contextInfo
    || m.message?.documentMessage?.contextInfo
    || m.message?.audioMessage?.contextInfo
    || {};

  const isForwarded = ctx.isForwarded === true;
  const forwardScore = ctx.forwardingScore || 0;
  const isManyForwarded = forwardScore >= 5; // Forwarded many times

  // Also check: forwarded from channel / forwarded from another group
  const isChannelForward = !!ctx.forwardedNewsletterMessageInfo;

  if (!isForwarded && !isChannelForward) return false;

  // Real delete
  try { await sock.sendMessage(from, { delete: m.key }); } catch {}

  const key = from + '_' + sender;
  warns[key] = (warns[key] || 0) + 1;
  const count = warns[key];
  save();

  const mode = db[from].action || 'warn';
  const type = isChannelForward ? 'Channel Forward' : (isManyForwarded ? 'Forwarded Many Times' : 'Forwarded Message');

  if (mode === 'delete') {
    await sock.sendMessage(from, { text: `🔄 @${sender.split('@')[0]} Forwarded message deleted!\n📵 *Type:* ${type}\n> *BANKAI AntiForward* 👤`, mentions: [sender] });
    return true;
  }

  if (mode === 'kick' || count >= 3) {
    warns[key] = 0; save();
    if (isBotAdmin) {
      try { await sock.groupParticipantsUpdate(from, [sender], 'remove'); } catch {}
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} forwarded 3 times - *KICKED!*\n📵 *Type:* ${type}\n> *BANKAI AntiForward* 👤`, mentions: [sender] });
    } else {
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} reached 3 forward warns! Make me admin to kick.\n> *BANKAI AntiForward* 👤`, mentions: [sender] });
    }
    return true;
  }

  await sock.sendMessage(from, { text: `⚠️ @${sender.split('@')[0]} Forwarded messages not allowed!\n📵 *Type:* ${type}\n⚠️ *Warn:* ${count}/3\n> *BANKAI AntiForward* 👤`, mentions: [sender] });
  return true;
}

module.exports = {
  name: "antiforward",
  aliases: ["noforward", "antifwd"],
  desc: "Block forwarded messages - BANKAI",
  category: "Group",
  groupOnly: true,
  checkAntiForward,

  execute: async ({ from, reply, isAdmin, isOwner, args }) => {
    if (!isAdmin && !isOwner) return reply("❌ *Only Admins!* 👤");
    const action = (args[0] || "").toLowerCase();

    if (!action) {
      const st = db[from];
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ 🔄 *ANTIFORWARD STATUS*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n🔄 *Status:* ${st?.enabled ? "ON ✅" : "OFF ❌"}\n⚙️ *Action:* ${(st?.action || "warn").toUpperCase()}\n\n*What it blocks:*\n• Forwarded messages\n• Forwarded many times\n• Channel forwards\n• Forwarded images / videos\n\n*Punishment:* 1st Warn → 2nd Warn → 3rd Kick\n\n*Usage:*\n\`.antiforward on\` - Turn ON\n\`.antiforward off\` - Turn OFF\n\`.antiforward warn/delete/kick/reset\`\n\n> *BANKAI Protects This Group* 👤`);
    }
    if (action === "on") { db[from] = { enabled: true, action: db[from]?.action || "warn" }; save(); return reply(`🔄 *ANTIFORWARD ON!* ✅\n> *Forwarded messages will be deleted!* 👤`); }
    if (action === "off") { db[from] = { enabled: false, action: db[from]?.action || "warn" }; save(); return reply(`🔄 *ANTIFORWARD OFF!* ❌`); }
    if (["warn","delete","kick"].includes(action)) { if (!db[from]) db[from] = { enabled: true, action: "warn" }; db[from].action = action; db[from].enabled = true; save(); return reply(`⚙️ *Action:* ${action.toUpperCase()} ✅\n🔄 *AntiForward:* ON ✅`); }
    if (action === "reset") { for (let k in warns) if (k.startsWith(from + "_")) delete warns[k]; save(); return reply(`🔄 *AntiForward reset!*`); }
    return reply("❌ Use: `.antiforward on/off/warn/delete/kick/reset`");
  }
};
