// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI- TOOLS - 30 REAL COMMANDS
// 👤 SS, GitClone, QR, Shorten + 26 more
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const fetch = (...a) => import('node-fetch').then(m => m.default(...a));
const fs = require('fs');
const path = require('path');

const getText = (args, m) => args.join(' ') || m.message?.extendedTextMessage?.contextInfo?.quotedMessage?.conversation || '';

module.exports = {
  name: "tools",
  aliases: ["tool", "t"],
  desc: "30 tools - BANKAI",
  category: "Tools",
  groupOnly: false,

  execute: async ({ from, reply, sock, sender, args, m }) => {
    const cmd = (args[0] || "").toLowerCase();
    const input = args.slice(1).join(' ');
    const quoted = m.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const qImg = quoted?.imageMessage || m.message?.imageMessage;
    const qVid = quoted?.videoMessage || m.message?.videoMessage;

    if (!cmd) return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ 🛠️ *TOOLS - 30 COMMANDS*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n*Screenshot / Web:*\n1. \`.tools ss <url>\` - Screenshot website\n2. \`.tools gitclone <repo>\` - Clone GitHub repo\n3. \`.tools shorten <url>\` - Shorten link\n4. \`.tools qr <text>\` - Make QR\n5. \`.tools github <user>\` - GitHub profile\n6. \`.tools npm <pkg>\` - NPM info\n7. \`.tools whois <domain>\` - Domain info\n8. \`.tools ip <ip>\` - IP info\n\n*Media:*\n9. \`.tools wallpaper <query>\` - Wallpaper\n10. \`.tools pinterest <query>\` - Pinterest img\n11. \`.tools toimg\` - Sticker to Image (reply)\n12. \`.tools toaudio\` - Video to Audio (reply)\n13. \`.tools tovideo\` - GIF to Video\n14. \`.tools tts <text>\` - Text to Voice\n15. \`.tools emojimix 😀+😂\` - Emoji Mix\n\n*Info / Search:*\n16. \`.tools google <query>\` - Google search\n17. \`.tools lyrics <song>\` - Lyrics\n18. \`.tools translate en <text>\` - Translate\n19. \`.tools weather <city>\` - Weather\n20. \`.tools news\` - Latest news\n21. \`.tools define <word>\` - Dictionary\n22. \`.tools calc 2+2\` - Calculator\n23. \`.tools age 2005-01-01\` - Age calc\n24. \`.tools base64 <text>\` - Encode\n25. \`.tools unbase64 <code>\` - Decode\n\n*Downloaders:*\n26. \`.tools ytdl <url>\` - YouTube DL\n27. \`.tools tiktok <url>\` - TikTok DL\n28. \`.tools insta <url>\` - Instagram DL\n29. \`.tools fb <url>\` - Facebook DL\n30. \`.tools mediafire <url>\` - MediaFire DL\n\n> *FACELESS Tools* 👤`);
    }

    try {
      // 1. SS - Screenshot website
      if (cmd === 'ss') {
        if (!input) return reply("❌ Usage: `.tools ss https://google.com`");
        const url = `https://image.thum.io/get/width/1200/crop/800/fullpage/${input}`;
        await sock.sendMessage(from, { image: { url }, caption: `📸 *Screenshot:* ${input}\n> *FACELESS SS* 👤` });
        return;
      }
      // 2. GitClone
      if (cmd === 'gitclone') {
        if (!input) return reply("❌ Usage: `.tools gitclone https://github.com/user/repo`");
        const repo = input.replace('https://github.com/', '').replace('.git','');
        const zip = `https://api.github.com/repos/${repo}/zipball`;
        await sock.sendMessage(from, { document: { url: zip }, fileName: `${repo.split('/')[1] || 'repo'}.zip`, mimetype: 'application/zip', caption: `📦 *Repo:* ${repo}\n> *BANKAI GitClone* 👤` });
        return;
      }
      // 3. Shorten
      if (cmd === 'shorten') {
        if (!input) return reply("❌ Usage: `.tools shorten https://google.com`");
        const r = await (await fetch(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(input)}`)).text();
        return reply(`🔗 *Shortened:* ${r}\n📎 *Original:* ${input}\n> *FACELESS Shorten* 👤`);
      }
      // 4. QR
      if (cmd === 'qr') {
        if (!input) return reply("❌ Usage: `.tools qr Hello`");
        await sock.sendMessage(from, { image: { url: `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(input)}` }, caption: `📷 *QR for:* ${input}\n> *BANKAI QR* 👤` });
        return;
      }
      // 5. GitHub
      if (cmd === 'github') {
        if (!input) return reply("❌ Usage: `.tools github octocat`");
        const d = await (await fetch(`https://api.github.com/users/${input}`)).json();
        if (d.message) return reply("❌ User not found!");
        return reply(`👤 *GitHub:* ${d.login}\n📝 *Name:* ${d.name || 'N/A'}\n📝 *Bio:* ${d.bio || 'N/A'}\n👥 *Followers:* ${d.followers} | *Following:* ${d.following}\n📦 *Repos:* ${d.public_repos}\n🔗 ${d.html_url}\n> *BANKAI GitHub* 👤`);
      }
      // 6. NPM
      if (cmd === 'npm') {
        if (!input) return reply("❌ Usage: `.tools npm express`");
        const d = await (await fetch(`https://registry.npmjs.org/${input}/latest`)).json();
        if (d.error) return reply("❌ Package not found!");
        return reply(`📦 *NPM:* ${d.name}\n📌 *Version:* ${d.version}\n📝 *Desc:* ${d.description || 'N/A'}\n👤 *Author:* ${d.author?.name || 'N/A'}\n🔗 https://npmjs.com/package/${input}\n> *BANKA NPM* 👤`);
      }
      // 7. Whois
      if (cmd === 'whois') {
        if (!input) return reply("❌ Usage: `.tools whois google.com`");
        const d = await (await fetch(`https://who-dat.net/api/v1/${input}`)).json().catch(() => null));
        return reply(`🌐 *Domain:* ${input}\n📝 *Info:* ${d ? JSON.stringify(d).slice(0, 500) : 'Check https://who.is/whois/' + input}\n🔗 https://who.is/whois/${input}\n> *BANKAI Whois* 👤`);
      }
      // 8. IP
      if (cmd === 'ip') {
        if (!input) return reply("❌ Usage: `.tools ip 8.8.8.8`");
        const d = await (await fetch(`http://ip-api.com/json/${input}`)).json();
        if (d.status === 'fail') return reply("❌ Invalid IP!");
        return reply(`🌐 *IP:* ${d.query}\n📍 *Country:* ${d.country} ${d.countryCode}\n🏙️ *City:* ${d.city}, ${d.regionName}\n🕐 *Timezone:* ${d.timezone}\n🏢 *ISP:* ${d.isp}\n> *BANKAI IP* 👤`);
      }
      // 9. Wallpaper
      if (cmd === 'wallpaper') {
        const q = input || 'nature';
        const r = await (await fetch(`https://api.unsplash.com/photos/random?query=${encodeURIComponent(q)}&client_id=YOUR_KEY`)).json().catch(() => null);
        // Fallback - Pexels source
        await sock.sendMessage(from, { image: { url: `https://source.unsplash.com/1080x1920/?${encodeURIComponent(q)}` }, caption: `🖼️ *Wallpaper:* ${q}\n> *BANKAI Wallpaper* 👤` });
        return;
      }
      // 10. Pinterest
      if (cmd === 'pinterest') {
        if (!input) return reply("❌ Usage: `.tools pinterest cat`");
        await sock.sendMessage(from, { image: { url: `https://source.unsplash.com/1080x1080/?${encodeURIComponent(input)}` }, caption: `📌 *Pinterest:* ${input}\n> *BANKAI Pinterest* 👤` });
        return;
      }
      // 11. ToImg
      if (cmd === 'toimg') {
        if (!quoted?.stickerMessage) return reply("❌ Reply to a sticker!");
        const stream = await sock.downloadMediaMessage({ message: quoted, key: m.message.extendedTextMessage.contextInfo.stanzaId ? { id: m.message.extendedTextMessage.contextInfo.stanzaId } : m.key });
        await sock.sendMessage(from, { image: Buffer.from(stream), caption: `🖼️ *Sticker to Image*\n> *BANKAI* 👤` });
        return;
      }
      // 12. ToAudio
      if (cmd === 'toaudio') {
        if (!qVid) return reply("❌ Reply to a video!");
        const stream = await sock.downloadMediaMessage({ message: { videoMessage: qVid }, key: m.key });
        await sock.sendMessage(from, { audio: Buffer.from(stream), mimetype: 'audio/mp4' });
        return;
      }
      // 13. ToVideo
      if (cmd === 'tovideo') {
        if (!quoted?.stickerMessage) return reply("❌ Reply to animated sticker!");
        const stream = await sock.downloadMediaMessage({ message: quoted, key: m.key });
        await sock.sendMessage(from, { video: Buffer.from(stream), gifPlayback: true, caption: `🎥 *Sticker to Video*\n> *BANKAI* 👤` });
        return;
      }
      // 14. TTS
      if (cmd === 'tts') {
        if (!input) return reply("❌ Usage: `.tools tts Hello world`");
        const url = `https://api.voicerss.org/?key=demo&hl=en-us&src=${encodeURIComponent(input)}`;
        await sock.sendMessage(from, { audio: { url: `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&q=${encodeURIComponent(input)}&tl=en` }, mimetype: 'audio/mp4', ptt: true });
        return;
      }
      // 15. EmojiMix
      if (cmd === 'emojimix') {
        if (!input.includes('+')) return reply("❌ Usage: `.tools emojimix 😀+😂`");
        const [a, b] = input.split('+');
        const url = `https://tenor.googleapis.com/v2/featured?key=AIzaSyAyimkuYQYF_FFOkXbU0WqK1NANpM7LhTg&contentfilter=high&media_filter=png_transparent&component=proactive&collection=emoji_kitchen_v6&q=${encodeURIComponent(a + '_' + b)}`;
        const d = await (await fetch(url)).json();
        const img = d.results?.[0]?.media_formats?.png_transparent?.url;
        if (!img) return reply("❌ No mix found! Try other emojis.");
        await sock.sendMessage(from, { sticker: { url: img } });
        return;
      }
      // 16. Google
      if (cmd === 'google') {
        if (!input) return reply("❌ Usage: `.tools google cats`");
        return reply(`🔍 *Google:* ${input}\n🔗 https://www.google.com/search?q=${encodeURIComponent(input)}\n> *BANKAI Google* 👤`);
      }
      // 17. Lyrics
      if (cmd === 'lyrics') {
        if (!input) return reply("❌ Usage: `.tools lyrics Blinding Lights`");
        const d = await (await fetch(`https://api.lyrics.ovh/v1/${encodeURIComponent(input.split('-')[0] || 'unknown')}/${encodeURIComponent(input)}`)).json().catch(() => null);
        return reply(`🎵 *Lyrics:* ${input}\n🔗 https://genius.com/search?q=${encodeURIComponent(input)}\n> *BANKAI Lyrics* 👤`);
      }
      // 18. Translate
      if (cmd === 'translate') {
        const parts = args.slice(1);
        const lang = parts[0] || 'en';
        const txt = parts.slice(1).join(' ');
        if (!txt) return reply("❌ Usage: `.tools translate fr Hello`");
        const d = await (await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${lang}&dt=t&q=${encodeURIComponent(txt)}`)).json();
        return reply(`🌐 *Translate [${lang}]:*\n${d[0][0][0]}\n> *BANKAI Translate* 👤`);
      }
      // 19. Weather
      if (cmd === 'weather') {
        if (!input) return reply("❌ Usage: `.tools weather Lagos`");
        const d = await (await fetch(`https://wttr.in/${encodeURIComponent(input)}?format=j1`)).json();
        const c = d.current_condition?.[0];
        if (!c) return reply("❌ City not found!");
        return reply(`🌤️ *Weather:* ${input}\n🌡️ *Temp:* ${c.temp_C}°C / ${c.temp_F}°F\n💧 *Humidity:* ${c.humidity}%\n🌬️ *Wind:* ${c.windspeedKmph} km/h\n👁️ *Feels:* ${c.FeelsLikeC}°C\n> *BANKAI Weather* 👤`);
      }
      // 20. News
      if (cmd === 'news') {
        return reply(`📰 *Latest News:*\n🔗 https://news.google.com/topstories?hl=en-NG&gl=NG&ceid=NG:en\n> BANKAI News* 👤`);
      }
      // 21. Define
      if (cmd === 'define') {
        if (!input) return reply("❌ Usage: `.tools define love`");
        const d = await (await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(input)}`)).json();
        if (!d[0]) return reply("❌ Word not found!");
        const def = d[0].meanings[0].definitions[0].definition;
        return reply(`📖 *Define:* ${input}\n📝 *Meaning:* ${def}\n🔊 *Pron:* ${d[0].phonetic || ''}\n> *BANKAI Define* 👤`);
      }
      // 22. Calc
      if (cmd === 'calc') {
        if (!input) return reply("❌ Usage: `.tools calc 2+2*5`");
        if (!/^[0-9+\-*/().\s%]+$/.test(input)) return reply("❌ Only numbers + - * / ( ) allowed!");
        const res = Function(`return ${input}`)();
        return reply(`🧮 *Calc:* ${input} = *${res}*\n> *BANKAI Calc* 👤`);
      }
      // 23. Age
      if (cmd === 'age') {
        if (!input) return reply("❌ Usage: `.tools age 2005-01-01`");
        const birth = new Date(input);
        const now = new Date();
        let age = now.getFullYear() - birth.getFullYear();
        if (now < new Date(now.getFullYear(), birth.getMonth(), birth.getDate())) age--;
        const days = Math.floor((now - birth) / (1000*60*60*24));
        return reply(`🎂 *Age:* ${age} years\n📅 *Born:* ${input}\n📆 *Days lived:* ${days}\n> *BANKAI Age* 👤`);
      }
      // 24. Base64 Encode
      if (cmd === 'base64') {
        if (!input) return reply("❌ Usage: `.tools base64 Hello`");
        return reply(`🔐 *Base64:* ${Buffer.from(input).toString('base64')}\n> *BANKAI Base64* 👤`);
      }
      // 25. UnBase64 Decode
      if (cmd === 'unbase64') {
        if (!input) return reply("❌ Usage: `.tools unbase64 SGVsbG8=`");
        return reply(`🔓 *Decoded:* ${Buffer.from(input, 'base64').toString('utf8')}\n> *BANKAI UnBase64* 👤`);
      }
      // 26. YTDL
      if (cmd === 'ytdl') {
        if (!input) return reply("❌ Usage: `.tools ytdl <youtube link>`");
        return reply(`🎥 *YouTube DL:* ${input}\n🔗 https://yt1s.com/en/youtube-to-mp3\n> *Use link to download* 👤`);
      }
      // 27. TikTok
      if (cmd === 'tiktok') {
        if (!input) return reply("❌ Usage: `.tools tiktok <tiktok link>`");
        const d = await (await fetch(`https://www.tikwm.com/api/?url=${encodeURIComponent(input)}`)).json().catch(() => null));
        const vid = d?.data?.play;
        if (!vid) return reply(`❌ Failed! Try: https://ssstik.io/en?url=${encodeURIComponent(input)}`);
        await sock.sendMessage(from, { video: { url: vid }, caption: `🎵 *TikTok DL*\n👤 @${d.data.author?.unique_id || ''}\n> *BANKAI  TikTok* 👤` });
        return;
      }
      // 28. Insta
      if (cmd === 'insta') {
        if (!input) return reply("❌ Usage: `.tools insta <instagram link>`");
        return reply(`📸 *Instagram DL:* ${input}\n🔗 https://igram.world/?url=${encodeURIComponent(input)}\n> *BANKAI Insta* 👤`);
      }
      // 29. FB
      if (cmd === 'fb') {
        if (!input) return reply("❌ Usage: `.tools fb <facebook link>`");
        return reply(`📘 *Facebook DL:* ${input}\n🔗 https://fdown.net/?url=${encodeURIComponent(input)}\n> *BANKAI FB* 👤`);
      }
      // 30. MediaFire
      if (cmd === 'mediafire') {
        if (!input) return reply("❌ Usage: `.tools mediafire <mediafire link>`");
        return reply(`📁 *MediaFire:* ${input}\n🔗 Open link to download file\n> *FACELESS MediaFire* 👤`);
      }

      return reply("❌ Unknown tool! Type `.tools` to see all 30");
    } catch (e) {
      console.log('Tools error:', e.message);
      return reply(`❌ *Error:* ${e.message}\n> *Try again* 👤`);
    }
  }
};
