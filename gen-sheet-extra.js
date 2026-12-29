/* Extra hand-written text for the /sheets/ grade pages (used by gen-sheet-pages.js).
   Per topic id:
     goals[0..5]  one "by the end of this grade" sentence per grade
     mist         common mistakes, each [firstGrade, lastGrade, text]; a page shows up to three that apply
     tipsA/tipsB  two extra practice tips each, [grades 1-3, grades 4-6]
     next         related topics: [topic id, why it helps next]
   Statements about ranges follow worksheets.js and the existing cells in gen-sheet-content.js. */
'use strict';

module.exports = {
  add: {
    goals: [
      'add any two numbers up to 10 and name the answer without counting from one',
      'add two-digit numbers on paper and explain why a ten is carried when the ones reach ten or more',
      'add three-digit numbers in columns, carrying into the tens and the hundreds when needed',
      'add four-digit numbers accurately and use a rounded estimate to spot an answer that cannot be right',
      'add five-digit numbers by carrying through as many as five columns without losing a digit',
      'add six-digit numbers, read the answer aloud in millions and thousands, and check it by swapping the numbers'
    ],
    mist: [
      [1, 2, 'Counting every number from one again for each question. Children who do this are slow and lose their place; teach them to start from the bigger number.'],
      [1, 3, 'Writing the carried ten but forgetting to add it into the next column.'],
      [2, 4, 'Carrying the wrong digit, such as writing the whole 15 under the ones column instead of 5 with a carried 1.'],
      [3, 6, 'Lining numbers up on the left instead of the right, so ones are added to tens. Squared paper fixes this quickly.'],
      [4, 6, 'Accepting an answer without a sense check. A total smaller than one of the two numbers added is always wrong.'],
      [5, 6, 'Dropping the final carry when the answer has one more digit than the numbers added.']
    ],
    tipsA: [
      'Play "make ten" with two dice or a deck without picture cards: find pairs that make 10 and then add a few more.',
      'Build the number with real objects first, such as ten-sticks and unit cubes, then record what you did as a sum.'
    ],
    tipsB: [
      'Time one short sheet, then try to beat your own time while keeping every answer correct. Accuracy first, speed second.',
      'Ask for the estimate before the sum and write it in the margin. Comparing the two builds number sense, not just procedure.'
    ],
    next: [['sub', 'Subtraction undoes addition, so doing both on the same grade shows how the two operations check each other.'], ['mixed', 'Mixed operations make children read the sign before they calculate, which stops automatic adding.'], ['word', 'Word problems show when real situations call for adding, such as "in all" and "altogether".']]
  },
  sub: {
    goals: [
      'take away within 20 and link each subtraction to its matching addition fact',
      'subtract two-digit numbers, exchanging a ten for ten ones when the ones column is too small',
      'subtract three-digit numbers with exchanging in more than one column, including across a zero',
      'subtract four-digit numbers and decide whether to exchange or to count up the gap between close numbers',
      'subtract five-digit numbers carefully and prove the answer by adding it back',
      'subtract six-digit numbers and explain what the answer means as a difference between two large amounts'
    ],
    mist: [
      [1, 2, 'Subtracting the smaller digit from the bigger digit whichever number is on top, for example 52 \u2212 27 turned into 35. Show that the top number must give a ten.'],
      [2, 4, 'Exchanging a ten but forgetting to make the tens digit one smaller.'],
      [3, 5, 'Getting stuck on a zero in the middle, such as 3,005 \u2212 1,278. Practise borrowing from the next non-zero digit and talking it through.'],
      [3, 6, 'Writing the answer in the wrong column because the numbers were not lined up on the right.'],
      [4, 6, 'Not checking. Adding the answer to the smaller number must give the starting number, and it takes ten seconds.'],
      [5, 6, 'Swapping the two numbers so the smaller one is on top and then subtracting. On these sheets the first number is always the bigger one.']
    ],
    tipsA: [
      'Ask "what do I add to the small number to reach the big one?" so subtraction feels like a gap to fill, not a loss.',
      'Use coins: swap a ten for ten ones to see the exchange happen, then write what you did.'
    ],
    tipsB: [
      'For close numbers like 5,003 \u2212 4,998 count up the gap instead of doing a long column. Name the faster method out loud.',
      'Make "add it back" the habit. Children who check each answer catch most of their own slips.'
    ],
    next: [['add', 'Addition on the same grade is the reverse of this sheet, so children can check one with the other.'], ['mixed', 'Mixed operations mean choosing the right operation, which is where subtraction is often mixed up with addition.'], ['word', 'Word problems train the words that signal subtraction, such as "left", "gave away" and "how many more".']]
  },
  mul: {
    goals: [
      'multiply numbers from 1 to 5 as equal groups and know a few answers by heart',
      'recall the 2, 3, 4 and 5 times tables up to \u00d7 10 and spot how the answers grow in steps',
      'know the tables from 2 to 10 in any order, not just in counting-up order',
      'multiply a two-digit number by a single digit by splitting it into tens and ones',
      'use long multiplication for two-digit by two-digit numbers, keeping partial products tidy',
      'multiply a three-digit number by a two-digit number and check it with a rounded estimate'
    ],
    mist: [
      [1, 3, 'Adding instead of multiplying, for example 4 \u00d7 3 answered as 7. Remind children that \u00d7 means groups of.'],
      [2, 4, 'Knowing a table only in order. Ask for 7 \u00d7 4 and for 4 \u00d7 7; they are the same, and children should see that.'],
      [4, 6, 'Multiplying the tens digit but forgetting the ones digit, so only part of the number was multiplied.'],
      [4, 6, 'Forgetting the carried digit when a partial product is more than 9.'],
      [5, 6, 'Not shifting the second row one place left, or not adding the zero placeholder before multiplying by tens.'],
      [5, 6, 'Not estimating first. If 298 \u00d7 11 is near 300 \u00d7 10, the answer should be close to 3,000.']
    ],
    tipsA: [
      'Say tables as a chant and also as questions out of order, such as "what is six fours?" Both ways build recall.',
      'Draw arrays: three rows of four dots shows 3 \u00d7 4 and also 4 \u00d7 3, which makes the swap rule stick.'
    ],
    tipsB: [
      'Keep the same partial-product layout each time so the page looks the same and your child can focus on the numbers.',
      'Use estimation as a gatekeeper: round both numbers, multiply, and only accept an answer of about the same size.'
    ],
    next: [['div', 'Division is the reverse of multiplication, so tables knowledge pays off twice.'], ['mixed', 'Mixed operations ask children to spot the \u00d7 sign among others, which prevents habit errors.'], ['word', 'Word problems with equal groups, tickets and speed show why we multiply.']]
  },
  div: {
    goals: [
      'share small numbers into equal groups and say how many are in each group',
      'divide by 2, 3, 4 and 5 with answers up to 10 and link each fact to a multiplication fact',
      'divide using the tables up to 10, with divisors from 2 to 10',
      'divide two- and three-digit numbers by a single digit using the short written method',
      'divide by numbers from 11 to 25 where the answers are between 10 and 99',
      'divide by numbers up to 99 with whole-number answers, including estimating how big the answer should be'
    ],
    mist: [
      [1, 3, 'Writing the larger number as the answer, or sharing out the wrong way round. A picture of sharing sweets into rows helps.'],
      [2, 4, 'Not linking division to multiplication. If 4 \u00d7 6 = 24, then 24 \u00f7 4 = 6, and that fact family should feel familiar.'],
      [4, 6, 'Dropping a zero in the answer, such as writing 35 instead of 305. Each digit brought down needs an answer digit above it.'],
      [4, 6, 'Starting at the wrong place, for example dividing 7 into 5 instead of looking at the first two digits.'],
      [5, 6, 'Guessing the number of times the divisor goes in without writing a quick multiplication list beside the sum.'],
      [6, 6, 'Not cancelling common zeros, such as 4,240 \u00f7 80, when both numbers end in 0.']
    ],
    tipsA: [
      'Share real objects such as grapes or buttons into plates and count what each plate gets before writing any symbols.',
      'Keep a fact-family card: 3 \u00d7 5 = 15, 5 \u00d7 3 = 15, 15 \u00f7 3 = 5, 15 \u00f7 5 = 3. Ask for the other three facts when you give one.'
    ],
    tipsB: [
      'Before dividing, write the first few multiples of the divisor in the margin. Long division then becomes simple look-ups.',
      'Check every answer by multiplying it by the divisor. Every sheet here has whole-number answers, so the check always works.'
    ],
    next: [['mul', 'Multiplication is the other half of the same facts, so alternate the two sheets in one session.'], ['frac', 'Fractions grow out of sharing, so division confidence makes finding a fraction of a number easy.'], ['word', 'Word problems show sharing and grouping in everyday settings.']]
  },
  mixed: {
    goals: [
      'read the sign in each question and choose the right operation on small numbers',
      'switch between two-digit addition, subtraction and the small tables without mixing them up',
      'work three-digit sums with + and \u2212, and tables facts with \u00d7 and \u00f7, on one sheet',
      'handle four-digit addition and subtraction alongside two-digit \u00d7 one-digit and \u00f7 one-digit',
      'manage five-digit sums with long multiplication and division by numbers from 11 to 25',
      'move quickly between six-digit addition and subtraction, three-digit \u00d7 two-digit, and division by 12 to 99'
    ],
    mist: [
      [1, 6, 'Not reading the sign. Ask your child to circle every sign on the sheet before starting.'],
      [1, 3, 'Doing the operation from the line above because the answer pattern looked the same.'],
      [2, 4, 'Using a subtraction habit on a plus question and writing a smaller answer than either number.'],
      [3, 6, 'Giving a division answer that is bigger than the starting number. Division of a whole number by a number above 1 makes it smaller.'],
      [4, 6, 'Forgetting that the number of digits in an answer should make sense: a product is usually far bigger than the numbers it came from.'],
      [5, 6, 'Rushing the easy-looking lines and making slips on carries and exchanges that would not appear on a one-operation sheet.']
    ],
    tipsA: [
      'Colour the signs: green for plus, red for minus, blue for times, orange for divide. The colour makes the sign hard to miss.',
      'Let your child choose which line to do first and tell you the operation before calculating.'
    ],
    tipsB: [
      'After each line, say the estimate aloud. Mixed sheets reward children who ask whether the answer has the right size.',
      'Mark with the answer key and sort wrong answers by operation. It shows which skill to practise next.'
    ],
    next: [['add', 'If most mistakes are on plus lines, go back to a single-operation addition sheet at this grade.'], ['mul', 'A mixed sheet exposes weak tables quickly. Follow up with a multiplication sheet if times questions go wrong.'], ['word', 'Word problems add a reading step: children must decide what to do, then do it.']]
  },
  place: {
    goals: [
      'say what each digit in a two-digit number is worth, such as the 7 in 71 meaning 70',
      'read and write three-digit numbers as hundreds, tens and ones',
      'write four-digit numbers in expanded form and name the thousands, hundreds, tens and ones',
      'work with ten thousands in five-digit numbers and keep zeros in the right places',
      'read six-digit numbers, with the hundred thousands place and commas',
      'work with numbers up to the millions and say the value of any digit in them'
    ],
    mist: [
      [1, 3, 'Saying the digit instead of its value, for example the 7 in 71 is called 7 instead of 70.'],
      [2, 4, 'Leaving out a zero when a place is empty, so 4 thousands + 0 hundreds + 5 ones becomes 45 instead of 4,005.'],
      [3, 6, 'Writing a number by how it sounds instead of by place value, such as twelve thousand written as 1,200 instead of 12,000.'],
      [4, 6, 'Counting places from the left instead of the right, so the ones place is named wrongly.'],
      [5, 6, 'Misreading commas, for example treating 12,685 as twelve and then 685 as separate numbers.'],
      [6, 6, 'Forgetting that the millions place is the seventh digit from the right in a seven-digit number.']
    ],
    tipsA: [
      'Use a place-value chart on the table and push counters into columns. Moving counters makes the idea physical.',
      'Make numbers with digit cards, then swap two cards and ask how the value changed.'
    ],
    tipsB: [
      'Say big numbers aloud with their place names: "thirty-eight thousand, six hundred and fifty-three". Speaking links symbols to value.',
      'Ask what happens to a number if you add 1 to one place, such as adding 1 ten thousand to 94,058.'
    ],
    next: [['round', 'Rounding is place value in action: you look at one digit to decide about the one to its left.'], ['add', 'Column addition rests on place value, because each column is a different size.'], ['dec', 'Decimals extend the place-value chart to the right of the ones, so the ideas carry straight across.']]
  },
  round: {
    goals: [
      'round numbers from 11 to 99 to the nearest ten, with a clear rule for numbers ending in 5',
      'round three-digit numbers to the nearest ten and see the number line in their head',
      'round numbers up to 9,999 to the nearest ten or hundred',
      'choose between rounding to ten, hundred or thousand, and explain which digit decides',
      'round numbers up to 100,000 to any place, including ten thousand',
      'round large whole numbers and round decimals to a whole number or to one decimal place'
    ],
    mist: [
      [1, 3, 'Rounding down every time. Say the rule out loud: 5 or more goes up, 4 or less stays.'],
      [2, 4, 'Looking at the wrong digit, for example the tens digit when rounding to the nearest hundred, instead of the digit just to the right of the place being rounded.'],
      [3, 6, 'Leaving the digits after the rounded place instead of replacing them with zeros, so 6,227 to the nearest hundred is written as 6,227 or 6,270 instead of 6,200.'],
      [4, 6, 'Not carrying when rounding up a 9, such as 19,540 to the nearest thousand becoming 19,000 instead of 20,000.'],
      [5, 6, 'Rounding to the wrong place because the question asked for ten thousand but the child rounded to thousand.'],
      [6, 6, 'Dropping the decimal digit when rounding to a tenth, so 601.55 becomes 601 instead of 601.6.']
    ],
    tipsA: [
      'Draw a number line from 10 to 20 and put a cross at 15. Children see why 15 goes up and 14 goes down.',
      'Round the age of everyone in the family to the nearest ten, then discuss who is closest to a boundary.'
    ],
    tipsB: [
      'Underline the digit to keep, circle the digit to its right, then decide. Two marks make the method visible.',
      'Use rounding for estimates in real life: the price of a basket, a car journey, a football crowd.'
    ],
    next: [['place', 'Place value sheets help children name the digit that decides the rounding.'], ['add', 'Rounding is the key to estimating addition answers and catching big mistakes.'], ['dec', 'Decimal sheets use the same rule one place to the right of the ones.']]
  },
  frac: {
    goals: [
      'compare and add fractions that share a denominator, such as 2/8 + 3/8',
      'give answers in the simplest form for same-denominator sums',
      'compare, add and simplify fractions confidently with same denominators',
      'add fractions to make mixed numbers, compare them and simplify the answer',
      'add fractions where one denominator is a multiple of the other, and simplify',
      'compare, add and simplify with unlike denominators'
    ],
    mist: [
      [1, 4, 'Adding the denominators as well as the numerators, so 2/8 + 3/8 becomes 5/16. The pieces stay the same size, so the denominator stays.'],
      [1, 6, 'Thinking the bigger denominator means the bigger fraction. One eighth is smaller than one fifth because the whole is cut into more pieces.'],
      [3, 6, 'Not simplifying. 4/8 is correct, but it should be written as 1/2 on a simplify question.'],
      [4, 6, 'Leaving an improper fraction such as 7/4 when a mixed number was needed.'],
      [5, 6, 'Changing the denominator but not the numerator, so 1/3 becomes ?/6 with the wrong top number.'],
      [5, 6, 'Dividing only the top by the common factor when simplifying, instead of the top and the bottom.']
    ],
    tipsA: [
      'Fold paper strips into halves, quarters and eighths and lay them side by side so children can see equivalent pieces.',
      'Cut a pizza drawing and ask which is more: 2 of 6 slices or 2 of 8 slices. Let the picture answer.'
    ],
    tipsB: [
      'Ask your child to say why before they say what: "the pieces are different sizes, so I need a common denominator".',
      'Check simplified answers by multiplying back up. If 10/11 times 3 does not give 30/33, something went wrong.'
    ],
    next: [['div', 'Fractions are division in disguise. Dividing top by bottom shows the size of the fraction.'], ['dec', 'Decimals are fractions with tenths, hundredths and so on. Both sheets show the same numbers in different clothes.'], ['pct', 'Percentages are fractions out of 100, so fraction confidence makes percentage work easier.']]
  },
  dec: {
    goals: [
      'add and subtract tenths, such as 0.2 + 0.6, and know that ten tenths make one whole',
      'add and subtract tenths with confidence and read each answer aloud as tenths',
      'add and subtract numbers with one decimal place, with answers up to 9.9',
      'add and subtract one-decimal-place numbers up to 99.9, lining up the decimal points',
      'add and subtract hundredths and multiply a decimal by a single digit',
      'add, subtract, multiply and divide with hundredths and place the decimal point correctly'
    ],
    mist: [
      [1, 4, 'Treating the digits either side of the point as two separate numbers, so a sum of ten tenths is written as 0.10 instead of 1. Ten tenths make one whole.'],
      [3, 6, 'Lining up the digits on the right instead of lining up the decimal points.'],
      [3, 6, 'Thinking a decimal with more digits is bigger, so 0.45 is judged bigger than 0.5. Compare the tenths digit first, then the hundredths.'],
      [4, 6, 'Dropping a trailing zero and then misaligning the next sum, such as writing 5.8 and 6.40 in the same column.'],
      [5, 6, 'Misplacing the point in a product. The answer must have as many decimal places as the numbers multiplied together.'],
      [5, 6, 'Forgetting that dividing a decimal by a whole number keeps the point in the same place as in the starting number.']
    ],
    tipsA: [
      'Use a ruler: a centimetre is split into ten millimetres, so 0.3 cm is three small steps. It makes tenths concrete.',
      'Show money: 0.5 of a dollar is 50 cents. Children already know a lot about decimals from coins.'
    ],
    tipsB: [
      'Convert to whole numbers before calculating: think of 22.8 + 93.3 as 228 + 933 tenths, then put the point back.',
      'Estimate with whole numbers first so the answer\'s size is clear before the digits are placed.'
    ],
    next: [['place', 'Place value is the base for decimals. Practise it first if tenths and hundredths feel shaky.'], ['frac', 'Fractions and decimals describe the same numbers; seeing both builds understanding.'], ['pct', 'Percentages use hundredths, so decimal skills carry across.']]
  },
  pct: {
    goals: [
      'find 50% of an even number up to 60, understanding that it is a half',
      'find 50% of an even number up to 100 and relate it to halving',
      'find 10%, 50% and 100% of numbers up to 100',
      'find 10%, 20%, 25%, 50% and 75% of numbers up to 400',
      'find a percentage of a number and work out what percent one number is of another',
      'find a percent of a number, a percent from two numbers, and increase or decrease a number by a percent'
    ],
    mist: [
      [1, 3, 'Thinking 50% means 50 of anything. It means one half of the amount in the question.'],
      [3, 6, 'Using the percentage number as the divisor, so 20% of 80 becomes 80 \u00f7 20. Find 10% first by dividing by 10, then double it for 20%.'],
      [4, 6, 'Treating 75% as "a bit less than a whole" instead of three quarters. Find a quarter, then multiply by 3.'],
      [5, 6, 'Putting the numbers the wrong way round in "what percent": it is the part over the whole, times 100.'],
      [6, 6, 'Finding the percentage but stopping before adding it or taking it away on an increase or decrease question.'],
      [5, 6, 'Mixing up 5% with 50%. Five percent is half of 10%, a much smaller amount than a half.']
    ],
    tipsA: [
      'Link percent to money: 50% of $20 is $10. Children enjoy working out half-price signs.',
      'Use a hundred grid. Colour 25 squares for 25% and see a quarter appear.'
    ],
    tipsB: [
      'Build every percentage from 10%: 10% is dividing by 10, 20% is twice that, 5% is half of 10%.',
      'Find real sale prices in a shop leaflet and work out the new price before looking at the sticker.'
    ],
    next: [['frac', 'Percentages are fractions out of 100. Switching between them is a key skill at this level.'], ['dec', 'Decimals and percentages are linked by moving the point two places.'], ['word', 'Sale-price and discount stories use percentages in real life.']]
  },
  eq: {
    goals: [
      'find the missing number in a sum such as ? + 5 = 8, by counting on or taking away',
      'find the missing number in ? + a = b and ? \u2212 a = b by choosing the opposite operation',
      'solve x + a = b, x \u2212 a = b and a \u00d7 x = b, and check each answer by putting it back',
      'solve one-step equations with all four operations, including x \u00f7 a = b',
      'solve two-step equations such as 3x + 5 = 20 by undoing in the right order',
      'solve two-step equations with plus or minus, and explain each step in words'
    ],
    mist: [
      [1, 3, 'Adding the two numbers in the question instead of finding the missing one, so ? + 5 = 8 becomes 13.'],
      [2, 4, 'Using the same operation instead of the opposite, such as adding when the equation already has a plus.'],
      [3, 6, 'Doing the operation to one side only. Whatever you do to one side must also be done to the other.'],
      [4, 6, 'Mixing up the order for two-step equations. Undo the plus or minus first, then undo the multiplication.'],
      [5, 6, 'Not checking by substituting back. The check takes seconds and catches almost every error.'],
      [5, 6, 'Dropping the sign of the number being moved, so 8x \u2212 38 = 98 becomes 8x = 60 instead of 8x = 136.']
    ],
    tipsA: [
      'Use a hidden-number game: put counters under a cup and ask how many are hidden when the total is known.',
      'Draw a bar model: a long bar for the total split into a known part and a gap marked with a question mark.'
    ],
    tipsB: [
      'Ask for each step in words: "I undo the plus by taking away". It makes the logic explicit.',
      'Make up equations for each other from a secret number. Writing your own is a strong way to understand the structure.'
    ],
    next: [['pattern', 'Patterns lead to rules and formulas, which is where equations come from.'], ['word', 'Word problems turn stories into equations, the first real use of algebra.'], ['mixed', 'Mixed operations keep the four operations fluent, which equations rely on.']]
  },
  word: {
    goals: [
      'solve simple add, take-away and compare stories within 10',
      'work out equal-groups, sharing, add and take-away stories',
      'solve money, perimeter and area stories',
      'solve fraction-of-a-number and speed stories',
      'solve buying-with-change stories and find the average of three scores',
      'solve all the earlier story types plus sale-price percentage questions'
    ],
    mist: [
      [1, 6, 'Picking numbers out of the story and adding them without deciding what the question asks.'],
      [1, 3, '"How many more" is not "how many in all". The first is a difference, the second is a sum.'],
      [2, 4, 'Multiplying when the story shares equally, or dividing when it describes equal bags.'],
      [3, 6, 'Giving the answer without the unit, such as dollars, centimetres or square metres.'],
      [4, 6, 'Answering with the first step of a two-step story, for example giving the total cost when the question asks for change.'],
      [5, 6, 'Mixing perimeter and area: perimeter is around the edge, area is the space inside.']
    ],
    tipsA: [
      'Act out the story with toys. Showing the action first makes the operation obvious.',
      'Draw a quick picture or bar for each story before writing any numbers.'
    ],
    tipsB: [
      'Read the question twice and underline what is being asked before touching the numbers.',
      'Write a sentence answer with the unit. It forces children to check their answer is sensible.'
    ],
    next: [['add', 'If the stories with plus go wrong, return to addition for the same grade.'], ['mul', 'Equal-group stories lean on multiplication, so a quick tables session helps.'], ['pct', 'The later sale-price stories use percentages, so percentage practice helps there.']]
  },
  time: {
    goals: [
      'read o\'clock and half past times and write them as digital times such as 8:30',
      'tell quarter past, quarter to, and minutes past and to the hour, and write them digitally',
      'find a time after a given number of minutes, in steps of five',
      'work out how long it takes from a start time to an end time',
      'convert between 12-hour times with am and pm and 24-hour times',
      'add any number of minutes to a time and find elapsed time, including across the hour'
    ],
    mist: [
      [1, 3, 'Writing half past 8 as 8:03 or 8:5. Half an hour is 30 minutes, not 3 or 5.'],
      [2, 4, '"To" times are in the hour before: twenty to one is 12:40, not 1:40.'],
      [3, 5, 'Treating 60 minutes like 100 and carrying at 100 when adding minutes.'],
      [4, 6, 'Subtracting the clock numbers straight, so from 10:30 to 1:20 gives a negative answer. Go to the next hour first.'],
      [5, 6, 'Adding 12 to a 12 pm time, which is already 12 in 24-hour time, and writing 24:20 instead of 12:20.'],
      [5, 6, 'Writing 6:36 am in 24-hour time as 6:36. The hour needs a leading zero, so it becomes 06:36.']
    ],
    tipsA: [
      'Put a real clock with moving hands on the table and let your child set the time before they write it.',
      'Ask for the time at key moments each day: breakfast, bus, bedtime. Real times stick best.'
    ],
    tipsB: [
      'Use a number line for elapsed time: jump to the next hour, then add the rest. It beats subtracting clock numbers.',
      'Look at a train or TV schedule and work out how long each journey or programme takes.'
    ],
    next: [['add', 'Adding minutes is addition with 60 as the carry, so addition practice helps.'], ['sub', 'Finding how long something takes is a subtraction problem in disguise.'], ['word', 'Word problems put time in real settings such as films, lessons and journeys.']]
  },
  pattern: {
    goals: [
      'say the next number when counting in steps of 1, 2, 5 or 10',
      'count on or back in steps of 2, 3, 4, 5 and 10 and find the missing number',
      'find a missing number at the end or in the middle, with steps up to 10 and 25',
      'spot bigger steps and patterns that double or triple',
      'recognise square numbers, add-the-last-two patterns, halving and multiplying patterns',
      'work out rules for cubes and patterns whose steps themselves grow'
    ],
    mist: [
      [1, 3, 'Looking only at the first two numbers and assuming that rule fits the whole line.'],
      [2, 4, 'Getting the direction wrong on a counting-back pattern and adding instead of subtracting.'],
      [3, 6, 'Missing a blank in the middle because the child only works from left to right. Check both neighbours.'],
      [4, 6, 'Confusing "add 10 each time" with "multiply by 10". Check the gaps first.'],
      [5, 6, 'Only trying a constant step when the pattern is a different rule, such as adding the last two numbers.'],
      [5, 6, 'Giving up when the gaps are not all the same. Look at how the gaps change.']
    ],
    tipsA: [
      'Count in steps while jumping on stairs or stepping stones, so the pattern is felt as well as seen.',
      'Use a hundred square and colour every number in a pattern to see the shape it makes.'
    ],
    tipsB: [
      'Write the gaps between the numbers underneath the line. If the gaps are the same, the rule is easy to find.',
      'Make a pattern for your child with a hidden rule and let them guess the next three numbers.'
    ],
    next: [['mul', 'Many patterns are times-table sequences, so tables knowledge speeds up pattern work.'], ['eq', 'Finding a rule is the first step toward writing it as an equation.'], ['add', 'Patterns that add the same step each time rely on quick, accurate addition.']]
  }
};
