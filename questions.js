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
  Q(1, 1, 'What is 48 + 27?', '75', ['65', '85', '74', '76'], '48 + 27 = 75.'),
  Q(1, 2, 'A box has 6 rows of 7 chocolates. Nine are eaten. How many are left?', '33', ['31', '32', '34', '35'], '6 × 7 = 42, and 42 − 9 = 33.'),
  Q(1, 3, 'Which of these is the largest?', '50 − 10', ['19 + 19', '4 × 9', '5 × 7', '3 × 13'], 'The values are 38, 36, 40, 35 and 39. The largest is 40 = 50 − 10.'),
  Q(1, 4, 'Sam is 9. His sister is 3 years older and his brother is 2 years younger than Sam. What is the sum of the three ages?', '28', ['26', '27', '29', '30'], '9 + 12 + 7 = 28.'),
  Q(1, 5, 'A clock shows 3:15. What time will it be 45 minutes later?', '4:00', ['3:45', '4:15', '4:30', '3:55'], '3:15 plus 45 minutes is 4:00.'),
  Q(1, 6, 'Find the missing number: 2, 5, 8, 11, ?, 17', '14', ['13', '15', '16', '12'], 'Each number is 3 more than the one before, so 11 + 3 = 14.'),
  Q(1, 7, 'How many 1 by 1 squares fit exactly inside a rectangle that is 4 wide and 3 tall?', '12', ['7', '10', '14', '16'], '4 × 3 = 12 squares.'),
  Q(1, 8, 'Mia has twice as many stickers as Leo. Together they have 36. How many does Mia have?', '24', ['12', '18', '20', '30'], 'Leo has 12 (one part) and Mia has 24 (two parts). 12 + 24 = 36.'),

  // Level 2
  Q(2, 1, 'What is 3/4 of 48?', '36', ['12', '24', '32', '40'], '48 ÷ 4 = 12, and 12 × 3 = 36.'),
  Q(2, 2, 'A rectangle has perimeter 30 cm and length 9 cm. What is its area?', '54 cm²', ['45 cm²', '63 cm²', '72 cm²', '81 cm²'], 'Length + width = 15, so width = 6. Area = 9 × 6 = 54.'),
  Q(2, 3, 'What is the smallest positive whole number divisible by 2, 3, 4 and 5?', '60', ['20', '30', '120', '24'], 'The least common multiple of 2, 3, 4 and 5 is 60.'),
  Q(2, 4, 'The average of five numbers is 12. Four of them are 10, 11, 13 and 14. What is the fifth?', '12', ['10', '11', '13', '14'], 'The total is 5 × 12 = 60. The four known numbers add to 48, so the fifth is 12.'),
  Q(2, 5, 'A train leaves at 08:45 and the trip takes 2 hours 50 minutes. When does it arrive?', '11:35', ['11:25', '11:45', '11:55', '12:35'], '08:45 + 2:50 = 11:35.'),
  Q(2, 6, 'How many two-digit numbers have digits that add up to 5?', '5', ['4', '6', '7', '9'], 'They are 14, 23, 32, 41 and 50.'),
  Q(2, 7, 'A book has 240 pages. Ana reads 1/3 on Monday, then half of the remaining pages on Tuesday. How many pages are left?', '80', ['40', '60', '100', '120'], 'Monday: 80 pages, leaving 160. Tuesday: 80 pages, leaving 80.'),
  Q(2, 8, '2 pens cost as much as 5 pencils. A pen costs $15. How much is one pencil?', '$6', ['$3', '$5', '$7.50', '$10'], '2 pens cost $30, and $30 ÷ 5 = $6.'),

  // Level 3
  Q(3, 1, 'Solve for x: 3x − 7 = 20', '9', ['7', '8', '10', '11'], '3x = 27, so x = 9.'),
  Q(3, 2, 'The angles of a triangle are in the ratio 2 : 3 : 4. How large is the biggest angle?', '80°', ['60°', '70°', '90°', '100°'], 'The parts total 9, so one part is 20°. The biggest angle is 4 × 20° = 80°.'),
  Q(3, 3, 'A price rises by 20% and then falls by 20%. Compared with the start, the price is', '4% lower', ['the same', '4% higher', '2% lower', '40% lower'], '1.2 × 0.8 = 0.96, which is 4% lower.'),
  Q(3, 4, 'How many diagonals does a hexagon have?', '9', ['6', '8', '12', '15'], 'Each vertex has 3 diagonals, so 6 × 3 ÷ 2 = 9.'),
  Q(3, 5, 'What is the sum of the first 10 positive odd numbers?', '100', ['55', '90', '110', '121'], 'The sum of the first n odd numbers is n², so 10² = 100.'),
  Q(3, 6, 'How many positive divisors does 36 have?', '9', ['6', '8', '10', '12'], 'The divisors are 1, 2, 3, 4, 6, 9, 12, 18 and 36.'),
  Q(3, 7, 'Two numbers add up to 25 and differ by 7. What is their product?', '144', ['126', '135', '150', '156'], 'The numbers are 16 and 9, and 16 × 9 = 144.'),
  Q(3, 8, 'A car drives 60 km at 40 km/h, then another 60 km at 60 km/h. What is its average speed for the whole trip?', '48 km/h', ['50 km/h', '52 km/h', '55 km/h', '60 km/h'], 'The times are 1.5 h and 1 h, so 120 km ÷ 2.5 h = 48 km/h.'),

  // Level 4
  Q(4, 1, 'What is the sum of the solutions of x² − 5x + 6 = 0?', '5', ['6', '−5', '1', '11'], 'The solutions are 2 and 3, and their sum is 5.'),
  Q(4, 2, 'How many integers n satisfy |n − 3| < 4?', '7', ['6', '8', '9', '5'], 'The condition means −1 < n < 7, so n = 0, 1, 2, 3, 4, 5, 6.'),
  Q(4, 3, 'A right triangle has legs 9 and 12. How long is the altitude drawn to the hypotenuse?', '7.2', ['7.5', '6', '8', '9'], 'The hypotenuse is 15. Area = 54 = ½ × 15 × h, so h = 7.2.'),
  Q(4, 4, 'Two fair dice are rolled. What is the probability that the sum is 8?', '5/36', ['1/6', '1/9', '7/36', '1/8'], 'The pairs (2,6), (3,5), (4,4), (5,3), (6,2) give 5 of 36 outcomes.'),
  Q(4, 5, 'How many different arrangements of the letters of the word LEVEL are there?', '30', ['120', '60', '24', '15'], '5! ÷ (2! × 2!) = 120 ÷ 4 = 30.'),
  Q(4, 6, 'Each interior angle of a regular polygon is 140°. How many sides does it have?', '9', ['8', '10', '12', '7'], 'Each exterior angle is 40°, and 360 ÷ 40 = 9.'),
  Q(4, 7, 'If a + b = 7 and ab = 10, what is a² + b²?', '29', ['39', '49', '59', '19'], '(a + b)² − 2ab = 49 − 20 = 29.'),
  Q(4, 8, 'A sequence starts at 3 and each term is double the previous term minus 1. What is the 5th term?', '33', ['31', '35', '65', '29'], 'The terms are 3, 5, 9, 17, 33.'),

  // Level 5
  Q(5, 1, 'What is log₂(8) + log₃(9)?', '5', ['6', '4', '7', '10'], 'log₂(8) = 3 and log₃(9) = 2, so the sum is 5.'),
  Q(5, 2, 'What is the sum of the infinite series 1 + 1/3 + 1/9 + 1/27 + …?', '3/2', ['4/3', '2', '3', '9/8'], 'a/(1 − r) = 1 / (1 − 1/3) = 3/2.'),
  Q(5, 3, 'What is the derivative of f(x) = x³ − 3x at x = 2?', '9', ['6', '8', '12', '3'], "f'(x) = 3x² − 3, so f'(2) = 12 − 3 = 9."),
  Q(5, 4, 'How many 3-element subsets of {1, 2, 3, 4, 5, 6} contain no two consecutive numbers?', '4', ['3', '5', '6', '10'], 'They are {1,3,5}, {1,3,6}, {1,4,6} and {2,4,6}.'),
  Q(5, 5, 'What is (1 + i)⁴, where i² = −1?', '−4', ['4', '4i', '−4i', '0'], '(1 + i)² = 2i, and (2i)² = −4.'),
  Q(5, 6, 'The roots of x² − 6x + k = 0 differ by 2. What is k?', '8', ['5', '7', '9', '10'], 'The roots add to 6 and differ by 2, so they are 2 and 4. Then k = 2 × 4 = 8.'),
  Q(5, 7, 'What is the sum of all positive divisors of 28?', '56', ['28', '42', '54', '60'], '1 + 2 + 4 + 7 + 14 + 28 = 56.'),
  Q(5, 8, 'A circle is inscribed in a square of side 10. What is the area inside the square but outside the circle?', '100 − 25π', ['100 − 10π', '100 − 5π', '100 − 20π', '25π'], 'The circle has radius 5, so its area is 25π. The square has area 100.'),
];

window.LEVELS = LEVELS; window.QUESTIONS = QUESTIONS;
