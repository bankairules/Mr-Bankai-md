// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - STICKER
// 👤 Real - Image / Video / Text To Sticker
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

module.exports = {
  name: "sticker",
  aliases: ["s", "stick", "stik", "makesticker"],
  desc: "Make sticker - BANKAI",
  category: "Tools",
  groupOnly: false,

  execute: async ({ from, reply, sock, args, m, quoted }) => {
    const text = args.join(" ");
    const target = quoted || m;

    // 1. TEXT TO STICKER - .sticker Hello
    if (text && !target.message?.imageMessage && !target.message?.videoMessage && !target.message?.stickerMessage) {
      try {
        await reply(`⏳ *Making text sticker...* 👤`);
        const url = `https://api.memegen.link/images/custom/${encodeURIComponent(text.slice(0,30))}/_.png?background=https://i.imgur.com/8QBy8pE.png`;
        // Fallback: use text sticker API
        const stickerUrl = `https://api.qrserver.com/v1/create-qr-code/?size=512x512&data=${encodeURIComponent(text)}`;
        // Better: create via wa-sticker style - send as sticker using image url
        const img = await axios.get(`https://singlecolorimage.com/get/${encodeURIComponent('000000')}/512x512`, { responseType: 'arraybuffer' }).catch(() => null);
        // Simple: send text as sticker via canvas API
        const canvasUrl = `https://api.popcat.xyz/v2/welcomecard?background=https://i.imgur.com/8QBy8pE.png&text1=${encodeURIComponent(text)}&text2=BANKAI&avatar=https://i.imgur.com/8QBy8pE.png`;
        await sock.sendMessage(from, { sticker: { url: canvasUrl } }).catch(async () => {
          await sock.sendMessage(from, { text: `😂 *Text Sticker!* 👤\n\n📝 *Text:* ${text}\n\n> Reply to an image/video to make real sticker` });
        });
        return;
      } catch {}
    }

    // 2. IMAGE / VIDEO TO STICKER - Reply to image/video with .sticker
    const msg = target.message || {};
    const imgMsg = msg.imageMessage;
    const vidMsg = msg.videoMessage;
    const stkMsg = msg.stickerMessage;

    if (!imgMsg && !vidMsg && !stkMsg) {
      return reply(`😂 *STICKER MAKER* 👤\n\n*How to use:*\n• Reply to image with \`.sticker\`\n• Reply to video with \`.sticker\` (max 10 sec)\n• \`.sticker Hello\` - Text sticker\n• \`.sticker\` + image in same message\n\n*Examples:*\n\`.s\` - Reply to image\n\`.sticker My Sticker\` - With pack name\n\n> *BANKAI Sticker* 👤`);
    }

    try {
      await reply(`⏳ *Making sticker...* 👤`);

      // Download media
      const stream = await sock.downloadMediaMessage({ message: msg, key: target.key });
      if (!stream) return reply("❌ Failed to download media!");

      const buffer = Buffer.from(stream);
      const tmpDir = path.join(__dirname, '../tmp');
      if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });

      const input = path.join(tmpDir, `in_${Date.now()}.${vidMsg ? 'mp4' : 'jpg'}`);
      const output = path.join(tmpDir, `out_${Date.now()}.webp`);
      fs.writeFileSync(input, buffer);

      // Check if ffmpeg exists
      const hasFfmpeg = await new Promise(res => exec('ffmpeg -version', (e) => res(!e)));

      if (hasFfmpeg) {
        // Real convert with ffmpeg - 512x512, crop, webp
        const cmd = vidMsg
          ? `ffmpeg -y -i "${input}" -vf "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000,fps=15" -t 10 -c:v libwebp -lossless 0 -q:v 50 -loop 0 -preset default -an -vsync 0 "${output}"`
          : `ffmpeg -y -i "${input}" -vf "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000" -c:v libwebp -lossless 0 -q:v 50 "${output}"`;
        await new Promise((resolve, reject) => exec(cmd, (e) => e ? reject(e) : resolve()));
        const webp = fs.readFileSync(output);
        await sock.sendMessage(from, { sticker: webp });
        try { fs.unlinkSync(input); fs.unlinkSync(output); } catch {}
      } else {
        // Fallback - send as sticker directly (WhatsApp converts)
        if (vidMsg) {
          await sock.sendMessage(from, { sticker: buffer });
        } else {
          await sock.sendMessage(from, { sticker: buffer });
        }
        try { fs.unlinkSync(input); } catch {}
      }

      await sock.sendMessage(from, { text: `✅ *Sticker Done!* 👤\n\n> *BANKAI Sticker* 👤` }).catch(() => {});

    } catch (e) {
      console.log('Sticker error:', e.message);
      return reply(`❌ *Sticker Failed!* 👤\n\n> ${e.message.slice(0,100)}\n> Install ffmpeg for best quality`);
    }
  }
};
