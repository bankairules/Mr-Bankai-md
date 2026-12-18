// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI- SEARCH
// 👤 Real - Google, Image, YouTube, Lyrics, Wiki
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const axios = require('axios');

module.exports = {
  name: "search",
  aliases: ["google", "find", "s"],
  desc: "Search web - BANKAI",
  category: "Search",
  groupOnly: false,

  execute: async ({ from, reply, sock, args }) => {
    const type = (args[0] || "").toLowerCase();
    const query = args.slice(1).join(" ");

    if (!type || !query) {
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ 🔍 *SEARCH*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n🔍 \`.search google <text>\` - Web search\n🖼️ \`.search image <text>\` - Image search\n🎥 \`.search yt <text>\` - YouTube search\n📖 \`.search wiki <text>\` - Wikipedia\n🎵 \`.search lyrics <song>\` - Lyrics\n🎬 \`.search movie <name>\` - Movie info\n📚 \`.search book <name>\` - Book info\n🛒 \`.search product <name>\` - Product search\n\n> *FACELESS Search* 👤`);
    }

    try {
      // GOOGLE
      if (type === "google") {
        const { data } = await axios.get(`https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1`);
        const res = data.RelatedTopics?.[0]?.Text || data.AbstractText || 'No result found';
        return reply(`🔍 *Google Search!* 👤\n\n🔍 *Query:* ${query}\n📝 *Result:* ${res.slice(0,500)}\n🔗 *More:* https://google.com/search?q=${encodeURIComponent(query)}\n> *FACELESS Search* 👤`);
      }

      // IMAGE
      if (type === "image" || type === "img") {
        const img = `https://source.unsplash.com/1080x1080/?${encodeURIComponent(query)}`;
        await sock.sendMessage(from, { image: { url: img }, caption: `🖼️ *Image Search!* 👤\n\n🔍 *Query:* ${query}\n> *FACELESS Search* 👤` });
        return;
      }

      // YOUTUBE
      if (type === "yt" || type === "youtube") {
        return reply(`🎥 *YouTube Search!* 👤\n\n🔍 *Query:* ${query}\n🔗 *Results:* https://youtube.com/results?search_query=${encodeURIComponent(query)}\n\n> *Open link to see videos*`);
      }

      // WIKI
      if (type === "wiki") {
        const { data } = await axios.get(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`);
        if (!data.extract) return reply("❌ Wiki not found!");
        let msg = `📖 *Wikipedia!* 👤\n\n📖 *Title:* ${data.title}\n📝 *Info:* ${data.extract.slice(0,600)}\n🔗 *Link:* ${data.content_urls?.desktop?.page}`;
        if (data.thumbnail?.source) {
          await sock.sendMessage(from, { image: { url: data.thumbnail.source }, caption: msg });
        } else return reply(msg);
        return;
      }

      // LYRICS
      if (type === "lyrics") {
        const [artist, ...songArr] = query.split('-');
        const song = songArr.join('-').trim() || query;
        const { data } = await axios.get(`https://api.lyrics.ovh/v1/${encodeURIComponent(artist.trim())}/${encodeURIComponent(song)}`).catch(() => ({ data: null }));
        if (!data?.lyrics) return reply(`🎵 *Lyrics not found for:* ${query}\n🔗 *Search:* https://genius.com/search?q=${encodeURIComponent(query)}`);
        return reply(`🎵 *Lyrics!* 👤\n\n🎵 *Song:* ${song}\n🎤 *Artist:* ${artist.trim()}\n\n${data.lyrics.slice(0,2000)}\n\n> *FACELESS Lyrics* 👤`);
      }

      // MOVIE
      if (type === "movie") {
        const { data } = await axios.get(`https://www.omdbapi.com/?t=${encodeURIComponent(query)}&apikey=trilogy`).catch(() => ({ data: null }));
        if (!data || data.Response === 'False') {
          return reply(`🎬 *Movie Search!* 👤\n\n🎬 *Movie:* ${query}\n🔗 *IMDb:* https://www.imdb.com/find?q=${encodeURIComponent(query)}`);
        }
        return reply(`🎬 *Movie!* 👤\n\n🎬 *Title:* ${data.Title} (${data.Year})\n⭐ *Rating:* ${data.imdbRating}\n🎭 *Genre:* ${data.Genre}\n📝 *Plot:* ${data.Plot}\n🎬 *Director:* ${data.Director}`);
      }

      // BOOK
      if (type === "book") {
        const { data } = await axios.get(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=1`);
        const b = data.docs?.[0];
        if (!b) return reply("❌ Book not found!");
        return reply(`📚 *Book!* 👤\n\n📚 *Title:* ${b.title}\n✍️ *Author:* ${b.author_name?.join(', ') || 'Unknown'}\n📅 *Year:* ${b.first_publish_year || 'Unknown'}\n🔗 *OpenLibrary:* https://openlibrary.org${b.key}`);
      }

      // PRODUCT
      if (type === "product") {
        return reply(`🛒 *Product Search!* 👤\n\n🔍 *Product:* ${query}\n🔗 *Amazon:* https://amazon.com/s?k=${encodeURIComponent(query)}\n🔗 *Jumia:* https://jumia.com.ng/catalog/?q=${encodeURIComponent(query)}\n🔗 *AliExpress:* https://aliexpress.com/wholesale?SearchText=${encodeURIComponent(query)}`);
      }

      return reply(`❌ Unknown search type: ${type}\nType \`.search\` to see list`);

    } catch (e) {
      return reply(`❌ *Search Failed!* 👤\n\n> ${e.message.slice(0,100)}`);
    }
  }
};
