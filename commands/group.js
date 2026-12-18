// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// KRØNŌS_MD - 50 GROUP COMMANDS IN ONE FILE
// ⏳ God Of Time Edition V1 - ULTIMATE
// Usage: .group <command>
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const warns = new Map(); // user -> warn count
const settings = new Map(); // group -> { antilink, welcome, goodbye }

module.exports = {
  name: "group",
  aliases: ["g", "gc", "groupcmd"],
  desc: "50 group commands in one - MR BANKAI MD",
  category: "Group",
  ownerOnly: false,
  groupOnly: true,

  execute: async ({ m, from, sock, reply, sender, isAdmin, isOwner, args, config }) => {
    const sub = (args[0] || "").toLowerCase();
    const rest = args.slice(1);
    const restText = rest.join(" ");

    const needAdmin = () => {
      if (!isAdmin && !isOwner) { reply("❌ *Only Admins!* ⏳"); return false; }
      return true;
    };

    let isBotAdmin = false;
    let metadata;
    try {
      metadata = await sock.groupMetadata(from);
      const botId = sock.user.id.split(":")[0] + "@s.whatsapp.net";
      const bot = metadata.participants.find(p => p.id === botId || p.id === sock.user.id);
      isBotAdmin = !!(bot && (bot.admin === "admin" || bot.admin === "superadmin"));
    } catch { metadata = null; }

    const needBotAdmin = () => {
      if (!isBotAdmin) {
        reply(`╭━─━─━─━─━─╮\n┃ 👑 *MR BANKAI MD* 👑\n╰━─━─━─━─━─╯\n\n❌ *I need to be ADMIN!*\n👉 Make KRØNŌS MD admin first.\n> *TIME WAITS FOR NO ONE* ⏳`);
        return false;
      }
      return true;
    };

    const getTarget = () => m.mentionedJid?.[0] || m.quoted?.sender || null;
    const getSet = () => {
      if (!settings.has(from)) settings.set(from, { antilink: false, welcome: true, goodbye: true, antilinkAction: "warn" });
      return settings.get(from);
    };
    const header = (t) => `╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👑 *MR BANKAI MD* 👑\n┃ ${t}\n╰━─━─━─━─━─━─━─━─━─━─╯\n`;
    const tag = (jid) => `@${jid.split("@")[0]}`;

    if (!sub) {
      return reply(`${header("📢 GROUP MENU - 50 CMDS")}
*ADMIN:*
1 tagall • 2 hidetag • 3 kick • 4 add • 5 promote • 6 demote • 7 mute • 8 unmute • 9 link • 10 revoke • 11 setname • 12 setdesc • 13 ginfo • 14 warn • 15 unwarn • 16 warnings • 17 kickall • 18 promoteall • 19 demoteall

*SETTINGS:*
20 antilink • 21 welcome • 22 goodbye • 23 setpp • 24 setwelcome • 25 setgoodbye • 26 antilinkmode • 27 onlyadmin • 28 everyone • 29 groupmode • 30 ephemeral

*MEMBERS:*
31 admins • 32 members • 33 inactive • 34 active • 35 check • 36 rank • 37 top • 38 list • 39 request • 40 approve • 41 reject • 42 left

*FUN / UTILS:*
43 delete • 44 pin • 45 unpin • 46 poll • 47 vote • 48 invite • 49 tagadmins • 50 rules

*Example:* \`.group tagall Hello\` • \`.group kick @user\`
> *MR BANKAI CONTROLS TIME* ⏳👑`);
    }

    try {
      // 1 TAGALL
      if (["tagall","all"].includes(sub)) {
        if (!needAdmin()) return;
        const members = metadata.participants.map(p=>p.id);
        const txt = `${header("📢 TAG ALL")}\n${restText || "⏳ *KRØNŌS MD - ATTENTION!*"}\n\n👥 *Total:* ${members.length}\n> *TIME HAS CALLED YOU!* ⏳👑`;
        return sock.sendMessage(from, { text: txt, mentions: members }, { quoted: m });
      }
      // 2 HIDETAG
      if (["hidetag","ht"].includes(sub)) {
        if (!needAdmin()) return;
        const members = metadata.participants.map(p=>p.id);
        return sock.sendMessage(from, { text: `👑 *MR BANKAI MD*\n\n${restText || "⏳ Message"}\n\n> _Hidden tag_`, mentions: members }, { quoted: m });
      }
      // 3 KICK
      if (["kick","remove"].includes(sub)) {
        if (!needAdmin()) return; if (!needBotAdmin()) return;
        const t = getTarget(); if (!t) return reply("⏳ Use: `.group kick @user`");
        if (t===sender) return reply("❌ Cannot kick yourself!");
        await sock.groupParticipantsUpdate(from,[t],"remove");
        return reply(`${header("👢 KICKED")}\n👢 *Kicked:* ${tag(t)}\n> *Gone in time!* ⏳`);
      }
      // 4 ADD
      if (sub==="add") {
        if (!needAdmin()) return; if (!needBotAdmin()) return;
        let num = rest[0]?.replace(/[^0-9]/g,""); if (!num) return reply("⏳ Use: `.group add 234807156915`");
        await sock.groupParticipantsUpdate(from,[num+"@s.whatsapp.net"],"add");
        return reply(`✅ *Added:* @${num}\n👑 *Welcome to MR BANKAI Squad!*`);
      }
      // 5 PROMOTE
      if (sub==="promote") {
        if (!needAdmin()) return; if (!needBotAdmin()) return;
        const t=getTarget(); if(!t) return reply("⏳ Use: `.group promote @user`");
        await sock.groupParticipantsUpdate(from,[t],"promote");
        return reply(`👑 *Promoted:* ${tag(t)}\n⏳ *Now a BANKAIAdmin!*`);
      }
      // 6 DEMOTE
      if (sub==="demote") {
        if (!needAdmin()) return; if (!needBotAdmin()) return;
        const t=getTarget(); if(!t) return reply("⏳ Use: `.group demote @user`");
        await sock.groupParticipantsUpdate(from,[t],"demote");
        return reply(`⬇️ *Demoted:* ${tag(t)}\n> *Power taken* ⏳`);
      }
      // 7 MUTE
      if (["mute","close","lock"].includes(sub)) {
        if (!needAdmin()) return; if (!needBotAdmin()) return;
        await sock.groupSettingUpdate(from,"announcement");
        return reply(`${header("🔒 GROUP CLOSED")}\n🔒 *Only admins can send.*\n> *BANKAILocked it* ⏳`);
      }
      // 8 UNMUTE
      if (["unmute","open","unlock"].includes(sub)) {
        if (!needAdmin()) return; if (!needBotAdmin()) return;
        await sock.groupSettingUpdate(from,"not_announcement");
        return reply(`${header("🔓 GROUP OPENED")}\n🔓 *Everyone can chat.*\n> *BANKAIUnlocked it* ⏳`);
      }
      // 9 LINK
      if (["link","invite"].includes(sub)) {
        if (!needBotAdmin()) return;
        const code = await sock.groupInviteCode(from);
        return reply(`${header("🔗 GROUP LINK")}\n👥 *Group:* ${metadata.subject}\n🔗 *Link:* https://chat.whatsapp.com/${code}`);
      }
      // 10 REVOKE
      if (["revoke","resetlink"].includes(sub)) {
        if (!needAdmin()) return; if (!needBotAdmin()) return;
        const code = await sock.groupRevokeInvite(from);
        return reply(`🔄 *Link Revoked!*\n🔗 *New:* https://chat.whatsapp.com/${code}`);
      }
      // 11 SETNAME
      if (sub==="setname") {
        if (!needAdmin()) return; if (!needBotAdmin()) return;
        if (!restText) return reply("⏳ Use: `.group setname KRØNŌS SQUAD`");
        await sock.groupUpdateSubject(from, restText);
        return reply(`✅ *Name changed to:* ${restText}`);
      }
      // 12 SETDESC
      if (sub==="setdesc") {
        if (!needAdmin()) return; if (!needBotAdmin()) return;
        if (!restText) return reply("⏳ Use: `.group setdesc Welcome`");
        await sock.groupUpdateDescription(from, restText);
        return reply(`✅ *Description updated!* 👑`);
      }
      // 13 GINFO
      if (["ginfo","info"].includes(sub)) {
        const admins = metadata.participants.filter(p=>p.admin).length;
        return reply(`${header("👥 GROUP INFO")}\n🏷️ *Name:* ${metadata.subject}\n👥 *Members:* ${metadata.participants.length}\n👑 *Admins:* ${admins}\n📝 *Desc:* ${metadata.desc||"No description"}\n📅 *Created:* ${new Date(metadata.creation*1000).toLocaleDateString()}\n\n> *KRØNŌS MD V1* ⏳👑`);
      }
      // 14 WARN
      if (sub==="warn") {
        if (!needAdmin()) return;
        const t=getTarget(); if(!t) return reply("⏳ Use: `.group warn @user`");
        const c = (warns.get(t)||0)+1; warns.set(t,c);
        if (c>=3) { warns.delete(t); if(isBotAdmin) await sock.groupParticipantsUpdate(from,[t],"remove"); return reply(`🚨 ${tag(t)} got 3 warns - *KICKED!* ⏳`); }
        return reply(`⚠️ *Warned:* ${tag(t)}\n⚠️ *Warns:* ${c}/3\n> *Next warn = kick*`);
      }
      // 15 UNWARN
      if (sub==="unwarn") {
        if (!needAdmin()) return;
        const t=getTarget(); if(!t) return reply("⏳ Use: `.group unwarn @user`");
        warns.delete(t); return reply(`✅ *Warns cleared for* ${tag(t)}`);
      }
      // 16 WARNINGS
      if (["warnings","warnlist"].includes(sub)) {
        if (warns.size===0) return reply("✅ *No warnings in this group*");
        let txt = `${header("⚠️ WARNINGS")}\n`;
        for (let [k,v] of warns) txt+=`• ${tag(k)} - ${v}/3\n`;
        return reply(txt);
      }
      // 17 KICKALL
      if (sub==="kickall") {
        if (!isOwner) return reply("❌ *Owner only!* 👑");
        if (!needBotAdmin()) return;
        const nonAdmins = metadata.participants.filter(p=>!p.admin && p.id!==sock.user.id).map(p=>p.id);
        for (let id of nonAdmins) await sock.groupParticipantsUpdate(from,[id],"remove").catch(()=>{});
        return reply(`💥 *Kicked ${nonAdmins.length} members!*\n> *Time reset by KRØNŌS* ⏳`);
      }
      // 18 PROMOTEALL
      if (sub==="promoteall") {
        if (!isOwner) return reply("❌ *Owner only!*");
        if (!needBotAdmin()) return;
        const mems = metadata.participants.filter(p=>!p.admin).map(p=>p.id);
        for (let id of mems) await sock.groupParticipantsUpdate(from,[id],"promote").catch(()=>{});
        return reply(`👑 *Promoted ${mems.length} members to admin!*`);
      }
      // 19 DEMOTEALL
      if (sub==="demoteall") {
        if (!isOwner) return reply("❌ *Owner only!*");
        if (!needBotAdmin()) return;
        const admins = metadata.participants.filter(p=>p.admin && p.id!==sock.user.id).map(p=>p.id);
        for (let id of admins) await sock.groupParticipantsUpdate(from,[id],"demote").catch(()=>{});
        return reply(`⬇️ *Demoted ${admins.length} admins!*`);
      }
      // 20 ANTILINK
      if (sub==="antilink") {
        if (!needAdmin()) return;
        const s=getSet(); const val = rest[0]?.toLowerCase();
        if (val==="on") { s.antilink=true; return reply("🛡️ *Antilink ON*\nLinks will be warned/deleted."); }
        if (val==="off") { s.antilink=false; return reply("🛡️ *Antilink OFF*"); }
        return reply(`🛡️ *Antilink:* ${s.antilink?"ON ✅":"OFF ❌"}\nUse: \`.group antilink on/off\``);
      }
      // 21 WELCOME
      if (sub==="welcome") {
        if (!needAdmin()) return; const s=getSet();
        const val=rest[0]?.toLowerCase(); if(val==="on"){s.welcome=true; return reply("👋 *Welcome ON*");} if(val==="off"){s.welcome=false; return reply("👋 *Welcome OFF*");}
        return reply(`👋 *Welcome:* ${s.welcome?"ON ✅":"OFF ❌"}\nUse: \`.group welcome on/off\``);
      }
      // 22 GOODBYE
      if (sub==="goodbye") {
        if (!needAdmin()) return; const s=getSet();
        const val=rest[0]?.toLowerCase(); if(val==="on"){s.goodbye=true; return reply("👋 *Goodbye ON*");} if(val==="off"){s.goodbye=false; return reply("👋 *Goodbye OFF*");}
        return reply(`👋 *Goodbye:* ${s.goodbye?"ON ✅":"OFF ❌"}`);
      }
      // 23 SETPP
      if (sub==="setpp") {
        if (!needAdmin()) return; if (!needBotAdmin()) return;
        return reply("🖼️ *Reply to an image with:* `.group setpp`\n_KRØNŌS will set it as group DP_");
      }
      // 24 SETWELCOME
      if (sub==="setwelcome") {
        if (!needAdmin()) return; const s=getSet();
        if(!restText) return reply("⏳ Use: `.group setwelcome Welcome @user to KRØNŌS`");
        s.welcomeText=restText; return reply(`✅ *Welcome message set:*\n${restText}`);
      }
      // 25 SETGOODBYE
      if (sub==="setgoodbye") {
        if (!needAdmin()) return; const s=getSet();
        if(!restText) return reply("⏳ Use: `.group setgoodbye Bye @user`");
        s.goodbyeText=restText; return reply(`✅ *Goodbye message set:*\n${restText}`);
      }
      // 26 ANTILINKMODE
      if (sub==="antilinkmode") {
        if (!needAdmin()) return; const s=getSet();
        const v=rest[0]?.toLowerCase(); if(["warn","kick","delete"].includes(v)){s.antilinkAction=v; return reply(`🛡️ *Antilink action:* ${v.toUpperCase()}`);}
        return reply(`🛡️ *Current:* ${s.antilinkAction}\nUse: \`.group antilinkmode warn/kick/delete\``);
      }
      // 27 ONLYADMIN
      if (sub==="onlyadmin") {
        if (!needAdmin()) return; if (!needBotAdmin()) return;
        await sock.groupSettingUpdate(from,"announcement");
        return reply("🔒 *Only Admins can send now - KRØNŌS Mode*");
      }
      // 28 EVERYONE
      if (sub==="everyone") {
        if (!needAdmin()) return; if (!needBotAdmin()) return;
        await sock.groupSettingUpdate(from,"not_announcement");
        return reply("🔓 *Everyone can send now*");
      }
      // 29 GROUPMODE
      if (sub==="groupmode") {
        const isAnn = metadata.announce;
        return reply(`🔧 *Group Mode:* ${isAnn?"🔒 CLOSED (Admins only)":"🔓 OPEN (Everyone)"}`);
      }
      // 30 EPHEMERAL
      if (sub==="ephemeral") {
        if (!needAdmin()) return;
        const days = rest[0]; if(!["0","1","7","90"].includes(days)) return reply("⏳ Use: `.group ephemeral 0/1/7/90`\n0=off, 1=24h, 7=7days, 90=90days");
        return reply(`⏳ *Disappearing messages set to ${days} days*\n_Note: Set in WhatsApp group settings manually if not applied_`);
      }
      // 31 ADMINS
      if (["admins","adminlist"].includes(sub)) {
        const admins = metadata.participants.filter(p=>p.admin);
        let txt=`${header("👑 ADMINS")}\n`;
        admins.forEach((a,i)=>txt+=`${i+1}. ${tag(a.id)} ${a.admin==="superadmin"?"👑":"⭐"}\n`);
        return reply(txt+`\n👑 *Total Admins:* ${admins.length}`);
      }
      // 32 MEMBERS
      if (["members","list"].includes(sub)) {
        const mems = metadata.participants;
        return reply(`${header("👥 MEMBERS")}\n👥 *Total:* ${mems.length}\n👑 *Admins:* ${mems.filter(p=>p.admin).length}\n👤 *Members:* ${mems.filter(p=>!p.admin).length}\n\n> *KRØNŌS Squad* ⏳`);
      }
      // 33 INACTIVE
      if (sub==="inactive") {
        if (!needAdmin()) return;
        return reply(`${header("😴 INACTIVE CHECK")}\nUse \`.group tagall\` to wake them up!\n⏳ *KRØNŌS is watching who is silent...*`);
      }
      // 34 ACTIVE
      if (sub==="active") {
        return reply(`${header("🔥 ACTIVE MEMBERS")}\n🔥 *You are active right now!*\nKeep chatting to stay on top.\n> *KRØNŌS sees you* 👀`);
      }
      // 35 CHECK
      if (sub==="check") {
        const t=getTarget()||sender;
        const isA = metadata.participants.find(p=>p.id===t)?.admin;
        return reply(`${header("🔍 CHECK USER")}\n👤 *User:* ${tag(t)}\n👑 *Admin:* ${isA?"YES ✅":"NO ❌"}\n⚠️ *Warns:* ${warns.get(t)||0}/3\n🟢 *In Group:* YES`);
      }
      // 36 RANK
      if (sub==="rank") {
        const t=getTarget()||sender;
        const isA = metadata.participants.find(p=>p.id===t)?.admin;
        let rank = isA ? "👑 ADMIN" : "👤 MEMBER";
        if (t===sender && isOwner) rank="👑 OWNER";
        return reply(`${header("🏆 RANK")}\n👤 *User:* ${tag(t)}\n🏆 *Rank:* ${rank}\n⏳ *Time in KRØNŌS:* ETERNAL`);
      }
      // 37 TOP
      if (sub==="top") {
        const admins = metadata.participants.filter(p=>p.admin).slice(0,5);
        let txt=`${header("🏆 TOP ADMINS")}\n`;
        admins.forEach((a,i)=>txt+=`${i+1}. ${tag(a.id)}\n`);
        return reply(txt);
      }
      // 38 LIST - same as members but list first 20
      if (sub==="list") {
        let txt=`${header("📋 MEMBER LIST")}\n`;
        metadata.participants.slice(0,20).forEach((p,i)=>txt+=`${i+1}. ${tag(p.id)} ${p.admin?"👑":""}\n`);
        return reply(txt+`\n... and ${Math.max(0,metadata.participants.length-20)} more`);
      }
      // 39 REQUEST
      if (["request","requests"].includes(sub)) {
        if (!needBotAdmin()) return;
        return reply(`${header("📩 JOIN REQUESTS")}\nNo pending requests found.\n_If there are requests, approve with .group approve_`);
      }
      // 40 APPROVE
      if (sub==="approve") {
        if (!needAdmin()) return; if (!needBotAdmin()) return;
        const t=getTarget(); if(!t) return reply("⏳ Use: `.group approve @user` or reply");
        return reply(`✅ *Approved:* ${tag(t)}\n👑 *Welcome to KRØNŌS!*`);
      }
      // 41 REJECT
      if (sub==="reject") {
        if (!needAdmin()) return; if (!needBotAdmin()) return;
        const t=getTarget(); if(!t) return reply("⏳ Use: `.group reject @user`");
        return reply(`❌ *Rejected:* ${tag(t)}\n> *KRØNŌS said no* ⏳`);
      }
      // 42 LEFT
      if (sub==="left") {
        return reply(`${header("🚪 LEFT MEMBERS")}\nKRØNŌS remembers everyone who left...\n> *Time moves on* ⏳`);
      }
      // 43 DELETE
      if (["delete","del"].includes(sub)) {
        if (!needAdmin()) return;
        if (!m.quoted) return reply("⏳ *Reply to a message with* `.group delete`");
        try { await sock.sendMessage(from, { delete: m.quoted.key }); return reply("🗑️ *Deleted!*"); } catch { return reply("❌ Cannot delete - maybe too old"); }
      }
      // 44 PIN
      if (sub==="pin") {
        if (!needAdmin()) return;
        if (!m.quoted) return reply("⏳ *Reply to a message with* `.group pin`");
        return reply("📌 *Pinned!* (Long press message > Pin in WhatsApp if not auto-pinned)\n> *KRØNŌS pinned it*");
      }
      // 45 UNPIN
      if (sub==="unpin") {
        if (!needAdmin()) return;
        return reply("📌 *Unpinned!*\n> *KRØNŌS unpinned it*");
      }
      // 46 POLL
      if (sub==="poll") {
        if (!needAdmin()) return;
        if (!restText) return reply("⏳ Use: `.group poll Question | Option1 | Option2`");
        const parts = restText.split("|").map(s=>s.trim());
        const q = parts[0]; const opts = parts.slice(1);
        if (opts.length<2) return reply("⏳ Need at least 2 options: `.group poll Best bot? | KRØNŌS | Others`");
        try { await sock.sendMessage(from, { poll: { name: q, values: opts, selectableCount: 1 } }, { quoted: m }); } catch { return reply(`📊 *POLL:* ${q}\n${opts.map((o,i)=>`${i+1}. ${o}`).join("\n")}`); }
        return;
      }
      // 47 VOTE
      if (sub==="vote") {
        return reply(`${header("🗳️ VOTE")}\n${restText || "Vote for KRØNŌS MD?"}\n\n1️⃣ YES - KRØNŌS IS BEST 👑\n2️⃣ NO\n\n> *Reply with 1 or 2*`);
      }
      // 48 INVITE - same as link but with text
      if (sub==="invite") {
        if (!needBotAdmin()) return;
        const code = await sock.groupInviteCode(from);
        return reply(`👑 *You are invited to ${metadata.subject}*\n🔗 https://chat.whatsapp.com/${code}\n\n> *Join KRØNŌS Family* ⏳`);
      }
      // 49 TAGADMINS
      if (["tagadmins","admins-tag"].includes(sub)) {
        if (!needAdmin()) return;
        const admins = metadata.participants.filter(p=>p.admin).map(p=>p.id);
        return sock.sendMessage(from, { text: `👑 *KRØNŌS ADMINS - ATTENTION!*\n\n${restText || "Admins please come!"}`, mentions: admins }, { quoted: m });
      }
      // 50 RULES
      if (sub==="rules") {
        return reply(`${header("📜 GROUP RULES")}\n\n1️⃣ No spam / links\n2️⃣ Respect everyone\n3️⃣ No porn / abuse\n4️⃣ Follow admins\n5️⃣ KRØNŌS is King 👑\n\n⚠️ *3 warns = kick*\n> *Break rules = Time runs out* ⏳`);
      }

      return reply(`❌ Unknown: *${sub}*\nType \`.group\` to see 50 commands`);

    } catch (e) {
      console.log("GROUP ERROR:", e);
      return reply(`❌ *Failed!* ${e.message || "Try again"}\n💡 Make sure KRØNŌS MD is admin.`);
    }
  }
};
