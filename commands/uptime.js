// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI MD - UPTIME COMMAND
// ⚔️ Spirit Edition V3
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

module.exports = {
  name: "uptime",
  aliases: ["up", "runtime", "alive"],
  desc: "Check how long BANKAI MD has been awake",
  category: "General",
  ownerOnly: false,

  execute: async ({ reply }) => {
    const uptimeSec = process.uptime();

    const days = Math.floor(uptimeSec / 86400);
    const hours = Math.floor((uptimeSec % 86400) / 3600);
    const minutes = Math.floor((uptimeSec % 3600) / 60);
    const seconds = Math.floor(uptimeSec % 60);

    const pad = (n) => String(n).padStart(2, "0");

    let uptimeText = "";
    if (days > 0) uptimeText += `${days}d `;
    uptimeText += `${pad(hours)}h : ${pad(minutes)}m : ${pad(seconds)}s`;

    // Spirit status based on uptime
    let spirit = "⚔️ BANKAI STILL AWAKE";
    if (days >= 1) spirit = "👑 ETERNAL BANKAI MODE";
    else if (hours >= 5) spirit = "🔥 FULL SPIRIT PRESSURE";
    else if (hours >= 1) spirit = "⚡ BANKAI RELEASED";
    else spirit = "🌑 JUST AWAKENED";

    const txt = `╭━─━─━─━─━─━─━─━─━─━─╮
┃ ⚔️ *BANKAI MD* ⚔️
┃ ⏰ *UPTIME CHECK*
╰━─━─━─━─━─━─━─━─━─━─╯
╭─❖ *RUNTIME* ❖─╮
│
│ ⏱️ *Awake For:* ${uptimeText}
│ 📅 *Days:* ${days}
│ 🕐 *Hours:* ${hours}
│ 🕑 *Minutes:* ${minutes}
│ 🕒 *Seconds:* ${seconds}
│
╰─━━━━━━━━━━━━─╯
╭─❖ *SPIRIT STATUS* ❖─╮
│
│ ${spirit}
│ 🟢 *Status:* ONLINE ✅
│ ⚔️ *Bot:* BANKAI MD V3
│ 💎 *Power:* 100% CHARGED
│
╰─━━━━━━━━━━━━─╯
> *BANKAI NEVER SLEEPS!* ⚔️🔥`;

    return reply(txt);
  }
};
