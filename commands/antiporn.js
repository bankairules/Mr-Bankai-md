// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - ANTIPORN
// 👤 Real - Blocks Porn Words, Links & Media
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../antiporn-db.json');
const WARN_FILE = path.join(__dirname, '../antiporn-warns.json');

let db = {};
let warns = {};
try { if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch {}
try { if (fs.existsSync(WARN_FILE)) warns = JSON.parse(fs.readFileSync(WARN_FILE, 'utf8')); } catch {}

const save = () => {
  try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch {}
  try { fs.writeFileSync(WARN_FILE, JSON.stringify(warns, null, 2)); } catch {}
};

const PORN_WORDS = [
  'porn','pornhub','xvideos','xnxx','xhamster','redtube','brazzers','onlyfans',
  'xxx','nude','nudes','naked','sex video','sex chat','sex tape',
  'pussy','dick','cock','boobs','tits','ass sex','blowjob','handjob',
  'suck my','fuck me','horny','sexy','erotic','adult video','18+ video'
];

const PORN_LINKS = [
  'pornhub.com','xvideos.com','xnxx.com','xhamster.com','redtube.com',
  'brazzers.com','onlyfans.com','porn','xxx.com','sex.com','nude'
];

async function checkAntiPorn(sock, m, from, sender, isAdmin, isOwner, isBotAdmin) {
  if (!from.endsWith('@g.us')) return false;
  if (!db[from] || !db[from].enabled) return false;
  if (m.key.fromMe) return false;
  if (isAdmin || isOwner) return false;

  const text = m.message?.conversation || m.message?.extendedTextMessage?.text || m.message?.imageMessage?.caption || m.message?.videoMessage?.caption || '';
  const lower = text.toLowerCase();
  const hasImage = !!m.message?.imageMessage;
  const hasVideo = !!m.message?.videoMessage;
  const hasSticker = !!m.message?.stickerMessage;
  const hasDoc = !!m.message?.documentMessage;

  // Check 1: Porn word
  const matchedWord = PORN_WORDS.find(w => lower.includes(w));
  // Check 2: Porn link
  const matchedLink = PORN_LINKS.find(w => lower.includes(w));
  // Check 3: Media with porn caption
  const mediaWithPorn = (hasImage || hasVideo || hasSticker || hasDoc) && !!matchedWord;

  if (!matchedWord && !matchedLink) return false;

  // Real delete
  try { await sock.sendMessage(from, { delete: m.key }); } catch {}

  const key = from + '_' + sender;
  warns[key] = (warns[key] || 0) + 1;
  const count = warns[key];
  save();

  const mode = db[from].action || 'warn';
  const reason = matchedLink ? `Porn Link: ${matchedLink}` : `Porn Word: ${matchedWord}` + (mediaWithPorn ? ' + Media' : '');

  if (mode === 'delete') {
    await sock.sendMessage(from, { text: `🔞 @${sender.split('@')[0]} Porn content deleted!\n> *FACELESS AntiPorn* 👤`, mentions: [sender] });
    return true;
  }

  if (mode === 'kick' || count >= 3) {
    warns[key] = 0; save();
    if (isBotAdmin) {
      try { await sock.groupParticipantsUpdate(from, [sender], 'remove'); } catch {}
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} posted porn 3 times - *KICKED!*\n🔞 *Reason:* ${reason}\n> *FACELESS AntiPorn* 👤`, mentions: [sender] });
    } else {
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} reached 3 porn warns! Make me admin to kick.\n> *FACELESS AntiPorn* 👤`, mentions: [sender] });
    }
    return true;
  }

  await sock.sendMessage(from, { text: `⚠️ @${sender.split('@')[0]} Porn not allowed here!\n🔞 *Reason:* ${reason}\n⚠️ *Warn:* ${count}/3\n> *Keep group clean*\n> *FACELESS AntiPorn* 👤`, mentions: [sender] });
  return true;
}

module.exports = {
  name: "antiporn",
  aliases: ["noporn", "anti18", "antiadult"],
  desc: "Block porn content - BANKAI",
  category: "Group",
  groupOnly: true,
  checkAntiPorn,

  execute: async ({ from, reply, isAdmin, isOwner, args }) => {
    if (!isAdmin && !isOwner) return reply("❌ *Only Admins!* 👤");
    const action = (args[0] || "").toLowerCase();

    if (!action) {
      const st = db[from];
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ 🔞 *ANTIPORN STATUS*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n🔞 *Status:* ${st?.enabled ? "ON ✅" : "OFF ❌"}\n⚙️ *Action:* ${(st?.action || "warn").toUpperCase()}\n\n*What it blocks:*\n• Porn words\n• Porn links (pornhub, xvideos, onlyfans...)\n• Nude / sex captions\n• Porn image / video with caption\n\n*Punishment:* 1st Warn → 2nd Warn → 3rd Kick\n\n*Usage:*\n\`.antiporn on\` - Turn ON\n\`.antiporn off\` - Turn OFF\n\`.antiporn warn/delete/kick/reset\`\n\n> *BANKAIKeeps Group Clean* 👤`);
    }
    if (action === "on") { db[from] = { enabled: true, action: db[from]?.action || "warn" }; save(); return reply(`🔞 *ANTIPORN ON!* ✅\n> *Porn will be deleted!* 👤`); }
    if (action === "off") { db[from] = { enabled: false, action: db[from]?.action || "warn" }; save(); return reply(`🔞 *ANTIPORN OFF!* ❌`); }
    if (["warn","delete","kick"].includes(action)) { if (!db[from]) db[from] = { enabled: true, action: "warn" }; db[from].action = action; db[from].enabled = true; save(); return reply(`⚙️ *Action:* ${action.toUpperCase()} ✅\n🔞 *AntiPorn:* ON ✅`); }
    if (action === "reset") { for (let k in warns) if (k.startsWith(from + "_")) delete warns[k]; save(); return reply(`🔄 *AntiPorn reset!*`); }
    return reply("❌ Use: `.antiporn on/off/warn/delete/kick/reset`");
  }
};
