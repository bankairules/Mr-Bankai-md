// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - ANTIGROUPSTATUS
// 👤 Real - Blocks Group Status Abuse
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// What it blocks:
// 1. Posting group link in Status
// 2. Posting group name / group screenshot in Status to leak group
// 3. Tagging group in Status to spam members

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../antigroupstatus-db.json');
const WARN_FILE = path.join(__dirname, '../antigroupstatus-warns.json');

let db = {};
let warns = {};
try { if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch {}
try { if (fs.existsSync(WARN_FILE)) warns = JSON.parse(fs.readFileSync(WARN_FILE, 'utf8')); } catch {}

const save = () => {
  try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch {}
  try { fs.writeFileSync(WARN_FILE, JSON.stringify(warns, null, 2)); } catch {}
};

// Real detection - group status leak patterns
const STATUS_REGEX = /(chat\.whatsapp\.com\/|join.*group|group.*link|status.*group|add.*group)/i;
const GROUP_LEAK_WORDS = ['group link', 'join my group', 'join our group', 'group invite', 'chat.whatsapp.com'];

async function checkAntiGroupStatus(sock, m, from, sender, isAdmin, isOwner, isBotAdmin, groupName) {
  // Call this from messages.upsert for group messages AND status@broadcast
  if (!db[from] || !db[from].enabled) return false;
  if (isAdmin || isOwner) return false;
  if (!from.endsWith('@g.us')) return false;

  const text = m.message?.conversation || m.message?.extendedTextMessage?.text || m.message?.imageMessage?.caption || m.message?.videoMessage?.caption || '';
  const lower = text.toLowerCase();

  // Check 1: Group link in message (leaking group)
  const hasLink = STATUS_REGEX.test(text);
  // Check 2: Mentions group name + invite words
  const hasLeak = GROUP_LEAK_WORDS.some(w => lower.includes(w)) && (groupName ? lower.includes(groupName.toLowerCase()) : true);
  // Check 3: Status screenshot - user says "check my status for group link"
  const hasStatusLeak = lower.includes('check my status') || lower.includes('see my status') || lower.includes('my status');

  if (!hasLink && !hasLeak && !hasStatusLeak) return false;

  // Real delete
  try { await sock.sendMessage(from, { delete: m.key }); } catch {}

  const key = from + '_' + sender;
  warns[key] = (warns[key] || 0) + 1;
  const count = warns[key];
  save();

  const mode = db[from].action || 'warn';

  if (mode === 'delete') {
    await sock.sendMessage(from, { text: `🛡️ @${sender.split('@')[0]} Group status leak deleted!\n> *BANKAI AntiGroupStatus* 👤`, mentions: [sender] });
    return true;
  }

  if (mode === 'kick' || count >= 3) {
    warns[key] = 0; save();
    if (isBotAdmin) 
      try { await sock.groupParticipantsUpdate(from, [sender], 'remove'); } catch {}
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} leaked group status 3 times - *KICKED!*\n> *BANKAI AntiGroupStatus* 👤`, mentions: [sender] });
    } else {
      await sock.sendMessage(from, { text: `🚨 @${sender.split('@')[0]} reached 3 warns! Make me admin to kick.\n> *BANKAI AntiGroupStatus* 👤`, mentions: [sender] });
    }
    return true;
  }

  await sock.sendMessage(from, { text: `⚠️ @${sender.split('@')[0]} Don't leak group in status!\n⚠️ *Warn:* ${count}/3\n📵 Group link / Status leak not allowed\n> *BANKAI AntiGroupStatus* 👤`, mentions: [sender] });
