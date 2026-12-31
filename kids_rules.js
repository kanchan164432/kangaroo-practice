// "How to play" help for the harder games. Press the ❓ button at the top (it also pops up the first time a game is opened).
(function () {
  const R = [
    ['ludo', 'Roll the dice (Space). You need a 6 to bring a token out. Move a token the number you rolled, all the way round to your home. Land on an opponent to send them back to their yard (not on ★ squares). A 6 gives another turn. Get all 4 tokens home first to win. Tap a glowing token or press 1-4. Playing a friend online: tap Play a friend online, then Make a room. You get a code like KRT-482 and a link. Send either to your friend (ask a grown-up first). Your friend opens the link, or taps I have a code and types it. You are Red and your friend is Yellow, same rules. Tap Leave game any time. No sign-up, no chat, and the code stops working after about 3 hours.'],
    ['snakes', 'Roll the dice (Space) and your token walks forward. Climb up ladders. Slide down snakes. Land exactly on 100 to win. A 6 gives another turn.'],
    ['chess', 'Tap a piece, then tap a green dot to move it (a red ring shows a capture). Capture the other king (checkmate) to win. Pawns move forward, bishops diagonally, rooks in straight lines, knights jump in an L, the queen moves any way. You are white and move first.'],
    ['checkers', 'Move your pieces one square diagonally forward. Jump over an enemy piece to capture it (you must capture if you can). Reach the far end to become a king that moves both ways. Capture or block all enemy pieces to win.'],
    ['gomoku', 'Take turns placing stones. Get 5 in a row (up, across or diagonal) before the computer does. Block its lines too!'],
    ['mancala', 'Pick one of your pits. Its stones are dropped one by one around the board. If the last stone lands in your big store, you go again. If it lands in an empty pit of yours, you capture the stones opposite. Most stones in your store at the end wins.'],
    ['battleship', 'Hide your ships, then take turns firing at squares on the enemy grid. A hit means a ship part is there. Sink all enemy ships before they sink yours.'],
    ['dots', 'Take turns joining two dots with a line. Close a box to win it and go again. The player with the most boxes wins.'],
    ['morris', 'First place your 9 pieces. Make a row of 3 (a mill) to remove an enemy piece. Then slide pieces along the lines. Reduce the enemy to 2 pieces, or block them, to win.'],
    ['connect', 'Take turns dropping a disc in a column (keys 1-7). Get 4 in a row, across, up or diagonal, to win.'],
    ['ultimate', 'Each small board is a tic-tac-toe game. Where you play inside a small board decides which board the other player must play in next. Win 3 small boards in a row to win.'],
    ['domino', 'Match the number on the end of the line with one of your tiles. No match? Draw from the pile. Be first to use all your tiles to win.'],
    ['backgammon', 'Roll two dice and move your checkers around the board by those numbers, towards home. Hit a single enemy checker to send it to the bar. Bring all your checkers home first, then bear them off, to win.'],
    ['hex', 'Take turns placing a stone on any empty hexagon. Join your two sides with an unbroken chain of your stones. The computer tries to join its sides, so block it!'],
    ['fox', 'The fox jumps over geese to capture them. The geese move forward or sideways and try to trap the fox so it cannot move. Pick your side, then tap a piece and a glowing spot.'],
    ['othello', 'Place a disc so that it traps enemy discs in a straight line between your discs. They flip to your colour. The player with the most discs at the end wins.'],
    ['sudoku', 'Fill every row, every column and every box with each number once (no repeats). Click a square and type a number (arrow keys move). Red means a clash.'],
    ['futoshiki', 'Put 1 to N in every row and column once. The < > signs show which of two neighbours is bigger.'],
    ['cryptarithm', 'Each letter is a different digit. Make the sum true (no number starts with zero). Press a letter, then a digit. Use Hint if you are stuck.'],
    ['rush hour', 'Slide the cars forwards or backwards (not sideways) to make a path. Get the red car out of the exit on the right. Press a car letter, then an arrow.'],
    ['15 puzzle', 'Slide the numbered tiles into the empty gap until they are in order 1, 2, 3... Click a tile or press an arrow key.'],
    ['knights', 'Knights always tell the truth. Knaves always lie. Read what each person says and work out who is who.'],
    ['nim', 'Take turns taking stones from ONE pile (as many as you like). Whoever takes the last stone wins. Press H for a hint.'],
    ['water jugs', 'Fill, empty or pour water between the two jugs (keys 1-6) until one jug has exactly the target amount.'],
    ['tower of hanoi', 'Move all the discs to the last peg. Move one disc at a time. A bigger disc can never sit on a smaller one.'],
    ['minesweeper', 'Numbers show how many mines touch a square. Open all safe squares without hitting a mine. Press F or the flag button to mark a mine.'],
    ['2048', 'Slide the tiles with the arrow keys. Equal numbers merge and add up. Make a 512 tile!'],
    ['make 24', 'Use all four numbers once each with + - × ÷ and brackets to make exactly 24.'],
    ['lights out', 'Pressing a light flips it and its 4 neighbours. Turn every light off.'],
    ['nonogram', 'The numbers tell how many filled squares are in each row and column, in order. Fill squares (Space) or cross them out (X) to reveal the picture.'],
    ['box pusher', 'Push every box onto a goal spot. You can only push, never pull. Press U to undo and R to restart.'],
    ['word guess', 'Guess the secret word in 6 tries (Easy 3 letters, Medium 4, Hard 5 to 7). Green = right letter, right place. Yellow = right letter, wrong place. Grey = not in the word.'],
    ['code breaker', 'Crack the secret colour code. Black peg = right colour in the right place. White peg = right colour, wrong place.'],
    ['secret code', 'Each letter has been moved along the alphabet by the shift number. Move them back to read the message.'],
    ['mastermind', 'Crack the secret colour code. Black peg = right colour in the right place. White peg = right colour, wrong place.'],
    ['obby', 'Run with Left and Right, jump with Up or Space. Avoid lava and gaps, collect coins and reach the flag.'],
    ['moon lander', 'Hold Up or Space to fire the engine. Steer with Left and Right. Land gently on the pad: slowly, and without tilting sideways. Watch your fuel!'],
    ['orbit', 'Pick an angle and power with the arrow keys, then press Enter to launch. Try to hit the target planet.'],
    ['space dodge', 'Steer with the left and right arrows. Dodge asteroids, grab stars, and you have 3 lives. Survive 30 seconds to win.'],
    ['rocket math', 'Answer each sum correctly to fuel the rocket. 8 right answers reach the Moon!'],
    ['snake', 'Steer the snake with the arrow keys to eat apples. Do not bump into yourself. Eat 8 apples to win.'],
    ['hangman', 'Guess the secret word letter by letter. Too many wrong guesses and the game is over.'],
    ['tic-tac', 'Take turns placing X or O. Get 3 in a row to win. Tap a box or press 1-9.'],
    ['colour memory', 'Watch the colours light up, then repeat the same order. Press 1-4 or tap the pads.'],
    ['flood', 'Press a colour to flood from the top-left corner. Fill the whole board with one colour before you run out of moves.'],
    ['maze', 'Move to the flag with the arrow keys. Walls block you.'],
    ['slide puzzle', 'Slide the tiles into number order using the empty space.'],
    ['whack', 'Hit the moles as they pop up! Click them or press the number keys (like a phone keypad).'],
    ['typing', 'Type each word as fast as you can. The timer starts when you type your first letter.'],
    ['peg puzzle', 'Jump one peg over a neighbour into an empty hole. The jumped peg is removed. Leave just one peg to win.'],
    ['kakurasu', 'Tap squares to place marks. A mark counts its column number across and its row number down. Make every row and column add up to its clue.'],
    ['sokoban', 'Push every box onto a target spot with the arrow keys. You can push but never pull, so do not trap a box in a corner. Z undoes a move.'],
    ['shape maths', 'Work out the area or perimeter of the shape shown and pick the right answer.'],
    ['rhyme', 'Pick the word that rhymes with the one shown.'],
    ['memory', 'Flip two cards at a time to find matching pairs. Match them all to win.'],
    ['roller coaster', 'Pick the riders, then press GO and enjoy the ride. Fill the cars to win.'],
    ['rocket', 'Tap or press Space to blast the rocket up. Collect stars and reach the Moon.'],
    ['match 3', 'Swap two touching gems to make 3 or more in a row and score points. Tap one gem then its neighbour, or swipe it. Keys: arrows to move, Enter to pick, then an arrow to swap.'],
    ['solitaire', 'Move cards onto a card one higher in the other colour, and build each suit from Ace up to King on the top piles. Tap a card then where it goes, tap it again to send it up, press the stock to draw. Keys: arrows + Enter, D draw, U undo.'],
    ['jigsaw', 'Swap the pieces until the picture is whole again. Tap two pieces to swap them, or drag one onto another. Keys: arrows + Enter.'],
    ['tetris', 'Clear 10 lines to win. Tap the board to turn the block, swipe sideways to move and swipe down to drop it. On a keyboard use the arrows, Up to turn and Space to drop.'],
    ['flappy', 'Tap the screen to flap and fly through the gaps in the pipes. Do not touch them or the ground. On a keyboard press Space or Up. Reach 10 to win.'],
    ['breakout', 'Slide the bat with your finger or mouse (or Left and Right keys) to bounce the ball and smash every brick. Tap or press Space to launch. You have 3 lives.'],
    ['pong', 'Drag your finger or mouse (or use Left and Right keys) to move your bat and bounce the ball past the computer. First to 5 points wins.'],
    ['dino', 'Tap the screen or the Jump button (or press Space or Up) to jump over the cacti. Hold Duck (or press Down) to slip under birds. Pass 15 obstacles to win.'],
    ['spot the difference', 'Find the things that are different between the two pictures and tap them. Tap a picture, or press Tab and Enter.'],
    ['colouring', 'Tap a colour, then tap a part of the picture to paint it. Keys 1 to 9 and 0 pick colours, N is the next picture, C clears.'],
    ['flags quiz', 'Read the question and tap the right answer. You can also press the keys 1 to 4.'],
    ['rock paper', 'Tap rock, paper or scissors, or press R, P or S, and be first to win 3 rounds. Rock beats scissors, scissors beat paper, paper beats rock.'],
    ['maze chase', 'Eat every dot and keep away from the ghosts. You have 3 lives. Swipe on the maze or tap the arrow buttons, or use the arrow keys or W A S D.'],
    ['carrom', 'Slide the striker along your line, then drag back from it like a slingshot and let go. Or use the arrow keys to aim and press Space twice for power and shoot. Pocket all 9 white coins before the computer, cover the queen with your next pocket, and do not pocket the striker.'],
    ['cricket', 'Tap the pitch or the HIT button (or press Space) when the ball is inside the glowing ring. Perfect timing scores 6. You have 12 balls to chase the target.'],
    ['sprint', 'Answer as many sums as you can in 60 seconds.'],
    ['gravity flip', 'Choose a gravity direction (arrow buttons, arrow keys, or swipe the board). The ball slides until a wall stops it. Roll over the green star to finish. Black holes swallow the ball, so that move is undone. Use Undo or the Hint button. Fewer moves earn more stars.'],
    ['slingshot', 'Set the angle and power with the sliders (or drag on the board from the probe), then press Launch. Planets pull the probe towards them, so bend your shot round them and hit the red target. Do not touch a planet. Fewer shots earn more stars.'],
    ['drop and bounce', 'Pick a tool (ramp, bumper or fan), then tap the board to place it. Tap a placed item to pick it up again. Press Release and the ball falls. Steer it into the green goal. You only have the items shown on the buttons.'],
    ['gravity runner', 'Tap the board, press FLIP, or press Space to swap gravity between the floor and the ceiling. Stay on the side with no spike or block. You get faster as you go. Your best distance is saved.'],
    ['tower balance', 'Drag or use the arrows to move the falling piece, tap or press the rotate button to turn it, and Drop to send it down fast. Build as high as you can. If the weight of the pieces is not over what supports them, the tower topples. Your best height is saved.']
  ];
  const seen = JSON.parse(localStorage.getItem('kids.helpseen') || '{}');
  const find = g => { g = (g || '').toLowerCase(); const hit = R.find(r => new RegExp('\\b' + r[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(g)); return hit ? hit[1] : null; };
  window.gameHelp = find;
  const hb = document.createElement('button'); hb.id = 'hp'; hb.title = 'How to play'; hb.setAttribute('aria-label', 'How to play'); hb.textContent = '❓'; $('#nm').before(hb);
  const st = document.createElement('style'); st.textContent = '#hp-box{position:fixed;inset:0;background:#0007;display:flex;align-items:center;justify-content:center;z-index:60;padding:12px}#hp-box>div{background:#fff;border-radius:20px;padding:20px;max-width:460px;width:100%;font-size:clamp(17px,4.5vw,22px);line-height:1.4}#hp-box button{font:inherit;border:0;border-radius:14px;padding:10px 24px;margin-top:12px;background:#5f7dff;color:#fff;cursor:pointer}';
  document.head.appendChild(st);
  function show(auto) { const g = window.curGame || '', t = find(g); if (!t) { if (auto) return; }
    const bx = document.createElement('div'); bx.id = 'hp-box'; const safe = s => s.replace(/[<>&]/g, '');
    bx.innerHTML = `<div role="dialog" aria-label="How to play"><b>❓ How to play${g ? ': ' + safe(g) : ''}</b><p>${t ? safe(t) : 'Pick a game first, then press this button for the rules. Most games say what to do at the top of the screen.'}</p><button id="hp-ok">Got it!</button></div>`;
    document.body.appendChild(bx); const close = () => { bx.remove(); }; $('#hp-ok').onclick = close; bx.onclick = e => { if (e.target === bx) close(); }; $('#hp-ok').focus();
    bx.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') close(); }, true); }
  hb.onclick = () => { if (!$('#hp-box')) show(false); };
  $('#home').addEventListener('click', () => { const x = $('#hp-box'); if (x) x.remove(); });
  app.addEventListener('click', e => { const b = e.target.closest('.big'); if (!b || band === null) return; const old = $('#hp-box'); if (old) old.remove(); setTimeout(() => { const g = window.curGame; if (g && !seen[g] && find(g) && !$('#hp-box')) { seen[g] = 1; localStorage.setItem('kids.helpseen', JSON.stringify(seen)); show(true); } }, 80); });
})();
