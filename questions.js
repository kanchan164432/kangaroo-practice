// Original practice questions (written for this project). Correct answer is listed first;
// the server shuffles options deterministically per question id.
const LEVELS = [
  { id: 0, name: 'Felix', grades: 'Grades 1–2' },
  { id: 1, name: 'Explorer', grades: 'Grades 3–4' },
  { id: 2, name: 'Challenger', grades: 'Grades 5–6' },
  { id: 3, name: 'Pathfinder', grades: 'Grades 7–8' },
  { id: 4, name: 'Strategist', grades: 'Grades 9–10' },
  { id: 5, name: 'Master', grades: 'Grades 11–12' },
];

const Q = (level, n, q, correct, wrong, explain) => ({ id: `L${level}-${String(n).padStart(2, '0')}`, level, q, correct, wrong, explain });

const QUESTIONS = [
  // Level 1
  Q(1, 1, 'Work out 48 + 27.', '75', ['65', '85', '74', '76'], '48 + 27 = 75.'),
  Q(1, 2, 'A baker lines a tray with 6 rows of 7 buns. Nine buns are sold. How many buns remain on the tray?', '33', ['31', '32', '34', '35'], '6 × 7 = 42 buns, and 42 − 9 = 33.'),
  Q(1, 3, 'Which of these has the greatest value?', '50 − 10', ['19 + 19', '4 × 9', '5 × 7', '3 × 13'], 'The values are 38, 36, 40, 35 and 39. The greatest is 40 = 50 − 10.'),
  Q(1, 4, 'Dara is 9 years old. Her cousin is 3 years older and her neighbour is 2 years younger than Dara. What do the three ages add up to?', '28', ['26', '27', '29', '30'], '9 + 12 + 7 = 28.'),
  Q(1, 5, 'The hands of a clock point to 3:15. What time does the clock show 45 minutes after that?', '4:00', ['3:45', '4:15', '4:30', '3:55'], '3:15 plus 45 minutes is 4:00.'),
  Q(1, 6, 'Which number completes this pattern: 2, 5, 8, 11, ?, 17', '14', ['13', '15', '16', '12'], 'Each number is 3 more than the one before, so 11 + 3 = 14.'),
  Q(1, 7, 'A garden bed measures 4 m by 3 m. How many square slabs, each 1 m by 1 m, are needed to cover it exactly?', '12', ['7', '10', '14', '16'], '4 × 3 = 12 slabs.'),
  Q(1, 8, 'Yuki has twice as many marbles as Tomas. Together they have 36 marbles. How many marbles does Yuki have?', '24', ['12', '18', '20', '30'], 'Tomas has 12 (one part) and Yuki has 24 (two parts). 12 + 24 = 36.'),

  // Level 2
  Q(2, 1, 'Find 3/4 of 48.', '36', ['12', '24', '32', '40'], '48 ÷ 4 = 12, and 12 × 3 = 36.'),
  Q(2, 2, 'A rectangular card has a perimeter of 30 cm and is 9 cm long. What area does it cover?', '54 cm²', ['45 cm²', '63 cm²', '72 cm²', '81 cm²'], 'Length + width = 15, so width = 6. Area = 9 × 6 = 54.'),
  Q(2, 3, 'Find the least positive whole number that 2, 3, 4 and 5 all divide into exactly.', '60', ['20', '30', '120', '24'], 'The least common multiple of 2, 3, 4 and 5 is 60.'),
  Q(2, 4, 'Five numbers have a mean of 12. Four of them are 10, 11, 13 and 14. Find the fifth number.', '12', ['10', '11', '13', '14'], 'The total is 5 × 12 = 60. The four known numbers add to 48, so the fifth is 12.'),
  Q(2, 5, 'A bus sets off at 08:45 and the journey lasts 2 hours 50 minutes. At what time does it reach its destination?', '11:35', ['11:25', '11:45', '11:55', '12:35'], '08:45 + 2:50 = 11:35.'),
  Q(2, 6, 'Among the numbers from 10 to 99, how many have two digits that sum to 5?', '5', ['4', '6', '7', '9'], 'They are 14, 23, 32, 41 and 50.'),
  Q(2, 7, 'Chloe is reading a 240-page novel. On Saturday she finishes 1/3 of it, and on Sunday she reads half of what is still unread. How many pages remain?', '80', ['40', '60', '100', '120'], 'Saturday: 80 pages, leaving 160. Sunday: 80 pages, leaving 80.'),
  Q(2, 8, 'At a stationery shop, 2 pens cost the same as 5 pencils. One pen costs $15. What does a single pencil cost?', '$6', ['$3', '$5', '$7.50', '$10'], '2 pens cost $30, and $30 ÷ 5 = $6.'),

  // Level 3
  Q(3, 1, 'Find x if 3x − 7 = 20.', '9', ['7', '8', '10', '11'], '3x = 27, so x = 9.'),
  Q(3, 2, 'Three angles of a triangle are in the ratio 2 : 3 : 4. What is the size of the largest angle?', '80°', ['60°', '70°', '90°', '100°'], 'The parts total 9, so one part is 20°. The largest angle is 4 × 20° = 80°.'),
  Q(3, 3, 'A shop raises a price by 20% and later cuts the new price by 20%. Compared with the original price, the final price is', '4% lower', ['the same', '4% higher', '2% lower', '40% lower'], '1.2 × 0.8 = 0.96, which is 4% lower.'),
  Q(3, 4, 'How many diagonals can be drawn in a convex hexagon?', '9', ['6', '8', '12', '15'], 'Each vertex has 3 diagonals, so 6 × 3 ÷ 2 = 9.'),
  Q(3, 5, 'Add up the first 10 odd numbers (1, 3, 5, …). What is the total?', '100', ['55', '90', '110', '121'], 'The sum of the first n odd numbers is n², so 10² = 100.'),
  Q(3, 6, 'Count the positive whole numbers that divide 36 exactly.', '9', ['6', '8', '10', '12'], 'The divisors are 1, 2, 3, 4, 6, 9, 12, 18 and 36.'),
  Q(3, 7, 'Two numbers have a sum of 25 and a difference of 7. What do you get when you multiply them?', '144', ['126', '135', '150', '156'], 'The numbers are 16 and 9, and 16 × 9 = 144.'),
  Q(3, 8, 'A lorry covers 60 km at 40 km/h and then another 60 km at 60 km/h. What is its average speed over the whole journey?', '48 km/h', ['50 km/h', '52 km/h', '55 km/h', '60 km/h'], 'The times are 1.5 h and 1 h, so 120 km ÷ 2.5 h = 48 km/h.'),

  // Level 4
  Q(4, 1, 'The equation x² − 5x + 6 = 0 has two solutions. What do they add up to?', '5', ['6', '−5', '1', '11'], 'The solutions are 2 and 3, and their sum is 5.'),
  Q(4, 2, 'Count the integers n whose distance from 3 is less than 4.', '7', ['6', '8', '9', '5'], 'The condition means −1 < n < 7, so n = 0, 1, 2, 3, 4, 5, 6.'),
  Q(4, 3, 'In a right-angled triangle the two shorter sides measure 9 and 12. What is the length of the perpendicular from the right angle to the longest side?', '7.2', ['7.5', '6', '8', '9'], 'The hypotenuse is 15. Area = 54 = ½ × 15 × h, so h = 7.2.'),
  Q(4, 4, 'Two ordinary six-sided dice are thrown together. What is the chance that their total is 8?', '5/36', ['1/6', '1/9', '7/36', '1/8'], 'The pairs (2,6), (3,5), (4,4), (5,3), (6,2) give 5 of 36 outcomes.'),
  Q(4, 5, 'In how many distinct ways can the letters of the word LEVEL be rearranged?', '30', ['120', '60', '24', '15'], '5! ÷ (2! × 2!) = 120 ÷ 4 = 30.'),
  Q(4, 6, 'Every corner of a regular polygon has an interior angle of 140°. Find the number of sides.', '9', ['8', '10', '12', '7'], 'Each exterior angle is 40°, and 360 ÷ 40 = 9.'),
  Q(4, 7, 'Two numbers a and b have a + b = 7 and ab = 10. Find the value of a² + b².', '29', ['39', '49', '59', '19'], '(a + b)² − 2ab = 49 − 20 = 29.'),
  Q(4, 8, 'A number pattern begins with 3. Each new term is found by doubling the one before and subtracting 1. What is the 5th term?', '33', ['31', '35', '65', '29'], 'The terms are 3, 5, 9, 17, 33.'),

  // Level 5
  Q(5, 1, 'Evaluate log₂(8) + log₃(9).', '5', ['6', '4', '7', '10'], 'log₂(8) = 3 and log₃(9) = 2, so the sum is 5.'),
  Q(5, 2, 'Find the total of the infinite series 1 + 1/3 + 1/9 + 1/27 + …', '3/2', ['4/3', '2', '3', '9/8'], 'a/(1 − r) = 1 / (1 − 1/3) = 3/2.'),
  Q(5, 3, 'Find the gradient of the curve y = x³ − 3x at the point where x = 2.', '9', ['6', '8', '12', '3'], 'The gradient function is 3x² − 3, so at x = 2 it equals 12 − 3 = 9.'),
  Q(5, 4, 'From the numbers 1 to 6, in how many ways can 3 be chosen so that no two chosen numbers differ by 1?', '4', ['3', '5', '6', '10'], 'They are {1,3,5}, {1,3,6}, {1,4,6} and {2,4,6}.'),
  Q(5, 5, 'Compute (1 + i)⁴, given that i² = −1.', '−4', ['4', '4i', '−4i', '0'], '(1 + i)² = 2i, and (2i)² = −4.'),
  Q(5, 6, 'One root of x² − 6x + k = 0 exceeds the other by 2. Find k.', '8', ['5', '7', '9', '10'], 'The roots add to 6 and differ by 2, so they are 2 and 4. Then k = 2 × 4 = 8.'),
  Q(5, 7, 'Find the total of all the positive whole numbers that divide 28 exactly.', '56', ['28', '42', '54', '60'], '1 + 2 + 4 + 7 + 14 + 28 = 56.'),
  Q(5, 8, 'A circle touches all four sides of a square whose side is 10. Find the area of the part of the square not covered by the circle.', '100 − 25π', ['100 − 10π', '100 − 5π', '100 − 20π', '25π'], 'The circle has radius 5, so its area is 25π. The square has area 100.'),
];

window.LEVELS = LEVELS; window.QUESTIONS = QUESTIONS;
