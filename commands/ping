// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI MD - PING COMMAND
// ⚔️ Spirit Edition V3 - No one has this version
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

module.exports = {
  name: "ping",
  aliases: ["p", "speed", "bankai"],
  desc: "Check BANKAI MD speed & awakening status",
  category: "General",
  ownerOnly: false,

  execute: async ({ m, from, sender, number, isOwner, config, reply }) => {
    const start = Date.now();
    const sent = await reply("⚔️ *Awakening Bankai...*");
    const speed = Date.now() - start;
    const msgSpeed = Date.now() - (m.messageTimestamp * 1000);

    // Bankai spirit level based on speed
    let spirit = "🔥 BANKAI RELEASED";
    if (speed < 100) spirit = "⚡ GOD SPEED BANKAI";
    else if (speed < 300) spirit = "🔥 BANKAI RELEASED";
    else if (speed < 800) spirit = "⚔️ SHIKAI MODE";
    else spirit = "🌑 SEALED MODE";

    const txt = `╭━─━─━─━─━─━─━─━─━─━─╮
┃ ⚔️ *BANKAI MD* ⚔️
┃ ✨ *PONG!* - Spirit Awakened
╰━─━─━─━─━─━─━─━─━─━─╯
╭─❖ *SPEED CHECK* ❖─╮
│
│ ⚡ *Bot Speed:* ${speed}ms
│ 💬 *Message Speed:* ${msgSpeed}ms
│ 🔥 *Spirit Level:* ${spirit}
│
╰─━━━━━━━━━━━━─╯
╭─❖ *SESSION INFO* ❖─╮
│
│ 👤 *You:* @${sender.replace(/[^0-9]/g, "")}
│ 👑 *Session Owner:* ${number}
│ 🛡️ *Owner:* ${isOwner ? "YES ✅" : "NO ❌"}
│ ⚙️ *Mode:* ${config.mode.toUpperCase()}
│ 🔑 *Prefix:* ${config.prefix}
│ 🟢 *Status:* ONLINE ✅
│ ⚔️ *Bot:* BANKAI MD V3
│
╰─━━━━━━━━━━━━─╯
> *BANKAI... RELEASED!* ⚔️🔥`;

    try {
      const { sock } = arguments[0] || {};
      if (sock && sent?.key) {
        await sock.sendMessage(from, { delete: sent.key });
      }
    } catch {}

    return reply(txt);
  }
};
