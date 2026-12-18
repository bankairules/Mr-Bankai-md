// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI- ANTIBULLY
// 👤 Real - Protects Everyone From Hate & Bullying
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../antibully-db.json');
const WARN_FILE = path.join(__dirname, '../antibully-warns.json');

let db = {};
let warns = {};
try { if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch {}
try { if (fs.existsSync(WARN_FILE)) warns = JSON.parse(fs.readFileSync(WARN_FILE, 'utf8')); } catch {}

const save = () => {
  try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch {}
  try { fs.writeFileSync(WARN_FILE, JSON.stringify(warns, null, 2)); } catch {}
};

// Hate / bullying words - applies to EVERYONE equally, protects ALL members
const BULLY_WORDS = [
  'faggot','dyke','tranny','retard','retarded',
  'kill yourself','kys','go die','you should die',
  'ugly','stupid','idiot','dumb','loser','worthless',
  'shut up','stfu','bitch','bastard','asshole',
  'hate you','i hate','nobody likes you','no one likes you',
  'gay is','lesbian is','trans is'
];

const THREAT_WORDS = [
  'i will kill','i will beat','i will hit','i will hurt',
  'i will find you','i will leak','i will expose',
  'i will hack','i will report you to'
];

async function checkAntiBully(sock, m, from, sender, isAdmin, isOwner, isBotAdmin) {
  if (!from.endsWith('@g.us')) return false;
  if (!db[from] || !db[from].enabled) return false;
  if (m.key.fromMe) return false;
  if (isAdmin || isOwner) return false;

  const text = m.message?.conversation || m.message?.extendedTextMessage?.text || m.message?.imageMessage?.caption || m.message?.videoMessage?.caption || '';
  const lower = text.toLowerCase();
  if (!lower) return false;

  const isBully = BULLY_WORDS.some(w => lower.includes(w));
  const isThreat = THREAT_WORDS.some(w => lower.includes(w));
  if (!isBully && !isThreat) return false;

  // Real delete
  try { await sock.sendMessage(from, { delete: m.key }); } catch {}

  const key = from + '_' + sender;
  warns[key] = (warns[key] || 0) + 1;
  const count = warns[key];
  save();

  const mode = db[from].action || 'warn';
  const reason = isThreat ? 'Threat / Harassment' : 'Bullying / Hate Word';

  if (mode === 'delete') {
    await sock.sendMessage(from, { text: `🛡️ @${sender.split('@')[0]} Bullying message deleted!\n> *FACELESS AntiBully* 👤`, mentions: [sender] });
    return true;
  }

  if (mode === 'kick' || count >= 3) {
    warns[key] = 0; save();
    if (isBotAdmin) {
      try { await sock.groupParticipantsUpdate(from, [sender], 'remove'); } catch {}
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} bullied 3 times - *KICKED!*\n📵 *Reason:* ${reason}\n> *FACELESS Protects Everyone* 👤`, mentions: [sender] });
    } else {
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} reached 3 bully warns! Make me admin to kick.\n> *FACELESS AntiBully* 👤`, mentions: [sender] });
    }
    return true;
  }

  // Warn + protect victim if someone was tagged
  const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
  const victim = mentioned[0] ? ` @${mentioned[0].split('@')[0]}` : '';
  await sock.sendMessage(from, { text: `⚠️ @${sender.split('@')[0]} Stop bullying!${victim}\n📵 *Reason:* ${reason}\n⚠️ *Warn:* ${count}/3\n💛 *Everyone deserves respect here*\n> *FACELESS AntiBully* 👤`, mentions: [sender, ...mentioned] });
  return true;
}

module.exports = {
  name: "antibully",
  aliases: ["nobully", "antihate", "antiharass"],
  desc: "Block bullying & hate - FACELESS",
  category: "Group",
  groupOnly: true,
  checkAntiBully,

  execute: async ({ from, reply, isAdmin, isOwner, args }) => {
    if (!isAdmin && !isOwner) return reply("❌ *Only Admins!* 👤");
    const action = (args[0] || "").toLowerCase();

    if (!action) {
      const st = db[from];
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI 👤\n┃ 💛 *ANTIBULLY STATUS*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n💛 *Status:* ${st?.enabled ? "ON ✅" : "OFF ❌"}\n⚙️ *Action:* ${(st?.action || "warn").toUpperCase()}\n\n*What it protects:*\n• No hate words\n• No threats\n• No bullying\n• Protects ALL members equally\n\n*Punishment:* 1st Warn → 2nd Warn → 3rd Kick\n\n*Usage:*\n\`.antibully on\` - Turn ON\n\`.antibully off\` - Turn OFF\n\`.antibully warn/delete/kick/reset\`\n\n> *BANKAI Protects Everyone* 👤`);
    }
    if (action === "on") { db[from] = { enabled: true, action: db[from]?.action || "warn" }; save(); return reply(`💛 *ANTIBULLY ON!* ✅\n> *Everyone is protected now* 👤`); }
    if (action === "off") { db[from] = { enabled: false, action: db[from]?.action || "warn" }; save(); return reply(`💛 *ANTIBULLY OFF!* ❌`); }
    if (["warn","delete","kick"].includes(action)) { if (!db[from]) db[from] = { enabled: true, action: "warn" }; db[from].action = action; db[from].enabled = true; save(); return reply(`⚙️ *Action:* ${action.toUpperCase()} ✅\n💛 *AntiBully:* ON ✅`); }
    if (action === "reset") { for (let k in warns) if (k.startsWith(from + "_")) delete warns[k]; save(); return reply(`🔄 *AntiBully reset!*`); }
    return reply("❌ Use: `.antibully on/off/warn/delete/kick/reset`");
  }
};
