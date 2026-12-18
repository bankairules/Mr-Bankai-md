// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI- ANIME
// 👤 Real - Anime Search, Character, Quote, Wallpaper
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const axios = require('axios');

module.exports = {
  name: "anime",
  aliases: ["ani", "otaku"],
  desc: "Anime search - BANKAI",
  category: "Anime",
  groupOnly: false,

  execute: async ({ from, reply, sock, args }) => {
    const type = (args[0] || "").toLowerCase();
    const query = args.slice(1).join(" ");

    if (!type) {
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ 🎌 *ANIME*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n🎌 \`.anime search <name>\` - Anime info\n👤 \`.anime char <name>\` - Character info\n💬 \`.anime quote\` - Random quote\n🖼️ \`.anime wallpaper <name>\` - Wallpaper\n😂 \`.anime meme\` - Anime meme\n🐱 \`.anime neko\` - Neko image\n🐶 \`.anime waifu\` - Waifu image\n🎲 \`.anime random\` - Random anime\n📺 \`.anime top\` - Top anime list\n\n> *FACELESS Anime* 👤`);
    }

    try {
      // SEARCH ANIME
      if (type === "search") {
        if (!query) return reply("❌ Usage: `.anime search Naruto`");
        const { data } = await axios.get(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}&limit=1`);
        const a = data.data?.[0];
        if (!a) return reply("❌ Anime not found!");
        let msg = `🎌 *Anime Found!* 👤\n\n🎌 *Title:* ${a.title}\n⭐ *Score:* ${a.score} / 10\n📺 *Episodes:* ${a.episodes}\n📅 *Year:* ${a.year || 'Unknown'}\n🎭 *Genres:* ${a.genres.map(g => g.name).join(', ')}\n📝 *Synopsis:* ${a.synopsis?.slice(0,500)}\n🔗 *MAL:* ${a.url}`;
        if (a.images?.jpg?.large_image_url) {
          await sock.sendMessage(from, { image: { url: a.images.jpg.large_image_url }, caption: msg });
        } else return reply(msg);
        return;
      }

      // CHARACTER
      if (type === "char" || type === "character") {
        if (!query) return reply("❌ Usage: `.anime char Naruto`");
        const { data } = await axios.get(`https://api.jikan.moe/v4/characters?q=${encodeURIComponent(query)}&limit=1`);
        const c = data.data?.[0];
        if (!c) return reply("❌ Character not found!");
        let msg = `👤 *Character!* 👤\n\n👤 *Name:* ${c.name}\n📝 *About:* ${c.about?.slice(0,500) || 'No info'}\n❤️ *Favorites:* ${c.favorites}`;
        if (c.images?.jpg?.image_url) {
          await sock.sendMessage(from, { image: { url: c.images.jpg.image_url }, caption: msg });
        } else return reply(msg);
        return;
      }

      // QUOTE
      if (type === "quote") {
        const { data } = await axios.get('https://animechan.xyz/api/v1/quotes/random');
        const q = data[0];
        return reply(`💬 *Anime Quote!* 👤\n\n💬 *"${q.quote}"*\n🎌 *Anime:* ${q.anime}\n👤 *Character:* ${q.character}`);
      }

      // WALLPAPER
      if (type === "wallpaper" || type === "wall") {
        const q = query || 'anime';
        const img = `https://source.unsplash.com/1080x1920/?${encodeURIComponent(q)},anime`;
        await sock.sendMessage(from, { image: { url: img }, caption: `🖼️ *Anime Wallpaper!* 👤\n\n🔍 *Query:* ${q}` });
        return;
      }

      // MEME
      if (type === "meme") {
        const { data } = await axios.get('https://meme-api.com/gimme/animemes');
        await sock.sendMessage(from, { image: { url: data.url }, caption: `😂 *Anime Meme!* 👤\n\n📝 *${data.title}*` });
        return;
      }

      // NEKO
      if (type === "neko") {
        const { data } = await axios.get('https://api.waifu.pics/sfw/neko');
        await sock.sendMessage(from, { image: { url: data.url }, caption: `🐱 *Neko!* 👤` });
        return;
      }

      // WAIFU
      if (type === "waifu") {
        const { data } = await axios.get('https://api.waifu.pics/sfw/waifu');
        await sock.sendMessage(from, { image: { url: data.url }, caption: `🐶 *Waifu!* 👤` });
        return;
      }

      // RANDOM
      if (type === "random") {
        const { data } = await axios.get('https://api.jikan.moe/v4/random/anime');
        const a = data.data;
        let msg = `🎲 *Random Anime!* 👤\n\n🎌 *Title:* ${a.title}\n⭐ *Score:* ${a.score}\n📺 *Episodes:* ${a.episodes}\n🎭 *Genres:* ${a.genres.map(g => g.name).join(', ')}\n📝 *Synopsis:* ${a.synopsis?.slice(0,500)}`;
        if (a.images?.jpg?.large_image_url) {
          await sock.sendMessage(from, { image: { url: a.images.jpg.large_image_url }, caption: msg });
        } else return reply(msg);
        return;
      }

      // TOP
      if (type === "top") {
        const { data } = await axios.get('https://api.jikan.moe/v4/top/anime?limit=5');
        let list = data.data.map((a, i) => `${i+1}. ${a.title} - ⭐ ${a.score}`).join('\n');
        return reply(`📺 *Top 5 Anime!* 👤\n\n${list}\n\n> *FACELESS Anime* 👤`);
      }

      return reply(`❌ Unknown anime type: ${type}\nType \`.anime\` to see list`);

    } catch (e) {
      return reply(`❌ *Anime Failed!* 👤\n\n> ${e.message.slice(0,100)}`);
    }
  }
};
