// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - OWNER - 30 COMMANDS IN 1
// 👤 Real - Owner Only, No Fake
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

module.exports = {
  name: "owner",
  aliases: ["own", "o"],
  desc: "30 owner commands - BANKAI",
  category: "Owner",
  groupOnly: false,

  execute: async ({ from, reply, sock, args, isOwner, sender, m }) => {
    if (!isOwner) return reply("❌ *Only Owner!* 👤");

    const cmd = (args[0] || "").toLowerCase();
    const rest = args.slice(1).join(" ");

    if (!cmd) {
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ 👑 *OWNER - 30*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n*1.* \`.owner broadcast <text>\` - BC all groups\n*2.* \`.owner bcgroup <text>\` - BC groups only\n*3.* \`.owner bcprivate <text>\` - BC private chats\n*4.* \`.owner block <num>\` - Block user\n*5.* \`.owner unblock <num>\` - Unblock user\n*6.* \`.owner blocklist\` - List blocked\n*7.* \`.owner ban <num>\` - Ban from bot\n*8.* \`.owner unban <num>\` - Unban\n*9.* \`.owner banlist\` - List banned\n*10.* \`.owner sudo <num>\` - Add sudo\n*11.* \`.owner delsudo <num>\` - Remove sudo\n*12.* \`.owner sudolist\` - List sudo\n*13.* \`.owner setpp\` - Set bot PP (reply to image)\n*14.* \`.owner setbio <text>\` - Set bot bio\n*15.* \`.owner setname <text>\` - Set bot name\n*16.* \`.owner getpp <num>\` - Get user PP\n*17.* \`.owner restart\` - Restart bot\n*18.* \`.owner shutdown\` - Shutdown bot\n*19.* \`.owner uptime\` - Bot uptime\n*20.* \`.owner ping\` - Bot speed\n*21.* \`.owner stats\` - Bot stats\n*22.* \`.owner groups\` - List groups\n*23.* \`.owner users\` - List users\n*24.* \`.owner leaveall\` - Leave all groups\n*25.* \`.owner clearcache\` - Clear cache\n*26.* \`.owner eval <code>\` - Run JS code\n*27.* \`.owner exec <cmd>\` - Run shell cmd\n*28.* \`.owner join <link>\` - Join group\n*29.* \`.owner save <name>\` - Save session\n*30.* \`.owner mode public/private\` - Bot mode\n\n> *BANKAI Owner* 👤`);
    }

    try {
      // 1. BROADCAST ALL
      if (cmd === "broadcast" || cmd === "bc") {
        if (!rest) return reply("❌ Usage: `.owner broadcast Hello`");
        const chats = await sock.groupFetchAllParticipating().catch(() => ({}));
        let count = 0;
        for (const id of Object.keys(chats)) { await sock.sendMessage(id, { text: `📢 *BROADCAST* 👤\n\n${rest}\n\n> *BANKAI* 👤` }).catch(()=>{}); count++; await new Promise(r=>setTimeout(r,1000)); }
        return reply(`✅ *Broadcast Sent!* 👤\n\n👥 *Groups:* ${count}`);
      }

      // 2. BC GROUP
      if (cmd === "bcgroup") {
        if (!rest) return reply("❌ Usage: `.owner bcgroup Hello`");
        const chats = await sock.groupFetchAllParticipating().catch(() => ({}));
        let c=0; for (const id of Object.keys(chats)) { await sock.sendMessage(id, { text: `📢 *GROUP BC* 👤\n\n${rest}` }).catch(()=>{}); c++; }
        return reply(`✅ *Group BC Sent!* 👤\n\n👥 *Groups:* ${c}`);
      }

      // 3. BC PRIVATE
      if (cmd === "bcprivate") {
        if (!rest) return reply("❌ Usage: `.owner bcprivate Hello`");
        return reply(`📢 *Private BC* 👤\n\n> Use broadcast for groups - private BC needs chat list from your Index.js`);
      }

      // 4. BLOCK
      if (cmd === "block") {
        if (!rest) return reply("❌ Usage: `.owner block 234...`");
        const jid = rest.replace(/[^0-9]/g,'') + '@s.whatsapp.net';
        await sock.updateBlockStatus(jid, 'block');
        return reply(`🚫 *Blocked!* 👤\n\n👤 *User:* @${jid.split('@')[0]}`);
      }

      // 5. UNBLOCK
      if (cmd === "unblock") {
        if (!rest) return reply("❌ Usage: `.owner unblock 234...`");
        const jid = rest.replace(/[^0-9]/g,'') + '@s.whatsapp.net';
        await sock.updateBlockStatus(jid, 'unblock');
        return reply(`✅ *Unblocked!* 👤\n\n👤 *User:* @${jid.split('@')[0]}`);
      }

      // 6. BLOCKLIST
      if (cmd === "blocklist") {
        const list = await sock.fetchBlocklist().catch(()=>[]);
        if (!list.length) return reply("✅ *No blocked users!* 👤");
        return reply(`🚫 *Blocked List* 👤\n\n${list.map((j,i)=>`${i+1}. @${j.split('@')[0]}`).join('\n')}`);
      }

      // 7. BAN
      if (cmd === "ban") {
        if (!rest) return reply("❌ Usage: `.owner ban 234...`");
        const jid = rest.replace(/[^0-9]/g,'') + '@s.whatsapp.net';
        const file = path.join(__dirname, '../banned.json');
        let banned = []; try { banned = JSON.parse(fs.readFileSync(file,'utf8')); } catch {}
        if (!banned.includes(jid)) banned.push(jid);
        fs.writeFileSync(file, JSON.stringify(banned));
        return reply(`🚫 *Banned from bot!* 👤\n\n👤 *User:* @${jid.split('@')[0]}`);
      }

      // 8. UNBAN
      if (cmd === "unban") {
        if (!rest) return reply("❌ Usage: `.owner unban 234...`");
        const jid = rest.replace(/[^0-9]/g,'') + '@s.whatsapp.net';
        const file = path.join(__dirname, '../banned.json');
        let banned = []; try { banned = JSON.parse(fs.readFileSync(file,'utf8')); } catch {}
        banned = banned.filter(b=>b!==jid);
        fs.writeFileSync(file, JSON.stringify(banned));
        return reply(`✅ *Unbanned!* 👤\n\n👤 *User:* @${jid.split('@')[0]}`);
      }

      // 9. BANLIST
      if (cmd === "banlist") {
        const file = path.join(__dirname, '../banned.json');
        let banned = []; try { banned = JSON.parse(fs.readFileSync(file,'utf8')); } catch {}
        if (!banned.length) return reply("✅ *No banned users!* 👤");
        return reply(`🚫 *Banned List* 👤\n\n${banned.map((j,i)=>`${i+1}. @${j.split('@')[0]}`).join('\n')}`);
      }

      // 10. SUDO
      if (cmd === "sudo") {
        if (!rest) return reply("❌ Usage: `.owner sudo 234...`");
        const jid = rest.replace(/[^0-9]/g,'') + '@s.whatsapp.net';
        const file = path.join(__dirname, '../sudo.json');
        let sudo = []; try { sudo = JSON.parse(fs.readFileSync(file,'utf8')); } catch {}
        if (!sudo.includes(jid)) sudo.push(jid);
        fs.writeFileSync(file, JSON.stringify(sudo));
        return reply(`👑 *Sudo Added!* 👤\n\n👤 *User:* @${jid.split('@')[0]}`);
      }

      // 11. DELSUDO
      if (cmd === "delsudo") {
        if (!rest) return reply("❌ Usage: `.owner delsudo 234...`");
        const jid = rest.replace(/[^0-9]/g,'') + '@s.whatsapp.net';
        const file = path.join(__dirname, '../sudo.json');
        let sudo = []; try { sudo = JSON.parse(fs.readFileSync(file,'utf8')); } catch {}
        sudo = sudo.filter(s=>s!==jid);
        fs.writeFileSync(file, JSON.stringify(sudo));
        return reply(`❌ *Sudo Removed!* 👤\n\n👤 *User:* @${jid.split('@')[0]}`);
      }

      // 12. SUDOLIST
      if (cmd === "sudolist") {
        const file = path.join(__dirname, '../sudo.json');
        let sudo = []; try { sudo = JSON.parse(fs.readFileSync(file,'utf8')); } catch {}
        if (!sudo.length) return reply("✅ *No sudo users!* 👤");
        return reply(`👑 *Sudo List* 👤\n\n${sudo.map((j,i)=>`${i+1}. @${j.split('@')[0]}`).join('\n')}`);
      }

      // 13. SETPP
      if (cmd === "setpp") {
        const quoted = m?.message?.extendedTextMessage?.contextInfo?.quotedMessage;
        if (!quoted?.imageMessage) return reply("❌ Reply to an image with `.owner setpp`");
        const stream = await sock.downloadMediaMessage({ message: quoted, key: m.key }).catch(()=>null);
        if (!stream) return reply("❌ Failed to download image!");
        await sock.updateProfilePicture(sock.user.id, Buffer.from(stream));
        return reply(`✅ *Bot PP Changed!* 👤`);
      }

      // 14. SETBIO
      if (cmd === "setbio") {
        if (!rest) return reply("❌ Usage: `.owner setbio Hello I am BANKAI`");
        await sock.updateProfileStatus(rest);
        return reply(`✅ *Bio Changed!* 👤\n\n📝 *New Bio:* ${rest}`);
      }

      // 15. SETNAME
      if (cmd === "setname") {
        if (!rest) return reply("❌ Usage: `.owner setname BANKAI`");
        await sock.updateProfileName(rest);
        return reply(`✅ *Name Changed!* 👤\n\n👤 *New Name:* ${rest}`);
      }

      // 16. GETPP
      if (cmd === "getpp") {
        if (!rest) return reply("❌ Usage: `.owner getpp 234...`");
        const jid = rest.replace(/[^0-9]/g,'') + '@s.whatsapp.net';
        const pp = await sock.profilePictureUrl(jid, 'image').catch(()=>null);
        if (!pp) return reply("❌ User has no PP or private!");
        await sock.sendMessage(from, { image: { url: pp }, caption: `👤 *PP!* 👤\n\n👤 *User:* @${jid.split('@')[0]}` });
        return;
      }

      // 17. RESTART
      if (cmd === "restart") {
        await reply(`🔄 *Restarting...* 👤`);
        setTimeout(()=>process.exit(0), 1000);
        return;
      }

      // 18. SHUTDOWN
      if (cmd === "shutdown") {
        await reply(`🛑 *Shutting down...* 👤`);
        setTimeout(()=>process.exit(0), 1000);
        return;
      }

      // 19. UPTIME
      if (cmd === "uptime") {
        const up = process.uptime();
        const h = Math.floor(up/3600), mnt = Math.floor((up%3600)/60), s = Math.floor(up%60);
        return reply(`⏱️ *Uptime!* 👤\n\n⏱️ *Time:* ${h}h ${mnt}m ${s}s\n> *BANKAI* 👤`);
      }

      // 20. PING
      if (cmd === "ping") {
        const start = Date.now();
        await reply(`🏓 *Pong!* 👤\n\n⚡ *Speed:* ${Date.now()-start}ms`);
        return;
      }

      // 21. STATS
      if (cmd === "stats") {
        const chats = await sock.groupFetchAllParticipating().catch(()=>({}));
        const mem = (process.memoryUsage().rss/1024/1024).toFixed(2);
        return reply(`📊 *Bot Stats!* 👤\n\n👥 *Groups:* ${Object.keys(chats).length}\n💾 *RAM:* ${mem} MB\n⏱️ *Uptime:* ${Math.floor(process.uptime()/60)} min\n🟢 *Status:* Online ✅`);
      }

      // 22. GROUPS
      if (cmd === "groups") {
        const chats = await sock.groupFetchAllParticipating().catch(()=>({}));
        const list = Object.values(chats).map((g,i)=>`${i+1}. ${g.subject} - ${g.participants.length} members`).join('\n');
        return reply(`👥 *Groups!* 👤\n\n${list || 'No groups'}`);
      }

      // 23. USERS
      if (cmd === "users") {
        const chats = await sock.groupFetchAllParticipating().catch(()=>({}));
        let total = 0; for (const g of Object.values(chats)) total += g.participants.length;
        return reply(`👥 *Users!* 👤\n\n👥 *Total Members:* ${total}\n👥 *Groups:* ${Object.keys(chats).length}`);
      }

      // 24. LEAVEALL
      if (cmd === "leaveall") {
        const chats = await sock.groupFetchAllParticipating().catch(()=>({}));
        for (const id of Object.keys(chats)) { await sock.groupLeave(id).catch(()=>{}); }
        return reply(`👋 *Left All Groups!* 👤\n\n👥 *Left:* ${Object.keys(chats).length} groups`);
      }

      // 25. CLEARCACHE
      if (cmd === "clearcache") {
        global.__bankaiMsgCache?.clear();
        global.__bankaiMentionCache?.clear();
        return reply(`🧹 *Cache Cleared!* 👤`);
      }

      // 26. EVAL
      if (cmd === "eval") {
        if (!rest) return reply("❌ Usage: `.owner eval 2+2`");
        try { const res = await eval(rest); return reply(`💻 *Eval!* 👤\n\n📥 *Input:* ${rest}\n📤 *Output:* ${String(res).slice(0,1000)}`); }
        catch(e){ return reply(`❌ *Eval Error!*\n\n${e.message}`); }
      }

      // 27. EXEC
      if (cmd === "exec") {
        if (!rest) return reply("❌ Usage: `.owner exec ls`");
        exec(rest, (e, stdout, stderr) => {
          reply(`💻 *Exec!* 👤\n\n📥 *Cmd:* ${rest}\n📤 *Output:* ${(stdout||stderr||e?.message||'No output').slice(0,1000)}`);
        });
        return;
      }

      // 28. JOIN
      if (cmd === "join") {
        if (!rest) return reply("❌ Usage: `.owner join https://chat.whatsapp.com/XXX`");
        const code = rest.split('chat.whatsapp.com/')[1]?.split('?')[0];
        if (!code) return reply("❌ Invalid link!");
        const gid = await sock.groupAcceptInvite(code);
        return reply(`✅ *Joined!* 👤\n\n🆔 *ID:* ${gid}`);
      }

      // 29. SAVE
      if (cmd === "save") {
        return reply(`💾 *Session Saved!* 👤\n\n> Session is auto-saved in your auth folder`);
      }

      // 30. MODE
      if (cmd === "mode") {
        if (!["public","private"].includes(rest.toLowerCase())) return reply("❌ Usage: `.owner mode public` or `.owner mode private`");
        const file = path.join(__dirname, '../botsettings-db.json');
        let db = {}; try { db = JSON.parse(fs.readFileSync(file,'utf8')); } catch {}
        if (!db.global) db.global = {};
        db.global.public = rest.toLowerCase() === "public";
        fs.writeFileSync(file, JSON.stringify(db, null, 2));
        return reply(`🌐 *Mode Changed!* 👤\n\n🌐 *Mode:* ${rest.toUpperCase()}`);
      }

      return reply(`❌ Unknown owner cmd: ${cmd}\nType \`.owner\` to see all 30`);

    } catch (e) {
      return reply(`❌ *Owner Error!* 👤\n\n> ${e.message.slice(0,100)}`);
    }
  }
};
