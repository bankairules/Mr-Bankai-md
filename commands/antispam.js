// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - ANTISPAM
// 👤 Real - Counts Messages, Deletes Spam, Kicks Spammer
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../antispam-db.json');
const SPAM_FILE = path.join(__dirname, '../antispam-data.json');

let db = {};
let spamData = {}; // user -> { msgs: [timestamps], warns: 0, mutedUntil: 0 }
try { if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch {}
try { if (fs.existsSync(SPAM_FILE)) spamData = JSON.parse(fs.readFileSync(SPAM_FILE, 'utf8')); } catch {}

const save = () => {
  try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch {}
  try { fs.writeFileSync(SPAM_FILE, JSON.stringify(spamData, null, 2)); } catch {}
};

// Settings - you can change these
const MAX_MSGS = 5;      // 5 messages
const TIME_WINDOW = 5000; // in 5 seconds = spam
const MAX_SAME_MSG = 3;   // same message 3 times = spam
const MUTE_TIME = 60000;  // mute for 60 seconds after 2nd warn

async function checkAntiSpam(sock, m, from, sender, isAdmin, isOwner, isBotAdmin) {
  if (!from.endsWith('@g.us')) return false;
  if (!db[from] || !db[from].enabled) return false;
  if (m.key.fromMe) return false;
  if (isAdmin || isOwner) return false;

  const now = Date.now();
  const key = from + '_' + sender;
  if (!spamData[key]) spamData[key] = { msgs: [], lastMsgs: [], warns: 0, mutedUntil: 0 };

  const user = spamData[key];

  // If user is muted, delete their message
  if (user.mutedUntil > now) {
    try { await sock.sendMessage(from, { delete: m.key }); } catch {}
    return true;
  }

  const text = m.message?.conversation || m.message?.extendedTextMessage?.text || m.message?.imageMessage?.caption || m.message?.videoMessage?.caption || '';
  const hasSticker = !!m.message?.stickerMessage;
  const hasImage = !!m.message?.imageMessage;

  // Track timestamps
  user.msgs.push(now);
  user.msgs = user.msgs.filter(t => now - t < TIME_WINDOW);

  // Track same message repeat
  user.lastMsgs.push(text);
  if (user.lastMsgs.length > 5) user.lastMsgs.shift();
  const sameCount = user.lastMsgs.filter(t => t === text && text.length > 2).length;

  // Check 1: Too many messages in 5 seconds
  const isFlood = user.msgs.length >= MAX_MSGS;
  // Check 2: Same message 3 times
  const isRepeat = sameCount >= MAX_SAME_MSG && text.length > 2;
  // Check 3: Very long message = spam
  const isLong = text.length > 1000;
  // Check 4: Sticker spam - 4 stickers in 5 sec
  const isStickerSpam = hasSticker && user.msgs.length >= 4;

  if (!isFlood && !isRepeat && !isLong && !isStickerSpam) { save(); return false; }

  // Spam detected - reset counter
  user.msgs = [];
  user.warns = (user.warns || 0) + 1;
  const warns = user.warns;
  save();

  const mode = db[from].action || 'warn';

  // Real delete spam messages
  try { await sock.sendMessage(from, { delete: m.key }); } catch {}

  let reason = 'Flooding';
  if (isRepeat) reason = 'Repeating same message';
  if (isLong) reason = 'Long spam message';
  if (isStickerSpam) reason = 'Sticker spam';

  if (mode === 'delete') {
    await sock.sendMessage(from, { text: `🛡️ @${sender.split('@')[0]} Spam deleted! (${reason})\n> *BANKAI AntiSpam* 👤`, mentions: [sender] });
    return true;
  }

  if (warns === 1) {
    await sock.sendMessage(from, { text: `⚠️ @${sender.split('@')[0]} STOP SPAMMING!\n📵 *Reason:* ${reason}\n⚠️ *Warn:* 1/3\n> *BANKAI AntiSpam* 👤`, mentions: [sender] });
    return true;
  }

  if (warns === 2) {
    // Mute for 60 seconds - delete all their messages for 60s
    user.mutedUntil = now + MUTE_TIME;
    save();
    await sock.sendMessage(from, { text: `🔇 @${sender.split('@')[0]} MUTED for 60 seconds!\n📵 *Reason:* ${reason}\n⚠️ *Warn:* 2/3\n> *Next = Kick*\n> *BANKAI AntiSpam* 👤`, mentions: [sender] });
    return true;
  }

  if (warns >= 3) {
    user.warns = 0; user.mutedUntil = 0; save();
    if (mode === 'kick' || mode === 'warn') {
      if (isBotAdmin) {
        try { await sock.groupParticipantsUpdate(from, [sender], 'remove'); } catch {}
        await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} spammed 3 times - *KICKED!*\n📵 *Reason:* ${reason}\n> *BANKAI AntiSpam* 👤`, mentions: [sender] });
      } else {
        await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} reached 3 spam warns! Make me admin to kick.\n> *BANKAI AntiSpam* 👤`, mentions: [sender] });
      }
    }
    return true;
  }

  return true;
}

module.exports = {
  name: "antispam",
  aliases: ["nospam", "antiflood"],
  desc: "Block spam - BANKAI",
  category: "Group",
  groupOnly: true,
  checkAntiSpam,

  execute: async ({ from, reply, isAdmin, isOwner, args }) => {
    if (!isAdmin && !isOwner) return reply("❌ *Only Admins!* 👤");

    const action = (args[0] || "").toLowerCase();

    if (!action) {
      const st = db[from];
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ 🛡️ *ANTISPAM STATUS*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n🛡️ *Status:* ${st?.enabled ? "ON ✅" : "OFF ❌"}\n⚙️ *Action:* ${(st?.action || "warn").toUpperCase()}\n\n*What it blocks:*\n• 5 msgs in 5 seconds = spam\n• Same msg 3 times = spam\n• Long msg >1000 chars = spam\n• Sticker spam = spam\n\n*Punishment:*\n1st = Warn\n2nd = Mute 60 sec\n3rd = Kick\n\n*Usage:*\n\`.antispam on\` - Turn ON\n\`.antispam off\` - Turn OFF\n\`.antispam warn\` - Warn mode\n\`.antispam delete\` - Delete only\n\`.antispam kick\` - Kick instantly\n\`.antispam reset\` - Clear all warns\n\n> *BANKAI Protects This Group* 👤`);
    }

    if (action === "on") {
      db[from] = { enabled: true, action: db[from]?.action || "warn" };
      save();
      return reply(`🛡️ *ANTISPAM ON!* ✅\n\n⚙️ *Action:* ${(db[from].action).toUpperCase()}\n👤 *By:* BANKAI\n> *Spammers will be punished!*`);
    }

    if (action === "off") {
      db[from] = { enabled: false, action: db[from]?.action || "warn" };
      save();
      return reply(`🛡️ *ANTISPAM OFF!* ❌\n> *Spam allowed now* 👤`);
    }

    if (["warn", "delete", "kick"].includes(action)) {
      if (!db[from]) db[from] = { enabled: true, action: "warn" };
      db[from].action = action;
      db[from].enabled = true;
      save();
      return reply(`⚙️ *Action set to:* ${action.toUpperCase()} ✅\n🛡️ *AntiSpam:* ON ✅\n> *BANKAI* 👤`);
    }

    if (action === "reset") {
      for (let k in spamData) if (k.startsWith(from + "_")) delete spamData[k];
      save();
      return reply(`🔄 *AntiSpam reset!*\nAll spam warns cleared.`);
    }

    if (action === "status") {
      let count = 0;
      for (let k in spamData) if (k.startsWith(from + "_") && spamData[k].warns > 0) count++;
      return reply(`📊 *Spam Warns in this group:* ${count} users warned`);
    }

    return reply("❌ Use: `.antispam on/off/warn/delete/kick/reset/status`");
  }
};
