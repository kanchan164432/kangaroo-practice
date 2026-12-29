/* Hand-written content for the /sheets/ landing pages. Used by gen-sheet-pages.js.
   Facts in "learn" and "types" follow the real ranges in worksheets.js (grade 1 to 6).
   Each cell is [learn, types, tip]. */
'use strict';

var T = [];
function topic(o) { T.push(o); }

topic({
  id: 'add', slug: 'addition', name: 'Addition',
  blurb: 'Addition is the first operation children master and the one every other operation leans on. These sheets grow from single-digit facts to six-digit column sums, and every sheet comes with an answer key.',
  progress: 'The numbers grow by one digit each grade: totals to 20 in grade 1, then two, three, four, five and finally six-digit numbers.',
  teacher: 'Use these as a warm-up. Five minutes of ten sums at the start of a lesson keeps column addition sharp without taking over the day.',
  cells: [
    ['Children add two numbers from 1 to 10, so every total is 20 or less. The goal is to know pairs such as 6 + 7 without counting from one, and to see that 4 + 5 and 5 + 4 give the same answer.', 'Single-digit plus single-digit, totals up to 20', 'Keep counters, buttons or fingers close at first, then ask your child to cover them and try again. Short daily bursts beat one long session.'],
    ['Two-digit numbers are added now, and answers can pass 100. This is where carrying (regrouping ten ones into a ten) first appears, as in 47 + 38.', 'Two-digit plus two-digit, with and without carrying', 'Ask what happens in the ones column first. If the ones make ten or more, a ten moves across. Drawing tens as sticks and ones as dots shows why.'],
    ['Three-digit addition with sums up to 1,998. Carrying can happen in the tens, the hundreds or both, and neat column alignment starts to matter.', 'Three-digit plus three-digit, carrying into tens and hundreds', 'Squared graph paper helps: one digit per square keeps the columns straight, and many wrong answers at this level are alignment slips, not maths slips.'],
    ['Four-digit numbers with totals up to 19,998. Children should be quick with the column method and learn to estimate first, so they notice an answer that is far off.', 'Four-digit plus four-digit, with a rounding check', 'Round both numbers and estimate before calculating. If 4,862 + 3,917 comes out near 2,000, the estimate of about 8,800 shows something went wrong.'],
    ['Five-digit numbers with totals up to 199,998. The sums are long, so careful carrying across up to five columns is the whole skill.', 'Five-digit plus five-digit long column sums', 'Praise checking. Adding the columns again from the other direction, or swapping the two numbers, is a quick and reliable second opinion.'],
    ['Six-digit numbers with totals just under two million. Children need dependable column addition and should be able to read very large answers aloud.', 'Six-digit plus six-digit, totals up to 1,999,998', 'Ask your child to read the answer aloud in thousands ("one million, two hundred and..."). It ties the sum to place value and exposes misplaced digits.']
  ]
});

topic({
  id: 'sub', slug: 'subtraction', name: 'Subtraction',
  blurb: 'Subtraction is about taking away, finding the difference and undoing addition. On these sheets the first number is always bigger than the number taken away, so no answer is ever negative.',
  progress: 'Starts with taking away within 20 in grade 1, then moves up one digit each grade, ending with six-digit numbers.',
  teacher: 'Pair each subtraction sheet with the matching addition sheet from the same grade. Children who can check one with the other learn both faster.',
  cells: [
    ['Take away within 20. The starting number is at most 20 and the answer is never negative. Children link subtraction to taking objects away and to the matching addition fact.', 'Subtract from numbers up to 20, answers 0 to 19', 'Say the related addition. If 14 \u2212 6 is hard, ask what you add to 6 to reach 14. A number line or ten-frame makes the gap visible.'],
    ['Two-digit subtraction where the number taken away is never bigger than the start. Some questions need exchanging a ten for ten ones, as in 62 \u2212 27.', 'Two-digit minus two-digit, with and without exchanging', 'Use base-ten blocks or a drawing. Break one ten stick into ten ones when the ones column is too small. Seeing the exchange explains the rule.'],
    ['Three-digit subtraction. Exchanging may be needed in more than one column, and a zero in the middle of the number makes it trickier.', 'Three-digit minus three-digit with exchanging', 'Teach the check by adding: the answer plus the smaller number should give back the starting number. It turns every sum into a self-marking one.'],
    ['Four-digit subtraction. The answer can be small even when both numbers are large, so children learn to think about the gap between two numbers instead of always exchanging.', 'Four-digit minus four-digit', 'Look for numbers that are close together and count up. For 5,003 \u2212 4,998 the gap is just 5, and counting up is quicker than any column method.'],
    ['Five-digit subtraction with numbers up to 99,999. Mistakes usually come from exchanging across several columns, so a tidy layout matters most.', 'Five-digit minus five-digit', 'Estimate first by rounding both numbers to the nearest thousand, then compare the estimate with the exact answer.'],
    ['Six-digit subtraction with numbers up to 999,999. Fluent column subtraction plus a quick sense check of the size of the answer are the aims.', 'Six-digit minus six-digit', 'Check with addition after every sum. Ten minutes on four or five questions is plenty at this size.']
  ]
});

topic({
  id: 'mul', slug: 'multiplication', name: 'Multiplication',
  blurb: 'Multiplication is repeated equal groups, and fast recall of the times tables unlocks almost everything later in maths. These sheets build from small facts to long multiplication.',
  progress: 'Grade 1 uses tables up to 5 \u00d7 5. By grade 3 all tables to 10 \u00d7 10 are mixed, and grades 4 to 6 move to multi-digit methods.',
  teacher: 'Tables are best learned a few at a time, then mixed. Start the week with a lower grade sheet for confidence, then move up.',
  cells: [
    ['Both numbers run from 1 to 5, so the biggest product is 25. Children think of multiplication as equal groups or repeated addition.', 'Facts with both numbers from 1 to 5', 'Use real groups: three plates with four biscuits on each. Skip counting in 2s, 5s and 10s out loud builds the foundation.'],
    ['One number runs from 2 to 5 and the other from 1 to 10, so the 2, 3, 4 and 5 times tables are covered in full.', '2, 3, 4 and 5 times tables up to \u00d7 10', 'Chant or sing the tables, then mix the order. Knowing 3 \u00d7 4 = 4 \u00d7 3 halves the number of facts to learn.'],
    ['Both numbers run from 2 to 10, so every table up to 10 \u00d7 10 appears in a shuffled order. Fast recall is the target.', 'Tables from 2 to 10 in mixed order', 'Spend extra time on the usual troublemakers such as 6 \u00d7 7, 7 \u00d7 8 and 9 \u00d7 7. Little and often beats one long session.'],
    ['A two-digit number is multiplied by a single digit, such as 46 \u00d7 7. Children use the column method or split the number into tens and ones.', 'Two-digit \u00d7 one-digit', 'Show the split: 46 \u00d7 7 is 40 \u00d7 7 plus 6 \u00d7 7. Writing both parts down shows exactly where an answer went wrong.'],
    ['Two-digit times two-digit, with both numbers between 11 and 99. Long multiplication needs tables, place value and addition all at once.', 'Two-digit \u00d7 two-digit long multiplication', 'Estimate first: 38 \u00d7 52 is about 40 \u00d7 50 = 2,000. Then use a grid or the column method and compare with the estimate.'],
    ['A three-digit number times a two-digit number, for example 347 \u00d7 28. These are multi-step calculations where tidy layout and checking matter.', 'Three-digit \u00d7 two-digit', 'Remind your child that the second row is shifted one place left because it is really tens. A rough estimate catches most slips.']
  ]
});

topic({
  id: 'div', slug: 'division', name: 'Division',
  blurb: 'Division means sharing equally or finding how many groups fit. Every question on these sheets has a whole-number answer with nothing left over, so the focus stays on the method and the times tables.',
  progress: 'Grades 1 and 2 use the small tables backwards. Grade 3 covers all tables to 10, then grades 4 to 6 move to short and long division.',
  teacher: 'Division and multiplication are two views of the same fact. Mix a multiplication sheet and a division sheet from the same grade to show the link.',
  cells: [
    ['Sharing small numbers into equal groups. The divisor is 2 to 5 and the answer is 1 to 5, and every answer is a whole number.', 'Divide by 2 to 5, answers up to 5', 'Share real objects one at a time into cups. Link to multiplication: 15 \u00f7 3 asks what times 3 makes 15.'],
    ['The divisor is 2 to 5 and the answer goes up to 10, so the 2, 3, 4 and 5 tables are used backwards.', 'Divide by 2 to 5, answers up to 10', 'Say the whole fact family together: 3 \u00d7 8 = 24, 8 \u00d7 3 = 24, 24 \u00f7 3 = 8 and 24 \u00f7 8 = 3.'],
    ['Divisors and answers both run from 2 to 10, so all the tables up to 10 \u00d7 10 are tested backwards.', 'Tables division, divisors 2 to 10', 'If a division stalls, count up the times table. For 56 \u00f7 7, say 7, 14, 21 and so on until 56. It is slower but reliable, and it builds recall.'],
    ['Divisors from 2 to 9 with two-digit answers, so the numbers being divided reach the hundreds. Short division (the bus-stop method) begins here.', 'Two- and three-digit numbers divided by one digit', 'Write the bus-stop layout big and slow. Work left to right: how many times does it go in, write it above, carry the remainder to the next digit.'],
    ['Divisors from 11 to 25 with two-digit answers, so the starting number can reach almost 2,500. Children use long division or chunking.', 'Divide by 11 to 25, answers 10 to 99', 'Chunking is friendlier. Take away 10 lots of the divisor, then smaller multiples. Write the divisor times 2, 3, 4 and 5 in a mini list first.'],
    ['Divisors from 12 to 99 with answers from 11 to 99, so the starting numbers reach nearly 10,000. Long division with larger divisors.', 'Divide by 12 to 99, whole answers', 'Check every answer by multiplying back. Estimate by rounding the divisor: 2,184 \u00f7 28 is close to 2,100 \u00f7 30 = 70.']
  ]
});

topic({
  id: 'mixed', slug: 'mixed-operations', name: 'Mixed Operations',
  blurb: 'A mixed sheet shuffles addition, subtraction, multiplication and division together, so children have to read the sign every time. It is a good test of what is secure and what only works when the sums come in a block.',
  progress: 'The number sizes match the single-operation sheets of the same grade, so a grade 4 mixed sheet uses grade 4 addition, subtraction, multiplication and division.',
  teacher: 'Mixed sheets make useful low-stress weekly checks. Sort errors into careless slips and real gaps, and only re-teach the gaps.',
  cells: [
    ['A mix of adding and taking away within 20, plus the small multiplication and division facts with numbers up to 5. Reading each sign before starting is the main skill.', 'Sign reading with +, \u2212, \u00d7 and \u00f7 on small numbers', 'Circle each sign with a coloured pencil before solving. It is the quickest cure for adding when the sign said subtract.'],
    ['Two-digit adding and subtracting mixed with the 2 to 5 tables and sharing. Children switch method from one question to the next.', 'Two-digit + and \u2212 with small \u00d7 and \u00f7', 'Before any writing, ask "what is this question asking me to do?" Switching methods question by question is a real skill.'],
    ['Three-digit adding and subtracting together with all the tables up to 10 and matching division.', 'Three-digit + and \u2212 with tables \u00d7 and \u00f7', 'Mark the sheet together and sort the mistakes into "careless" and "did not know". Only the second kind needs re-teaching.'],
    ['Four-digit addition and subtraction, two-digit by one-digit multiplication and division with answers up to 99.', 'Four-digit + and \u2212, two-digit \u00d7 one-digit, \u00f7 one digit', 'Question difficulty now varies a lot. Teach your child to glance at the sum and decide whether it needs paper or can be done in the head.'],
    ['Five-digit addition and subtraction, two-digit times two-digit multiplication and division by 11 to 25.', 'Five-digit + and \u2212, long \u00d7, \u00f7 by 11 to 25', 'Ask for working to be written down and not rubbed out. Tidy working makes an error easy to find afterwards.'],
    ['Six-digit adding and subtracting, three-digit times two-digit multiplication and division by 12 to 99. This is the hardest mixed sheet in the set.', 'Six-digit + and \u2212, three-digit \u00d7 two-digit, \u00f7 by 12 to 99', 'Choose 10 problems rather than 30, or split the sheet over two sittings. Accuracy matters more than speed at this level.']
  ]
});

topic({
  id: 'place', slug: 'place-value', name: 'Place Value',
  blurb: 'Place value explains why the 4 in 4,000 is worth more than the 4 in 40. Every column method, every rounding rule and every decimal depends on it.',
  progress: 'Two-digit numbers in grade 1, then one extra digit each grade, reaching seven-digit numbers in the millions in grade 6.',
  teacher: 'Three question styles are mixed on each sheet: the value of a digit, which digit sits in a named place, and writing a number from an expanded form.',
  cells: [
    ['Two-digit numbers: what the tens digit and the ones digit stand for, and why 47 and 74 are different numbers.', 'Value of a digit in a two-digit number', 'Use bundled sticks or ten-frames. Let your child build 47 as 4 tens and 7 ones, then build 74 and compare.'],
    ['Three-digit numbers with hundreds, tens and ones. The same digit means different amounts in different places.', 'Hundreds, tens and ones in three-digit numbers', 'Place-value cards (100, 20 and 7 stacked to make 127) are cheap to make from paper and work very well.'],
    ['Four-digit numbers, so thousands appear. Some questions ask for a number from an expanded form such as 2 thousands + 5 hundreds + 0 tens + 3 ones.', 'Thousands, hundreds, tens and ones, expanded form', 'Zeros are the usual stumbling block. Ask what sits in the tens place of 4,058 and let your child explain why the zero still has to be written.'],
    ['Five-digit numbers with ten thousands. Children read, write and decode numbers such as 62,305.', 'Five-digit numbers and ten thousands', 'Read the numbers aloud and pause at the comma: "sixty-two thousand, three hundred and five". Words and digits then line up.'],
    ['Six-digit numbers up to the hundred thousands. Questions ask for the value of a digit or which digit is in a named place. Expanded-form questions use numbers of up to five digits.', 'Six-digit numbers and hundred thousands', 'Draw a place-value chart with headings. Ask your child to change one digit and say how much bigger or smaller the number became.'],
    ['Seven-digit numbers, into the millions. One digit can be worth as much as 9,000,000 or as little as 1.', 'Seven-digit numbers and millions', 'Real large numbers make millions feel real, for example the population of a city or the seats in a stadium. Ask your child to write one in digits.']
  ]
});

topic({
  id: 'round', slug: 'rounding', name: 'Rounding',
  blurb: 'Rounding swaps a number for a nearby, easier one. It is the basis of estimating and a quick way to check an answer. On these sheets a number exactly halfway rounds up.',
  progress: 'Grade 1 rounds to the nearest ten. Later grades add hundreds, thousands and beyond, and grade 6 adds decimals.',
  teacher: 'Pair rounding with an addition or multiplication sheet. Ask pupils to estimate each answer by rounding, then compare with the exact answer.',
  cells: [
    ['Numbers from 11 to 99 are rounded to the nearest ten. The class rule is that a number halfway between two tens, like 35, rounds up.', 'Nearest ten, numbers from 11 to 99', 'Use a number line with the tens marked. Ask which ten is closer, and show that 35 sits exactly in the middle so the rule says go up.'],
    ['Numbers up to 999 are rounded to the nearest ten, so answers can carry across a hundred, as 297 becomes 300.', 'Nearest ten, numbers up to 999', 'Look only at the ones digit: 0 to 4 stays, 5 to 9 goes up. Ask for an example where rounding up changes the tens and hundreds digit.'],
    ['Numbers between 101 and 9,999 are rounded to the nearest ten or the nearest hundred. Children must pick the correct digit to look at.', 'Nearest ten or hundred, numbers up to 9,999', 'Underline the digit in the rounding place, then circle the digit to its right. Two marks, then one decision.'],
    ['Numbers up to 99,999 are rounded to the nearest ten, hundred or thousand.', 'Nearest ten, hundred or thousand', 'Show why rounding is useful: round both numbers in 6,842 + 2,317 and estimate the total before working it out.'],
    ['Numbers up to 999,999 are rounded to any place from the nearest ten up to the nearest hundred thousand.', 'Rounding to any place up to 100,000', 'Only the digit just to the right of the rounding place decides. Test with 449,999: the 4 says round down, even though all those 9s follow.'],
    ['Large numbers are rounded to the nearest hundred, thousand, ten thousand or hundred thousand. Some questions give a number with two decimal places to round to the nearest whole number or tenth.', 'Large numbers, plus decimals to a whole number or a tenth', 'For decimals, underline the rounding digit, look right and decide. 12.46 to the nearest tenth is 12.5, not 12.4.']
  ]
});

topic({
  id: 'frac', slug: 'fractions', name: 'Fractions',
  blurb: 'These sheets mix three skills: comparing fractions, adding them and simplifying them. Answers are always given in simplest form, using a mixed number when the answer is more than 1.',
  progress: 'Grades 1 and 2 compare and add fractions with the same denominator. Simplifying arrives in grade 3, mixed numbers in grade 4 and unlike denominators in grades 5 and 6.',
  teacher: 'Fraction walls and paper strips are worth more than any worksheet. Use a sheet to practise, and a strip to explain the answers children get wrong.',
  cells: [
    ['Early fraction work with the same denominator, from halves up to tenths. Children compare two fractions and add them, with the total never more than one whole.', 'Compare and add fractions with the same denominator', 'Cut a pizza, apple or paper strip. To compare 3/8 and 5/8, count equal slices: with same-size pieces, more pieces means more.'],
    ['The same denominators as before, 2 to 10, but now answers are given in simplest form, so 3/8 + 1/8 = 4/8 is written as 1/2.', 'Same-denominator compare and add, simplest-form answers', 'Ask "is there a bigger piece we could use?" to prompt simplifying. Fold a paper strip to show that 4/8 and 1/2 cover the same length.'],
    ['A third question type appears: simplifying a fraction such as 6/9 to 2/3 by dividing top and bottom by the same number. Comparing can now involve different denominators and equivalent fractions.', 'Compare, add same denominators, simplify', 'Teach simplifying as "divide both numbers by the same number". Find a number that goes into the top and the bottom, then check no bigger one remains.'],
    ['Denominators now go up to 12, and the total of two fractions can pass 1, so answers such as 1 3/8 (a mixed number) appear.', 'Add to mixed numbers, compare, simplify', 'Draw a full circle and part of a second one to show that 7/5 is one whole and 2/5. The picture makes the mixed number make sense.'],
    ['Fractions with different denominators are added where one denominator is a multiple of the other, such as 1/3 + 1/6. Children find a common denominator.', 'Unlike denominators (one a multiple of the other), simplify', 'Convert one fraction at a time: 1/3 is the same as 2/6. Then add the tops only, because the denominator stays the same.'],
    ['Any pair of denominators from 2 to 12 can meet, including 7 and 9, so a common denominator has to be found. Answers over 1 are written as mixed numbers.', 'Unlike denominators, compare and simplify', 'Multiplying the two denominators always gives a common denominator, even if it is not the smallest one. Simplify at the end.']
  ]
});

topic({
  id: 'dec', slug: 'decimals', name: 'Decimals',
  blurb: 'Decimals extend place value to the right of the point: tenths, then hundredths. These sheets move from adding tenths to multiplying and dividing hundredths.',
  progress: 'One decimal place in grades 1 to 4, two decimal places and multiplication in grade 5, and division by a single digit in grade 6.',
  teacher: 'Money and measuring are the best real-life anchors for decimals. A ruler marked in millimetres shows tenths of a centimetre.',
  cells: [
    ['A first look at tenths, such as 0.3 + 0.4 or 0.9 \u2212 0.5. All numbers are between 0.1 and 0.9.', 'Add and subtract tenths from 0.1 to 0.9', 'Link tenths to a ruler: 0.3 of a centimetre is 3 millimetres. Counting tenths is just like counting ones, with a point in front.'],
    ['The same tenths calculations as grade 1, but with the expectation that they are quick, and that your child can explain that 0.7 means seven tenths.', 'Add and subtract tenths with confidence', 'Shade a ten-part bar: 0.7 first, then 0.4 more. The bar fills up and spills over, which shows why 0.7 + 0.4 is 1.1.'],
    ['Numbers with one decimal place up to 9.9 are added and subtracted, so the whole-number part appears for the first time.', 'Add and subtract numbers with one decimal place, up to 9.9', 'Line up the decimal points under each other before adding or subtracting. It is the single most useful habit with decimals.'],
    ['One decimal place with numbers up to 99.9. Carrying and exchanging work exactly like whole numbers, with the point kept in line.', 'Add and subtract one-decimal-place numbers up to 99.9', 'Estimate first: 47.6 + 28.3 is close to 48 + 28 = 76. If the exact answer is near 7.6 or 760, the point has slipped.'],
    ['Two decimal places (hundredths) with numbers up to 99.99 are added and subtracted, and a two-decimal number is multiplied by a single digit from 2 to 9.', 'Hundredths add and subtract, decimal \u00d7 single digit', 'Money is the friendliest model. $3.45 \u00d7 4 is four lots of $3.45, and the answer comes out in dollars and cents.'],
    ['Hundredths up to 999.99. Decimals are multiplied by 2 to 12 and divided by 2 to 9 with exact answers, so every sheet has all four operations.', 'Add, subtract, multiply and divide with hundredths', 'To multiply, ignore the point and multiply as whole numbers, then put the point back. For 2.35 \u00d7 6, 235 \u00d7 6 = 1,410, so the answer is 14.1.']
  ]
});

topic({
  id: 'pct', slug: 'percentages', name: 'Percentages',
  blurb: 'Percent means "out of 100". The sheets begin with 50% (half) and gradually add more percentages, then reverse questions, then increases and decreases.',
  progress: 'Only 50% in grades 1 and 2, easy percentages in grades 3 and 4, a wider range plus "what percent" questions in grade 5, and increase and decrease questions in grade 6.',
  teacher: 'Build every percentage from 10% and 50%. A child who can find 10% and half of it can find nearly any percentage.',
  cells: [
    ['Only 50% is used, on even numbers up to 60. It introduces percent as another way to say half.', '50% of an even number up to 60', 'Link 50% to half and to sharing between two. Half of 36 is 18, so 50% of 36 is 18.'],
    ['Still 50%, but with even numbers up to 100. Children meet the idea that percent means "per hundred".', '50% of an even number up to 100', 'Draw a 10 by 10 grid of 100 small squares and shade 50 of them. Half the grid is 50 percent.'],
    ['10%, 50% and 100% of numbers up to 100. Taking 10% is the same as dividing by 10.', '10%, 50% and 100% of numbers up to 100', 'Shifting each digit one place right finds 10%. 10% of 70 is 7, and 50% is five lots of that.'],
    ['10%, 20%, 25%, 50% and 75% of numbers up to 400. Children connect each percentage to a fraction.', '10%, 20%, 25%, 50% and 75% of numbers up to 400', 'Build from 10% and 50%. 20% is two lots of 10%, 25% is a quarter and 75% is three quarters.'],
    ['A wider set of percentages from 5% to 90%, on numbers up to 1,000. A new question type asks "what percent is it?" in the form 30 is what percent of 200?', 'Percentages of a number, and finding what percent one number is of another', 'Find 10% first and use it as a building block. 15% is 10% plus 5%, and 5% is half of 10%.'],
    ['Percentages from 5% to 95% on numbers up to 2,000, plus questions that increase or decrease a number by a percentage.', 'Percent of a number, what percent, increase and decrease', 'For "decrease 240 by 15%", find 15% (36) and subtract. Ask whether the answer should be bigger or smaller than the starting number.']
  ]
});

topic({
  id: 'eq', slug: 'simple-equations', name: 'Simple Equations',
  blurb: 'An equation asks which number makes a statement true. Early sheets use a question mark, and from grade 3 a letter x stands for the missing number. These are the first steps towards algebra.',
  progress: 'Grade 1 finds a missing addend. Subtraction forms arrive in grade 2, multiplication in grade 3, division in grade 4, and two-step equations in grades 5 and 6.',
  teacher: 'Always have children put their answer back into the equation and check it. Checking is the habit that makes algebra feel safe.',
  cells: [
    ['A missing-number addition with a question mark, such as ? + 4 = 9, with small numbers (the answer is 9 or less).', 'Find the missing number in ? + a = b', 'Ask "what do I add to 4 to reach 9?" or count on. Show 9 cubes and hide some behind your hand.'],
    ['Missing numbers in both addition and subtraction equations, with numbers up to about 100, such as ? \u2212 17 = 40.', 'Missing number in ? + a = b and ? \u2212 a = b', 'Introduce the inverse: if ? + 17 = 40, then ? is 40 \u2212 17. Put the answer back in to check.'],
    ['The letter x replaces the question mark. Forms are x + a, x \u2212 a and a \u00d7 x, with numbers up to 100.', 'x + a = b, x \u2212 a = b and a \u00d7 x = b', 'Explain x as just a box with a letter on it. 5 \u00d7 x = 35 means five equal groups of x make 35.'],
    ['Division joins the equations: x \u00f7 a = b. Numbers go up to 200 for addition and subtraction.', 'x + a, x \u2212 a, a \u00d7 x and x \u00f7 a', 'Every operation has an opposite that undoes it. x \u00f7 4 = 7 is undone by multiplying by 4.'],
    ['Most questions are two-step equations such as 4x + 9 = 41, where you first undo the adding and then undo the multiplying. A few one-step equations remain.', 'Two-step equations ax + b = c, with some one-step', 'Undo in the reverse order: subtract b first, then divide by a. Always substitute the answer back to check.'],
    ['Two-step equations of both kinds, ax + b = c and ax \u2212 b = c, with some one-step equations mixed in.', 'Two-step equations with plus or minus', 'Keep the balance idea alive: whatever you do to one side, you do to the other. A drawn balance scale works well.']
  ]
});

topic({
  id: 'word', slug: 'word-problems', name: 'Word Problems',
  blurb: 'Word problems turn a short story into a calculation. Each sheet picks problem types that suit the grade, with names and objects varied so no two sheets read alike. Answers are on the key.',
  progress: 'Add and take away in grade 1, equal groups and sharing in grade 2, then money, perimeter and area, fractions, speed, averages and finally percentage discounts.',
  teacher: 'Reading is half the work. Ask pupils to underline the question, circle the numbers and say in their own words what is being asked.',
  cells: [
    ['Short stories using addition, taking away and "how many more", with numbers up to 10.', 'Add, take away and compare stories within 10', 'Ask your child to tell the story back in their own words, or to draw it, before they touch a number.'],
    ['Adds equal groups (bags with the same number of items) and sharing equally, with numbers up to 30 for the add and subtract stories.', 'Equal groups, sharing, add and take away', 'Underline the question sentence. Ask whether the answer should be bigger or smaller than the numbers in the story, to catch a wrong operation.'],
    ['Adds three-number totals, boxes with extras, ticket prices, change from a purchase, and the perimeter and area of a rectangle, with numbers up to about 90.', 'Money, perimeter and area stories', 'Draw the rectangle and label the sides for perimeter and area questions. For money, ask what unit the answer is in.'],
    ['Adds finding a fraction of a number (a half, third, quarter, fifth or tenth) and distance travelled at a steady speed, with larger numbers up to 200.', 'Fraction-of-a-number and speed stories', 'For "1/4 of 36", say "share 36 into 4 equal groups, and one group is the answer". It links fractions and division.'],
    ['Adds buying several items with change and finding the average (mean) of three scores.', 'Buying with change and averages of three scores', 'For an average, add the scores and share by how many there are. The average always lies between the smallest and the largest score.'],
    ['The hardest set. Everything earlier, plus percentage discounts such as a bag costing $120 on sale for 25% off.', 'All earlier stories, plus sale-price percentages', 'For "% off", find the discount first and take it from the price. Ask whether the sale price is lower than the original.']
  ]
});

topic({
  id: 'time', slug: 'telling-time', name: 'Telling Time',
  blurb: 'These sheets practise reading and writing times as numbers, adding minutes, finding how long something lasted and switching between 12-hour and 24-hour time. No clock faces are printed, so they work well alongside a real clock.',
  progress: 'O\'clock and half past in grade 1, then quarter and minutes past or to, then adding minutes, elapsed time and 24-hour time.',
  teacher: 'Keep an analogue clock with moveable hands on the table. Time words only make sense when children can move the hands themselves.',
  cells: [
    ['Writing o\'clock and half past times as digital times, such as "half past 4" as 4:30.', 'O\'clock and half past written as digital times', 'Use a paper plate clock with moveable hands. The short hand points to the hour, the long hand to the 12 for o\'clock or the 6 for half past.'],
    ['Adds quarter past, quarter to, and 5, 10, 20 or 25 minutes past or to the hour, always written as a digital time.', 'Quarter, and minutes past or to, as digital times', 'Quarter to 4 is 3:45, so the hour you write is the one before. Show it on a clock: the long hand on the 9 means quarter to.'],
    ['Adds "what time is it so many minutes later?" questions on a 12-hour clock, in 5-minute steps up to 90 minutes, alongside the earlier ways of writing times.', 'Times after a number of minutes, in 5-minute steps', 'Break the jump into two. First go to the next whole hour, then add the rest. 3:40 and 35 minutes: 20 minutes gets to 4:00, then 15 more makes 4:15.'],
    ['Adds elapsed time: given a start and an end time, children work out how many minutes passed. Durations run from 15 to 180 minutes.', 'Minutes between a start time and an end time', 'Use a number line with hour stops. From 2:40 to 3:00 is 20 minutes, from 3:00 to 4:15 is 75 more, so the total is 95 minutes.'],
    ['Adds converting between 12-hour time with am and pm and 24-hour time, such as 3:20 pm and 15:20.', 'Converting between 12-hour and 24-hour time', 'After noon, add 12 to the hour. Take care at midnight and midday: 12:05 am is 00:05, and 12:30 pm is 12:30.'],
    ['All earlier time skills, now with any minute value (not just multiples of five) and durations of up to 4 hours.', 'Adding any minutes, elapsed time up to 240 minutes, 24-hour time', 'Always ask whether the answer is sensible: a film does not last 3,000 minutes. Write the times with a colon and work in chunks of hours and minutes.']
  ]
});

topic({
  id: 'pattern', slug: 'number-patterns', name: 'Number Patterns',
  blurb: 'Pattern questions give a run of numbers and ask for the one that is missing. They train children to spot a rule, and they turn up again and again in maths puzzles and competitions.',
  progress: 'Counting on in steps in grades 1 and 2, then missing numbers in the middle, doubling and tripling, square and Fibonacci-style patterns, and finally cubes and growing steps.',
  teacher: 'Two questions solve nearly every pattern: is it going up or down, and by how much? Teach children to say that rule aloud before filling in the blank.',
  cells: [
    ['Counting on in steps of 1, 2, 5 or 10 from a start number up to 20, with the last number missing.', 'Next number in counting patterns (steps of 1, 2, 5, 10)', 'Count aloud together and clap on each step. A hundred square makes the 5s and 10s patterns easy to see.'],
    ['Steps of 2, 3, 4, 5 and 10, and patterns may now count backwards.', 'Counting on or back in steps of 2, 3, 4, 5, 10', 'Ask the two key questions of every pattern: is it going up or down, and by how much each time?'],
    ['Steps from 2 to 10 and also 25, and the missing number can now be in the middle of the run.', 'Missing number at the end or in the middle, steps up to 10 and 25', 'To find the step, subtract two neighbours that are both visible. Check that the same step gets you across the gap.'],
    ['Bigger steps (such as 11, 12, 15, 25 and 50) and growing patterns where each number is multiplied by 2 or 3, for example 2, 6, 18, 54.', 'Bigger steps and doubling or tripling patterns', 'Is the gap the same each time (adding) or does each number double or triple (multiplying)? Check two gaps to tell which.'],
    ['Adds square numbers (1, 4, 9, 16 and so on), Fibonacci-style patterns where each number is the sum of the two before it, halving patterns, and multiplying by up to 5.', 'Squares, add-the-last-two, halving and multiplying patterns', 'Draw square numbers as dots arranged in squares. For add-the-last-two patterns, check the rule on the numbers you already have.'],
    ['Adds cube numbers (1, 8, 27, 64 and so on) and patterns whose steps themselves keep growing, together with all the earlier kinds.', 'Cubes, growing steps and every earlier kind', 'Write the gaps between the numbers underneath. If those gaps grow by the same amount each time, the pattern has growing steps.']
  ]
});

module.exports = { TOPICS: T };
