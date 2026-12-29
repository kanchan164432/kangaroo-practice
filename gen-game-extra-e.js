// Extra text for the game pages, part E: the gravity games in the 15 to 99 list (used by gen-game-extra.js).
// Entry: s = skills, t = strategy tips, l = ways to play better each time, f = FAQ [question, answer], p = parents sentence.
module.exports = {
'Gravity Flip': { s: ['Planning several moves ahead', 'Spatial reasoning', 'Learning from mistakes with Undo'],
  t: ['Look at where the ball will stop in each direction before you choose one.', 'Start from the green star and work out which wall could stop the ball there.', 'Black holes swallow the ball and undo that move, so treat them as walls you must avoid.', 'Use the Hint button only after you have tried a few ideas.', 'Arrow keys, WASD or a swipe on the board all change gravity.'],
  l: ['Finish a level at any speed first.', 'Then replay it to match the fewest moves for three stars.', 'Try to solve each new level with no Undo.'],
  f: [['How do I move the ball?', 'You do not push it. You choose the direction of gravity, and the ball slides until a wall stops it.'], ['What do the stars mean?', 'More stars mean fewer moves. Three stars means you matched the best possible solution.'], ['Is every level possible?', 'Yes. Every level was checked by a program that finds the shortest solution.']],
  p: 'Gravity Flip builds planning and spatial reasoning with 24 maze levels that each have a checked solution.' },
'Slingshot Planets': { s: ['Estimating angle and force', 'Cause and effect with gravity', 'Patient trial and adjustment'],
  t: ['Use the dotted preview to see the start of your path.', 'Change the angle or the power, not both at once.', 'Planets pull the probe towards them, so aim a little away and let gravity bend the path.', 'A small change in angle can be a big change at the end, so make small adjustments after a miss.', 'You can set the shot with the sliders or by dragging from the probe.'],
  l: ['Hit the target in any number of shots.', 'Then try to hit it in fewer shots for more stars.', 'Later levels have narrow targets, so practise gentle changes.'],
  f: [['What happens if I touch a planet?', 'The shot is lost and you try again.'], ['Why does my probe curve?', 'Each planet pulls the probe towards it, just as gravity pulls things down on Earth.'], ['Can I skip a level?', 'Pick any unlocked level from the level list.']],
  p: 'Slingshot Planets shows children how gravity bends a path while they practise estimating angle and power.' },
'Drop and Bounce': { s: ['Predicting how a ball will move', 'Using a limited set of tools well', 'Trying, testing and improving'],
  t: ['Imagine the ball falling from the start and follow where each item sends it.', 'You only have the items shown on the buttons, so every one counts.', 'Ramps change direction, bumpers bounce the ball and fans push it.', 'Tap a placed item to pick it up if it is in the wrong spot.', 'Press Release to test, then adjust and try again.'],
  l: ['Find any solution first.', 'Then try to solve with fewer items.', 'Try different places for the same item to see what changes.'],
  f: [['How many items do I get?', 'The buttons show how many ramps, bumpers and fans each level gives you.'], ['Can I try again?', 'Yes. Pick up items and press Release as often as you like.'], ['How do I win a level?', 'Get the ball into the green goal.']],
  p: 'Drop and Bounce is a gentle physics puzzle that rewards predicting and testing.' },
'Gravity Runner': { s: ['Timing and reaction', 'Looking ahead', 'Staying calm at speed'],
  t: ['Look at what is coming, not at your feet.', 'Flip a moment early so you land before the next obstacle.', 'Tap, press FLIP or press Space to swap between floor and ceiling.', 'The game speeds up, so aim for steady rhythm rather than panic taps.', 'Your best distance is saved on this device.'],
  l: ['Try to beat your best distance.', 'Practise a rhythm: flip, flip, wait, flip.', 'Take a short break when you feel rushed.'],
  f: [['How do I flip gravity?', 'Tap the board, press the FLIP button or press Space.'], ['Does it get harder?', 'Yes. It gets faster the further you run.'], ['Is my best score saved?', 'Yes, on this device only.']],
  p: 'Gravity Runner is a quick reaction game with a saved personal best and no ads.' },
'Tower Balance': { s: ['Balance and centre of weight', 'Spatial reasoning', 'Risk and patience'],
  t: ['Put wide, flat pieces near the bottom.', 'Keep the weight over the middle of what supports it.', 'Rotate a piece before dropping it so it sits flat.', 'Drop pieces slowly near the top, where a mistake topples more of the tower.', 'Your best height is saved.'],
  l: ['Aim for ten pieces first.', 'Then try to build higher than your best.', 'Try to use awkward pieces like the triangle early on a wide base.'],
  f: [['Why did my tower topple?', 'When the weight of the pieces above is not over what supports them, the tower falls.'], ['What happens if I miss the base?', 'The piece falls off and the game ends.'], ['Is the physics exact?', 'No. It uses a simple balance check, not a full simulation.']],
  p: 'Tower Balance gives children a feel for balance and weight in a simple stacking game.' }
};
