// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - ANTIMENTION
// 👤 Real - Blocks Mention Spam, Mass Tag, Ghost Tag
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../antimention-db.json');
const WARN_FILE = path.join(__dirname, '../antimention-warns.json');

let db = {};
let warns = {};
try { if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch {}
try { if (fs.existsSync(WARN_FILE)) warns = JSON.parse(fs.readFileSync(WARN_FILE, 'utf8')); } catch {}

const save = () => {
  try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch {}
  try { fs.writeFileSync(WARN_FILE, JSON.stringify(warns, null, 2)); } catch {}
};

// Settings
const MAX_MENTIONS = 5;      // >5 mentions in one msg = spam
const MAX_SAME_USER = 3;     // Tag same user 3 times in 10 sec = spam
const MAX_ADMIN_MENTIONS = 2; // Tag admins 2 times = spam

if (!global.__bankaiMentionCache) global.__bankaiMentionCache = new Map();
const mentionCache = global.__bankaiMentionCache;

async function checkAntiMention(sock, m, from, sender, isAdmin, isOwner, isBotAdmin) {
  if (!from.endsWith('@g.us')) return false;
  if (!db[from] || !db[from].enabled) return false;
  if (m.key.fromMe) return false;
  if (isAdmin || isOwner) return false;

  const ctx = m.message?.extendedTextMessage?.contextInfo
    || m.message?.imageMessage?.contextInfo
    || m.message?.videoMessage?.contextInfo
    || {};
  const mentioned = ctx.mentionedJid || [];
  if (mentioned.length === 0) return false;

  const text = m.message?.conversation || m.message?.extendedTextMessage?.text || m.message?.imageMessage?.caption || m.message?.videoMessage?.caption || '';

  // Get group metadata to check who is admin
  let admins = [];
  try {
    const meta = await sock.groupMetadata(from);
    admins = meta.participants.filter(p => p.admin).map(p => p.id);
  } catch {}

  const now = Date.now();
  const key = from + '_' + sender;
  if (!mentionCache.has(key)) mentionCache.set(key, []);
  let history = mentionCache.get(key);
  history.push({ time: now, mentioned: [...mentioned] });
  history = history.filter(h => now - h.time < 10000);
  mentionCache.set(key, history);

  // Check 1: Mass mention - >5 people in one message
  const isMassMention = mentioned.length > MAX_MENTIONS;
  // Check 2: Tagging admins - tagging 2+ admins
  const adminMentions = mentioned.filter(id => admins.includes(id));
  const isAdminMention = adminMentions.length >= MAX_ADMIN_MENTIONS;
  // Check 3: Same user spam - tag same person 3 times in 10 sec
  let isSameUserSpam = false;
  let spammedUser = null;
  const counts = {};
  for (const h of history) {
    for (const id of h.mentioned) counts[id] = (counts[id] || 0) + 1;
  }
  for (const id in counts) {
    if (counts[id] >= MAX_SAME_USER) { isSameUserSpam = true; spammedUser = id; break; }
  }
  // Check 4: Ghost tag - @ + no real text, just tagging
  const isGhostTag = mentioned.length >= 3 && text.replace(/@\d+/g, '').trim().length < 3;

  if (!isMassMention && !isAdminMention && !isSameUserSpam && !isGhostTag) return false;

  // Real delete
  try { await sock.sendMessage(from, { delete: m.key }); } catch {}

  warns[key] = (warns[key] || 0) + 1;
  const count = warns[key];
  save();

  const mode = db[from].action || 'warn';

  let reason = 'Mass Mention';
  if (isAdminMention) reason = `Tagging Admins (${adminMentions.length} admins)`;
  if (isSameUserSpam) reason = `Tagging same user ${MAX_SAME_USER} times`;
  if (isGhostTag) reason = 'Ghost Tag (tag with no message)';

  if (mode === 'delete') {
    await sock.sendMessage(from, { text: `🏷️ @${sender.split('@')[0]} Mention spam deleted!\n📵 *Reason:* ${reason}\n> *BANKAI AntiMention* 👤`, mentions: [sender] });
    return true;
  }

  if (mode === 'kick' || count >= 3) {
    warns[key] = 0; save();
    mentionCache.delete(key);
    if (isBotAdmin) {
      try { await sock.groupParticipantsUpdate(from, [sender], 'remove'); } catch {}
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} mention-spammed 3 times - *KICKED!*\n📵 *Reason:* ${reason}\n> *BANKAI AntiMention* 👤`, mentions: [sender] });
    } else {
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} reached 3 mention warns! Make me admin to kick.\n> *BANKAI AntiMention* 👤`, mentions: [sender] });
    }
    return true;
  }

  await sock.sendMessage(from, { text: `⚠️ @${sender.split('@')[0]} Stop mention spamming!\n🏷️ *Reason:* ${reason}\n🏷️ *Mentions:* ${mentioned.length}\n⚠️ *Warn:* ${count}/3\n> *BANKAI AntiMention* 👤`, mentions: [sender] });
  return true;
}

module.exports = {
  name: "antimention",
  aliases: ["notag", "antitag", "antimentions"],
  desc: "Block mention spam - BANKAI",
  category: "Group",
  groupOnly: true,
  checkAntiMention,

  execute: async ({ from, reply, isAdmin, isOwner, args }) => {
    if (!isAdmin && !isOwner) return reply("❌ *Only Admins!* 👤");
    const action = (args[0] || "").toLowerCase();

    if (!action) {
      const st = db[from];
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ 🏷️ *ANTIMENTION STATUS*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n🏷️ *Status:* ${st?.enabled ? "ON ✅" : "OFF ❌"}\n⚙️ *Action:* ${(st?.action || "warn").toUpperCase()}\n\n*What it blocks:*\n• >5 mentions in one msg\n• Tagging 2+ admins\n• Tagging same user 3x in 10 sec\n• Ghost tag (tag with no message)\n\n*Punishment:* 1st Warn → 2nd Warn → 3rd Kick\n\n*Usage:*\n\`.antimention on\` - Turn ON\n\`.antimention off\` - Turn OFF\n\`.antimention warn/delete/kick/reset\`\n\n> *BANKAI Protects This Group* 👤`);
    }
    if (action === "on") { db[from] = { enabled: true, action: db[from]?.action || "warn" }; save(); return reply(`🏷️ *ANTIMENTION ON!* ✅\n> *Mention spam will be deleted!* 👤`); }
    if (action === "off") { db[from] = { enabled: false, action: db[from]?.action || "warn" }; save(); return reply(`🏷️ *ANTIMENTION OFF!* ❌`); }
    if (["warn","delete","kick"].includes(action)) { if (!db[from]) db[from] = { enabled: true, action: "warn" }; db[from].action = action; db[from].enabled = true; save(); return reply(`⚙️ *Action:* ${action.toUpperCase()} ✅\n🏷️ *AntiMention:* ON ✅`); }
    if (action === "reset") { for (let k in warns) if (k.startsWith(from + "_")) delete warns[k]; mentionCache.clear(); save(); return reply(`🔄 *AntiMention reset!*`); }
    return reply("❌ Use: `.antimention on/off/warn/delete/kick/reset`");
  }
};
