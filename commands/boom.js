// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - BOOM
// 👤 Hidden Tag All - Instant
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

module.exports = {
  name: "boom",
  aliases: ["tagall", "tag", "everyone", "hidetag"],
  desc: "Instant Hidden Tag All - BANKAI",
  category: "Group",
  groupOnly: true,

  execute: async ({ from, reply, sock, isAdmin, isOwner, args }) => {
    if (!isAdmin && !isOwner)
      return reply("❌ *Only Admins!* 👤");

    const text = args.join(" ");

    if (!text)
      return reply(
        `❌ *Need text!*\n\n*Usage:*\n.boom Hello everyone\n\n> *BANKAI BOOM* 👤`
      );

    try {
      const meta = await sock.groupMetadata(from);
      const members = meta.participants.map(p => p.id);

      await sock.sendMessage(from, {
        text: `📢 *ANNOUNCEMENT* 👤\n\n${text}\n\n> *BANKAI BOOM* 👤`,
        mentions: members
      });

    } catch (e) {
      console.log("Boom error:", e.message);
      return reply("❌ *Boom Failed!* 👤");
    }
  }
};
