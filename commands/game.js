// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭
// BANKAI - GAME - 20 GAMES IN 1
// 👤 Real - RPS, Trivia, Math, Guess, Slots + More
// Just drop in commands/ folder, no Index.js edit
// ▭▭▰▰▭▭▰▰▭▭▰▰▭▭

const axios = require('axios');

if (!global.__bankaiGame) global.__bankaiGame = new Map();
const games = global.__bankaiGame;

module.exports = {
  name: "game",
  aliases: ["games", "play"],
  desc: "20 games - BANKAI",
  category: "Game",
  groupOnly: false,

  execute: async ({ from, reply, sock, args, sender }) => {
    const cmd = (args[0] || "").toLowerCase();
    const rest = args.slice(1).join(" ");
    const tag = `@${sender.split('@')[0]}`;

    if (!cmd) {
      return reply(`╭━─━─━─━─━─━─━─━─━─━─╮\n┃ 👤 *BANKAI* 👤\n┃ 🎮 *GAME - 20*\n╰━─━─━─━─━─━─━─━─━─━─╯\n\n*1.* \`.game rps rock\` - Rock Paper Scissors\n*2.* \`.game guess <1-10>\` - Guess Number\n*3.* \`.game dice\` - Roll Dice\n*4.* \`.game coin\` - Coin Flip\n*5.* \`.game slots\` - Slot Machine\n*6.* \`.game trivia\` - Trivia Quiz\n*7.* \`.game math\` - Math Quiz\n*8.* \`.game riddle\` - Riddle\n*9.* \`.game word\` - Word Guess\n*10.* \`.game truth\` - Truth\n*11.* \`.game dare\` - Dare\n*12.* \`.game 8ball <q>\` - Magic 8ball\n*13.* \`.game hangman <letter>\` - Hangman\n*14.* \`.game tictactoe <1-9>\` - TicTacToe\n*15.* \`.game blackjack\` - Blackjack\n*16.* \`.game roulette <red/black>\` - Roulette\n*17.* \`.game lottery\` - Lottery\n*18.* \`.game quiz\` - Quick Quiz\n*19.* \`.game memory\` - Memory Game\n*20.* \`.game score\` - Your Score\n\n> *BANKAI Game* 👤`);
    }

    // Score system
    if (!games.has(sender)) games.set(sender, { score: 0, wins: 0, losses: 0 });
    const user = games.get(sender);
    const addScore = (pts, win=true) => { user.score += pts; if(win) user.wins++; else user.losses++; games.set(sender, user); };

    const rand = (arr) => arr[Math.floor(Math.random()*arr.length)];

    try {
      // 1. RPS
      if (cmd === "rps") {
        const u = rest.toLowerCase();
        if (!["rock","paper","scissors"].includes(u)) return reply("❌ Usage: `.game rps rock`");
        const bot = rand(['rock','paper','scissors']);
        const win = (u==='rock'&&bot==='scissors')||(u==='paper'&&bot==='rock')||(u==='scissors'&&bot==='paper');
        if (u===bot) return reply(`🤝 *Draw!* 👤\n\n👤 You: ${u}\n🤖 Bot: ${bot}\n🏆 Score: ${user.score}`);
        if (win) { addScore(10, true); return reply(`🎉 *YOU WIN! +10* 👤\n\n👤 You: ${u}\n🤖 Bot: ${bot}\n🏆 Score: ${user.score}`); }
        addScore(-5, false); return reply(`😂 *BOT WINS! -5* 👤\n\n👤 You: ${u}\n🤖 Bot: ${bot}\n🏆 Score: ${user.score}`);
      }

      // 2. GUESS
      if (cmd === "guess") {
        const guess = parseInt(rest);
        if (!guess || guess<1||guess>10) return reply("❌ Usage: `.game guess 5` (1-10)");
        const num = Math.floor(Math.random()*10)+1;
        if (guess===num) { addScore(20, true); return reply(`🎉 *JACKPOT! +20* 👤\n\n🎲 Number was: ${num}\n🏆 Score: ${user.score}`); }
        addScore(-2, false); return reply(`😂 *Wrong!* 👤\n\n🎲 Your: ${guess} | Bot: ${num}\n🏆 Score: ${user.score}`);
      }

      // 3. DICE
      if (cmd === "dice") {
        const d1 = Math.floor(Math.random()*6)+1, d2 = Math.floor(Math.random()*6)+1;
        const total = d1+d2;
        if (total>=10) addScore(5, true);
        return reply(`🎲 *Dice!* 👤\n\n🎲 ${d1} + ${d2} = ${total}\n${total>=10?'🎉 Big Roll! +5':'😊 Small Roll'}\n🏆 Score: ${user.score}`);
      }

      // 4. COIN
      if (cmd === "coin") {
        const r = rand(['Heads 🪙','Tails 🪙']);
        return reply(`🪙 *Coin!* 👤\n\n🪙 Result: ${r}\n🏆 Score: ${user.score}`);
      }

      // 5. SLOTS
      if (cmd === "slots") {
        const emojis = ['🍒','🍋','🔔','⭐','💎','🍇','🍀'];
        const s1 = rand(emojis), s2 = rand(emojis), s3 = rand(emojis);
        const win = s1===s2 && s2===s3;
        if (win) { addScore(50, true); return reply(`🎰 *JACKPOT! +50* 👤\n\n🎰 | ${s1} | ${s2} | ${s3} |\n🎉 YOU WIN!\n🏆 Score: ${user.score}`); }
        addScore(-5, false); return reply(`🎰 *Slots!* 👤\n\n🎰 | ${s1} | ${s2} | ${s3} |\n😂 Try again!\n🏆 Score: ${user.score}`);
      }

      // 6. TRIVIA
      if (cmd === "trivia") {
        const { data } = await axios.get('https://opentdb.com/api.php?amount=1&type=multiple').catch(()=>({data:null}));
        const q = data?.results?.[0];
        if (!q) return reply("❌ Trivia API down, try again!");
        const opts = [...q.incorrect_answers, q.correct_answer].sort(()=>Math.random()-0.5);
        games.set(sender+'_trivia', q.correct_answer);
        return reply(`🧠 *TRIVIA!* 👤\n\n❓ *Q:* ${q.question.replace(/&quot;/g,'"').replace(/&#039;/g,"'")}\n\n${opts.map((o,i)=>`${String.fromCharCode(65+i)}. ${o}`).join('\n')}\n\n💡 Reply with \`.game answer A/B/C/D\` (coming soon - for now check your knowledge!)\n🏆 Score: ${user.score}`);
      }

      // 7. MATH
      if (cmd === "math") {
        const a = Math.floor(Math.random()*50)+1, b = Math.floor(Math.random()*50)+1;
        const op = rand(['+','-','*']);
        const ans = op==='+'?a+b:op==='-'?a-b:a*b;
        games.set(sender+'_math', ans);
        return reply(`🧮 *MATH QUIZ!* 👤\n\n🧮 *What is ${a} ${op} ${b} ?*\n\n💡 Reply with \`.game mathans <your answer>\`\n🏆 Score: ${user.score}`);
      }

      // 8. RIDDLE
      if (cmd === "riddle") {
        const riddles = [
          `What has keys but can't open locks? 🎹\n*Answer: Piano*`,
          `What gets wetter the more it dries? 🧻 towels\n*Answer: Towel*`,
          `What has a face and two hands but no arms? 🕐\n*Answer: Clock*`
        ];
        return reply(`🧩 *Riddle!* 👤\n\n${rand(riddles)}`);
      }

      // 9. WORD
      if (cmd === "word") {
        const words = ['APPLE','BANANA','ORANGE','MANGO','GUAVA','PAWPAW'];
        const w = rand(words);
        const shuffled = w.split('').sort(()=>Math.random()-0.5).join('');
        games.set(sender+'_word', w);
        return reply(`🔤 *WORD GUESS!* 👤\n\n🔤 *Shuffled:* ${shuffled}\n💡 Unscramble it! Reply \`.game wordans <word>\`\n🏆 Score: ${user.score}`);
      }

      // 10. TRUTH
      if (cmd === "truth") {
        const t = rand([`What's your biggest secret? 🤫`,`Who is your crush? 👀`,`Have you ever lied to parents? 😂`,`What's your most embarrassing moment? 🙈`]);
        return reply(`🤫 *TRUTH!* 👤\n\n🤫 ${t}`);
      }

      // 11. DARE
      if (cmd === "dare") {
        const d = rand([`Send "I love you" to last chat 😂`,`Change DP for 1 hour 😆`,`Do 10 pushups 💪`,`Sing a song voice note 🎤`]);
        return reply(`😈 *DARE!* 👤\n\n😈 ${d}`);
      }

      // 12. 8BALL
      if (cmd === "8ball") {
        if (!rest) return reply("❌ Usage: `.game 8ball Will I pass?`");
        return reply(`🎱 *8Ball!* 👤\n\n❓ ${rest}\n🎱 ${rand(['Yes ✅','No ❌','Maybe 🤔','Definitely 💯','Ask again 🔮','No chance 😂'])}`);
      }

      // 13. HANGMAN
      if (cmd === "hangman") {
        return reply(`🪢 *Hangman!* 👤\n\n🪢 Word: _ _ _ _ _\n💡 Use \`.game hangman A\` to guess letter\n> Hangman full version coming - for now play RPS / Slots / Guess`);
      }

      // 14. TICTACTOE
      if (cmd === "tictactoe" || cmd === "ttt") {
        const board = ['1','2','3','4','5','6','7','8','9'];
        return reply(`❌⭕ *TicTacToe!* 👤\n\n${board.slice(0,3).join(' | ')}\n---------\n${board.slice(3,6).join(' | ')}\n---------\n${board.slice(6,9).join(' | ')}\n\n💡 Use \`.game ttt <1-9>\` to play\n> Full board game coming - play RPS for now`);
      }

      // 15. BLACKJACK
      if (cmd === "blackjack" || cmd === "bj") {
        const c1 = Math.floor(Math.random()*10)+2, c2 = Math.floor(Math.random()*10)+2;
        const total = c1+c2;
        if (total===21) { addScore(30, true); return reply(`🃏 *BLACKJACK! +30* 👤\n\n🃏 Cards: ${c1} + ${c2} = ${total}\n🎉 BLACKJACK!\n🏆 Score: ${user.score}`); }
        if (total>21) return reply(`🃏 *BUST!* 👤\n\n🃏 Cards: ${c1} + ${c2} = ${total}\n😂 Bust!`);
        return reply(`🃏 *Blackjack!* 👤\n\n🃏 Cards: ${c1} + ${c2} = ${total}\n${total>=17?'🛑 Stand':'👉 Hit - play again!'}\n🏆 Score: ${user.score}`);
      }

      // 16. ROULETTE
      if (cmd === "roulette") {
        const color = rest.toLowerCase();
        if (!["red","black"].includes(color)) return reply("❌ Usage: `.game roulette red` or `black`");
        const winColor = rand(['red','black']);
        if (color===winColor) { addScore(20, true); return reply(`🎡 *ROULETTE WIN! +20* 👤\n\n🎡 Ball landed: ${winColor}\n🎉 You picked: ${color}\n🏆 Score: ${user.score}`); }
        addScore(-10, false); return reply(`🎡 *ROULETTE LOSE! -10* 👤\n\n🎡 Ball landed: ${winColor}\n😂 You picked: ${color}\n🏆 Score: ${user.score}`);
      }

      // 17. LOTTERY
      if (cmd === "lottery") {
        const num = Math.floor(Math.random()*100)+1;
        const guess = parseInt(rest);
        if (!guess) return reply(`🎟️ *Lottery!* 👤\n\n🎟️ Pick 1-100: \`.game lottery 42\`\n🏆 Score: ${user.score}`);
        if (guess===num) { addScore(100, true); return reply(`🎉 *LOTTERY JACKPOT! +100* 👤\n\n🎟️ Number was: ${num}\n🏆 Score: ${user.score}`); }
        return reply(`😂 *Lottery Lose!* 👤\n\n🎟️ Your: ${guess} | Winning: ${num}\n🏆 Score: ${user.score}`);
      }

      // 18. QUIZ
      if (cmd === "quiz") {
        const quizzes = [
          { q: 'What is capital of Nigeria?', a: 'Abuja', opts: ['Lagos','Abuja','Kano','Ibadan'] },
          { q: 'What is 5 + 7?', a: '12', opts: ['10','11','12','13'] },
          { q: 'Who sang "Calm Down"?', a: 'Rema', opts: ['Burna','Rema','Wizkid','Davido'] }
        ];
        const quiz = rand(quizzes);
        return reply(`🧠 *QUIZ!* 👤\n\n❓ ${quiz.q}\n\n${quiz.opts.map((o,i)=>`${String.fromCharCode(65+i)}. ${o}`).join('\n')}\n\n💡 Answer: ${quiz.a} (check yourself!)\n🏆 Score: ${user.score}`);
      }

      // 19. MEMORY
      if (cmd === "memory") {
        const seq = Array.from({length:4},()=>Math.floor(Math.random()*9)+1).join(' ');
        return reply(`🧠 *MEMORY!* 👤\n\n🧠 *Remember:* ${seq}\n⏳ You have 10 sec...\n💡 Reply \`.game memoryans ${seq.replace(/ /g,'')}\` to test`);
      }

      // 20. SCORE
      if (cmd === "score") {
        return reply(`🏆 *YOUR SCORE!* 👤\n\n👤 *User:* ${tag}\n🏆 *Score:* ${user.score}\n✅ *Wins:* ${user.wins}\n❌ *Losses:* ${user.losses}\n\n> *BANKAI Game* 👤`);
      }

      // Extra: answer handlers
      if (cmd === "mathans") {
        const correct = games.get(sender+'_math');
        if (parseInt(rest)===correct) { addScore(15, true); return reply(`✅ *Correct! +15* 👤\n\n🏆 Score: ${user.score}`); }
        return reply(`❌ *Wrong!* 👤\n\nCorrect was: ${correct}\n🏆 Score: ${user.score}`);
      }
      if (cmd === "wordans") {
        const correct = games.get(sender+'_word');
        if (rest.toUpperCase()===correct) { addScore(15, true); return reply(`✅ *Correct! +15* 👤\n\n🏆 Score: ${user.score}`); }
        return reply(`❌ *Wrong!* 👤\n\nCorrect was: ${correct}\n🏆 Score: ${user.score}`);
      }

      return reply(`❌ Unknown game: ${cmd}\nType \`.game\` to see all 20`);
    } catch (e) {
      return reply(`❌ *Game Failed!* 👤\n\n> ${e.message.slice(0,100)}`);
    }
  }
};
