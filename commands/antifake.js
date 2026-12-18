// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - ANTIFAKE
// 👤 Real - Blocks Fake Numbers, Kicks Them
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../antifake-db.json');
let db = {};
try { if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch {}
const save = () => { try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch {} };

// Fake country codes - edit this list to add/remove countries you want to block
// Example: 92 = Pakistan, 93 = Afghanistan, 94 = Sri Lanka, 62 = Indonesia fake, 1 = USA fake, etc
const DEFAULT_FAKE_CODES = ['92','93','94','62','63','84','90','91','212','234']; // 234 is Nigeria - REMOVE if you are in Nigeria!
const REAL_CODES = ['234']; // Your country - never block this

async function checkAntiFake(sock, m, from, sender, isAdmin, isOwner, isBotAdmin) {
  if (!from.endsWith('@g.us')) return false;
  if (!db[from] || !db[from].enabled) return false;
  if (m.key.fromMe) return false;
  if (isAdmin || isOwner) return false;

  const number = sender.split('@')[0];
  const fakeCodes = db[from].codes || DEFAULT_FAKE_CODES;

  // Check if number starts with a fake code AND is not in real list
  let matchedCode = null;
  for (const code of fakeCodes) {
    if (number.startsWith(code) && !REAL_CODES.includes(code)) {
      matchedCode = code;
      break;
    }
  }
  if (!matchedCode) return false;

  // Extra check: fake numbers are usually short or have weird length
  // Real numbers are 10-13 digits, fake are often <10 or >13
  const isSuspiciousLength = number.length < 10 || number.length > 13;

  // If code matches but length is normal, still warn - code is blocked
  // Real delete their message
  try { await sock.sendMessage(from, { delete: m.key }); } catch {}

  const mode = db[from].action || 'kick';

  if (mode === 'warn') {
    await sock.sendMessage(from, { text: `⚠️ @${sender.split('@')[0]} Fake number detected!\n🌍 *Code:* +${matchedCode}\n⚠️ *Warn:* Fake numbers not allowed here\n> *BANKAI AntiFake* 👤`, mentions: [sender] });
    return true;
  }

  if (mode === 'delete') {
    await sock.sendMessage(from, { text: `🛡️ @${sender.split('@')[0]} Message deleted - Fake number!\n🌍 *Code:* +${matchedCode}\n> *BANKAI AntiFake* 👤`, mentions: [sender] });
    return true;
  }

  // kick mode - real kick
  if (isBotAdmin) {
    try { await sock.groupParticipantsUpdate(from, [sender], 'remove'); } catch {}
    await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} was FAKE - *KICKED!*\n🌍 *Code:* +${matchedCode}\n📵 *Length:* ${number.length} digits ${isSuspiciousLength ? '(Suspicious)' : ''}\n> *BANKAI AntiFake* 👤`, mentions: [sender] });
  } else {
    await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} is FAKE! Make me admin to kick.\n🌍 *Code:* +${matchedCode}\n> *BANKAI AntiFake* 👤`, mentions: [sender] });
  }
  return true;
}

// Also check when fake joins - for group-participants.update
async function checkFakeJoin(sock, id, user, isBotAdmin) {
  if (!db[id] || !db[id].enabled) return false;
  const number = user.split('@')[0];
  const fakeCodes = db[id].codes || DEFAULT_FAKE_CODES;
  let matched = null;
  for (const code of fakeCodes) {
    if (number.startsWith(code) && !REAL_CODES.includes(code)) { matched = code; break; }
  }
  if (!matched) return false;
  if (db[id].action === 'kick' || !db[id].action) {
    if (isBotAdmin) {
      try { await sock.groupParticipantsUpdate(id, [user], 'remove'); } catch {}
      await sock.sendMessage(id, { text: `🚨 @${user.split('@')[0]} joined but was FAKE - *KICKED!*\n🌍 *Code:* +${matched}\n> *BANKAI AntiFake* 👤`, mentions: [user] });
      return true;
    }
  }
  return false;
}

module.exports = {
  name: "antifake",
  aliases: ["nofake", "antifakenum"],
  desc: "Block fake numbers - BANKAI",
  category: "Group",
  groupOnly: true,
  checkAntiFake,
  checkFakeJoin,

  execute: async ({ from, reply, isAdmin, isOwner, args }) => {
    if (!isAdmin && !isOwner) return reply("❌ *Only Admins!* 👤");
    const action = (args[0] || "").toLowerCase();
    const extra = args[1] || "";

    if (!action) {
      const st = db[from];
      const codes = st?.codes || DEFAULT_FAKE_CODES;
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ 🌍 *ANTIFAKE STATUS*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n🌍 *Status:* ${st?.enabled ? "ON ✅" : "OFF ❌"}\n⚙️ *Action:* ${(st?.action || "kick").toUpperCase()}\n🚫 *Blocked Codes:* +${codes.join(', +')}\n\n*Usage:*\n\`.antifake on\` - Turn ON\n\`.antifake off\` - Turn OFF\n\`.antifake warn/delete/kick\`\n\`.antifake add 92\` - Block code 92\n\`.antifake remove 92\` - Unblock code 92\n\`.antifake list\` - See blocked codes\n\n> *BANKAI Protects This Group* 👤`);
    }
    if (action === "on") { db[from] = { enabled: true, action: db[from]?.action || "kick", codes: db[from]?.codes || DEFAULT_FAKE_CODES }; save(); return reply(`🌍 *ANTIFAKE ON!* ✅\n> *Fake numbers will be kicked!* 👤`); }
    if (action === "off") { db[from] = { enabled: false, action: db[from]?.action || "kick", codes: db[from]?.codes || DEFAULT_FAKE_CODES }; save(); return reply(`🌍 *ANTIFAKE OFF!* ❌`); }
    if (["warn","delete","kick"].includes(action)) { if (!db[from]) db[from] = { enabled: true, action: "kick", codes: DEFAULT_FAKE_CODES }; db[from].action = action; db[from].enabled = true; save(); return reply(`⚙️ *Action:* ${action.toUpperCase()} ✅\n🌍 *AntiFake:* ON ✅`); }
    if (action === "add" && extra) { if (!db[from]) db[from] = { enabled: true, action: "kick", codes: [...DEFAULT_FAKE_CODES] }; const code = extra.replace(/[^0-9]/g,''); if (!db[from].codes.includes(code)) db[from].codes.push(code); save(); return reply(`✅ *Blocked code:* +${code}\n> *BANKAI AntiFake* 👤`); }
    if (action === "remove" && extra) { if (!db[from]) return reply("❌ No list yet"); const code = extra.replace(/[^0-9]/g,''); db[from].codes = db[from].codes.filter(c=>c!==code); save(); return reply(`✅ *Unblocked code:* +${code}`); }
    if (action === "list") { const codes = db[from]?.codes || DEFAULT_FAKE_CODES; return reply(`🚫 *Blocked Codes:*\n+${codes.join('\n+')}`); }
    if (action === "reset") { delete db[from]; save(); return reply(`🔄 *AntiFake reset!*`); }
    return reply("❌ Use: `.antifake on/off/warn/delete/kick/add/remove/list/reset`");
  }
};
