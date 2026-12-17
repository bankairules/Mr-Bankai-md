// BANKAI MD - TAG ALL
module.exports = {
  name: "tagall",
  aliases: ["all", "everyone"],
  desc: "Tag all group members",
  category: "Group",
  ownerOnly: false,
  groupOnly: true,
  execute: async ({ m, from, sock, reply, isAdmin, isOwner, args }) => {
    if (!isAdmin && !isOwner) return reply("❌ *Only Admins can use this!* ⚔️");
    const metadata = await sock.groupMetadata(from);
    const members = metadata.participants.map(p => p.id);
    const text = args.join(" ") || "⚔️ *BANKAI MD - ATTENTION!*";
    const txt = `╭━─━─━─━─━─╮\n┃ ⚔️ *BANKAI MD* ⚔️\n┃ 📢 *TAG ALL*\n╰━─━─━─━─━─╯\n\n${text}\n\n👥 *Total:* ${members.length}\n> *BANKAI... RELEASED!* ⚔️`;
    return sock.sendMessage(from, { text: txt, mentions: members }, { quoted: m });
  }
};
