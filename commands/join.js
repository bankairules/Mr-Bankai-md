// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - JOIN
// 👤 Real - Bot Joins Group Via Link
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

module.exports = {
  name: "join",
  aliases: ["joingroup", "enter"],
  desc: "Bot joins group via link - BANKAI",
  category: "Owner",
  groupOnly: false,

  execute: async ({ from, reply, sock, isOwner, args }) => {
    if (!isOwner) return reply("❌ *Only Owner can use join!* 👤");

    const link = args[0];
    if (!link) return reply(`❌ *No link!* 👤\n\n*Usage:*\n\`.join https://chat.whatsapp.com/XXXX\`\n\n> *BANKAI Join* 👤`);

    if (!link.includes('chat.whatsapp.com/')) return reply("❌ *Invalid group link!* 👤\n\n*Example:*\n`https://chat.whatsapp.com/XXXX`");

    const code = link.split('chat.whatsapp.com/')[1].trim().split('?')[0].split('/')[0];
    if (!code) return reply("❌ *Invalid link code!* 👤");

    await reply(`⏳ *Joining group...* 👤\n🔗 *Link:* ${link}\n> *Please wait...*`);

    try {
      // Real join
      const groupId = await sock.groupAcceptInvite(code);
      const meta = await sock.groupMetadata(groupId).catch(() => null);

      await reply(`✅ *BANKAI Joined!* 👤\n\n👥 *Group:* ${meta ? meta.subject : 'Unknown'}\n👤 *Members:* ${meta ? meta.participants.length : 'Unknown'}\n🆔 *ID:* ${groupId}\n\n> *BANKAI is here* 👤`);

      // Announce in new group
      await sock.sendMessage(groupId, { text: `👋 *BANKAI Joined!* 👤\n\n> *Thanks for adding me*\n> *Type .menu to see commands* 👤` }).catch(() => {});

    } catch (e) {
      console.log('Join error:', e.message);
      let msg = 'Failed to join!';
      if (e.message.includes('expired')) msg = 'Link expired!';
      if (e.message.includes('revoked')) msg = 'Link revoked!';
      if (e.message.includes('not-authorized')) msg = 'Link invalid / Group full!';
      return reply(`❌ *${msg}* 👤\n\n🔗 *Link:* ${link}\n> *Check link and try again*`);
    }
  }
};
