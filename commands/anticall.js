// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - ANTICALL
// 👤 Real - Rejects Calls, Warns Caller, Blocks Spammer
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../anticall-db.json');
const CALL_FILE = path.join(__dirname, '../anticall-calls.json');

let db = { enabled: true, action: 'reject' }; // Global - calls are not group, so global
let calls = {}; // caller -> { count, lastCall, blockedUntil }
try { if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch {}
try { if (fs.existsSync(CALL_FILE)) calls = JSON.parse(fs.readFileSync(CALL_FILE, 'utf8')); } catch {}

const save = () => {
  try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch {}
  try { fs.writeFileSync(CALL_FILE, JSON.stringify(calls, null, 2)); } catch {}
};

// Real call handler - your loader calls this on sock.ev.on('call')
async function checkAntiCall(sock, call, ownerJids = []) {
  if (!db.enabled) return false;
  if (call.status !== 'offer') return false;

  const caller = call.from;
  const callerNum = caller.split('@')[0];

  // Never block owner
  if (ownerJids.includes(caller) || ownerJids.includes(callerNum)) return false;

  const now = Date.now();
  if (!calls[caller]) calls[caller] = { count: 0, lastCall: 0, blockedUntil: 0 };
  const user = calls[caller];

  // If blocked, reject + don't spam message
  if (user.blockedUntil > now) {
    try { await sock.rejectCall(call.id, caller); } catch {}
    return true;
  }

  user.count = (user.count || 0) + 1;
  user.lastCall = now;
  save();

  const mode = db.action || 'reject';

  // 1. Real reject call
  try { await sock.rejectCall(call.id, caller); } catch {}

  // 2. Warn caller in DM
  if (user.count === 1) {
    await sock.sendMessage(caller, { text: `📵 *CALL REJECTED!* 👤\n\n👤 *BANKAI* does not accept calls.\n📝 Please chat only, don't call.\n⚠️ *Warn:* 1/3\n> *Next calls = Block*` }).catch(() => {});
    return true;
  }

  if (user.count === 2) {
    await sock.sendMessage(caller, { text: `📵 *CALL REJECTED AGAIN!* 👤\n\n⚠️ *Warn:* 2/3\n🚨 One more call = You will be BLOCKED!\n> *BANKAI AntiCall*` }).catch(() => {});
    return true;
  }

  if (user.count >= 3) {
    // 3. Block caller after 3 calls
    if (mode === 'block' || mode === 'reject') {
      try { await sock.updateBlockStatus(caller, 'block'); } catch {}
      user.blockedUntil = now + 86400000; // 24h block record
      user.count = 0;
      save();
      // Notify owner
      for (const owner of ownerJids) {
        await sock.sendMessage(owner, { text: `🚨 *ANTICALL - User Blocked!* 👤\n\n📵 *Caller:* @${callerNum}\n📞 *Calls:* 3 times\n🚫 *Action:* BLOCKED\n⏰ *Time:* ${new Date().toLocaleString()}\n> *BANKAI AntiCall*` }).catch(() => {});
      }
    } else if (mode === 'warn') {
      await sock.sendMessage(caller, { text: `📵 *CALL REJECTED!* 👤\n⚠️ You keep calling. Please stop.` }).catch(() => {});
    }
    return true;
  }

  return true;
}

module.exports = {
  name: "anticall",
  aliases: ["nocall", "callblock"],
  desc: "Reject calls - BANKAI",
  category: "Owner",
  ownerOnly: false,
  checkAntiCall,

  execute: async ({ reply, isOwner, args, sender }) => {
    // Only owner can change global anticall - calls are to bot, not group
    if (!isOwner) return reply("❌ *Only Owner can change AntiCall!* 👤\n\n📵 *AntiCall is currently:* " + (db.enabled ? "ON ✅" : "OFF ❌"));

    const action = (args[0] || "").toLowerCase();

    if (!action) {
      const blockedCount = Object.keys(calls).filter(k => calls[k].count >= 3).length;
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ 📵 *ANTICALL STATUS*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n📵 *Status:* ${db.enabled ? "ON ✅" : "OFF ❌"}\n⚙️ *Action:* ${(db.action || "reject").toUpperCase()}\n🚫 *Callers Warned:* ${Object.keys(calls).length}\n\n*What it does:*\n• Rejects ALL calls instantly\n• 1st Call = Warn\n• 2nd Call = Warn\n• 3rd Call = BLOCK\n\n*Usage:*\n\`.anticall on\` - Turn ON\n\`.anticall off\` - Turn OFF\n\`.anticall reject\` - Reject only\n\`.anticall block\` - Reject + Block after 3\n\`.anticall list\` - See callers\n\`.anticall reset\` - Clear callers\n\`.anticall unblock 234xxx\` - Unblock someone\n\n> *BANKAI Never Takes Calls* 👤`);
    }
    if (action === "on") { db.enabled = true; save(); return reply(`📵 *ANTICALL ON!* ✅\n> *Calls will be rejected!* 👤`); }
    if (action === "off") { db.enabled = false; save(); return reply(`📵 *ANTICALL OFF!* ❌\n> *Calls allowed now* 👤`); }
    if (["reject","block","warn"].includes(action)) { db.action = action; db.enabled = true; save(); return reply(`⚙️ *Action:* ${action.toUpperCase()} ✅\n📵 *AntiCall:* ON ✅`); }
    if (action === "list") {
      if (Object.keys(calls).length === 0) return reply("✅ *No callers yet*");
      let txt = `📵 *CALLERS:*\n\n`;
      for (const k in calls) txt += `• @${k.split('@')[0]} - ${calls[k].count} calls\n`;
      return reply(txt);
    }
    if (action === "reset") { calls = {}; save(); return reply(`🔄 *AntiCall reset!*`); }
    if (action === "unblock" && args[1]) {
      const num = args[1].replace(/[^0-9]/g, '') + '@s.whatsapp.net';
      delete calls[num]; save();
      try { await require('fs'); } catch {}
      return reply(`✅ *Unblocked:* @${args[1]}\nUse \`.anticall unblock\` then unblock manually in WhatsApp if still blocked.`);
    }
    return reply("❌ Use: `.anticall on/off/reject/block/list/reset/unblock`");
  }
};
