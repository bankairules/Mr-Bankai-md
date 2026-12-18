// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - ANTIVIEWONCE
// 👤 Real - Catches View Once, Resends It
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../antiviewonce-db.json');
let db = {};
try { if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch {}
const save = () => { try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch {} };

async function checkAntiViewOnce(sock, m, from, sender, isAdmin, isOwner, isBotAdmin, ownerJids = []) {
  if (!db.enabled && !db[from]) return false;
  // Global ON? If db.enabled is true, works in all groups + DM
  // Per-group ON? If db[from].enabled, works in that group
  const isOn = db.enabled === true || (db[from] && db[from].enabled);
  if (!isOn) return false;
  if (m.key.fromMe) return false;

  const viewOnce = m.message?.viewOnceMessageV2?.message || m.message?.viewOnceMessage?.message;
  if (!viewOnce) return false;

  const isImage = !!viewOnce.imageMessage;
  const isVideo = !!viewOnce.videoMessage;
  const caption = viewOnce.imageMessage?.caption || viewOnce.videoMessage?.caption || 'No caption';
  const type = isImage ? '🖼️ Image' : isVideo ? '🎥 Video' : '📎 Media';

  // 1. Real download view-once media
  let mediaBuffer = null;
  try {
    const stream = await sock.downloadMediaMessage({ message: viewOnce, key: m.key });
    if (stream) mediaBuffer = Buffer.from(stream);
  } catch {}

  // 2. Resend in group / chat where it was sent - so everyone sees it
  const isGroup = from.endsWith('@g.us');
  const resendText = `👁️ *VIEW ONCE CAUGHT!* 👤\n\n👤 *From:* @${sender.split('@')[0]}\n📎 *Type:* ${type}\n📝 *Caption:* ${caption}\n\n> BANKAI AntiViewOnce - You can't hide* 👤`;

  if (mediaBuffer) {
    if (isImage) {
      await sock.sendMessage(from, { image: mediaBuffer, caption: resendText, mentions: [sender] }).catch(() => {});
    } else if (isVideo) {
      await sock.sendMessage(from, { video: mediaBuffer, caption: resendText, mentions: [sender] }).catch(() => {});
    } else {
      await sock.sendMessage(from, { text: resendText, mentions: [sender] }).catch(() => {});
    }
  } else {
    await sock.sendMessage(from, { text: resendText + `\n\n⚠️ *Media could not be downloaded*`, mentions: [sender] }).catch(() => {});
  }

  // 3. Also forward to owner DM (if owner set)
  for (const owner of ownerJids) {
    if (owner === sender) continue;
    try {
      if (mediaBuffer && isImage) await sock.sendMessage(owner, { image: mediaBuffer, caption: `👁️ ViewOnce from @${sender.split('@')[0]} in ${isGroup ? 'Group: ' + from : 'DM'}\n📝 ${caption}` });
      else if (mediaBuffer && isVideo) await sock.sendMessage(owner, { video: mediaBuffer, caption: `👁️ ViewOnce from @${sender.split('@')[0]}\n📝 ${caption}` });
      else await sock.sendMessage(owner, { text: `👁️ ViewOnce from @${sender.split('@')[0]}\n📝 ${caption}` });
    } catch {}
  }

  return true;
}

module.exports = {
  name: "antiviewonce",
  aliases: ["novo", "antivo", "viewonce"],
  desc: "Catch view once - BANKAI",
  category: "Group",
  groupOnly: false,
  checkAntiViewOnce,

  execute: async ({ from, reply, isAdmin, isOwner, args }) => {
    // Global command - only owner can turn ON/OFF globally, admins can turn for their group
    const action = (args[0] || "").toLowerCase();

    if (!action) {
      const globalOn = db.enabled === true;
      const groupOn = db[from]?.enabled;
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ 👁️ *ANTIVIEWONCE STATUS*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n👁️ *Global:* ${globalOn ? "ON ✅" : "OFF ❌"}\n👁️ *This Group:* ${groupOn ? "ON ✅" : "OFF ❌"}\n\n*What it does:*\n• Catches view-once image / video\n• Downloads it for real\n• Resends it in group so everyone sees\n• Forwards to owner DM\n\n*Usage:*\n\`.antiviewonce on\` - Turn ON for this group\n\`.antiviewonce off\` - Turn OFF for this group\n\`.antiviewonce global on\` - Turn ON everywhere (Owner only)\n\`.antiviewonce global off\` - Turn OFF everywhere\n\n> *FACELESS Sees Everything* 👤`);
    }

    if (action === "on") {
      if (!db[from]) db[from] = {};
      db[from].enabled = true; save();
      return reply(`👁️ *ANTIVIEWONCE ON!* ✅\n> *View-once will be caught in this group* 👤`);
    }
    if (action === "off") {
      if (!db[from]) db[from] = {};
      db[from].enabled = false; save();
      return reply(`👁️ *ANTIVIEWONCE OFF!* ❌`);
    }
    if (action === "global") {
      if (!isOwner) return reply("❌ *Only Owner can change global!* 👤");
      const sub = (args[1] || "").toLowerCase();
      if (sub === "on") { db.enabled = true; save(); return reply(`👁️ *ANTIVIEWONCE GLOBAL ON!* ✅\n> *Works in all groups + DM* 👤`); }
      if (sub === "off") { db.enabled = false; save(); return reply(`👁️ *ANTIVIEWONCE GLOBAL OFF!* ❌`); }
      return reply("❌ Use: `.antiviewonce global on/off`");
    }
    return reply("❌ Use: `.antiviewonce on/off/global on/global off`");
  }
};
