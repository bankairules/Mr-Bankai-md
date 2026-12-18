// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI- ANTIDELETE V2 UPGRADED
// 👤 Real - Restores TEXT + IMAGE + AUDIO + STICKER + VIDEO + DOC
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../antidelete-db.json');
let db = {};
try { if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch {}
const save = () => { try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch {} };

if (!global.__facelessMsgCache) global.__facelessMsgCache = new Map();
const cache = global.__facelessMsgCache;

// ===== SAVE MESSAGE - DOWNLOADS MEDIA INSTANTLY =====
// Your loader calls this on EVERY message
async function saveMessage(sock, m, from, sender) {
  const msg = m.message || {};
  const text = msg.conversation || msg.extendedTextMessage?.text || msg.imageMessage?.caption || msg.videoMessage?.caption || msg.documentMessage?.caption || msg.audioMessage?.caption || '';

  // Detect type
  let type = 'text';
  if (msg.imageMessage) type = 'image';
  if (msg.videoMessage) type = msg.videoMessage.gifPlayback ? 'gif' : 'video';
  if (msg.stickerMessage) type = 'sticker';
  if (msg.audioMessage) type = msg.audioMessage.ptt ? 'voice' : 'audio';
  if (msg.documentMessage) type = 'document';
  if (msg.contactMessage) type = 'contact';
  if (msg.locationMessage) type = 'location';
  if (msg.pollCreationMessage) type = 'poll';
  if (msg.viewOnceMessageV2 || msg.viewOnceMessage) type = 'viewonce';

  // UPGRADE: Download media NOW, not after delete
  let mediaBase64 = null;
  let fileName = null;
  let mime = null;
  if (['image','video','gif','sticker','audio','voice','document','viewonce'].includes(type)) {
    try {
      // For viewonce, unwrap it
      let dlMsg = msg;
      if (type === 'viewonce') {
        dlMsg = msg.viewOnceMessageV2?.message || msg.viewOnceMessage?.message || msg;
        if (dlMsg.imageMessage) type = 'image';
        if (dlMsg.videoMessage) type = 'video';
      }
      const stream = await sock.downloadMediaMessage({ message: dlMsg, key: m.key });
      if (stream) {
        mediaBase64 = Buffer.from(stream).toString('base64');
        mime = dlMsg.imageMessage?.mimetype || dlMsg.videoMessage?.mimetype || dlMsg.audioMessage?.mimetype || dlMsg.stickerMessage?.mimetype || dlMsg.documentMessage?.mimetype || 'application/octet-stream';
        fileName = dlMsg.documentMessage?.fileName || null;
      }
    } catch {}
  }

  // Contact details
  let contactName = null, contactNum = null;
  if (type === 'contact') {
    contactName = msg.contactMessage.displayName || 'Unknown';
    contactNum = msg.contactMessage.vcard?.match(/TEL[^:]*:([+0-9]+)/)?.[1] || 'Unknown';
  }

  // Location details
  let loc = null;
  if (type === 'location') {
    loc = `Lat: ${msg.locationMessage.degreesLatitude}, Long: ${msg.locationMessage.degreesLongitude}, ${msg.locationMessage.comment || ''}`;
  }

  // Poll details
  let pollQ = null, pollOpts = [];
  if (type === 'poll') {
    pollQ = msg.pollCreationMessage.name || 'Poll';
    pollOpts = (msg.pollCreationMessage.options || []).map(o => o.optionName);
  }

  cache.set(m.key.id, {
    text, from, sender, type, time: Date.now(),
    mediaBase64, fileName, mime,
    contactName, contactNum, loc, pollQ, pollOpts,
    key: m.key
  });

  if (cache.size > 500) {
    const first = cache.keys().next().value;
    cache.delete(first);
  }
}

// ===== CHECK DELETE - RESTORES EVERYTHING =====
async function checkAntiDelete(sock, update, ownerJids = []) {
  if (update.update?.message !== null) return false;

  const cached = cache.get(update.key.id);
  if (!cached) return false;

  const from = cached.from;
  const sender = cached.sender;
  const isOn = db.enabled === true || (db[from] && db[from].enabled);
  if (!isOn) return false;
  if (sender === sock.user.id) return false;

  const time = new Date(cached.time).toLocaleTimeString();
  const tag = `@${sender.split('@')[0]}`;

  const header = `🗑️ *DELETED MESSAGE RESTORED!* 👤\n\n👤 *From:* ${tag}\n⏰ *Sent at:* ${time}\n`;

  const mediaBuffer = cached.mediaBase64 ? Buffer.from(cached.mediaBase64, 'base64') : null;

  try {
    // 1. TEXT
    if (cached.type === 'text') {
      await sock.sendMessage(from, { text: header + `📝 *Type:* Text\n📝 *Message:* ${cached.text}\n\n> *FACELESS AntiDelete* 👤`, mentions: [sender] });
    }
    // 2. IMAGE
    else if (cached.type === 'image' && mediaBuffer) {
      await sock.sendMessage(from, { image: mediaBuffer, caption: header + `🖼️ *Type:* Image\n📝 *Caption:* ${cached.text || 'No caption'}\n\n> *FACELESS AntiDelete* 👤`, mentions: [sender] });
    }
    // 3. VIDEO / GIF
    else if ((cached.type === 'video' || cached.type === 'gif') && mediaBuffer) {
      await sock.sendMessage(from, { video: mediaBuffer, gifPlayback: cached.type === 'gif', caption: header + `🎥 *Type:* ${cached.type === 'gif' ? 'GIF' : 'Video'}\n📝 *Caption:* ${cached.text || 'No caption'}\n\n> *FACELESS AntiDelete* 👤`, mentions: [sender] });
    }
    // 4. AUDIO
    else if (cached.type === 'audio' && mediaBuffer) {
      await sock.sendMessage(from, { audio: mediaBuffer, mimetype: 'audio/mp4', caption: header + `🎵 *Type:* Audio\n📝 *Caption:* ${cached.text || ''}\n\n> *FACELESS AntiDelete* 👤`, mentions: [sender] });
    }
    // 5. VOICE NOTE - restores as voice
    else if (cached.type === 'voice' && mediaBuffer) {
      await sock.sendMessage(from, { audio: mediaBuffer, mimetype: 'audio/ogg; codecs=opus', ptt: true, caption: header + `🎤 *Type:* Voice Note\n\n> *FACELESS AntiDelete* 👤`, mentions: [sender] });
      await sock.sendMessage(from, { text: header + `🎤 *Type:* Voice Note Restored Above ☝️\n\n> *FACELESS AntiDelete* 👤`, mentions: [sender] });
    }
    // 6. STICKER - restores as sticker + also as image so everyone sees it
    else if (cached.type === 'sticker' && mediaBuffer) {
      await sock.sendMessage(from, { sticker: mediaBuffer }).catch(() => {});
      await sock.sendMessage(from, { text: header + `😂 *Type:* Sticker Restored Above ☝️\n\n> *FACELESS AntiDelete* 👤`, mentions: [sender] });
    }
    // 7. DOCUMENT
    else if (cached.type === 'document' && mediaBuffer) {
      await sock.sendMessage(from, { document: mediaBuffer, fileName: cached.fileName || 'restored-file', mimetype: cached.mime || 'application/octet-stream', caption: header + `📄 *Type:* Document\n📄 *File:* ${cached.fileName || 'Unknown'}\n📝 *Caption:* ${cached.text || ''}\n\n> *FACELESS AntiDelete* 👤`, mentions: [sender] });
    }
    // 8. CONTACT
    else if (cached.type === 'contact') {
      await sock.sendMessage(from, { text: header + `👤 *Type:* Contact\n👤 *Name:* ${cached.contactName}\n📞 *Number:* ${cached.contactNum}\n\n> *FACELESS AntiDelete* 👤`, mentions: [sender] });
    }
    // 9. LOCATION
    else if (cached.type === 'location') {
      await sock.sendMessage(from, { text: header + `📍 *Type:* Location\n📍 *Location:* ${cached.loc}\n\n> *FACELESS AntiDelete* 👤`, mentions: [sender] });
    }
    // 10. POLL
    else if (cached.type === 'poll') {
      await sock.sendMessage(from, { text: header + `📊 *Type:* Poll\n📊 *Question:* ${cached.pollQ}\n📊 *Options:* ${cached.pollOpts.join(' | ')}\n\n> *FACELESS AntiDelete* 👤`, mentions: [sender] });
    }
    // 11. VIEWONCE
    else if (cached.type === 'viewonce' && mediaBuffer) {
      await sock.sendMessage(from, { image: mediaBuffer, caption: header + `👁️ *Type:* ViewOnce Image\n📝 *Caption:* ${cached.text || ''}\n\n> *FACELESS AntiDelete* 👤`, mentions: [sender] });
    }
    // Fallback - no media buffer
    else {
      await sock.sendMessage(from, { text: header + `📎 *Type:* ${cached.type}\n📝 *Text:* ${cached.text || '[Media - could not download]'}\n\n> *FACELESS AntiDelete* 👤`, mentions: [sender] });
    }

    // Forward to owner too
    for (const owner of ownerJids) {
      if (owner === sender) continue;
      try { await sock.sendMessage(owner, { text: `🗑️ Deleted in ${from} by ${tag}\nType: ${cached.type}\nText: ${cached.text || '[Media]'}` }); } catch {}
    }
  } catch (e) {
    console.log('AntiDelete restore error:', e.message);
  }

  return true;
}

module.exports = {
  name: "antidelete",
  aliases: ["nodel", "antidel", "ghostmsg"],
  desc: "Catch deleted messages - FACELESS V2",
  category: "Group",
  groupOnly: false,
  saveMessage,
  checkAntiDelete,

  execute: async ({ from, reply, isAdmin, isOwner, args }) => {
    const action = (args[0] || "").toLowerCase();

    if (!action) {
      const globalOn = db.enabled === true;
      const groupOn = db[from]?.enabled;
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ 🗑️ *ANTIDELETE V2*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n🗑️ *Global:* ${globalOn ? "ON ✅" : "OFF ❌"}\n🗑️ *This Group:* ${groupOn ? "ON ✅" : "OFF ❌"}\n💾 *Cached:* ${cache.size} msgs\n\n*Restores:*\n✅ Text\n✅ Image\n✅ Video / GIF\n✅ Audio\n✅ Voice Note (PTT)\n✅ Sticker\n✅ Document\n✅ Contact\n✅ Location\n✅ Poll\n✅ ViewOnce\n\n*Usage:*\n\`.antidelete on\` - ON for this group\n\`.antidelete off\` - OFF\n\`.antidelete global on\` - ON everywhere (Owner)\n\`.antidelete clear\` - Clear cache\n\n> *BANKAI Sees Everything* 👤`);
    }
    if (action === "on") { if (!db[from]) db[from] = {}; db[from].enabled = true; save(); return reply(`🗑️ *ANTIDELETE V2 ON!* ✅\n> *All types will be restored* 👤`); }
    if (action === "off") { if (!db[from]) db[from] = {}; db[from].enabled = false; save(); return reply(`🗑️ *ANTIDELETE OFF!* ❌`); }
    if (action === "global") {
      if (!isOwner) return reply("❌ *Only Owner!* 👤");
      const sub = (args[1] || "").toLowerCase();
      if (sub === "on") { db.enabled = true; save(); return reply(`🗑️ *GLOBAL ON!* ✅`); }
      if (sub === "off") { db.enabled = false; save(); return reply(`🗑️ *GLOBAL OFF!* ❌`); }
      return reply("❌ Use: `.antidelete global on/off`");
    }
    if (action === "clear") { cache.clear(); return reply(`🧹 *Cache cleared!*`); }
    return reply("❌ Use: `.antidelete on/off/global on/global off/clear`");
  }
};
