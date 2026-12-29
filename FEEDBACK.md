# Switching on game feedback

The 💬 button is built but hidden until a key is set in `config.js` (`feedbackKey`).

A static site has no server of its own, so feedback needs one tiny free helper. Simplest: **Web3Forms** (free, no code). Each message arrives as an email in your inbox, and Claude can read it there and fix the game.

1. Go to web3forms.com, enter your email, and get an **access key** (it is safe to be public; it can only send to your inbox).
2. Send me the key. I put it in `config.js` as `feedbackKey: '...'` and push.
3. Test: send a feedback from the site and look for the email "Fun Zone feedback: <game>".

Each message says which game, what type of problem, the text, and the screen size/browser. People are asked not to write personal details.

Preview before it is on: open `kids.html?feedback` (nothing is sent in preview).
