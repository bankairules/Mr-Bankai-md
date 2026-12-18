// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - MENU V3 - BEST EDITION + BOT PFP
// 👤 Premium - Bot PFP On Top + All Commands
// Just drop in commands/ folder, replace old menu.js
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

module.exports = {
  name: "menu",
  aliases: ["help", "commands", "all", "list", "menu2"],
  desc: "Best menu with PFP - BANKAI V3",
  category: "General",
  groupOnly: false,

  execute: async ({ from, reply, sock, args, sender, isOwner }) => {
    const page = (args[0] || "").toLowerCase();
    const uptimeSec = Math.floor(process.uptime());
    const upH = Math.floor(uptimeSec / 3600);
    const upM = Math.floor((uptimeSec % 3600) / 60);
    const totalCmds = 210;

    // YOUR BOT PFP
    const BOT_PFP = 'https://files.catbox.moe/01qp9v.jpg';

    const header = `╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ ✨ *BEST EDITION V3*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n👤 *User:* @${sender.split('@')[0]}\n👑 *Role:* ${isOwner ? 'OWNER 👑' : 'USER'}\n⏱️ *Uptime:* ${upH}h ${upM}m\n📦 *Commands:* ${totalCmds}+\n⚡ *Speed:* Fast\n🟢 *Status:* Online\n`;

    const footer = `\n> *BANKAI - Best Edition* 👤\n> *Type .menu <number> for page*`;

    // MAIN - Bot PFP on top + menu
    if (!page) {
      const text = `${header}\n*📋 CHOOSE A MENU:*\n\n` +
        `1️⃣ *Anti + Group* - \`.menu 1\`\n` +
        `2️⃣ *Tools + Sticker* - \`.menu 2\`\n` +
        `3️⃣ *Download + Search + Anime* - \`.menu 3\`\n` +
        `4️⃣ *Owner + Settings* - \`.menu 4\`\n` +
        `5️⃣ *Fun + Game + AI* - \`.menu 5\`\n\n` +
        `*🔥 QUICK:*\n` +
        `• \`.menu all\` - See EVERYTHING in 1 msg\n` +
        `• \`.ai <q>\` - Chat with AI\n` +
        `• \`.chatbot on\` - Human chatbot\n` +
        `• \`.dl tiktok <link>\` - Download\n` +
        footer;
      try {
        await sock.sendMessage(from, {
          image: { url: BOT_PFP },
          caption: text,
          mentions: [sender]
        });
      } catch {
        return reply(text);
      }
      return;
    }

    // ALL - Also with PFP on top
    if (page === "all") {
      const allText = `${header}\n*🛡️ ANTI*\n.antidelete, .antimention, .groupmention, .antimage, .antivideo, .antisticker\n\n*👥 GROUP*\n.tagall, .leave, .join, .accept, .reject, .chatbot\n\n*🤖 AI*\n.ai, .ai voice, .ai code, .ai story, .chatbot voice female/male/human\n\n*🛠️ TOOLS (30)*\n.tools ss, gitclone, short, qr, ip, whois, ping, headers, dns, base64e/d, binary, hex, reverse, count, uuid, password, color, emoji, time, calc, age, bmi, joke, quote, paste, tiny\n\n*😂 STICKER*\n.sticker, .s\n\n*⬇️ DOWNLOAD (20)*\n.dl tiktok, ig, fb, yt, ytmp3, x, pinterest, capcut, spotify, mediafire, gdrive, apk, wallpaper, image, meme, gif, sticker\n\n*🔍 SEARCH*\n.search google, image, yt, wiki, lyrics, movie, book, product\n\n*🎌 ANIME*\n.anime search, char, quote, meme, waifu, neko, wallpaper, random, top\n\n*👑 OWNER (30)*\n.owner broadcast, block, ban, sudo, setpp, setbio, setname, getpp, restart, shutdown, uptime, ping, stats, groups, users, leaveall, clearcache, eval, exec, join, mode\n\n*⚙️ SETTINGS (20)*\n.botsettings on/off <1-20>\n\n*😂 FUN (30)*\n.fun joke, roast, love, ship, coinflip, dice, 8ball, truth, dare, riddle, fact, quote, pickup, meme, hack, slap, hug, rps, guess, rate\n\n*🎮 GAME (20)*\n.game rps, guess, dice, coin, slots, trivia, math, riddle, word, truth, dare, 8ball, blackjack, roulette, lottery, quiz, memory, score\n\n${footer}`;
      try {
        await sock.sendMessage(from, { image: { url: BOT_PFP }, caption: allText, mentions: [sender] });
      } catch { return reply(allText); }
      return;
    }

    // PAGES 1-5 - All with PFP on top
    const sendWithPFP = async (body) => {
      const full = header + body + footer;
      try {
        await sock.sendMessage(from, { image: { url: BOT_PFP }, caption: full, mentions: [sender] });
      } catch { return reply(full); }
    };

    if (page === "1") {
      return sendWithPFP(`*🛡️ ANTI - PROTECTION*\n` +
        `╭─╮\n` +
        `│ 🗑️ \`.antidelete on\` - Restore deleted\n` +
        `│ 🏷️ \`.antimention on\` - Block tag spam\n` +
        `│ 📢 \`.groupmention on\` - Block group in status\n` +
        `│ 🖼️ \`.antimage on\` - Block images\n` +
        `│ 🎥 \`.antivideo on\` - Block videos/GIF\n` +
        `│ 😂 \`.antisticker on\` - Block stickers\n` +
        `╰─╯\n\n` +
        `*👥 GROUP*\n` +
        `• \`.tagall <text>\` - Hidden tag all\n` +
        `• \`.leave\` - Bot leaves\n` +
        `• \`.accept\` / \`.reject\` - Join requests\n` +
        `• \`.chatbot on\` - Human chatbot\n\n` +
        `*🤖 AI*\n` +
        `• \`.ai <q>\` - Groq gpt-oss-20b\n` +
        `• \`.ai voice <text>\` - Voice reply\n` +
        `• \`.chatbot voice female/male/human\`\n\n` +
        `*➡️ NEXT:* \`.menu 2\` | \`.menu all\` for all`);
    }

    if (page === "2") {
      return sendWithPFP(`*🛠️ TOOLS - 30 IN 1*\n\`.tools\` to see all\n` +
        `• \`.tools ss <url>\` - Website screenshot\n` +
        `• \`.tools gitclone <repo>\` - GitHub + zip\n` +
        `• \`.tools short <url>\` - Short link\n` +
        `• \`.tools qr <text>\` - QR code\n` +
        `• \`.tools ip <ip>\` - IP lookup\n` +
        `• \`.tools whois / ping / headers / dns\`\n` +
        `• \`.tools base64e / base64d / binary / hex\`\n` +
        `• \`.tools count / uuid / password / color\`\n` +
        `• \`.tools calc / age / bmi / time\`\n` +
        `• \`.tools joke / quote / paste / tiny\`\n\n` +
        `*😂 STICKER*\n` +
        `• \`.sticker\` - Reply to image/video\n` +
        `• \`.s\` - Short\n` +
        `• \`.sticker Hello\` - Text sticker\n\n` +
        `*➡️ NEXT:* \`.menu 3\` | \`.menu all\``);
    }

    if (page === "3") {
      return sendWithPFP(`*⬇️ DOWNLOAD - 20 IN 1*\n\`.dl\` to see all\n` +
        `• \`.dl tiktok <link>\` - No watermark\n` +
        `• \`.dl ig <link>\` - IG Reels\n` +
        `• \`.dl fb <link>\` - Facebook\n` +
        `• \`.dl yt / ytmp3 <link>\` - YouTube\n` +
        `• \`.dl x <link>\` - Twitter/X\n` +
        `• \`.dl pinterest / capcut / spotify\`\n` +
        `• \`.dl mediafire / gdrive / apk\`\n` +
        `• \`.dl wallpaper / image / meme / gif / sticker\`\n\n` +
        `*🔍 SEARCH*\n` +
        `• \`.search google / image / yt / wiki\`\n` +
        `• \`.search lyrics / movie / book / product\`\n\n` +
        `*🎌 ANIME*\n` +
        `• \`.anime search / char / quote\`\n` +
        `• \`.anime meme / waifu / neko / wallpaper / top\`\n\n` +
        `*➡️ NEXT:* \`.menu 4\` | \`.menu all\``);
    }

    if (page === "4") {
      return sendWithPFP(`*👑 OWNER - 30 IN 1* - Owner Only\n\`.owner\` to see all\n` +
        `• \`.owner broadcast <text>\` - BC all\n` +
        `• \`.owner block / unblock / blocklist\`\n` +
        `• \`.owner ban / unban / banlist\`\n` +
        `• \`.owner sudo / delsudo / sudolist\`\n` +
        `• \`.owner setpp / setbio / setname / getpp\`\n` +
        `• \`.owner restart / shutdown / uptime / ping / stats\`\n` +
        `• \`.owner groups / users / leaveall / clearcache\`\n` +
        `• \`.owner eval / exec / join / mode\`\n\n` +
        `*⚙️ BOTSETTINGS - 20*\n` +
        `\`.botsettings\` to see all\n` +
        `1.Public 2.AutoRead 3.AutoTyping 4.AutoRecording\n` +
        `5.AutoViewStatus 6.AutoLike 7.AntiDelete 8.AntiCall\n` +
        `9.AntiDM 10.AutoBio 11.AntiSpam 12.AntiBot\n` +
        `13.AntiLink 14.AntiMention 15.AntiImage 16.AntiVideo\n` +
        `17.AntiSticker 18.AntiAudio 19.Welcome 20.Goodbye\n` +
        `• \`.botsettings on 2\` - Turn ON\n` +
        `• \`.join <link>\` - Join group\n\n` +
        `*➡️ NEXT:* \`.menu 5\` | \`.menu all\``);
    }

    if (page === "5") {
      return sendWithPFP(`*😂 FUN - 30 IN 1*\n\`.fun\` to see all\n` +
        `• \`.fun joke / roast / compliment\`\n` +
        `• \`.fun love / ship / gay / dumb / smart\`\n` +
        `• \`.fun coinflip / dice / 8ball / truth / dare\`\n` +
        `• \`.fun riddle / fact / quote / pickup / meme\`\n` +
        `• \`.fun hack / slap / hug / kiss / punch\`\n` +
        `• \`.fun rps / guess / rate / how\`\n\n` +
        `*🎮 GAME - 20 IN 1*\n\`.game\` to see all\n` +
        `• \`.game rps / guess / dice / coin / slots\`\n` +
        `• \`.game trivia / math / riddle / word\`\n` +
        `• \`.game blackjack / roulette / lottery\`\n` +
        `• \`.game quiz / memory / score\`\n\n` +
        `*💬 CHATBOT*\n` +
        `• \`.chatbot on\` - Tag only, human + voice\n` +
        `• \`.chatbot voice female/male/human\`\n\n` +
        `*⬅️ BACK:* \`.menu 1\` | \`.menu all\``);
    }

    return reply(`❌ Use: \`.menu\` , \`.menu 1-5\` , \`.menu all\``);
  }
};
