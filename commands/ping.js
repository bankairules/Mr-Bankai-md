// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI- PING COMMAND
// 👤 Faceless Edition V1 - No Face, Only Power
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

module.exports = {
  name: "ping",
  aliases: ["p", "speed", "BANKAI"],
  desc: "Check BANKAI speed & status",
  category: "General",
  ownerOnly: false,

  execute: async ({ m, from, sender, number, isOwner, config, reply }) => {
    const start = Date.now();
    const sent = await reply("👤 *Hiding face... Checking speed...*");
    const speed = Date.now() - start;
    const msgSpeed = Date.now() - (m.messageTimestamp * 1000);

    // Faceless power based on speed
    let power = "👤 BANKAI MODE";
    if (speed < 100) power = "👻 GHOST SPEED";
    else if (speed < 300) power = "⚡ SHADOW RELEASED";
    else if (speed < 800) power = "👤 BANKAI ACTIVE";
    else power = "🌑 HIDDEN IN SHADOW";

    const txt = `╭━─━─━─━─━─━─━─━─━─━─╮
┃ 👤 *BANKAI* 👤
┃ 🏓 *PONG!* - No Face Found
╰━─━─━─━─━─━─━─━─━─━─╯
╭─❖ *SPEED CHECK* ❖─╮
│
│ ⚡ *Bot Speed:* ${speed}ms
│ 💬 *Message Speed:* ${msgSpeed}ms
│ 👤 *Power:* ${power}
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
│ 👤 *Bot:* BANKAI V1
│
╰─━━━━━━━━━━━━─╯
> *NO FACE. NO FEAR. ONLY POWER.* 👤`;

    try {
      const { sock } = arguments[0] || {};
      if (sock && sent?.key) {
        await sock.sendMessage(from, { delete: sent.key });
      }
    } catch {}

    return reply(txt);
  }
};
