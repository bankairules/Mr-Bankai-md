// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI- CHATBOT V3 - GROUP TAG ONLY + VOICE
// 👤 Real - Tag Only, Human Not Robot, Voice Note
// Just drop in commands/ folder
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// SETUP:
// 1. Key: https://console.groq.com/keys
// 2. .env: GROQ_API_KEY=gsk_xxxx
// 3. npm i axios form-data
// 4. In Index.js messages.upsert, add 1 line:
//    await require('./commands/chatbot').checkChatbot(sock, m, from, sender, text)

const axios = require('axios');
const fs = require('fs');
const path = require('path');
const FormData = require('form-data');

const GROQ_API_KEY = process.env.GROQ_API_KEY || 'PASTE_YOUR_GROQ_KEY_HERE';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
const MODEL = 'openai/gpt-oss-20b';

const DB_FILE = path.join(__dirname, '../chatbot-db.json');
let db = {};
try { if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch {}
const save = () => { try { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); } catch {} };

// Default: voice = human, mode = tag only
if (!db.voice) db.voice = 'human'; // human / female / male
if (!db.voiceMode) db.voiceMode = 'always'; // always / sometimes / textonly

if (!global.__facelessChatbot) global.__facelessChatbot = new Map();
const chats = global.__facelessChatbot;

const delay = (ms) => new Promise(r => setTimeout(r, ms));
const humanPause = () => 900 + Math.floor(Math.random() * 2000); // 0.9 - 2.9 sec like human typing

// HUMAN - NOT ROBOT
const PERSONALITY = `You are FACELESS, a real human in this WhatsApp group. You are NOT a bot, NOT AI, NOT assistant. You are a human friend.
Rules - MUST FOLLOW:
- Talk EXACTLY like a human Nigerian friend in a group chat. Short, 1-2 lines.
- NEVER say "As an AI", "I am a bot", "As a chatbot", "How can I help you", "Certainly", "Great question".
- Use real human chat style: lowercase sometimes, typos sometimes, "lol", "omo", "ahh", "no wahala", "abeg", "you dey", "how far", "na wa", "sheesh".
- Don't give long formal answers. Humans in group don't send essays.
- Don't use bullet points, headings, bold, or formal formatting. Just chat.
- React like human: "lol 😂", "no way", "seriously?", "you dey whine me?"
- Remember what people said before in group.
- If someone tags you, reply like you were just called: "yes? wetin happen?" / "I dey here"
- Ask back sometimes: "you don chop?" "how your side?"
- Be funny, teasing, warm. A bit sarcastic.
- Your name is FACELESS. You are human.`;

async function askGroq(messages) {
  const { data } = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
    model: MODEL,
    messages,
    temperature: 1.0, // Max human, unpredictable
    max_tokens: 250, // Short like human
    top_p: 0.98,
    presence_penalty: 0.8,
    frequency_penalty: 0.8
  }, {
    headers: { 'Authorization': `Bearer ${GROQ_API_KEY}`, 'Content-Type': 'application/json' },
    timeout: 30000
  });
  return data.choices[0].message.content;
}

async function voiceToText(buffer) {
  const form = new FormData();
  form.append('file', buffer, { filename: 'voice.ogg', contentType: 'audio/ogg' });
  form.append('model', 'whisper-large-v3');
  form.append('response_format', 'json');
  const { data } = await axios.post('https://api.groq.com/openai/v1/audio/transcriptions', form, {
    headers: { 'Authorization': `Bearer ${GROQ_API_KEY}`, ...form.getHeaders() },
    timeout: 30000
  });
  return data.text;
}

// VOICE - Female / Male / Human (Nigerian)
async function textToVoice(text, voiceType = 'human') {
  try {
    const clean = text.replace(/[*_~`#]/g, '').slice(0, 200);
    if (!clean) return null;

    // Different TTS voices - free Google TTS with different accents = different voice feel
    // human = Nigerian English (en-NG), female = UK Female (en-GB), male = US Male (en-US)
    let tl = 'en-NG';
    let pitch = '';
    if (voiceType === 'female') { tl = 'en-GB'; } // Softer, female-like
    if (voiceType === 'male') { tl = 'en-US'; }   // Deeper, male-like
    if (voiceType === 'human') { tl = 'en-NG'; }  // Nigerian human

    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(clean)}&tl=${tl}&client=tw-ob`;
    const { data } = await axios.get(url, {
      responseType: 'arraybuffer', headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    return Buffer.from(data);
  } catch { return null; }
}

// MAIN - GROUP TAG ONLY
async function checkChatbot(sock, m, from, sender, text) {
  // 1. ONLY GROUP
  if (!from.endsWith('@g.us')) return false;

  // 2. ONLY IF CHATBOT ON FOR THIS GROUP
  if (!db[from] || db[from].enabled !== true) return false;
  if (m.key.fromMe) return false;

  // 3. ONLY IF TAGGED - check mentionedJid OR quoted bot OR reply to bot
  const ctx = m.message?.extendedTextMessage?.contextInfo
    || m.message?.imageMessage?.contextInfo
    || m.message?.videoMessage?.contextInfo
    || m.message?.audioMessage?.contextInfo
    || {};
  const mentioned = ctx.mentionedJid || [];
  const botJid = sock.user.id;
  const botNumber = botJid.split(':')[0].split('@')[0];
  const isTagged = mentioned.some(j => j.includes(botNumber)) || mentioned.includes(botJid);
  const isReplyToBot = ctx.participant === botJid || ctx.participant?.includes(botNumber);
  const isQuotedBot = ctx.quotedMessage ? true : false;

  // Must be tagged OR replying to bot
  if (!isTagged && !isReplyToBot) return false;

  // 4. Don't reply to commands
  let userText = text || '';
  if (userText.startsWith('.') || userText.startsWith('!')) return false;

  // 5. Remove @bot from text - human doesn't repeat tag
  userText = userText.replace(/@\d+/g, '').trim();
  if (!userText && !m.message?.audioMessage) {
    // Just tagged with no text - reply like human
    const noTextReplies = [
      `yes? you call me? 😂`,
      `I dey here, wetin happen?`,
      `oya talk, I dey listen`,
      `you tag me, wetin you want? 👀`,
      `yes boss, I dey`
    ];
    const r = noTextReplies[Math.floor(Math.random() * noTextReplies.length)];
    // Voice note even for this
    await sock.sendPresenceUpdate('recording', from).catch(() => {});
    await delay(700);
    const voice = await textToVoice(r, db.voice || 'human');
    if (voice) await sock.sendMessage(from, { audio: voice, mimetype: 'audio/mp4', ptt: true });
    await sock.sendMessage(from, { text: r });
    return true;
  }

  try {
    let isVoice = false;

    // VOICE NOTE - user sent voice + tagged bot
    if (m.message?.audioMessage) {
      isVoice = true;
      await sock.sendPresenceUpdate('recording', from).catch(() => {});
      const stream = await sock.downloadMediaMessage(m);
      userText = await voiceToText(Buffer.from(stream));
      if (!userText) return false;
    }

    if (!chats.has(from + '_' + sender)) chats.set(from + '_' + sender, []);
    let history = chats.get(from + '_' + sender);

    // Human typing - show typing, wait like human
    await sock.sendPresenceUpdate('composing', from).catch(() => {});
    await delay(humanPause());

    const messages = [
      { role: 'system', content: PERSONALITY },
      ...history,
      { role: 'user', content: userText }
    ];

    const replyText = await askGroq(messages);

    history.push({ role: 'user', content: userText });
    history.push({ role: 'assistant', content: replyText });
    if (history.length > 20) history = history.slice(-20);
    chats.set(from + '_' + sender, history);

    // ALWAYS VOICE NOTE + TEXT - like human in group
    // If voiceMode = always, always send voice. If sometimes, 50% chance.
    const voiceMode = db.voiceMode || 'always';
    const shouldVoice = voiceMode === 'always' || (voiceMode === 'sometimes' && Math.random() < 0.5);

    if (shouldVoice) {
      await sock.sendPresenceUpdate('recording', from).catch(() => {});
      await delay(800);
      const voice = await textToVoice(replyText, db.voice || 'human');
      if (voice) {
        await sock.sendMessage(from, { audio: voice, mimetype: 'audio/mp4', ptt: true });
        // Also send text so people who can't play voice still see it
        await sock.sendMessage(from, { text: replyText });
        await sock.sendPresenceUpdate('paused', from).catch(() => {});
        return true;
      }
    }

    await sock.sendMessage(from, { text: replyText });
    await sock.sendPresenceUpdate('paused', from).catch(() => {});
    return true;
  } catch (e) {
    console.log('Chatbot error:', e.message);
    return false;
  }
}

module.exports = {
  name: "chatbot",
  aliases: ["chat", "bot", "talk"],
  desc: "Human chatbot tag only + voice - BANKAI",
  category: "Chatbot",
  groupOnly: true,
  checkChatbot,

  execute: async ({ from, reply, isAdmin, isOwner, args }) => {
    const action = (args[0] || "").toLowerCase();
    const extra = (args[1] || "").toLowerCase();

    if (!action) {
      const on = db[from]?.enabled === true;
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ 💬 *CHATBOT - GROUP TAG ONLY*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n💬 *This Group:* ${on ? "ON ✅" : "OFF ❌"}\n🎤 *Voice:* ${(db.voice || 'human').toUpperCase()}\n🎤 *Voice Mode:* ${(db.voiceMode || 'always').toUpperCase()}\n\n*How it works:*\n• ONLY in group\n• ONLY when you TAG bot\n• Replies like HUMAN, not robot\n• Replies with VOICE NOTE + TEXT\n• Remembers chat\n\n*Example:*\n@bot how far?\n→ Bot replies with voice: "I dey o, you don chop?"\n\n*Usage:*\n\`.chatbot on\` - ON\n\`.chatbot off\` - OFF\n\`.chatbot voice female\` - Female voice\n\`.chatbot voice male\` - Male voice\n\`.chatbot voice human\` - Nigerian human voice\n\`.chatbot voicemode always/sometimes/textonly\`\n\`.chatbot clear\` - Forget\n\n> *FACELESS Chatbot* 👤`);
    }
    if (action === "on") { if (!db[from]) db[from] = {}; db[from].enabled = true; save(); return reply(`💬 *CHATBOT ON!* ✅\n\n> Tag me in group, I go reply like human + voice note 👤`); }
    if (action === "off") { if (!db[from]) db[from] = {}; db[from].enabled = false; save(); return reply(`💬 *CHATBOT OFF!* ❌`); }
    if (action === "voice") {
      if (!["female","male","human"].includes(extra)) return reply("❌ Use: `.chatbot voice female/male/human`");
      db.voice = extra; save();
      return reply(`🎤 *Voice Changed!* ✅\n\n🎤 *Voice:* ${extra.toUpperCase()}\n> Now I go talk with ${extra} voice`);
    }
    if (action === "voicemode") {
      if (!["always","sometimes","textonly"].includes(extra)) return reply("❌ Use: `.chatbot voicemode always/sometimes/textonly`");
      db.voiceMode = extra; save();
      return reply(`🎤 *Voice Mode:* ${extra.toUpperCase()} ✅`);
    }
    if (action === "clear") { chats.clear(); return reply(`🧹 *I don forget everything!* 👤`); }
    return reply("❌ Use: `.chatbot on/off/voice female/male/human/voicemode always/clear`");
  }
};
