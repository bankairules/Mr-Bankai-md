// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - BOTSETTINGS
// 👤 Real - 20 Real Bot Toggles, Saved To File
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../botsettings-db.json');

let db = {};
try { if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch {}
const save = () => { try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch {} };

// 20 REAL SETTINGS - default OFF except public
if (!db.global) db.global = {
  public: true,          // 1 - bot works for everyone
  autoread: false,      // 2 - auto read messages
  autotyping: false,    // 3 - show typing
  autorecording: false, // 4 - show recording
  autoviewstatus: false,// 5 - auto view status
  autolike_status: false,// 6 - auto like status
  antidelete: false,    // 7 - global antidelete
  anticall: false,       // 8 - auto reject calls
  antiprivatedm: false,  // 9 - block DM commands
  autobio: false,        // 10 - auto bio update
  antispam: false,       // 11 - global antispam
  antibot: false,        // 12 - block other bots
  antilink: false,       // 13 - global antilink
  antimention: false,    // 14 - global antimention
  antimage: false,       // 15 - global antimage
  antivideo: false,      // 16 - global antivideo
  antisticker: false,    // 17 - global antisticker
  antiaudio: false,      // 18 - global antiaudio
  welcome: false,        // 19 - global welcome
  goodbye: false         // 20 - global goodbye
};
if (!global.__bankaiBotSettings) global.__bankaiBotSettings = db;
global.__bankaiBotSettings = db;

// Real getter - your Index.js / other commands call this
function getSetting(key) {
  return db.global?.[key] === true;
}
function getAll() {
  return db.global;
}

module.exports = {
  name: "botsettings",
  aliases: ["bsettings", "settings", "botsetting", "config"],
  desc: "20 real bot settings - BANKAI",
  category: "Owner",
  groupOnly: false,
  getSetting,
  getAll,

  execute: async ({ from, reply, isOwner, args, sock }) => {
    if (!isOwner) return reply("❌ *Only Owner!* 👤");

    const action = (args[0] || "").toLowerCase();
    const key = (args[1] || "").toLowerCase();
    const value = (args[2] || "").toLowerCase();

    // Map numbers 1-20 to keys
    const KEYS = [
      'public','autoread','autotyping','autorecording','autoviewstatus',
      'autolike_status','antidelete','anticall','antiprivatedm','autobio',
      'antispam','antibot','antilink','antimention','antimage',
      'antivideo','antisticker','antiaudio','welcome','goodbye'
    ];

    const LABELS = {
      public: '🌐 Public Mode',
      autoread: '👁️ Auto Read',
      autotyping: '⌨️ Auto Typing',
      autorecording: '🎤 Auto Recording',
      autoviewstatus: '📱 Auto View Status',
      autolike_status: '❤️ Auto Like Status',
      antidelete: '🗑️ AntiDelete (Global)',
      anticall: '📞 AntiCall',
      antiprivatedm: '🚫 Anti Private DM',
      autobio: '📝 Auto Bio',
      antispam: '🛡️ AntiSpam (Global)',
      antibot: '🤖 AntiBot (Global)',
      antilink: '🔗 AntiLink (Global)',
      antimention: '🏷️ AntiMention (Global)',
      antimage: '🖼️ AntiImage (Global)',
      antivideo: '🎥 AntiVideo (Global)',
      antisticker: '😂 AntiSticker (Global)',
      antiaudio: '🎵 AntiAudio (Global)',
      welcome: '👋 Welcome (Global)',
      goodbye: '👋 Goodbye (Global)'
    };

    const statusLine = (k, i) => `${i+1}. ${LABELS[k]}: ${db.global[k] ? "ON ✅" : "OFF ❌"}`;

    // No args = show all 20
    if (!action) {
      let list = KEYS.map((k, i) => statusLine(k, i)).join('\n');
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ ⚙️ *BOT SETTINGS - 20*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n${list}\n\n*Usage:*\n\`.botsettings on <number/name>\`\n\`.botsettings off <number/name>\`\n\`.botsettings on 2\` = AutoRead ON\n\`.botsettings off autoread\` = AutoRead OFF\n\`.botsettings on all\` / \`.botsettings off all\`\n\n> *BANKAI Bot Settings* 👤`);
    }

    // on all / off all
    if (action === "on" && key === "all") {
      for (const k of KEYS) db.global[k] = true;
      save(); global.__bankaiBotSettings = db;
      return reply(`✅ *ALL 20 SETTINGS ON!* 👤`);
    }
    if (action === "off" && key === "all") {
      for (const k of KEYS) db.global[k] = false;
      db.global.public = true; // keep public on so bot still works
      save(); global.__bankaiBotSettings = db;
      return reply(`❌ *ALL SETTINGS OFF!* 👤\n🌐 Public kept ON`);
    }

    // on / off <key or number>
    if (action === "on" || action === "off") {
      let realKey = key;
      // Allow number: .botsettings on 2
      if (/^\d+$/.test(key)) {
        const idx = parseInt(key) - 1;
        if (idx < 0 || idx >= KEYS.length) return reply(`❌ *Invalid number! Use 1-20* 👤`);
        realKey = KEYS[idx];
      }
      if (!KEYS.includes(realKey)) return reply(`❌ *Invalid setting!* 👤\n\n*Use number 1-20 or name:*\n${KEYS.join(', ')}`);
      const turnOn = action === "on";
      db.global[realKey] = turnOn;
      save(); global.__bankaiBotSettings = db;

      // Real side effect - Auto Bio
      if (realKey === 'autobio' && turnOn && sock) {
        try { await sock.updateProfileStatus(`👤 BANKAI Bot | ${new Date().toLocaleString()} | Online ✅`); } catch {}
      }
      if (realKey === 'autobio' && !turnOn && sock) {
        try { await sock.updateProfileStatus(`👤 BANKAI Bot`); } catch {}
      }

      return reply(`${turnOn ? "✅" : "❌"} *${LABELS[realKey]}* ${turnOn ? "ON!" : "OFF!"}\n> *Saved to botsettings-db.json* 👤`);
    }

    // toggle <key>
    if (action === "toggle") {
      let realKey = key;
      if (/^\d+$/.test(key)) {
        const idx = parseInt(key) - 1;
        if (idx < 0 || idx >= KEYS.length) return reply(`❌ *Invalid number! Use 1-20* 👤`);
        realKey = KEYS[idx];
      }
      if (!KEYS.includes(realKey)) return reply(`❌ *Invalid setting!* 👤`);
      db.global[realKey] = !db.global[realKey];
      save(); global.__bankaiBotSettings = db;
      return reply(`${db.global[realKey] ? "✅" : "❌"} *${LABELS[realKey]}* ${db.global[realKey] ? "ON!" : "OFF!"}`);
    }

    return reply(`❌ *Use:*\n\`.botsettings\` - Show all 20\n\`.botsettings on 2\`\n\`.botsettings off autoread\`\n\`.botsettings toggle 2\`\n\`.botsettings on all\``);
  }
};
