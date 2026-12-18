// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - LEAVE
// 👤 Real - Bot Leaves Group
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

module.exports = {
  name: "leave",
  aliases: ["exit", "left", "bye", "out"],
  desc: "Bot leaves group - BANKAI",
  category: "Group",
  groupOnly: true,

  execute: async ({ from, reply, sock, isAdmin, isOwner, sender, args }) => {
    // Only owner or group admin can make bot leave
    if (!isAdmin && !isOwner) return reply("❌ *Only Admins / Owner can make me leave!* 👤");

    const delay = parseInt(args[0]) || 3;

    await reply(`👋 *BANKAI is leaving...*\n\n⏰ *In:* ${delay} seconds\n👤 *By:* @${sender.split('@')[0]}\n\n> *Thanks for using BANKAI* 👤`);

    setTimeout(async () => {
      try {
        await sock.sendMessage(from, { text: `👋 *BANKAI Left!* 👤\n\n> *Bye Bye...* 👋` });
      } catch {}
      try {
        await sock.groupLeave(from);
      } catch (e) {
        console.log('Leave error:', e.message);
      }
    }, delay * 1000);
  }
};
