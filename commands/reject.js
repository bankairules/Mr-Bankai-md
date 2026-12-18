// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭▭▭▰▰▭▭
// BANKAI - REJECT
// 👤 Real - Reject Group Join Requests
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

module.exports = {
  name: "reject",
  aliases: ["decline", "rejectall", "deny", "denyall"],
  desc: "Reject join requests - BANKAI",
  category: "Group",
  groupOnly: true,

  execute: async ({ from, reply, sock, isAdmin, isOwner, args }) => {
    if (!isAdmin && !isOwner) return reply("❌ *Only Admins!* 👤");

    const target = (args[0] || "all").toLowerCase();

    try {
      // Get pending requests
      const pending = await sock.groupRequestParticipantsList(from);
      if (!pending || pending.length === 0) return reply(`✅ *No pending requests!* 👤\n\n> *All clear*`);

      // Reject ONE user: .reject 234...
      if (target !== "all") {
        const jid = target.includes('@') ? target : target + '@s.whatsapp.net';
        const found = pending.find(p => p.jid === jid || p.jid.includes(target));
        if (!found) return reply(`❌ *User not in pending list!* 👤\n\n*Pending:* ${pending.length}\n> *Use .requests to see list*`);
        await sock.groupRequestParticipantsUpdate(from, [jid], 'reject');
        return reply(`🚫 *Rejected!* 👤\n\n👤 *User:* @${jid.split('@')[0]}\n📥 *Remaining:* ${pending.length - 1}\n\n> *BANKAI Reject* 👤`);
      }

      // Reject ALL
      const jids = pending.map(p => p.jid);
      await sock.groupRequestParticipantsUpdate(from, jids, 'reject');
      return reply(`🚫 *All Rejected!* 👤\n\n👥 *Rejected:* ${jids.length} users\n> *No entry* 👤`);

    } catch (e) {
      console.log('Reject error:', e.message);
      return reply(`❌ *Failed!* 👤\n\n> *Make me Admin + Turn ON Approve New Members in group settings*`);
    }
  }
};
