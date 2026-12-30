// Merges the extra game text (parts a to d), adds Hangman, and holds the per-age differences for games that appear in several age lists.
// Lookup: "Name@band" first, then "Name". Entry: s skills, t strategy tips, l ways to play better, f FAQ, p parents sentence.
const X = Object.assign({}, require('./gen-game-extra-a.js'), require('./gen-game-extra-b.js'), require('./gen-game-extra-c.js'), require('./gen-game-extra-d.js'), require('./gen-game-extra-e.js'));

Object.assign(X, require('./gen-game-new.js').X);
for (let i = 1; i <= 5; i++) { try { Object.assign(X, require('./gen-game-n' + i + '.js').X); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; } }

X['Hangman@2'] = { s: ['Spelling short picture words', 'Using the picture as a clue', 'Thinking about which letters come up often'],
  t: ['Look at the picture first. It is a big clue to the word.', 'Try vowels such as A, E and O early, because most words have at least one.', 'Count the underscores. The number of letters rules out lots of words.', 'You have 6 hearts, so a wrong guess is not a disaster. Use each one to learn something.', 'You can tap the letters or type them on a keyboard, whichever is quicker.'],
  l: ['Say the picture word out loud and sound it out before picking a letter.', 'Try to solve each word without losing a single heart.', 'Cover the picture with your hand and see if you can still guess the word from the letters alone.'],
  f: [['How many wrong guesses can I make?', 'Six. You start with six hearts and lose one for each wrong letter.'], ['What happens if I run out of hearts?', 'The game shows the word and moves on to a new one, so you can have another go straight away.'], ['Do the pictures match the word?', 'Yes. Each word comes with an emoji picture of the thing it names, such as a cat, a fish or a tree.']],
  p: 'Hangman for ages 6 to 8 builds spelling and letter-sound skills, and the picture clue means young readers can always make progress.' };
X['Hangman@3'] = { s: ['Spelling longer words', 'Using a category as a clue', 'Reasoning from the letters already found'],
  t: ['Read the category (such as Animal, Food or Place). It narrows the word a lot.', 'Start with common vowels, then common consonants like R, S, T and N.', 'Long words often end in patterns such as -ING or -ER, so look at the end of the word shape.', 'Each wrong letter costs one of 6 mistakes, so avoid rare letters until the word is half revealed.', 'After each correct letter, think of words that fit the pattern before guessing again.'],
  l: ['Try to guess the word before you have used more than two wrong letters.', 'Before you start, name three words in the category and see if any fits.', 'Challenge a friend to see who can solve the most words in a row without using all 6 mistakes.'],
  f: [['What does the category tell me?', 'It tells you what kind of word it is, for example an animal, a food or a place. Use it to guess which words could fit.'], ['How many mistakes can I make?', 'Six. After the sixth wrong letter the game shows the word and starts a new one.'], ['Can I use my keyboard?', 'Yes. You can tap the on-screen letters or press letter keys on a keyboard.']],
  p: 'Hangman for ages 9 to 12 stretches vocabulary and spelling, and the category clue teaches children to use context to reason their way to a word.' };

// Real differences between the age lists, read from the game code. Key: name, then band.
const BANDINFO = {
 'Colours': { 0: 'The ages 0 to 2 version has no questions: tap a colour blob and hear its name.', 1: 'The ages 3 to 5 version asks you to tap a named colour, and a wrong tap gives a hint.' },
 'Colouring': { 0: 'The ages 0 to 2 entry offers only the first 3 pictures, to keep choices simple.', 1: 'The ages 3 to 5 entry cycles through the whole set of pictures.' },
 'Memory': { 1: 'The ages 3 to 5 board has 3 pairs (6 cards) and can be played with keys 1 to 6.', 2: 'The ages 6 to 8 board has 6 pairs (12 cards) and counts your moves.' },
 'Match 3': { 1: 'Ages 3 to 5: a 5 by 5 board, 4 colours, and a target score of 150.', 2: 'Ages 6 to 8: a 6 by 6 board, 4 colours, and a target score of 250.', 3: 'Ages 9 to 12: a 7 by 7 board, 5 colours, and a target score of 400.', 4: 'Ages 13 to 14: a 7 by 7 board, 5 colours, and a target score of 600.', 5: 'Ages 15 and up: an 8 by 8 board, 6 colours, and a target score of 900.' },
 'Jigsaw': { 1: 'The ages 3 to 5 puzzle uses a 2 by 2 or 3 by 2 grid of pieces.', 2: 'The ages 6 to 8 puzzle uses a 3 by 3 grid of pieces.', 3: 'The ages 9 to 12 puzzle uses a 4 by 4 grid of pieces.' },
 'Spot the difference': { 1: 'The ages 3 to 5 version hides 3 differences among 12 cells.', 2: 'The ages 6 to 8 version hides 5 differences among 16 cells.' },
 'Hangman': { 2: 'The ages 6 to 8 version uses short words with a picture clue and gives you 6 hearts.', 3: 'The ages 9 to 12 version uses longer words from a category (animal, food, place and more) and allows 6 mistakes.' },
 'Flappy': { 2: 'Ages 6 to 8: the widest gaps and the slowest speed (gap 195, speed 90 in game units).', 3: 'Ages 9 to 12: a narrower gap and faster speed (gap 170, speed 110).', 4: 'Ages 13 to 14: a tighter gap and faster again (gap 150, speed 130).', 5: 'Ages 15 and up: the tightest gap and fastest speed (gap 130, speed 150).' },
 'Breakout': { 2: 'Ages 6 to 8: a wide bat (96), 3 rows of bricks and a slow ball (200).', 3: 'Ages 9 to 12: a bat of 76, 4 rows of bricks and ball speed 260.', 4: 'Ages 13 to 14: a bat of 64, 5 rows of bricks and ball speed 300.', 5: 'Ages 15 and up: a small bat (54), 6 rows of bricks and ball speed 330.' },
 'Pong': { 2: 'Ages 6 to 8: the computer paddle is slow (speed 75) and often aims badly, and your bat is wide (88).', 3: 'Ages 9 to 12: a quicker computer paddle (speed 140) with smaller aiming errors, and a bat of 72.', 4: 'Ages 13 to 14: a fast computer paddle (speed 215) that rarely misses its aim, and a bat of 62.' },
 'Dino runner': { 2: 'Ages 6 to 8: the slowest running speed (165) and cactus obstacles only.', 3: 'Ages 9 to 12: faster (speed 230) and flying birds join the cacti.', 4: 'Ages 13 to 14: the fastest (speed 290), with cacti and birds.' },
 'Cricket': { 2: 'Ages 6 to 8: the widest perfect-timing window, a slow ball, 4 wickets and a target of 8 to 12 runs.', 3: 'Ages 9 to 12: a narrower timing window, a faster ball, 3 wickets and a target of 13 to 18.', 4: 'Ages 13 to 14: a tighter window, a faster ball, 3 wickets and a target of 18 to 24.', 5: 'Ages 15 and up: the tightest window and fastest ball, 3 wickets and a target of 23 to 30.' },
 'Tetris': { 3: 'Ages 9 to 12: pieces start falling slowly (about 0.85 seconds per step).', 4: 'Ages 13 to 14: pieces start faster (about 0.65 seconds per step).', 5: 'Ages 15 and up: pieces start fastest (about 0.5 seconds per step).' },
 'Flags quiz': { 3: 'Ages 9 to 12: the first 36 flags, asking which flag or which country.', 4: 'Ages 13 to 14: the first 56 flags, with capital city questions.', 5: 'Ages 15 and up: the flags from the 21st onward, with capital questions asked in both directions.' },
 'Maze chase': { 3: 'Ages 9 to 12: 2 ghosts, moving slowly and chasing you only some of the time.', 4: 'Ages 13 to 14: 3 ghosts, faster, and chasing you about half the time.', 5: 'Ages 15 and up: 3 fast ghosts that chase you most of the time.' },
 'Rock paper scissors': { 2: 'The ages 6 to 8 entry keeps its own stars and stickers.', 3: 'The ages 9 to 12 entry keeps its own stars and stickers.' },
 'Code breaker': { 3: 'The ages 9 to 12 entry is a different game from the ages 13 to 14 one.', 4: 'The ages 13 to 14 entry is a different game from the ages 9 to 12 one.' }
};
module.exports = { X, BANDINFO, get: (name, band) => X[name + '@' + band] || X[name] };
