// BANKAI - SPAM
// Hidden TagAll - No Delay
// OWNER ONLY

module.exports = {
  name: "spam",
  aliases: [],
  desc: "Hidden TagAll Spam - BANKAI",
  category: "Group",
  groupOnly: true,

  execute: async ({ from, reply, sock, isOwner, args }) => {
    if (!isOwner)
      return reply("❌ *Owner Only Command!* 👤");

    const text = args.join(" ").trim();

    if (!text)
      return reply(
        "❌ *Enter the text you want to send!*\n\nUsage: .spam Hello everyone"
      );

    try {
      const meta = await sock.groupMetadata(from);
      const members = meta.participants.map(p => p.id);

      await sock.sendMessage(from, {
        text,
        mentions: members
      });

    } catch (e) {
      console.log("Spam error:", e.message);
      return reply("❌ *Spam failed!*");
    }
  }
};
