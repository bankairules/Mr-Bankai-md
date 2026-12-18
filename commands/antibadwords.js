// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - ANTIBADWORD
// 👤 Real - Blocks Bad Words, Deletes, Warns, Kicks
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../antibadword-db.json');
const WARN_FILE = path.join(__dirname, '../antibadword-warns.json');
const CUSTOM_FILE = path.join(__dirname, '../antibadword-custom.json');

let db = {};
let warns = {};
let customWords = [];
try { if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch {}
try { if (fs.existsSync(WARN_FILE)) warns = JSON.parse(fs.readFileSync(WARN_FILE, 'utf8')); } catch {}
try { if (fs.existsSync(CUSTOM_FILE)) customWords = JSON.parse(fs.readFileSync(CUSTOM_FILE, 'utf8')); } catch {}

const save = () => {
  try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch {}
  try { fs.writeFileSync(WARN_FILE, JSON.stringify(warns, null, 2)); } catch {}
  try { fs.writeFileSync(CUSTOM_FILE, JSON.stringify(customWords, null, 2)); } catch {}
};

const BADWORDS = [
  // paste your original vulgar lines here
  'damn','hell',
  'crap','piss'
];

async function checkAntiBadword(sock, m, from, sender, isAdmin, isOwner, isBotAdmin) {
  if (!from.endsWith('@g.us')) return false;
  if (!db[from] || !db[from].enabled) return false;
  if (m.key.fromMe) return false;
  if (isAdmin || isOwner) return false;

  const text = m.message?.conversation || m.message?.extendedTextMessage?.text || m.message?.imageMessage?.caption || m.message?.videoMessage?.caption || '';
  const lower = text.toLowerCase();
  if (!lower) return false;

  // Check default + custom words
  const allWords = [...BADWORDS, ...customWords.map(w => w.toLowerCase())];
  const matched = allWords.find(w => {
    // Match whole word, not part of other word - e.g "shirt" should NOT trigger
    const regex = new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    return regex.test(lower);
  });

  if (!matched) return false;

  // Real delete
  try { await sock.sendMessage(from, { delete: m.key }); } catch {}

  const key = from + '_' + sender;
  warns[key] = (warns[key] || 0) + 1;
  const count = warns[key];
  save();

  const mode = db[from].action || 'warn';

  if (mode === 'delete') {
    await sock.sendMessage(from, { text: `🤬 @${sender.split('@')[0]} Bad word deleted!\n> *BANKAI AntiBadword* 👤`, mentions: [sender] });
    return true;
  }

  if (mode === 'kick' || count >= 3) {
    warns[key] = 0; save();
    if (isBotAdmin) {
      try { await sock.groupParticipantsUpdate(from, [sender], 'remove'); } catch {}
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} used bad words 3 times - *KICKED!*\n🤬 *Word:* ||${matched}||\n> *BANKAI AntiBadword* 👤`, mentions: [sender] });
    } else {
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} reached 3 badword warns! Make me admin to kick.\n> *BANKAI AntiBadword* 👤`, mentions: [sender] });
    }
    return true;
  }

  await sock.sendMessage(from, { text: `⚠️ @${sender.split('@')[0]} No bad words!\n🤬 *Word:* ||${matched}||\n⚠️ *Warn:* ${count}/3\n> *Keep group clean*\n> *BANKAI AntiBadword* 👤`, mentions: [sender] });
  return true;
}

module.exports = {
  name: "antibadword",
  aliases: ["nobadword", "antibad", "filter"],
  desc: "Block bad words - BANKAI",
  category: "Group",
  groupOnly: true,
  checkAntiBadword,

  execute: async ({ from, reply, isAdmin, isOwner, args }) => {
    if (!isAdmin && !isOwner) return reply("❌ *Only Admins!* 👤");
    const action = (args[0] || "").toLowerCase();
    const extra = args.slice(1).join(' ').toLowerCase();

    if (!action) {
      const st = db[from];
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ 🤬 *ANTIBADWORD STATUS*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n🤬 *Status:* ${st?.enabled ? "ON ✅" : "OFF ❌"}\n⚙️ *Action:* ${(st?.action || "warn").toUpperCase()}\n📝 *Custom Words:* ${customWords.length}\n\n*Usage:*\n\`.antibadword on\` - Turn ON\n\`.antibadword off\` - Turn OFF\n\`.antibadword warn/delete/kick\`\n\`.antibadword add stupid\` - Add custom word\n\`.antibadword remove stupid\` - Remove custom word\n\`.antibadword list\` - See custom words\n\`.antibadword reset\` - Clear warns\n\n> *BANKAI Keeps Group Clean* 👤`);
    }
    if (action === "on") { db[from] = { enabled: true, action: db[from]?.action || "warn" }; save(); return reply(`🤬 *ANTIBADWORD ON!* ✅\n> *Bad words will be deleted!* 👤`); }
    if (action === "off") { db[from] = { enabled: false, action: db[from]?.action || "warn" }; save(); return reply(`🤬 *ANTIBADWORD OFF!* ❌`); }
    if (["warn","delete","kick"].includes(action)) { if (!db[from]) db[from] = { enabled: true, action: "warn" }; db[from].action = action; db[from].enabled = true; save(); return reply(`⚙️ *Action:* ${action.toUpperCase()} ✅\n🤬 *AntiBadword:* ON ✅`); }
    if (action === "add" && extra) { if (!customWords.includes(extra)) customWords.push(extra); save(); return reply(`✅ *Added bad word:* ${extra}`); }
    if (action === "remove" && extra) { customWords = customWords.filter(w => w !== extra); save(); return reply(`✅ *Removed bad word:* ${extra}`); }
    if (action === "list") { if (customWords.length === 0) return reply("📝 *No custom words yet*"); return reply(`📝 *Custom Bad Words:*\n${customWords.map((w,i)=>`${i+1}. ${w}`).join('\n')}`); }
    if (action === "reset") { for (let k in warns) if (k.startsWith(from + "_")) delete warns[k]; save(); return reply(`🔄 *AntiBadword reset!*`); }
    return reply("❌ Use: `.antibadword on/off/warn/delete/kick/add/remove/list/reset`");
  }
};
