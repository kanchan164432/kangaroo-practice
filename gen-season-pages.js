/* Generates seasons/index.html and the 10 seasonal hub pages. Run: node gen-season-pages.js
   Never hand-edit the generated html; edit this file and re-run. */
'use strict';
var fs = require('fs'), path = require('path');
var BASE = 'https://kangaroo.kanchankumari.com';
var OUT = path.join(__dirname, 'seasons');
var G = function (s) { return '../games/' + s + '.html'; };
var S = function (s) { return '../sheets/' + s + '.html'; };
var C = function (s) { return '../calc/' + s + '.html'; };
var D = function (id) { return '../study.html#deck/' + id; };

var P = [
{ slug: 'new-year', e: '🎆', name: 'New Year', title: 'New Year Activities for Kids: Free Games and Maths',
  desc: 'Free New Year activities for kids and families: fireworks game, times tables, goal setting, date calculators and screen-free ideas. No sign-up needed.',
  when: 'Best in late December and January.',
  about: [
    'New Year marks the start of a new calendar year. Many countries celebrate on 1 January, the first day of the Gregorian calendar, which most of the world uses for everyday dates. Other calendars have their own new years at different times of the year, so a friend or neighbour may celebrate on another date. It is a good chance to ask them about it.',
    'For many families this is a time to look back at the year just finished and to think about what comes next. Children often enjoy picking one or two small goals, such as learning a times table, reading a set number of books or trying a new sport. Small, specific goals are easier to keep than big vague ones.',
    'The activities below turn that fresh-start feeling into practice: a calm fireworks game, quick-fire maths for a head start, and tools for counting days and planning the months ahead.'],
  cards: [
    ['🎆', 'Fireworks game', 'Tap or press any key to set off fireworks on screen.', G('fireworks')],
    ['✖️', 'Times tables flash cards', 'Practise all tables 2 to 12 mixed, a great first goal for the year.', D('ttall')],
    ['⚡', 'Mental maths', 'Short rounds of quick sums to warm up before school restarts.', G('mental-math')],
    ['📅', 'Date and time calculator', 'Count the days between two dates, such as to a birthday or holiday.', C('dates')],
    ['🔢', 'Number patterns worksheet', 'Spot the rule and continue the sequence, grade 3 level.', S('number-patterns-grade-3')],
    ['🧩', 'Daily puzzles', 'A new word puzzle and number puzzle every day: an easy habit to start.', '../daily-puzzle.html'],
    ['🎨', 'Draw your year', 'Sketch a picture of your favourite memory from the year.', '../create.html#draw'],
    ['💻', 'Coding Corner', 'Pick coding as a goal and take the first lesson, free in your browser.', '../coding.html']],
  off: ['Write or draw three good memories from the past year and put them in a jar.', 'Make a simple goal chart on paper with one small weekly step for each goal.', 'Cook or bake a favourite family recipe together, with an adult handling hot things.', 'Go for a winter or summer walk, depending on where you live, and count what you spot.', 'Make a family time capsule from a shoe box with notes to open next year.'],
  faq: [
    ['Do all countries celebrate New Year on 1 January?', 'No. Many do, because they use the Gregorian calendar, but several cultures also keep a new year on other dates based on their own calendars. Both can be celebrated by the same family.'],
    ['What are good goals for kids?', 'Small and specific ones work best, such as practising one times table a week or reading for ten minutes a day. Let the child choose, and celebrate progress rather than perfection.'],
    ['Is the fireworks game safe for young children?', 'Yes. It runs in the browser with no ads and no sign-up, and it is only on screen. Real fireworks should only ever be handled by adults.']] },

{ slug: 'valentines-day', e: '💝', name: "Valentine's Day", title: "Valentine's Day Activities for Kids: Kindness and Crafts",
  desc: "Kind, kid-safe Valentine's Day activities: friendship cards, flower and memory games, sharing fractions and easy crafts. Free, no sign-up or ads.",
  when: 'Best in early February.',
  about: [
    "Valentine's Day is observed on 14 February in many countries. It is best known for people sharing cards, notes and small gifts to show that they care. In classrooms it is often treated as a day of friendship, where children make cards for classmates, family and teachers.",
    'This page keeps things simple and kind. There is no pressure to give anything, and nothing here needs to be bought. Making something by hand, or saying a specific thing you appreciate about a person, is usually worth more to the person receiving it than a shop-bought item.',
    'The activities mix gentle games with a little maths, such as sharing a treat equally, so that children can practise fractions while thinking about generosity.'],
  cards: [
    ['🌸', 'Flower garden', 'Tap to grow flowers, a gentle game for little ones.', G('flower-garden')],
    ['🃏', 'Memory cards', 'Find the pairs, a relaxed game to play with a friend.', G('memory-ages-6-8')],
    ['🎨', 'Draw a card', 'Draw and colour a card for someone you appreciate.', '../create.html#draw'],
    ['🖍️', 'Colouring for little ones', 'Simple colouring for ages 3 to 5.', G('colouring-ages-3-5')],
    ['🍕', 'Fractions worksheet', 'Share treats fairly with fraction practice, grade 3.', S('fractions-grade-3')],
    ['⚖️', 'Ratio calculator', 'Scale a recipe up or down when baking for a group.', C('ratio')],
    ['💎', 'Match 3', 'Swap gems to make lines, ages 3 to 5.', G('match-3-ages-3-5')],
    ['🎹', 'Piano', 'Play a little tune to share with someone.', G('piano')]],
  off: ['Make friendship cards with paper, pencils and scraps, and write one specific thank-you inside.', 'Write a kind note for a neighbour, grandparent or teacher.', 'Bake or prepare a simple snack together, with an adult in charge of the oven.', 'Plan a family game night with board games you already own.', 'Draw a thankful list of ten things you like about a person in your family.'],
  faq: [
    ["Is this page only for couples?", "No. We frame the day around kindness and friendship so that children, grandparents and friends are all included."],
    ["Does anyone have to buy anything?", "No. Every activity on this page is free, and the offline ideas use things you probably already have at home."],
    ["What age are these activities for?", "Mostly ages 3 to 10. The games are gentle, and the fractions worksheet suits about grade 3. Adults can help with the baking ideas."]] },

{ slug: 'spring', e: '🌷', name: 'Spring', title: 'Spring Activities for Kids: Garden, Weather and Maths',
  desc: 'Free spring activities for kids: flower garden game, rainbow weather, garden area calculator, nature walks and sky watching. No sign-up needed.',
  when: 'Best in March to May (September to November in the southern hemisphere).',
  about: [
    'Spring is the season between winter and summer, when days get longer, plants start to grow and many animals become more active. In the northern hemisphere it usually runs from March to May, and in the southern hemisphere roughly from September to November. Around the equinox in spring, day and night are close to equal length.',
    'It is a lovely time to take learning outdoors. Children can watch seeds sprout, notice which birds return, and track the weather. Gardening is full of real maths: measuring a bed, counting seeds, and comparing how tall plants grow each week.',
    'The activities below pair indoor games with outdoor ideas, so that a rainy afternoon is as useful as a sunny one.'],
  cards: [
    ['🌸', 'Flower garden', 'Tap to grow flowers, a gentle game for little ones.', G('flower-garden')],
    ['🌈', 'Rain and rainbow', 'Rain makes rainbows: a gentle game for little ones.', G('rain-and-rainbow')],
    ['🐶', 'Farm friends', 'Hear the animals, a game for the youngest children.', G('farm-friends')],
    ['🐹', 'Whack-a-mole', 'Thirty seconds to hit them all.', G('whack-a-mole')],
    ['📐', 'Area and perimeter calculator', 'Work out the area of a garden bed or a fence length.', C('shapes')],
    ['🔬', 'Science facts flash cards', 'Quick science facts to read and quiz yourself.', D('science')],
    ['🔭', 'Sky watching', 'Which planets can you see tonight?', '../sky.html'],
    ['🔍', 'Find it', 'Spot hidden objects in a busy picture.', G('find-it')]],
  off: ['Plant seeds in a cup or egg carton and measure them each week.', 'Go on a nature scavenger hunt: something green, something round, something that flies.', 'Press a flower between the pages of a heavy book.', 'Make a simple rain gauge from a clear jar and a ruler.', 'Draw the same tree each month to see how it changes.'],
  faq: [
    ['When does spring start?', 'It depends on where you live and how you define it. Meteorologists often count March to May in the northern hemisphere, while the astronomical start is at the spring equinox, around late March.'],
    ['Is spring the same time everywhere?', 'No. The seasons are reversed between the northern and southern hemispheres, and tropical places may have wet and dry seasons instead.'],
    ['Do I need a garden for these ideas?', 'No. A windowsill, balcony or a park walk is enough for most of the offline ideas.']] },

{ slug: 'easter', e: '🐣', name: 'Easter', title: 'Easter Activities for Kids: Egg Hunts, Games and Crafts',
  desc: 'Free Easter activities for kids and families: find-it hunts, jigsaws, colouring, pixel art, pattern maths and simple crafts. No sign-up or ads.',
  when: 'Best in March or April.',
  about: [
    'Easter is a spring festival that is important to Christians, who mark it as a central celebration of their faith. The date changes every year and falls in March or April. Many families, whether or not they are religious, also enjoy seasonal traditions such as decorating eggs, egg hunts, and spending time together.',
    'This page focuses on the playful, family side of the season. You will find hunting and matching games, colouring and pixel art, and pattern work that fits decorated eggs well. If your family has its own traditions, these activities can sit alongside them.',
    'Where an activity involves cooking, such as boiling eggs for decorating, an adult should handle hot water and the stove.'],
  cards: [
    ['🔍', 'Find it', 'Find the letter, a hunting game for sharp eyes.', G('find-it')],
    ['🧩', 'Jigsaw', 'Rebuild the picture piece by piece.', G('jigsaw-ages-6-8')],
    ['🖍️', 'Colouring', 'Paint a picture on screen, ages 3 to 5.', G('colouring-ages-3-5')],
    ['👾', 'Pixel art', 'Make a tiny pixel pattern square by square.', '../create.html#pixel'],
    ['🔲', 'Spot the difference', 'Compare two pictures and find what changed.', G('spot-the-difference-ages-6-8')],
    ['🔢', 'Number patterns worksheet', 'Continue stripes and sequences like a decorated egg, grade 2.', S('number-patterns-grade-2')],
    ['🌸', 'Flower garden', 'Tap to grow flowers, a gentle game for little ones.', G('flower-garden')],
    ['🔷', 'Shapes game', 'Which is the circle? A shape game for ages 3 to 5.', G('shapes')]],
  off: ['Decorate hard-boiled or blown eggs with crayons, stickers or paint. An adult handles the hot water.', 'Hide paper eggs or small items in the house or garden for a family hunt.', 'Make a paper basket from a strip of card and some tape.', 'Create a spring picture with leaves and petals you find on a walk.', 'Bake a simple bread or biscuit recipe together.'],
  faq: [
    ['Why does the date of Easter change?', 'In many Christian traditions it is set by the spring full moon and the calendar, so it moves each year and lands in March or April. Different Christian traditions can use different calculations, so some celebrate on different dates.'],
    ['Are these activities religious?', 'No. They are secular games and crafts for families who enjoy the spring season. We do not make any religious claims on this page.'],
    ['Can I use these in a classroom?', 'Yes. The games are free, run in a browser and have no ads, so they work well for a spring-themed lesson or a quiet corner.']] },

{ slug: 'summer-holidays', e: '☀️', name: 'Summer Holidays', title: 'Summer Holiday Activities for Kids: Learn and Play Free',
  desc: 'Free summer holiday activities for kids: stargazing, typing, coding, daily puzzles, maths worksheets and screen-free ideas. No ads, no sign-up.',
  when: 'Best in June to August (December to February in the southern hemisphere).',
  about: [
    'The summer holidays are the long break from school that many countries schedule for the warmest part of the year. How long they last, and when they happen, varies by country and even by region, so plan around your own school calendar.',
    'A long break is a chance to rest, play and explore. Many teachers and parents also like to keep a light routine, so that children do not forget what they learned. A little each day is more effective than a big push: fifteen minutes of practice and then outdoors is a fair balance.',
    'This page mixes short, fun practice with open-ended projects such as coding and drawing, plus a list of offline ideas that need no money and little preparation.'],
  cards: [
    ['🔭', 'Sky watching', 'Find out which planets and satellites you can spot tonight.', '../sky.html'],
    ['⌨️', 'Typing practice', 'Short lessons and games to type faster.', '../typing.html'],
    ['💻', 'Coding Corner', 'Learn to code and how AI works, free in the browser.', '../coding.html'],
    ['🧩', 'Daily puzzles', 'A fresh puzzle every day to keep your brain active.', '../daily-puzzle.html'],
    ['📝', 'Word problems worksheet', 'A printable page of real-life sums, grade 4.', S('word-problems-grade-4')],
    ['🖨️', 'All printable worksheets', 'Browse the full worksheet library by topic and grade.', '../worksheets.html'],
    ['📏', 'Unit converter', 'Convert measurements for recipes and trips.', C('units')],
    ['🐍', 'Snake', 'A classic arcade game for a rainy afternoon.', G('snake')]],
  off: ['Keep a holiday journal with a short entry and a drawing each day.', 'Build a den or fort from chairs and blankets.', 'Do a backyard or park bug hunt and sketch what you see.', 'Plan a picnic and work out the shopping list and timings together.', 'Make up a family sports day with races and silly events.'],
  faq: [
    ['How much should kids study over the holidays?', 'There is no single rule. Many families find about fifteen to thirty minutes a day of light practice, mixed with play, keeps skills fresh without making it feel like school.'],
    ['Do these activities need the internet?', 'The pages load from the website, so you need a connection to open them. Printable worksheets can be saved or printed and used offline.'],
    ['Which activities work for several ages?', 'Puzzles, sky watching and coding suit a wide range. Choose games with an age in the name for the best fit.']] },

{ slug: 'halloween', e: '🎃', name: 'Halloween', title: 'Halloween Activities for Kids: Friendly Games and Crafts',
  desc: 'Friendly, not-scary Halloween activities for kids: riddles, shadow matching, secret codes, word scrambles and easy crafts. Free, no ads.',
  when: 'Best in October.',
  about: [
    'Halloween falls on 31 October. It is popular in countries such as the United States, Canada, Ireland and the United Kingdom, and is now enjoyed in many other places too. Typical traditions include dressing up in costumes, carving pumpkins, and going door to door for sweets in some places.',
    'Not every family celebrates, and not every child enjoys being scared, so this page keeps everything friendly. There is nothing gory here: just puzzles, riddles, codes, and spooky-silly fun that suits a cosy evening.',
    'Safety matters on the night itself. If your children go out, an adult should go with younger ones, costumes should be easy to see in the dark, and sweets should be checked by an adult before they are eaten.'],
  cards: [
    ['🕵️', 'Riddles', 'Brain teasers to read aloud and guess together.', G('riddles')],
    ['🌑', 'Match the shadow', 'Work out whose shadow is whose.', G('match-the-shadow')],
    ['🔐', 'Secret code', 'Crack the Caesar cipher, best for ages 13 and up.', G('secret-code')],
    ['🔡', 'Word scramble', 'Unscramble the word, best for ages 9 to 12.', G('word-scramble')],
    ['🌀', 'Maze runner', 'Find the way out of the maze, ages 9 to 12.', G('maze-runner')],
    ['🌙', 'Moon and stars', 'A twinkly night-sky game for little ones.', G('moon-and-stars')],
    ['🔍', 'Spot the difference', 'Compare two pictures and find the changes.', G('spot-the-difference-ages-6-8')],
    ['🎨', 'Draw a pumpkin', 'Draw a friendly pumpkin face on screen.', '../create.html#draw']],
  off: ['Carve or paint a pumpkin together, with an adult doing the cutting.', 'Make a friendly paper ghost or bat decoration.', 'Hold a family costume parade using clothes you already own.', 'Tell a silly story one sentence at a time, going around the table.', 'Make a torch-lit scavenger hunt indoors.'],
  faq: [
    ['Is this page scary?', 'No. We deliberately avoid frightening or gory themes. Everything is puzzles, riddles and gentle spooky fun.'],
    ['What if our family does not celebrate Halloween?', 'That is fine. The riddles, codes and shadow games work any time of year, and nobody has to take part in any tradition.'],
    ['How can we stay safe on Halloween night?', 'Go out with an adult if you are young, wear something visible in the dark, stay on well-lit streets and let an adult check sweets before eating.']] },

{ slug: 'diwali', e: '🪔', name: 'Diwali', title: 'Diwali Activities for Kids: Lights, Rangoli and Learning',
  desc: 'Diwali activities for kids: pixel rangoli, drawing, pattern maths, fireworks game, basic Hindi and other language flash cards. Free, no ads.',
  when: 'Best in October or November.',
  about: [
    'Diwali is known as the festival of lights. It is celebrated by many Hindus, as well as by Jains and Sikhs, who mark the days in their own ways and with their own meanings. It usually falls in October or November, and the exact date changes each year because it follows a lunar calendar.',
    'Common traditions include lighting small oil lamps called diyas, decorating floors with colourful patterns called rangoli, sharing sweets, visiting family and friends, and wearing new clothes. Families describe the meaning in different ways, so it is worth asking a friend who celebrates what the festival means to them.',
    'The activities here focus on the shared, creative side: pattern and symmetry, drawing, colour, and learning words in languages spoken by many families who celebrate.'],
  cards: [
    ['🪔', 'Pixel rangoli', 'Build a colourful rangoli-style pattern square by square.', '../create.html#pixel'],
    ['🎨', 'Draw a diya', 'Draw lamps, flowers and patterns in colour.', '../create.html#draw'],
    ['🎆', 'Fireworks game', 'Tap or press any key to set off fireworks on screen.', G('fireworks')],
    ['🔢', 'Number patterns worksheet', 'Spot and continue repeating patterns, grade 3.', S('number-patterns-grade-3')],
    ['🔷', 'Shapes game', 'Which is the circle? A shape game for ages 3 to 5.', G('shapes')],
    ['🗣️', 'Basic Hindi words', 'Flash cards with simple words to learn and say.', D('hindi')],
    ['🗣️', 'Basic Gujarati words', 'Flash cards with simple everyday words.', D('gujarati')],
    ['🗣️', 'Basic Tamil words', 'Flash cards with simple everyday words.', D('tamil')]],
  off: ['Draw a rangoli on paper or with chalk outdoors, using colours you have.', 'Make a paper lantern or decorate a clay or paper lamp with paint.', 'Help prepare a family sweet or snack with an adult in charge of the stove.', 'Write a card to a friend or relative wishing them well.', 'Learn a few greetings from a friend who celebrates.'],
  faq: [
    ['Do all Indians celebrate Diwali?', 'No. India is home to many faiths and traditions. Diwali is celebrated by many Hindus, Jains and Sikhs in particular, and many others join in cultural events too.'],
    ['Why is the date different every year?', 'It follows a lunar calendar rather than the Gregorian one, so it moves, but it is usually in October or November.'],
    ['Is the fireworks game a safe alternative?', 'Yes. It gives the fun of fireworks on screen without smoke or burns. Real fireworks should only be handled by adults, if at all.']] },

{ slug: 'thanksgiving', e: '🦃', name: 'Thanksgiving', title: 'Thanksgiving Activities for Kids: Gratitude and Kitchen Maths',
  desc: 'Thanksgiving activities for kids: gratitude ideas, recipe scaling, fractions, farm games and trivia. Free, no sign-up, no ads, family friendly.',
  when: 'Best in October and November.',
  about: [
    'Thanksgiving is a holiday for giving thanks, celebrated in the United States on the fourth Thursday of November. Canada has its own Thanksgiving on the second Monday of October. Families usually gather for a shared meal and spend time together.',
    'You do not need to celebrate to enjoy the idea behind it. Gratitude is a simple habit, and children can practise it with a daily thank-you note or a gratitude jar.',
    'Kitchens are natural maths classrooms. Doubling a recipe, converting cups to millilitres and splitting a pie into equal slices are all real uses of fractions, ratios and units. The activities below help with exactly that.'],
  cards: [
    ['🍕', 'Fractions calculator', 'Add and compare fractions with the steps shown, handy for recipes.', C('fractions')],
    ['📏', 'Unit converter', 'Convert cups, grams, litres and more.', C('units')],
    ['⚖️', 'Ratio calculator', 'Scale a recipe for more or fewer guests.', C('ratio')],
    ['🥧', 'Fractions worksheet', 'Share pies fairly with fraction practice, grade 4.', S('fractions-grade-4')],
    ['🐶', 'Farm friends', 'Hear the animals, a game for the youngest children.', G('farm-friends')],
    ['🌍', 'Trivia', 'Ten fun facts, win at 8, for ages 9 to 12.', G('trivia')],
    ['🔡', 'Word scramble', 'Unscramble words, with an easy table game feel.', G('word-scramble')],
    ['🇺🇸', 'US state capitals', 'Flash cards for learning state capitals.', D('states')]],
  off: ['Keep a gratitude jar: everyone writes one thing a day on a slip of paper.', 'Write thank-you notes to people who helped you this year.', 'Cook a family recipe together, with an adult handling hot dishes.', 'Make table place cards and decorations from paper and leaves.', 'Go for a walk after the meal and collect autumn leaves.'],
  faq: [
    ['When is Thanksgiving?', 'In the United States it is the fourth Thursday of November, and in Canada it is the second Monday of October.'],
    ['Do we need to celebrate to use this page?', 'No. The gratitude ideas and kitchen maths work for any family at any time of year.'],
    ['How can kids help in the kitchen safely?', 'Let them wash vegetables, measure ingredients and set the table. Adults should handle knives, ovens and anything hot.']] },

{ slug: 'christmas-and-winter', e: '❄️', name: 'Christmas and Winter', title: 'Christmas and Winter Activities for Kids: Games and Maths',
  desc: 'Free Christmas and winter activities for kids: stargazing, jigsaw, memory and colouring games, countdown calculator and cosy offline ideas.',
  when: 'Best in December and January.',
  about: [
    'Winter is the coldest season in the northern hemisphere, running roughly from December to February. In the southern hemisphere the seasons are reversed, so December is summer there. Around the winter solstice in late December, the northern hemisphere has its shortest day and longest night.',
    'Christmas, on 25 December, is a Christian holiday that many families also enjoy in a secular way, with decorations, gifts, music and time with loved ones. Other communities have their own winter celebrations, and many families keep no festival at all. This page is for everyone who wants cosy, creative ideas for the cold, dark months.',
    'Long evenings suit puzzles, stars and slow crafts, and school holidays give extra time at home. Pick what fits your family.'],
  cards: [
    ['🌙', 'Moon and stars', 'A twinkly night-sky game for little ones.', G('moon-and-stars')],
    ['🔭', 'Sky watching', 'Winter skies are often clear. See what is visible tonight.', '../sky.html'],
    ['🧩', 'Jigsaw', 'Rebuild the picture piece by piece.', G('jigsaw-ages-6-8')],
    ['🃏', 'Memory', 'Find the pairs, a classic for family time.', G('memory-ages-6-8')],
    ['🖍️', 'Colouring', 'Paint the picture on screen, ages 3 to 5.', G('colouring-ages-3-5')],
    ['📅', 'Days-to-go calculator', 'Count the days until a holiday or a birthday.', C('dates')],
    ['🔢', 'Decimals worksheet', 'Practise money and decimals, good for budgeting a treat, grade 4.', S('decimals-grade-4')],
    ['🎹', 'Piano', 'Play your own tune.', G('piano')]],
  off: ['Make paper snowflakes by folding and cutting paper, taking care with scissors.', 'Write a letter or draw a card for a faraway relative.', 'Bake simple biscuits with an adult.', 'Look for constellations on a clear night, wrapped up warmly.', 'Start a family reading evening with hot chocolate.'],
  faq: [
    ['Is this page only for Christmas?', 'No. It also covers the wider winter season and is written to suit families whether or not they celebrate Christmas.'],
    ['When is the shortest day of the year?', 'In the northern hemisphere it is around the winter solstice, in late December. In the southern hemisphere the longest day falls around then.'],
    ['What can we do on a dark evening?', 'Puzzles, memory games, stargazing on a clear night and crafts all work well. Pick one and keep it relaxed.']] },

{ slug: 'back-to-school', e: '🎒', name: 'Back to School', title: 'Back to School Activities: Free Maths, Spelling and Typing',
  desc: 'Free back to school practice for kids: times tables, spelling flash cards, typing, telling time, mental maths and daily puzzles. No ads, no sign-up.',
  when: 'Best in August and September, or after any long break.',
  about: [
    'Going back to school is the start of a new term or year after a break. In many northern countries this is late summer, while in the southern hemisphere the school year often starts in January or February. The timing varies by country, so use your own school calendar.',
    'A gentle warm-up before the first day can make the return smoother. Children usually gain more from short, regular practice than from one long session, and starting with things they already know builds confidence. Revisit last year\'s times tables, spelling words and telling the time, then try something a little harder.',
    'The activities here are quick, free and printable where possible. Routines matter too: an earlier bedtime, a packed bag and a calm morning plan help as much as any worksheet.'],
  cards: [
    ['✖️', 'Times tables flash cards', 'Practise all tables 2 to 12 mixed.', D('ttall')],
    ['🔡', 'Spelling words, grade 3', 'Flash cards for common spelling words.', D('spell3')],
    ['⚡', 'Mental maths', 'Quick sums to wake up the brain.', G('mental-math')],
    ['⌨️', 'Typing practice', 'Short lessons to type with more speed.', '../typing.html'],
    ['🕒', 'Telling time worksheet', 'Read analogue clocks, grade 2.', S('telling-time-grade-2')],
    ['🖨️', 'All printable worksheets', 'Choose a topic and grade, with answer keys.', '../worksheets.html'],
    ['📊', 'Average calculator', 'Mean, median, mode and range with the working shown.', C('average')],
    ['🧩', 'Daily puzzles', 'A short daily puzzle to make practice a habit.', '../daily-puzzle.html']],
  off: ['Pack the school bag together the evening before.', 'Practise the walk or bus route and talk through the morning.', 'Make a simple weekly timetable and stick it on the fridge.', 'Read together for fifteen minutes a day.', 'Talk about what the child is looking forward to and what feels worrying.'],
  faq: [
    ['How early should we start practising before school restarts?', 'A week or two of short daily sessions is usually enough. Fifteen minutes is plenty, and starting with easy material helps confidence.'],
    ['Which worksheet should we pick?', 'Choose the grade that your child finds comfortable, then move up one level. Answer keys are included so you can check quickly.'],
    ['Do the flash cards work on a phone?', 'Yes. The study decks run in the browser on phones, tablets and computers, with no sign-up.']] }
];

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function abs(h) { return BASE + '/' + h.replace(/^\.\.\//, ''); }
function jl(o) { return '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>'; }

var HEADER = '<header class="sh"><a class="brand" href="../index.html">🦘 Kangaroo Corner</a><a href="../kids.html">🎮 Fun Zone</a><a href="../study.html">📚 Study</a><a href="../tools.html">🧮 Tools</a><a href="../coding.html">💻 Coding</a><a href="../create.html">🎨 Create</a><a href="../index.html#maths">🏆 Maths Club</a></header>';
var FOOTER = '<div class="sf"><a href="../index.html">All sections</a><a href="../parents.html">Parents &amp; teachers</a><a href="../about.html">About</a><a href="../privacy.html">Privacy</a><a href="../contact.html">Contact</a></div>\n<script src="../config.js"></script><script src="../stats.js"></script>\n<script src="../translate-widget.js"></script></body></html>';
var STYLE = '<style>\n.tl{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;margin:14px 0}\n.tl a.card{display:flex;gap:14px;align-items:center;padding:16px;border:2px solid #cfd8ff;text-decoration:none;color:inherit;min-height:48px}\n.tl .tile-e{font-size:38px;flex:none}\n.tl h3{margin:0 0 4px}\n.when{display:inline-block;background:#fff4d6;border-radius:12px;padding:8px 14px;font-weight:600;margin:6px 0}\n.crumb{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;font-size:.95em;margin:4px 0 0}\n.crumb a{display:inline-flex;align-items:center;min-height:48px;padding:0 4px;color:#364fc7;font-weight:600}\n.crumb span[aria-hidden]{color:#888}\n.more a{display:inline-flex;align-items:center;min-height:44px;padding:4px 8px}\nmain{overflow-wrap:anywhere}\n</style>';

function head(title, desc, slug) {
  var url = BASE + '/seasons/' + slug;
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n' +
    '<title>' + esc(title) + '</title><link rel="canonical" href="' + url + '">\n' +
    '<meta name="description" content="' + esc(desc) + '">\n' +
    '<meta property="og:site_name" content="Kangaroo Corner"><meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(desc) + '"><meta property="og:type" content="website"><meta property="og:url" content="' + url + '"><meta property="og:image" content="' + BASE + '/og-image.png?v=2"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="' + BASE + '/og-image.png?v=2">\n' +
    '<link rel="stylesheet" href="../site.css">\n' + STYLE + '\n';
}
function crumbLd(name, slug) {
  var items = [['Home', BASE + '/index.html'], ['Seasonal hub', BASE + '/seasons/index.html']];
  if (slug !== 'index.html') items.push([name, BASE + '/seasons/' + slug]);
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(function (x, i) { return { '@type': 'ListItem', position: i + 1, name: x[0], item: x[1] }; }) };
}
function cardHtml(c) { return '<a class="card" href="' + c[3] + '"><span class="tile-e">' + c[0] + '</span><div><h3>' + esc(c[1]) + '</h3><span class="muted">' + esc(c[2]) + '</span></div></a>'; }

function page(p) {
  var slug = p.slug + '.html', url = BASE + '/seasons/' + slug;
  var ld = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: p.title, description: p.desc, url: url, inLanguage: 'en', isPartOf: { '@type': 'WebSite', name: 'Kangaroo Corner', url: BASE + '/' },
      mainEntity: { '@type': 'ItemList', numberOfItems: p.cards.length, itemListElement: p.cards.map(function (c, i) { return { '@type': 'ListItem', position: i + 1, name: c[1], url: abs(c[3]) }; }) } },
    crumbLd(p.name, slug),
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(function (f) { return { '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } }; }) }
  ];
  var others = P.filter(function (q) { return q.slug !== p.slug; }).map(function (q) { return '<a href="' + q.slug + '.html">' + q.e + ' ' + esc(q.name) + '</a>'; }).join(' · ');
  return head(p.title, p.desc, slug) + ld.map(jl).join('\n') + '\n</head>\n<body>\n' + HEADER + '\n<main class="sm">\n' +
    '<nav class="crumb" aria-label="Breadcrumb"><a href="../index.html">Home</a><span aria-hidden="true">›</span><a href="index.html">Seasonal hub</a><span aria-hidden="true">›</span><span>' + esc(p.name) + '</span></nav>\n' +
    '<h1>' + p.e + ' ' + esc(p.name) + ': activities for kids and families</h1>\n' +
    '<p class="when">📆 ' + esc(p.when) + '</p>\n' +
    '<h2>About ' + esc(p.name) + '</h2>\n' + p.about.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('\n') + '\n' +
    '<h2>Activities to try</h2>\n<div class="tl">\n' + p.cards.map(cardHtml).join('\n') + '\n</div>\n' +
    '<h2>Offline activity ideas</h2>\n<p>No purchases needed. Ask an adult to help with anything hot or sharp.</p>\n<ul>\n' + p.off.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('\n') + '\n</ul>\n' +
    '<h2>Frequently asked questions</h2>\n' + p.faq.map(function (f) { return '<h3>' + esc(f[0]) + '</h3>\n<p>' + esc(f[1]) + '</p>'; }).join('\n') + '\n' +
    '<h2>More seasonal hubs</h2>\n<p class="more"><a href="index.html">All seasons</a> · ' + others + '</p>\n' +
    '</main>\n' + FOOTER + '\n';
}

function index() {
  var title = 'Seasonal Hub: Holiday and Season Activities for Kids', desc = 'Free activities for every season and holiday: New Year, Valentine\'s Day, spring, Easter, summer, Halloween, Diwali, Thanksgiving, winter and back to school.';
  var ld = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description: desc, url: BASE + '/seasons/index.html', inLanguage: 'en', isPartOf: { '@type': 'WebSite', name: 'Kangaroo Corner', url: BASE + '/' },
      mainEntity: { '@type': 'ItemList', numberOfItems: P.length, itemListElement: P.map(function (p, i) { return { '@type': 'ListItem', position: i + 1, name: p.name, url: BASE + '/seasons/' + p.slug + '.html' }; }) } },
    crumbLd('', 'index.html')
  ];
  var tiles = P.map(function (p) { return '<a class="card" href="' + p.slug + '.html"><span class="tile-e">' + p.e + '</span><div><h3>' + esc(p.name) + '</h3><span class="muted">' + esc(p.when) + '</span></div></a>'; }).join('\n');
  return head(title, desc, 'index.html') + ld.map(jl).join('\n') + '\n</head>\n<body>\n' + HEADER + '\n<main class="sm">\n' +
    '<nav class="crumb" aria-label="Breadcrumb"><a href="../index.html">Home</a><span aria-hidden="true">›</span><span>Seasonal hub</span></nav>\n' +
    '<h1>🗓️ Seasonal hub: activities for every holiday and season</h1>\n' +
    '<p class="lead">Pick an occasion to find games, worksheets, calculators, flash cards and screen-free ideas that fit the time of year. Everything is free, runs in your browser, and has no ads.</p>\n' +
    '<div class="tl">\n' + tiles + '\n</div>\n' +
    '<h2>How the hubs work</h2>\n<p>Each page gives a short, neutral explanation of the occasion, a set of hand-picked activities from across Kangaroo Corner, a list of offline ideas that need no shopping, and a few common questions. We describe festivals plainly and respectfully, and we avoid exact dates for occasions that move from year to year, because the date depends on the calendar your family uses and the year.</p>\n' +
    '<p>You do not need to celebrate an occasion to use its page. Many of the activities, such as the puzzles, the calculators and the flash cards, work well at any time of year.</p>\n' +
    '<h2>Looking for something else?</h2>\n<p><a href="../kids.html">Fun Zone games</a> · <a href="../study.html">Study decks</a> · <a href="../worksheets.html">Printable worksheets</a> · <a href="../tools.html">Calculators</a> · <a href="../coding.html">Coding Corner</a> · <a href="../create.html">Create</a></p>\n' +
    '</main>\n' + FOOTER + '\n';
}

fs.mkdirSync(OUT, { recursive: true });
var files = ['seasons/index.html'];
fs.writeFileSync(path.join(OUT, 'index.html'), index());
P.forEach(function (p) { fs.writeFileSync(path.join(OUT, p.slug + '.html'), page(p)); files.push('seasons/' + p.slug + '.html'); });
fs.writeFileSync('/private/tmp/claude-501/s/416298813150/scratchpad/manifest_seasons.txt', files.map(function (f) { return path.join(__dirname, f); }).join('\n') + '\n');
console.log('wrote ' + files.length + ' pages');
