// Play with Friends: lists the games that have online two-player play, and joins by code.
// The first letter of a room code says which game it is (see GCH in kids_net.js; keep both in step).
(function () {
  'use strict';
  const GAMES = [
    { key: 'ludo', n: 'Ludo', e: '🎲', b: 6, c: 'L' },
    { key: 'tictactoe', n: 'Tic-tac-toe', e: '❌', b: 2, c: 'T' },
    { key: 'connect4', n: 'Connect 4', e: '🔴', b: 3, c: 'C' },
    { key: 'checkers', n: 'Checkers', e: '⚪', b: 6, c: 'K' },
    { key: 'chess', n: 'Chess', e: '♟️', b: 6, c: 'H' },
    { key: 'snakes', n: 'Snakes and Ladders', e: '🐍', b: 6, c: 'S' },
    { key: 'dominoes', n: 'Dominoes', e: '🁣', b: 6, c: 'D' },
    { key: 'backgammon', n: 'Backgammon', e: '🎯', b: 6, c: 'B' },
    { key: 'hex', n: 'Hex', e: '⬢', b: 6, c: 'X' },
    { key: 'foxgeese', n: 'Fox and Geese', e: '🦊', b: 6, c: 'F' },
    { key: 'othello', n: 'Othello', e: '⚫', b: 5, c: 'U' },
    { key: 'battleship', n: 'Battleship', e: '🚢', b: 6, c: 'W' },
    { key: 'mancala', n: 'Mancala', e: '🥜', b: 6, c: 'M' }
  ];
  const fg = document.getElementById('fg');
  GAMES.forEach(g => {
    const a = document.createElement('a'); a.href = 'kids.html#play=' + g.b + '|' + encodeURIComponent(g.n);
    const s = document.createElement('span'); s.textContent = g.e; a.appendChild(s); a.appendChild(document.createTextNode(g.n)); fg.appendChild(a);
  });
  const inp = document.getElementById('jc'), msg = document.getElementById('jm');
  function join() {
    const s = String(inp.value).toUpperCase().replace(/[\s\-_.]/g, '');
    msg.textContent = '';
    if (!s) { msg.textContent = 'Type the code your friend sent you.'; return; }
    if (!/^[A-HJ-NP-Z2-9]{4}$/.test(s)) { msg.textContent = 'A code has 4 letters and numbers, like K7M2 (no O, I, 0 or 1). Check it with your friend.'; return; }
    if (s[0] === 'Z') { location.href = 'kids.html#room=' + s; return; }
    if (s[0] === 'Q' || s[0] === 'N' || s[0] === 'P') { location.href = 'kids.html#party=' + s; return; }
    const g = GAMES.find(x => x.c === s[0]);
    if (!g) { msg.textContent = 'That code is not one we know. Ask your friend to send it again, or open their link.'; return; }
    location.href = 'kids.html#join=' + s + '&g=' + g.key;
  }
  document.getElementById('jg').onclick = join;
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); join(); } });
})();
