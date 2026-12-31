// Category hub pages (games/free-*-games.html and friends) plus the trust page how-we-make-games.html and offline.html.
// Called from gen-game-pages.js (same run). Nothing is invented here: every game, emoji, age and one-line description comes from the
// same data the game pages use (the Fun Zone menus and gen-arcade-data.js). Usage from gen-game-pages.js: require('./gen-hub-pages.js').
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// names of games that have online two-player play (kept in step with GAMES in friends.js)
const ONLINE = ['Ludo', 'Tic-tac-toe', 'Connect 4', 'Checkers', 'Chess', 'Snakes and Ladders', 'Dominoes', 'Backgammon', 'Hex', 'Fox and Geese', 'Othello', 'Battleship', 'Mancala', 'Twenty-Eight', 'Twenty-Nine'];
const T = (...t) => g => !g.arc && t.includes(g.type);
const N = (...n) => g => n.includes(g.name);

// pick(g) gets {name, type, band, arc} where band is 0..6 for Fun Zone games and arc is true for Brain Arcade games (type = its tab name)
const HUBS = [
  { slug: 'free-puzzle-games', emoji: '🧩', h1: 'Free puzzle games', title: 'Free Puzzle Games for All Ages | Kangaroo Corner',
    desc: 'Free online puzzle and logic games for every age, from jigsaws for age 3 to Sudoku for adults. No ads, no sign-up. Rules and tips on every page.',
    pick: g => g.arc ? g.type === 'Puzzle' : ['puzzle', 'logic'].includes(g.type),
    intro: ['Puzzles are the games where nothing is chasing you. You look at the board, think, try something and see whether it worked. This page gathers {n} puzzle and logic games from the Fun Zone, from jigsaws and spot the difference for young children to Sudoku and sliding-car puzzles for older players.',
      'Every game has its own page that explains the rules in plain words, so a grown-up can read it first and then sit alongside. Several puzzles come in more than one level or size, so a game that feels too easy today can be revisited later. The games run in the browser, have no adverts and do not ask for an account. Use the age shown beside each game to choose a starting point, then move up when it feels comfortable.'],
    faq: [['Which puzzle should a first-time player try?', 'Pick by the age shown on each card. Jigsaw, Spot the difference and Match 3 are listed from ages 3 to 5, Sudoku 4x4 is a gentle first number puzzle at ages 9 to 12, and the full 9x9 Sudoku is listed for ages 15 and up.'],
      ['Does a puzzle need an account to remember my progress?', 'No. There is no account. Stars and best results are saved in your own browser on the device you play on, so they do not move to another phone or computer, and clearing the browser data removes them.'],
      ['What can a child do when a puzzle feels too hard?', 'Every Fun Zone game page has tips and a strategy guide. If a puzzle still feels too hard, open the collection for a younger age group and come back to it later.']],
    rel: ['sudoku-and-logic-games', 'block-puzzle-games', 'free-memory-games', 'games-like-solitaire', 'free-games-for-kids-9-12'] },

  { slug: 'free-card-games', emoji: '🃏', h1: 'Free card games', title: 'Free Card Games to Play Online | Kangaroo Corner',
    desc: 'Free online card games: Solitaire, Spider, Free Cells, rummy-style and trick-taking games. No ads, no sign-up, nothing to buy. Rules on every page.',
    pick: N('Solitaire', 'Spider Solitaire', 'Free Cells', 'Pair Solitaire', 'Colour Cards', 'Trick Takers', 'Rummy Run'),
    intro: ['Card games are some of the oldest games people still play, and they need no equipment beyond a deck. Here the cards are dealt on screen, so there is nothing to shuffle, lose or tidy up afterwards. This collection has {n} games, from patience games you play alone to a trick-taking game and a rummy-style game.',
      'Each game page lists the rules step by step, which is useful when you are learning a game that you have only watched other people play. Patience games such as Solitaire, Spider Solitaire and Free Cells are quiet and suit a single player. Because the games live in the browser they work on a phone, tablet or computer, with no download, no adverts and no account. Your results stay on the device you use. If you are a parent, you can read a page first and explain the first couple of moves before handing the screen over.'],
    faq: [['Do I need a real deck or other people to play these card games?', 'No. Every game deals the cards on screen. Solitaire, Spider Solitaire and Free Cells are patience games for one player, and Trick Takers is described as winning tricks against three other players.'],
      ['Which card game is the easiest first step for a child?', 'Colour Cards asks players to match colours and symbols, which is the simplest idea in this collection. Pair Solitaire only asks whether the next card is one higher or one lower. Both are listed as suitable for any age.'],
      ['Is any real money or betting involved in these card games?', 'No. There are no stakes, no real money and nothing to buy in any game on this site. The games only keep score or tell you when you have finished.']],
    rel: ['games-like-solitaire', 'free-board-games', 'two-player-games', 'free-puzzle-games', 'free-games-for-teens-and-adults'] },

  { slug: 'free-board-games', emoji: '🎲', h1: 'Free board games', title: 'Free Online Board Games for Families | Kangaroo Corner',
    desc: 'Free online board games: Ludo, Chess, Checkers, Snakes and Ladders, Mancala and more. Play the computer or a friend. No ads, no sign-up.',
    pick: g => g.arc ? g.type === 'Board' : g.type === 'board',
    intro: ['Board games are an easy way for a child and a grown-up to play on equal terms, because luck and thinking both matter. This page lists {n} board and table games from the Fun Zone, from tic-tac-toe and rock paper scissors for early readers to chess, backgammon and carrom.',
      'Most of them can be played against the computer, and a number of them can be played against a friend on another device with a short code. Friend play has no sign-up and no chat; only the moves travel between the two screens. Each game page explains the rules and a little of the game history, plus tips for beginners. Everything runs in the browser with no adverts, and your wins and stars are stored only on your own device. Pick a game below, read its page, and then press Play now.'],
    faq: [['Can I play these board games with a friend who lives somewhere else?', 'Some of them can. Games such as Ludo, Chess, Checkers, Connect 4 and Mancala have online two-player play: one player shares a short 4-letter code and the other types it in. The two-player page lists every game that supports this.'],
      ['What is a good first board game for a young child?', 'Tic-tac-toe and rock paper scissors are in the 6 to 8 list and need almost no reading. Snakes and Ladders and Ludo are listed for all ages and are mostly about luck, so a child and an adult have a fair game together.'],
      ['Do the board games keep my scores anywhere online?', 'Wins and stars are kept in your own browser. A public leaderboard is only used if a player chooses a nickname and opts in after a win, and the privacy page explains exactly what is stored.']],
    rel: ['two-player-games', 'free-card-games', 'sudoku-and-logic-games', 'free-games-for-kids-6-8', 'free-games-for-teens-and-adults'] },

  { slug: 'free-word-games', emoji: '🔤', h1: 'Free word games', title: 'Free Word and Spelling Games Online | Kangaroo Corner',
    desc: 'Free word games and spelling games: Hangman, Word Search, crosswords, word scrambles and typing races. No ads, no sign-up. For ages 6 and up.',
    pick: g => g.arc ? g.type === 'Language' : g.type === 'words',
    intro: ['Word games are a friendly way to practise spelling, because the child is busy solving something rather than being tested. This page gathers {n} of them, from filling in a missing letter and matching rhymes to word searches, a small crossword and a typing race.',
      'Younger players start with the 6 to 8 games, which use short, familiar words. Older children and adults can move on to word scrambles, a five-letter guessing game and building words on a board. Each game page explains the rules and offers tips. The games work in a browser on a phone, tablet or computer, show no adverts and do not ask for a name or email address. Spelling help in the Brain Arcade and a Hindi letters game are included too, so it is not only English.'],
    faq: [['What age are the spelling games meant for?', 'The earliest word games, such as Spell it, Missing letter and Rhyme match, are listed for ages 6 to 8. Word scramble and Mini Crossword are listed for ages 9 to 12, and Word guess is listed for ages 13 to 14.'],
      ['Are there word games for children who are still learning to read?', 'Letter games for pre-schoolers, like ABC, Find it! and Letter hunt, are in the ages 3 to 5 collection rather than here, because they teach letter shapes and sounds before spelling.'],
      ['Can adults enjoy these word puzzles too?', 'Yes. Word Tiles (building words on a board) and the five-letter Word guess are listed for older players, and every page includes a strategy section.']],
    rel: ['free-games-for-kids-6-8', 'free-games-for-kids-3-5', 'free-puzzle-games', 'free-memory-games', 'free-maths-games'] },

  { slug: 'free-maths-games', emoji: '🔢', h1: 'Free maths games', title: 'Free Maths Games for Kids and Teens | Kangaroo Corner',
    desc: 'Free online maths games from counting and clocks to times tables, fractions, algebra and probability. No ads, no sign-up. Tips for parents on every page.',
    pick: g => g.arc ? g.type === 'Maths' : g.type === 'maths',
    intro: ['Maths practice sticks better when it feels like play. This page lists {n} maths games from the Fun Zone and the Brain Arcade, arranged by the age shown on each card. Younger children can compare which group has more, read a clock or add up coins. Later games cover times tables, fractions, area and perimeter, and then algebra, primes and factors, probability and calculus.',
      'Each game page says which skill it builds, how to play, and includes a short note for parents about what to look for and how to help without giving the answer away. The games run in the browser with no adverts and no account, and your scores are stored on your own device. If you want printable practice instead of games, the worksheets section has that.'],
    faq: [['Which games help with times tables?', 'Times tables is a game for ages 6 to 8 for practising your tables. The Brain Arcade also has Maths Mastery, and Mental maths is a 60 second sprint for ages 9 to 12.'],
      ['Can these maths games replace homework or school practice?', 'They are meant as extra practice that feels like play, not a replacement for school. Each page describes the skill involved so a parent or teacher can match a game to what a child is learning.'],
      ['Is there maths for older teenagers?', 'Yes. Algebra, Primes and factors and Make 24 are listed for ages 13 to 14, and Probability, Calculus and trig, and Binary and logic are listed for ages 15 and up.']],
    rel: ['free-games-for-kids-6-8', 'free-games-for-kids-9-12', 'sudoku-and-logic-games', 'free-word-games', 'free-games-for-teens-and-adults'] },

  { slug: 'free-memory-games', emoji: '🧠', h1: 'Free memory games', title: 'Free Memory Games Online for Kids | Kangaroo Corner',
    desc: 'Free online memory games: card pairs, copy-the-lights, Mahjong tile matching and more. No ads, no sign-up. Simple rules and tips for every age.',
    pick: g => g.arc ? g.type === 'Memory' : (g.type === 'memory'),
    intro: ['Memory games ask you to hold a few things in your head and use them a moment later. That might be where a picture was hiding, the order of some coloured lights, or which tiles can be matched. This page lists {n} memory games, from simple pair-matching for young children to Mahjong-style tile matching for older players.',
      'Each game page explains the rules and gives tips for getting better, and a short note for parents about what the game asks of a child. The games run in the browser on a phone, tablet or computer, with no download. There are no adverts and no accounts, and your best results are stored only on your own device. Your best results are stored only on your own device. If a game feels too easy, try the next age group or play again and aim to finish with fewer moves.'],
    faq: [['At what age can a child start with memory games?', 'The simple pair-matching game Memory is listed for ages 3 to 5, and Colour memory, where you copy the lights, for ages 6 to 8. The Brain Arcade also has Memory and Simon.'],
      ['Do memory games really train memory?', 'We do not make big claims about that. They give regular, enjoyable practice at paying attention and recalling things, and each page has parent notes describing what the game asks of a child.'],
      ['What makes the tile matching game different from card pairs?', 'Mahjong Pairs, listed for ages 9 to 12, asks you to match tile pairs that are free to pick, so you plan ahead as well as remember. Card pairs only ask you to remember where each picture is.']],
    rel: ['free-puzzle-games', 'free-games-for-kids-3-5', 'free-word-games', 'games-like-solitaire', 'free-arcade-games'] },

  { slug: 'free-arcade-games', emoji: '🕹️', h1: 'Free arcade games', title: 'Free Arcade Games Online, No Ads | Kangaroo Corner',
    desc: 'Free arcade games in your browser: Snake, Pong, Breakout, Flappy, cricket, endless runners and more. No ads and no sign-up. Controls explained.',
    pick: g => g.arc ? g.type === 'Arcade' : g.type === 'arcade',
    intro: ['Arcade games are about reflexes and the urge to beat your last score. This page lists {n} of them from the Fun Zone and the Brain Arcade, including snake, paddle and brick games, endless runners and hoppers, a cricket game, a pool table and some quirky ones such as a gravity runner.',
      'Each game page has tips and a short note for parents. The games run in the browser on a phone, tablet or computer. There are no adverts, no accounts and no in-game purchases. Scores are saved in your own browser, and you can choose to share a win on a leaderboard with a nickname if you want to. The ages shown on each card are a starting guide, so a seven-year-old might enjoy something marked for older players with a grown-up nearby.'],
    faq: [['Do I need a keyboard to play these arcade games?', 'Not always. The games are meant to work with touch on a phone or tablet as well as with a mouse or keyboard, and the how-to-play section on each page explains the controls.'],
      ['Are the arcade games safe for young children?', 'The games have no adverts, no chat and no purchases, and each page has a parent note describing what the game asks of a child. Some games are fast, so playing together at first is a good idea.'],
      ['Which arcade games are best for ages 6 to 8?', 'Whack-a-mole, Snake, Slice It, Sky Hop, Lane Hop, Flappy, Pong, Breakout and Dino runner are all in the ages 6 to 8 list, and each page explains how to play.']],
    rel: ['games-like-tetris-and-2048', 'free-games-for-kids-6-8', 'free-games-for-kids-9-12', 'free-puzzle-games', 'free-games-for-teens-and-adults'] },

  { slug: 'free-games-for-kids-3-5', emoji: '🧸', h1: 'Free games for kids aged 3 to 5', title: 'Free Games for Kids Aged 3 to 5 | Kangaroo Corner',
    desc: 'Free online games for ages 3 to 5: letters, numbers, shapes, animals, colouring and simple puzzles with spoken help. No ads, no sign-up.',
    pick: g => !g.arc && g.band === 1,
    intro: ['Pre-schoolers learn through tapping, listening and trying things again. The {n} games on this page are the Fun Zone choices for ages 3 to 5: letters and numbers with spoken help, animals and their sounds, colours and shapes, drawing and colouring, a train and a piano, and a few easy puzzles.',
      'There are no adverts, and nobody has to sign up or type a name. A grown-up can open the game page first to see what it teaches, then sit with the child for the first minutes. Everything is saved only on the device in use. For even younger children, tap-and-watch games for ages 0 to 2 are listed on the all-games page. When your child is ready for more reading and counting, the collection for ages 6 to 8 is the next step.'],
    faq: [['Do these games need a child to be able to read?', 'No. The pre-school games use pictures, large buttons and spoken help, so children who cannot read yet can play. Letter and number games are there to help them learn the shapes.'],
      ['How long should a three-year-old play each day?', 'We do not set a limit, because that is a family decision. The parent note on each page says what the game asks of a child, so you can decide how much suits yours.'],
      ['Is it safe to let my pre-schooler use the site on my phone?', 'The Fun Zone has no adverts, no chat and no sign-up, and the privacy page explains what is stored. Children can still tap to leave a page, so a grown-up nearby is a good idea.']],
    rel: ['free-games-for-kids-6-8', 'free-memory-games', 'free-puzzle-games', 'free-word-games', 'free-maths-games'] },

  { slug: 'free-games-for-kids-6-8', emoji: '🎒', h1: 'Free games for kids aged 6 to 8', title: 'Free Games for Kids Aged 6 to 8 | Kangaroo Corner',
    desc: 'Free online games for ages 6 to 8: first maths, spelling, memory, puzzles and classic arcade games. No ads, no sign-up. Rules and tips on each page.',
    pick: g => !g.arc && g.band === 2,
    intro: ['Early readers want quick wins and games that feel grown-up. The {n} games on this page are the Fun Zone selection for ages 6 to 8: adding and taking away, times tables, telling the time and counting coins, spelling and word searches, memory games, sorting puzzles and classic arcade games like snake and pong.',
      'Many of them double as practice for things taught at school, and each game page names the skill involved in plain words. There are no adverts, no accounts and no chat, and your stars stay on your own device. Parents can read a game page first, check how to play and then leave the child to it. If your child finds a game too easy, try the collection for ages 9 to 12; if it is too hard, the collection for ages 3 to 5 has gentler versions of many ideas.'],
    faq: [['What should a six-year-old start with?', 'Math Blast, Spell it and Memory are straightforward first picks. Patterns and Odd one out are good if your child likes thinking puzzles, and Whack-a-mole is a quick reflex game.'],
      ['Are the 6 to 8 games linked to a school curriculum?', 'They are not tied to any one curriculum. Each page names the skill, such as number order, telling time or spelling, so you can match it to what your child is learning at school.'],
      ['Can my child play these games without me being there?', 'There are no ads, chat or purchases. We still suggest a grown-up checks in, because screen time is for families to decide, and game pages include a short note for parents.']],
    rel: ['free-games-for-kids-3-5', 'free-games-for-kids-9-12', 'free-maths-games', 'free-word-games', 'free-arcade-games'] },

  { slug: 'free-games-for-kids-9-12', emoji: '🚀', h1: 'Free games for kids aged 9 to 12', title: 'Free Games for Kids Aged 9 to 12 | Kangaroo Corner',
    desc: 'Free online games for ages 9 to 12: mental maths, logic puzzles, word games, Sudoku, Tetris-style blocks, strategy and arcade. No ads, no sign-up.',
    pick: g => !g.arc && g.band === 3,
    intro: ['Children aged nine to twelve can handle longer games and enjoy a challenge. The {n} games on this page are the Fun Zone picks for that age: mental maths sprints, fractions, riddles, a first Sudoku, sliding puzzles, a maze, word scrambles and a typing race, plus bigger arcade and strategy games.',
      'A number of them are builders and defence games that need planning rather than quick taps, so they make a good break from fast arcade play. Each game page explains the rules, names the skills involved, and gives tips for getting past the common sticking points. The games run in the browser, with no adverts, no account and nothing to buy. Scores and stars stay on the device being used. If a game is too easy, the next collection up covers ages 13 and over; if it is too hard, the ages 6 to 8 list has friendlier versions of many of the same ideas.'],
    faq: [['What kinds of games does a ten-year-old usually enjoy here?', 'It varies, which is why this list is wide: maths sprints, mazes, logic grids, word scrambles, a typing race, strategy games and reflex games. Each card shows a one-line description so a child can pick by interest.'],
      ['Is there anything here that helps with typing?', 'Yes. Typing race asks players to type eight words fast. It is in the 9 to 12 list and its page explains how to play.'],
      ['Are there two-player games for this age group?', 'Connect 4 is in this list and can be played against a friend online with a short code. The two-player page lists all the games that offer friend play.']],
    rel: ['free-games-for-kids-6-8', 'free-games-for-teens-and-adults', 'free-maths-games', 'free-puzzle-games', 'free-arcade-games'] },

  { slug: 'free-games-for-teens-and-adults', emoji: '🎯', h1: 'Free games for teens and adults', title: 'Free Games for Teens and Adults Online | Kangaroo Corner',
    desc: 'Free online games for teenagers and adults: Sudoku, Minesweeper, 2048, logic grids, algebra, calculus puzzles and card patience. No ads, no sign-up.',
    pick: g => !g.arc && (g.band === 4 || g.band === 5),
    intro: ['Not every game here is for children. The {n} games on this page are the harder ones: Sudoku in two sizes, Minesweeper, 2048, Nonogram, Futoshiki, Kakurasu, box-pushing puzzles, sliding-car puzzles, logic about truth-tellers and liars, and maths topics such as algebra, probability and calculus.',
      'They suit teenagers who like a challenge and adults who want a few quiet minutes of thinking. Each page explains the rules in full and adds a strategy guide that goes beyond the basics. The games work in a browser on a phone, tablet or computer, with no download. There are no adverts and no account, and results stay on your own device. The privacy page says that adverts may one day be considered for pages aimed at teens and adults, and that it would be updated first. If you want something gentler, the collections for ages 9 to 12 and for all ages have easier versions of many of these ideas.'],
    faq: [['What is the hardest game on the site?', 'There is no single answer, because difficulty depends on the player. The Sokoban hard set, Cryptarithm, the sliding-car puzzle Rush Hour and the calculus and trigonometry questions are among those listed at ages 15 and up.'],
      ['Are there easy Sudoku games to start with?', 'Yes. Sudoku 4x4 for ages 9 to 12 and Sudoku 6x6 for ages 13 to 14 build up to the classic 9x9 version, which has three levels.'],
      ['Will there be adverts on the teen and adult pages?', 'None are shown today. The privacy page says adverts may be considered in future for pages meant for teens and adults, never in the sections for children under 13, and that the policy would be updated first.']],
    rel: ['sudoku-and-logic-games', 'free-games-for-kids-9-12', 'games-like-tetris-and-2048', 'games-like-solitaire', 'free-puzzle-games'] },

  { slug: 'block-puzzle-games', emoji: '🧱', h1: 'Block puzzle games', title: 'Free Block Puzzle Games Online | Kangaroo Corner',
    desc: 'Free block puzzle games: falling blocks, fit-the-shapes, wood block grids, sliding blocks and stacking. No ads and no sign-up. Tips on every page.',
    pick: N('Tetris', 'Block Fit', 'Wood Blocks', 'Tile Stack', 'Colour Doors', 'Tower Balance', 'Shape Fit', 'Slide puzzle', '15 puzzle', 'Jam Out', 'Tower Drop'),
    intro: ['Block puzzles all ask the same kind of question: where does this piece go so that everything still fits? This page collects {n} games built around that idea. Some drop shapes from the top of the screen, some ask you to place shapes on a grid and clear lines, and some have you slide blocks, cars or numbered tiles until a path opens or the tiles are in order.',
      'Fitting shapes is a good way to practise spatial thinking. Each game page explains the rules and offers tips. The games run in the browser with no adverts and no account, and your best scores are kept on the device you use. They are listed by age on each card, so a child can begin with Shape Fit and work up to the faster falling-block games when ready.'],
    faq: [['What is the easiest block puzzle for a young child?', 'Shape Fit, listed for ages 6 to 8, asks a child to fit pieces into a shape and has no falling pieces. Jam Out is also in the 6 to 8 list and is a slide-the-cars puzzle.'],
      ['Which block games ask me to place the pieces myself?', 'Block Fit, Wood Blocks and Tile Stack are about placing pieces yourself. In Tetris the pieces fall and you steer them. Each page explains the rules.'],
      ['Which block games use sliding rather than dropping?', 'Slide puzzle (put 1 to 8 in order), 15 puzzle, Colour Doors and Jam Out all work by sliding pieces around. Their pages explain the moves and give a strategy section.']],
    rel: ['games-like-tetris-and-2048', 'free-puzzle-games', 'sudoku-and-logic-games', 'free-arcade-games', 'free-games-for-kids-9-12'] },

  { slug: 'sudoku-and-logic-games', emoji: '🔲', h1: 'Sudoku and logic games', title: 'Free Sudoku and Logic Puzzle Games | Kangaroo Corner',
    desc: 'Free Sudoku and logic puzzles online: 4x4, 6x6 and 9x9 Sudoku, Nonogram, Futoshiki, Minesweeper, code breaking and more. No ads, no sign-up.',
    pick: N('Sudoku 4x4', 'Sudoku 6×6', 'Sudoku', 'Futoshiki', 'Kakurasu', 'Nonogram', 'Cryptarithm', 'Knights & knaves', 'Code breaker', 'Secret code', 'Lights out', 'Minesweeper', 'Minesweeper Tide', 'Nim', 'Water jugs', 'Tower of Hanoi', 'Peg puzzle', 'Number sequences', 'Link Colours', 'Riddles', 'Flood it', 'Patterns', 'Odd one out', 'Maze runner', 'Box pusher', 'Sokoban hard', 'Rush Hour'),
    intro: ['Logic games reward careful thinking instead of fast reflexes. In a Sudoku, a Nonogram or a Futoshiki, every move can be explained by a rule, so a stuck player can usually find the next step by looking harder. This page lists {n} logic games, from spotting the odd one out to cracking codes and cryptarithms.',
      'The Sudoku games grow with the player: a 4x4 grid for ages 9 to 12, a 6x6 grid for ages 13 to 14, and the classic 9x9 for ages 15 and up. Games like Minesweeper, Lights out and Nim reward counting and planning. Each page gives the rules in plain words and a strategy guide. Everything runs in the browser, with no adverts and no account. Progress is kept on your own device only, and every page has a short note for parents about what the game asks of a child.'],
    faq: [['Where should a beginner start with Sudoku?', 'Start with Sudoku 4x4 at ages 9 to 12, which only uses the numbers 1 to 4. Move to Sudoku 6x6 (ages 13 to 14) and then the classic 9x9 Sudoku, which has three levels.'],
      ['Can logic puzzles be solved without guessing?', 'Many classic logic puzzles are built so that careful reasoning can reach the answer without guessing. Each game page has a strategy guide, which is the best place to look when you feel stuck.'],
      ['Which logic game is about numbers and which about words or pictures?', 'Futoshiki and Kakurasu are number grids, Cryptarithm swaps digits for letters, Nonogram uses number clues to reveal a picture, and Knights and knaves is a reasoning puzzle about who is telling the truth.']],
    rel: ['free-puzzle-games', 'block-puzzle-games', 'free-maths-games', 'free-games-for-teens-and-adults', 'free-games-for-kids-9-12'] },

  { slug: 'two-player-games', emoji: '👫', h1: 'Two-player games', title: 'Free Two-Player Games to Play Online | Kangaroo Corner',
    desc: 'Free two-player games you can play with a friend online using a short code: Chess, Ludo, Checkers, Connect 4, Mancala and more. No sign-up, no chat.',
    pick: N(...ONLINE, 'Connect Four'),
    intro: ['These are the Fun Zone games that you can play with another person. One player opens the game on the Play with Friends page or inside the game, shares a short 4-letter code, and the other types it in on their own phone, tablet or computer. Ludo, Twenty-Eight and Twenty-Nine allow up to four players, and the computer fills any empty seat. The {n} games here include chess, checkers, Ludo, Twenty-Eight, Twenty-Nine, Snakes and Ladders, Connect Four, Hex, Othello, Battleship, Mancala, Dominoes, Backgammon, Fox and Geese and tic-tac-toe.',
      'There is no sign-up and no chat, and no names are needed, so children are only ever sharing moves. The code stops working after about three hours. A room made with Play with Friends can stay open for seven days so the same two people can come back. Only the room code and your friends list are kept, and only on your own device. Children should only share a code with people a grown-up is happy for them to play with.'],
    faq: [['How do I start a game with a friend?', 'Open the game, tap the online button and share the 4-letter code that appears. Your friend goes to the Play with Friends page, types the code and joins. No account is needed by either person.'],
      ['Is it safe for children to play online with a friend?', 'There is no chat, no names and no sign-up, and only moves are exchanged. Our privacy page explains it in more detail. The sensible rule is that children only share a code with someone a grown-up knows.'],
      ['What happens if one of us loses connection?', 'The room is held for 90 seconds after a player disconnects, and the browser keeps the game in progress in that tab so a refreshed page can rejoin. If the code has expired, start a new game and share a new code.']],
    rel: ['free-board-games', 'free-card-games', 'free-games-for-kids-9-12', 'games-like-solitaire', 'free-games-for-teens-and-adults'] },

  { slug: 'games-like-tetris-and-2048', emoji: '🔢', h1: 'Games like Tetris and 2048', title: 'Games Like Tetris and 2048, Free Online | Kangaroo Corner',
    desc: 'Free browser games if you like falling blocks and sliding number tiles: Tetris, 2048, Block Fit, Wood Blocks, Tile Stack, Match 3 and more.',
    pick: N('Tetris', 'Block Fit', 'Wood Blocks', '2048', '2048 Gravity', 'Tile Stack', 'Match 3', 'Flood it', 'Tower Balance', 'Marble Chain', 'Mahjong Pairs'),
    intro: ['If you enjoy dropping blocks into neat lines or merging number tiles, you probably like games where a tidy board is its own reward. This page collects {n} games with that same feel: falling-block, tile-merging, matching and stacking games that start simple and get harder as the board fills up.',
      'Tetris and 2048 are both here, along with similar games. Block Fit and Wood Blocks ask you to place shapes on a grid, Match 3 swaps gems into lines, Tile Stack fills a tray with triples, and 2048 Gravity lets tiles fall and chain. Each page has the rules and tips. The games run in your browser with no adverts and no account. Best scores are stored only on your device, and you can try different games to see which style suits you best.'],
    faq: [['Which game here is closest to falling blocks?', 'Tetris is the falling-block game itself, listed from ages 9 to 12 up. Block Fit and Wood Blocks are slower relatives where you place shapes yourself and clear rows, columns or squares.'],
      ['Is there a game like 2048 but with a twist?', 'Yes. 2048 Gravity, listed for ages 13 to 14, lets tiles fall and chain, so planning where merges happen matters more than in a plain slide-and-merge game.'],
      ['What is a calmer alternative to a fast block game?', 'Flood it and Match 3 do not have falling pieces. Match 3 swaps gems to make lines, and Flood it asks you to turn the whole board one colour.']],
    rel: ['block-puzzle-games', 'free-puzzle-games', 'free-arcade-games', 'games-like-solitaire', 'sudoku-and-logic-games'] },

  { slug: 'games-like-solitaire', emoji: '♠️', h1: 'Games like Solitaire', title: 'Games Like Solitaire, Free Online | Kangaroo Corner',
    desc: 'Free browser games if you like Solitaire: Spider, Free Cells, Pair Solitaire, Mahjong matching, peg jumping and more. No ads and no sign-up.',
    pick: N('Solitaire', 'Spider Solitaire', 'Free Cells', 'Pair Solitaire', 'Peg puzzle', 'Mahjong Pairs', 'Rummy Run', 'Tile Stack', 'Colour Cards', 'Trick Takers', 'Memory'),
    intro: ['Solitaire is popular because it is calm. You play alone, there is no clock to beat, and a hand can be won by thinking a few moves ahead. This page lists {n} games with the same quiet, thoughtful feel: card patience games, games about matching and clearing, and a peg-jumping puzzle.',
      'Solitaire itself, Spider Solitaire and Free Cells are the closest matches. Pair Solitaire plays with higher and lower cards, Mahjong Pairs and Tile Stack use matching tiles instead of cards, and Peg puzzle asks you to jump pegs until only one remains. Rummy Run, Colour Cards and Trick Takers go a step further with sets, runs, matching and tricks. Each game page gives the rules and tips, and none of them show adverts or ask for an account. Your results stay on the device that you play on.'],
    faq: [['What is the difference between Solitaire, Spider Solitaire and Free Cells?', 'Classic Solitaire builds piles in order, Spider Solitaire asks you to build runs from King to Ace, and Free Cells is Solitaire with four spare cells to park cards in. Each page lists the rules step by step.'],
      ['Are there patience games without playing cards?', 'Yes. Mahjong Pairs and Tile Stack use tiles, and Peg puzzle uses pegs on a board. They are quiet, one-player games with the same feeling of slowly clearing a board.'],
      ['Do these games work on a phone?', 'They run in the browser, so a phone, tablet or computer will do, and there is nothing to install.']],
    rel: ['free-card-games', 'games-like-tetris-and-2048', 'free-memory-games', 'free-puzzle-games', 'two-player-games'] }
];

const AGE_LO = [0, 3, 6, 9, 13, 15, null], AGE_HI = [2, 5, 8, 12, 14, null, null];
function ageRange(bands) {
  const b = [...new Set(bands)].sort((a, c) => a - c).filter(x => x !== 6);
  if (!b.length) return 'all ages';
  const lo = AGE_LO[b[0]], hi = b[b.length - 1] === 5 ? null : AGE_HI[b[b.length - 1]];
  return 'ages ' + lo + (hi === null ? '+' : '-' + hi);
}
const words = s => s.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length;

// env: { list, ARC, SITE, head, foot, crumbLd, AGE_SHORT }
function buildHubs(env) {
  const { list, ARC, SITE, head, foot, crumbLd } = env;
  // one item per game name (a game that is in several age lists shows once, with its full age range, linking to the first page)
  const items = [];
  const byName = new Map();
  list.forEach(g => {
    const k = g.name; let it = byName.get(k);
    if (!it) { it = { name: g.name, emoji: g.emoji, sub: g.sub, slug: g.slug, type: g.type, band: g.band, bands: [], arc: false }; byName.set(k, it); items.push(it); }
    it.bands.push(g.band);
  });
  const arcItems = ARC.map(a => ({ name: a.name, emoji: a.emoji, sub: 'Brain Arcade: ' + a.type, slug: a.slug, type: a.tab ? a.type : a.type, band: null, bands: [], arc: true }));
  const all = items.concat(arcItems);
  // dedupe check inside a hub: a name must not repeat
  HUBS.forEach(h => {
    h.items = all.filter(it => it.arc ? h.pick({ arc: true, type: it.type, name: it.name }) : (h.pick({ arc: false, type: it.type, band: it.bands[0], name: it.name }) || it.bands.some(b => h.pick({ arc: false, type: it.type, band: b, name: it.name }))));
    h.url = SITE + 'games/' + h.slug + '.html'; h.path = 'games/' + h.slug + '.html';
    if (h.items.length < 6) throw new Error('hub too small: ' + h.slug + ' ' + h.items.length);
    h.intro = h.intro.map(p => p.replace('{n}', h.items.length));
    const w = words(h.intro.join(' ')); if (w < 120 || w > 200) throw new Error('hub intro ' + h.slug + ' has ' + w + ' words');
    if (h.title.length > 66) throw new Error('hub title long: ' + h.slug + ' ' + h.title.length);
    if (h.desc.length > 158) throw new Error('hub desc long: ' + h.slug + ' ' + h.desc.length);
    h.rel.forEach(r => { if (!HUBS.some(x => x.slug === r)) throw new Error('bad related hub ' + r); });
  });
  const files = {};
  HUBS.forEach(h => {
    const ld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'CollectionPage', '@id': h.url + '#page', name: h.h1, url: h.url, description: h.desc, inLanguage: 'en', isAccessibleForFree: true, mainEntity: { '@id': h.url + '#list' },
        isPartOf: { '@type': 'WebSite', name: 'Kangaroo Corner', url: SITE }, publisher: { '@type': 'Organization', name: 'Kangaroo Corner', url: SITE } },
      { '@type': 'ItemList', '@id': h.url + '#list', name: h.h1, numberOfItems: h.items.length, itemListOrder: 'https://schema.org/ItemListUnordered',
        itemListElement: h.items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + 'games/' + it.slug + '.html', name: it.name })) },
      { '@type': 'FAQPage', mainEntity: h.faq.map(q => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) },
      crumbLd([['Kangaroo Corner', SITE], ['Fun Zone', SITE + 'kids.html'], ['All games', SITE + 'games/index.html'], [h.h1, h.url]])] };
    const rel = h.rel.map(r => HUBS.find(x => x.slug === r));
    files[h.path] = head({ title: h.title, desc: h.desc, url: h.url, ld }) + `<nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a> › <a href="../kids.html">Fun Zone</a> › <a href="index.html">All games</a> › <span aria-current="page">${esc(h.h1)}</span></nav>
<h1>${h.emoji} ${esc(h.h1)}</h1>
${h.intro.map((p, i) => `<p${i === 0 ? ' class="lead"' : ''}>${esc(p)}</p>`).join('\n')}
<h2>${h.items.length} games in this collection</h2>
<ul class="links">${h.items.map(it => `<li><a href="${it.slug}.html"><span class="em" aria-hidden="true">${it.emoji}</span><span>${esc(it.name)}<small>${it.arc ? esc(it.sub) : ageRange(it.bands) + ': ' + esc(it.sub)}</small></span></a></li>`).join('')}</ul>

<h2>Questions parents and players ask</h2>
<div class="faq">${h.faq.map(q => `<h3>${esc(q[0])}</h3><p>${esc(q[1])}</p>`).join('')}</div>

<h2>More game collections</h2>
<ul class="links">${rel.map(r => `<li><a href="${r.slug}.html"><span class="em" aria-hidden="true">${r.emoji}</span><span>${esc(r.h1)}<small>${r.items.length} games</small></span></a></li>`).join('')}</ul>
<p class="nav2"><a href="index.html">All Fun Zone games by age</a> <a href="../kids.html">Fun Zone home</a> <a href="../how-we-make-games.html">How our games are made</a> <a href="../index.html">Kangaroo Corner home</a></p>
<p class="muted">Your stars and stickers stay on this device only. Nothing is sent anywhere when you play.</p>` + foot;
  });

  // hubs that contain a game (most specific, smallest hub first), for the links on game pages
  const hubsOf = (name, arcSlug) => HUBS.filter(h => h.items.some(it => arcSlug ? it.slug === arcSlug : (!it.arc && it.name === name))).sort((a, b) => a.items.length - b.items.length).slice(0, 5);
  return { files, HUBS, hubsOf };
}

// ---------- trust page and offline page (root) ----------
function buildTrust(env) {
  const { SITE, head, foot, crumbLd } = env;
  const url = SITE + 'how-we-make-games.html';
  const title = 'How Our Games Are Made and Kept Safe for Kids | Kangaroo Corner';
  const desc = 'How Kangaroo Corner games are made and kept safe for children: no ads in child sections, no accounts, no chat, data on your device, and how games are tested.';
  const faq = [['Are the games copies of well-known products?', 'No. They are original works written for this site that are inspired by classic game ideas such as card patience, falling blocks and board games that are centuries old. They are not copies of any commercial product.'],
    ['Why do some pages say a game was tested by hand?', 'Most games are checked by playing them on phones and computers with the written checklist in the project. A few, such as the gravity games, also have automatic tests that prove every level can be solved.'],
    ['How can I report a problem with a game?', 'Use the feedback button inside the Fun Zone when it is switched on, or use the contact page. Please do not include personal details in a message.']];
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'AboutPage', '@id': url + '#page', name: 'How our games are made and kept safe for kids', url, description: desc, inLanguage: 'en', isPartOf: { '@type': 'WebSite', name: 'Kangaroo Corner', url: SITE } },
    { '@type': 'FAQPage', mainEntity: faq.map(q => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) },
    crumbLd([['Kangaroo Corner', SITE], ['How our games are made', url]])] };
  const body = `<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> › <span aria-current="page">How our games are made</span></nav>
<h1>How our games are made and kept safe for kids</h1>
<p class="lead">Kangaroo Corner is a small independent project. This page explains in plain words what we do, and what we do not do, so parents and teachers can decide for themselves. Everything here matches the <a href="privacy.html">privacy policy</a>, which is the full and authoritative version.</p>

<h2>No ads in the child sections</h2>
<p>The Fun Zone shows no adverts. The privacy policy states that we do not show ads and do not use tracking for advertising in the sections meant for children under 13. There is nothing to buy inside the games.</p>

<h2>No accounts and no chat</h2>
<p>The Fun Zone has no login and no sign-up, and we do not ask children for a name or an email address. Two-player games with a friend use a short code. Only game moves pass between the two devices, there is no chat, and the code stops working after about three hours.</p>

<h2>Data stays on the device</h2>
<p>Your play name, scores, stars, stickers and which tips you have seen are saved in your own browser and are not sent to us. You can clear them at any time by clearing the site data in your browser. There are a few exceptions, all described in the privacy policy: an optional leaderboard nickname, the feedback form, the friend relay and the play counter described below.</p>

<h2>What the dashboard counts</h2>
<p>The <a href="popular.html">Dashboard</a> shows how many times each game or page was opened and how many minutes people spent on it. Only the game or page name, the day and the number of seconds are stored, never a name or any identifier. Time is only added while the page is on screen and someone has touched or typed recently. Visits are also counted with GoatCounter, a visitor counter that does not use cookies and does not collect personal information.</p>

<h2>How the games are tested</h2>
<ul>
<li>The game pages, search lists and links are built by a script from the same data the Fun Zone uses, and automated checks that we run before publishing confirm that every page has valid structured data and that every internal link points to a real page.</li>
<li>The gravity-themed games, which have levels, have automatic tests that confirm every level can be solved.</li>
<li>Other games are checked by playing them on phones and computers, following a written checklist that asks about touch controls, sound, install to the home screen and anything that feels too hard or too small to tap.</li>
</ul>
<p>We do not claim every game is free of mistakes. If you find one, please tell us.</p>

<h2>Original games, inspired by classic ideas</h2>
<p>The games are original works written for this site. They are inspired by classic game ideas, such as card patience, falling blocks, number grids and board games that have been played for centuries. They are not copies of any commercial product.</p>

<h2>Questions</h2>
<div class="faq">${faq.map(q => `<h3>${esc(q[0])}</h3><p>${esc(q[1])}</p>`).join('')}</div>

<h2>Where to go next</h2>
<p class="nav2"><a href="games/index.html">All Fun Zone games</a> <a href="privacy.html">Privacy policy</a> <a href="about.html">About</a> <a href="contact.html">Contact</a> <a href="kids.html">Fun Zone home</a></p>`;
  return head({ title, desc, url, ld, base: '' }) + body + foot;
}

function buildOffline(env) {
  const { head, foot } = env;
  return head({ title: 'You are offline | Kangaroo Corner', desc: 'You are offline. Pages you opened before are still available.', url: env.SITE + 'offline.html', ld: null, base: '', noindex: true }) + `<h1>You are offline</h1>
<p class="lead">The page you asked for has not been saved on this device yet. Games you have already opened keep working, and scores are saved on your device.</p>
<p><a class="play" href="kids.html">▶ Open the Fun Zone</a></p>
<p class="nav2"><a href="index.html">Kangaroo Corner home</a> <a href="games/index.html">All games</a></p>` + foot;
}

module.exports = { buildHubs, buildTrust, buildOffline, HUBS, ageRange };
