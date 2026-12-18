// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// MR BANKAI - ANTILINK COMMAND
// 👤 Real Antilink - Deletes, Warns, Kicks
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../antilink-db.json');
const WARN_FILE = path.join(__dirname, '../antilink-warns.json');

let db = {};
let warns = {};
try { if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch {}
try { if (fs.existsSync(WARN_FILE)) warns = JSON.parse(fs.readFileSync(WARN_FILE, 'utf8')); } catch {}

const save = () => {
  try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch {}
  try { fs.writeFileSync(WARN_FILE, JSON.stringify(warns, null, 2)); } catch {}
};

const LINK_REGEX = /(https?:\/\/|www\.|chat\.whatsapp\.com\/|t\.me\/|discord\.gg\/|instagram\.com\/|youtube\.com\/|youtu\.be\/|tiktok\.com\/|facebook\.com\/)/i;

async function checkAntilink(sock, m, from, sender, isAdmin, isOwner, isBotAdmin) {
  // Real auto check - call this from your messages.upsert
  if (!isAdmin && !isOwner) {} // placeholder removed - real logic below
  if (!db[from] || !db[from].enabled) return false;
  if (isAdmin || isOwner) return false;

  const text = m.message?.conversation || m.message?.extendedTextMessage?.text || m.message?.imageMessage?.caption || m.message?.videoMessage?.caption || '';
  if (!LINK_REGEX.test(text)) return false;

  // Real delete
  try { await sock.sendMessage(from, { delete: m.key }); } catch {}

  const key = from + '_' + sender;
  warns[key] = (warns[key] || 0) + 1;
  const count = warns[key];
  save();

  const mode = db[from].action || 'warn';

  if (mode === 'delete') {
    await sock.sendMessage(from, { text: `🛡️ @${sender.split('@')[0]} Link deleted!\n> *FACELESS Antilink* 👤`, mentions: [sender] });
    return true;
  }

  if (mode === 'kick' || count >= 3) {
    warns[key] = 0; save();
    if (isBotAdmin) {
      try { await sock.groupParticipantsUpdate(from, [sender], 'remove'); } catch {}
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} sent link 3 times - *KICKED!*\n> *FACELESS Antilink* 👤`, mentions: [sender] });
    } else {
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} reached 3 warns! Make me admin to kick.\n> *FACELESS Antilink* 👤`, mentions: [sender] });
    }
    return true;
  }

  // warn mode
  await sock.sendMessage(from, { text: `⚠️ @${sender.split('@')[0]} Links not allowed!\n⚠️ *Warn:* ${count}/3\n📵 Next = Kick\n> *FACELESS Antilink* 👤`, mentions: [sender] });
  return true;
}

module.exports = {
  name: "antilink",
  aliases: ["antilinks", "nolink"],
  desc: "Turn antilink ON/OFF - BANKAI",
  category: "Group",
  ownerOnly: false,
  groupOnly: true,

  // Export for auto.js / index.js to use
  checkAntilink,
  LINK_REGEX,

  execute: async ({ m, from, sock, reply, isAdmin, isOwner, args }) => {
    if (!isAdmin && !isOwner) return reply("❌ *Only Admins!* 👤");

    const action = (args[0] || "").toLowerCase();

    // No arg = show status
    if (!action) {
      const st = db[from];
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ 🛡️ *ANTILINK STATUS*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n🛡️ *Status:* ${st?.enabled ? "ON ✅" : "OFF ❌"}\n⚙️ *Action:* ${(st?.action || "warn").toUpperCase()}\n\n*Usage:*\n\`.antilink on\` - Turn ON\n\`.antilink off\` - Turn OFF\n\`.antilink warn\` - Warn mode\n\`.antilink delete\` - Delete only\n\`.antilink kick\` - Kick instantly\n\n> *FACELESS Protects This Group* 👤`);
    }

    if (action === "on") {
      db[from] = { enabled: true, action: db[from]?.action || "warn" };
      save();
      return reply(`🛡️ *ANTILINK ON!* ✅\n\n⚙️ *Action:* ${(db[from].action).toUpperCase()}\n👤 *By:* FACELESS\n> *Links will now be deleted!*`);
    }

    if (action === "off") {
      db[from] = { enabled: false, action: db[from]?.action || "warn" };
      save();
      return reply(`🛡️ *ANTILINK OFF!* ❌\n> *Links allowed now* 👤`);
    }

    if (["warn", "delete", "kick"].includes(action)) {
      if (!db[from]) db[from] = { enabled: true, action: "warn" };
      db[from].action = action;
      db[from].enabled = true;
      save();
      return reply(`⚙️ *Antilink action set to:* ${action.toUpperCase()} ✅\n🛡️ *Antilink:* ON ✅\n> *FACELESS* 👤`);
    }

    if (action === "reset") {
      delete db[from];
      // clear warns for this group
      for (let k in warns) if (k.startsWith(from + "_")) delete warns[k];
      save();
      return reply(`🔄 *Antilink reset!*\nAll warns cleared.`);
    }

    return reply("❌ Use: `.antilink on/off/warn/delete/kick/reset`");
  }
};
