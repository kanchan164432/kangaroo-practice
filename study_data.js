/* Study & Learning data: flash decks and quiz questions. All original, no external data. */
(function (g) {
  'use strict';
  var D = { decks: [], quiz: { science: {}, geography: {}, english: {}, maths: {} } };

  /* ---------- Flash decks ---------- */
  function deck(id, name, emoji, group, cards, extra) {
    var d = { id: id, name: name, emoji: emoji, group: group, cards: cards };
    if (extra) for (var k in extra) d[k] = extra[k];
    D.decks.push(d);
  }
  function pairs(s) { return s.split(';').map(function (x) { return x.split('='); }); }

  /* times tables 2-12 */
  for (var t = 2; t <= 12; t++) {
    var tc = [];
    for (var m = 1; m <= 12; m++) tc.push([t + ' × ' + m, String(t * m)]);
    deck('tt' + t, 'Times table ' + t, '✖️', 'Times tables', tc, { short: String(t) });
  }
  var mix = [];
  for (var a = 2; a <= 12; a++) for (var b = 2; b <= 12; b++) mix.push([a + ' × ' + b, String(a * b)]);
  deck('ttall', 'All tables 2 to 12 mixed', '✖️', 'Times tables', mix, { short: 'Mixed' });

  deck('states', 'US state capitals', '🇺🇸', 'Geography', pairs(
    'Alabama=Montgomery;Alaska=Juneau;Arizona=Phoenix;Arkansas=Little Rock;California=Sacramento;Colorado=Denver;Connecticut=Hartford;Delaware=Dover;Florida=Tallahassee;Georgia=Atlanta;Hawaii=Honolulu;Idaho=Boise;Illinois=Springfield;Indiana=Indianapolis;Iowa=Des Moines;Kansas=Topeka;Kentucky=Frankfort;Louisiana=Baton Rouge;Maine=Augusta;Maryland=Annapolis;Massachusetts=Boston;Michigan=Lansing;Minnesota=Saint Paul;Mississippi=Jackson;Missouri=Jefferson City;Montana=Helena;Nebraska=Lincoln;Nevada=Carson City;New Hampshire=Concord;New Jersey=Trenton;New Mexico=Santa Fe;New York=Albany;North Carolina=Raleigh;North Dakota=Bismarck;Ohio=Columbus;Oklahoma=Oklahoma City;Oregon=Salem;Pennsylvania=Harrisburg;Rhode Island=Providence;South Carolina=Columbia;South Dakota=Pierre;Tennessee=Nashville;Texas=Austin;Utah=Salt Lake City;Vermont=Montpelier;Virginia=Richmond;Washington=Olympia;West Virginia=Charleston;Wisconsin=Madison;Wyoming=Cheyenne'
  ).map(function (p) { return ['Capital of ' + p[0] + '?', p[1]]; }));

  deck('world', 'World capitals', '🌍', 'Geography', pairs(
    'France=Paris;United Kingdom=London;Germany=Berlin;Italy=Rome;Spain=Madrid;Portugal=Lisbon;Netherlands=Amsterdam;Belgium=Brussels;Switzerland=Bern;Austria=Vienna;Greece=Athens;Poland=Warsaw;Sweden=Stockholm;Norway=Oslo;Denmark=Copenhagen;Finland=Helsinki;Ireland=Dublin;Russia=Moscow;Turkey=Ankara;Egypt=Cairo;Kenya=Nairobi;Nigeria=Abuja;Morocco=Rabat;Ethiopia=Addis Ababa;India=New Delhi;China=Beijing;Japan=Tokyo;South Korea=Seoul;Thailand=Bangkok;Vietnam=Hanoi;Indonesia=Jakarta;Pakistan=Islamabad;Saudi Arabia=Riyadh;Australia=Canberra;New Zealand=Wellington;Canada=Ottawa;Mexico=Mexico City;Brazil=Brasília;Argentina=Buenos Aires;Peru=Lima;Chile=Santiago;Cuba=Havana'
  ).map(function (p) { return ['Capital of ' + p[0] + '?', p[1]]; }));

  var sp = [
    [1, 'cat=The cat sat on the mat.;dog=My dog likes to run.;sun=The sun is hot today.;hat=She wore a red hat.;red=The apple is red.;big=An elephant is big.;run=I can run very fast.;jump=Frogs can jump high.;play=We play in the park.;tree=A bird sits in the tree.;book=I read a book at night.;fish=The fish swims in the pond.;milk=I drink milk every morning.;ball=He kicked the ball.;home=I walk home after school.;lamp=Turn on the lamp, please.;bed=I go to bed at eight.;frog=The frog sat on a log.;star=I see a star in the sky.;rain=The rain fell all day.;cake=We ate birthday cake.;door=Please close the door.;girl=The girl waved hello.;boy=The boy rode his bike.;moon=The moon is bright tonight.'],
    [2, 'friend=My friend came to my party.;because=I smiled because I was happy.;little=A little duck followed its mother.;people=Many people were at the show.;water=Please drink some water.;again=Let us read the story again.;could=I wish I could fly.;would=She would like some tea.;school=We walk to school together.;every=I brush my teeth every day.;green=The grass is green.;winter=Snow falls in winter.;animal=A horse is a big animal.;family=My family eats dinner together.;garden=We grow beans in the garden.;pretty=What a pretty flower!;kitchen=Mom is cooking in the kitchen.;window=Open the window for fresh air.;happy=The puppy is happy.;found=I found my lost sock.;money=I save my money in a jar.;mother=My mother reads to me.;father=My father drives the bus.;brother=My brother is two years old.;sister=My sister draws well.'],
    [3, 'beautiful=The garden looks beautiful.;different=Every snowflake is different.;favorite=Blue is my favorite color.;island=We sailed to a small island.;answer=Raise your hand to answer.;straight=Draw a straight line.;enough=We have enough food for everyone.;surprise=The party was a big surprise.;laugh=Jokes make me laugh.;weather=The weather is sunny today.;neighbor=Our neighbor has a friendly dog.;library=I borrow books from the library.;caught=The goalie caught the ball.;thought=I thought about my answer.;through=We walked through the forest.;special=Today is a special day.;remember=Please remember your homework.;minute=Wait one minute, please.;between=Sit between your friends.;believe=I believe you can do it.;busy=The bees are busy.;country=Canada is a large country.;early=Birds wake up early.;learn=We learn new things at school.;world=The world is round.'],
    [4, 'separate=Please separate the red and blue beads.;necessary=Sleep is necessary for health.;environment=We should protect the environment.;government=The government makes laws.;calendar=Mark the date on the calendar.;exercise=Daily exercise keeps you fit.;experiment=We did an experiment in science.;library=The library closes at five.;restaurant=We ate at a small restaurant.;neighbour=My neighbour waved at me.;quiet=The classroom was quiet.;enough=Is there enough room for us?;guess=Can you guess my number?;special=She made a special card.;interesting=That book is very interesting.;usually=I usually walk to school.;probably=It will probably rain later.;heavy=The box was too heavy to lift.;length=Measure the length of the desk.;strength=Lifting builds strength.;perhaps=Perhaps we can go tomorrow.;sentence=Write a complete sentence.;describe=Can you describe your pet?;difficult=The puzzle was difficult.;address=Write your address on the envelope.'],
    [5, 'accommodate=The hotel can accommodate fifty guests.;achievement=Finishing the race was a great achievement.;embarrass=Please do not embarrass your sister.;conscience=His conscience told him to tell the truth.;disappear=The magician made the coin disappear.;occasion=A birthday is a happy occasion.;parliament=The parliament debated the new law.;recommend=I recommend this book.;rhythm=The drummer kept a steady rhythm.;schedule=Check the schedule for the bus times.;vegetable=Carrots are a healthy vegetable.;temperature=The temperature dropped overnight.;unnecessary=That extra step is unnecessary.;appreciate=I appreciate your help.;bargain=The shoes were a real bargain.;committee=The committee met on Monday.;definite=We need a definite answer.;equipment=Bring your sports equipment.;familiar=Her face looks familiar.;guarantee=The shop will guarantee the repair.;immediately=Please come here immediately.;marvellous=We had a marvellous time.;mischievous=The mischievous kitten hid my sock.;privilege=It is a privilege to help.;queue=Wait in the queue for the ride.']
  ];
  sp.forEach(function (s) {
    var seen = {};
    var cards = [];
    s[1].split(';').forEach(function (x) {
      var i = x.indexOf('='), w = x.slice(0, i), se = x.slice(i + 1);
      if (seen[w]) return; seen[w] = 1;
      var blank = se.replace(new RegExp('\\b' + w + '\\b', 'i'), '_____');
      cards.push([blank, w, w + '. ' + se]);
    });
    deck('spell' + s[0], 'Spelling words: grade ' + s[0], '🔤', 'Spelling', cards,
      { speak: 'en-US', speakField: 2, short: 'Grade ' + s[0], frontHint: 'Listen, then spell the missing word.' });
  });

  deck('science', 'Science facts', '🔬', 'Science', [
    ['What gas do plants take in to make food?', 'Carbon dioxide'],
    ['What gas do we need to breathe to stay alive?', 'Oxygen'],
    ['What is the center of our solar system?', 'The Sun'],
    ['How many planets are in our solar system?', '8'],
    ['Which planet is called the Red Planet?', 'Mars'],
    ['What is the largest planet in our solar system?', 'Jupiter'],
    ['What force pulls objects toward the Earth?', 'Gravity'],
    ['What is water called when it is a gas?', 'Water vapor (steam)'],
    ['At what temperature does water freeze, in °C?', '0 °C'],
    ['At what temperature does water boil at sea level, in °C?', '100 °C'],
    ['What do we call animals that eat only plants?', 'Herbivores'],
    ['What do we call animals that eat only meat?', 'Carnivores'],
    ['What organ pumps blood around the body?', 'The heart'],
    ['How many bones does an adult human have?', '206'],
    ['What is the hardest part of the human body?', 'Tooth enamel'],
    ['What process do plants use to make food from sunlight?', 'Photosynthesis'],
    ['What is the chemical formula of water?', 'H₂O'],
    ['What is the closest star to Earth?', 'The Sun'],
    ['What is the name of our galaxy?', 'The Milky Way'],
    ['What are the three states of matter we see every day?', 'Solid, liquid and gas'],
    ['What is the center of an atom called?', 'The nucleus'],
    ['Which particles in an atom have a negative charge?', 'Electrons'],
    ['What do we call a baby frog?', 'A tadpole'],
    ['What type of animal is a whale?', 'A mammal'],
    ['What is the largest organ of the human body?', 'The skin'],
    ['What do bees collect from flowers to make honey?', 'Nectar'],
    ['Which part of a plant takes in water from the soil?', 'The roots'],
    ['What is the name for animals with a backbone?', 'Vertebrates'],
    ['What is the unit of force called?', 'The newton'],
    ['Which layer of Earth do we live on?', 'The crust'],
    ['What causes day and night?', 'Earth spinning on its axis'],
    ['What causes the seasons?', "Earth's tilted axis as it orbits the Sun"],
    ['What is the Moon made mostly of?', 'Rock'],
    ['What is the name for the pull of a magnet on iron?', 'Magnetic force'],
    ['What do we call the study of living things?', 'Biology'],
    ['Which blood cells carry oxygen?', 'Red blood cells'],
    ['How many legs does an insect have?', 'Six'],
    ['How many legs does a spider have?', 'Eight'],
    ['What is the chemical symbol for gold?', 'Au'],
    ['What is the center of the cell that holds its DNA?', 'The nucleus']
  ].filter(function (c, i, arr) { return arr.findIndex(function (d) { return d[0] === c[0]; }) === i; }));

  /* ---------- Periodic table, space, body, scientists, units, animals ---------- */
  if (g.PT_RAW) {
    var PT = g.PT_RAW.map(function (r) { var a = r.split('|'); return { z: +a[0], s: a[1], n: a[2] }; });
    deck('el20', 'Element symbols: first 20', '🧪', 'Periodic table', PT.filter(function (e) { return e.z <= 20; }).map(function (e) { return [e.n, e.s]; }), { short: '1-20' });
    deck('el36', 'Element symbols: first 36', '🧪', 'Periodic table', PT.filter(function (e) { return e.z <= 36; }).map(function (e) { return [e.n, e.s]; }), { short: '1-36' });
    deck('el118', 'Element symbols: all 118', '🧪', 'Periodic table', PT.map(function (e) { return [e.n, e.s]; }), { short: 'All' });
    deck('elnum', 'Atomic numbers: first 36', '🔢', 'Periodic table', PT.filter(function (e) { return e.z <= 36; }).map(function (e) { return ['Atomic number ' + e.z, e.n + ' (' + e.s + ')']; }), { short: 'Numbers' });
  }
  deck('planets', 'Planets and space', '🪐', 'Science', pairs(
    'Planet closest to the Sun=Mercury;Second planet from the Sun=Venus;Planet where we live=Earth;The Red Planet=Mars;Biggest planet=Jupiter;Planet with famous rings=Saturn;Planet that spins on its side=Uranus;Farthest planet from the Sun=Neptune;Hottest planet=Venus;Smallest planet=Mercury;Our closest star=The Sun;Earth\'s natural satellite=The Moon;The galaxy we live in=The Milky Way;The force that keeps us on the ground=Gravity;Number of planets in our solar system=8;A rocky ball of ice that grows a tail near the Sun=A comet;What we call a path around a planet or star=An orbit'));
  deck('body', 'The human body', '🫀', 'Science', pairs(
    'Pumps blood around the body=Heart;Helps us breathe=Lungs;Controls the whole body=Brain;Protects the brain=Skull;Number of bones in an adult=206;Largest organ of the body=Skin;Digests food after the throat=Stomach;Filter the blood and make urine=Kidneys;Tube that carries air to the lungs=Windpipe;Bones that protect the lungs and heart=Ribs;Muscle under the lungs that helps breathing=Diaphragm;Number of teeth in an adult=32;Hardest part of a tooth=Enamel;Carry blood away from the heart=Arteries;Tiny tubes in the lungs where oxygen passes into the blood=Air sacs'));
  deck('scientists', 'Famous scientists', '👩\u200d🔬', 'Science', pairs(
    'Isaac Newton=Gravity and the laws of motion;Albert Einstein=Theory of relativity;Marie Curie=Radioactivity, and two Nobel Prizes;Charles Darwin=Evolution by natural selection;Galileo Galilei=Used a telescope to see the moons of Jupiter;Louis Pasteur=Germs and vaccines;Alexander Fleming=Discovered penicillin;Dmitri Mendeleev=Made the first periodic table;Ada Lovelace=Wrote the first computer program idea;Alexander Graham Bell=Invented the telephone;Stephen Hawking=Black holes and the universe;Jane Goodall=Studied chimpanzees;Rosalind Franklin=X-ray pictures of DNA;Nikola Tesla=Alternating current electricity'));
  deck('units', 'Units and measuring', '📏', 'Science', pairs(
    'Unit for length=Metre;Unit for mass=Kilogram;Unit for time=Second;Unit for electric current=Ampere;Unit for force=Newton;Water freezes at=0 °C;Water boils at=100 °C;Kilometre in metres=1000;Kilogram in grams=1000;Litre in millilitres=1000;Hour in minutes=60;Metre in centimetres=100;Centimetre in millimetres=10'));
  deck('animals', 'Animal groups', '🐾', 'Science', pairs(
    'Whale=Mammal;Bat=Mammal;Dolphin=Mammal;Frog=Amphibian;Salamander=Amphibian;Snake=Reptile;Crocodile=Reptile;Turtle=Reptile;Penguin=Bird;Eagle=Bird;Shark=Fish;Salmon=Fish;Butterfly=Insect;Ant=Insect;Spider=Arachnid (not an insect)'));

  /* ---------- Nature: planets, animals, garden, fruit, vegetables ---------- */
  deck('planetfacts', 'Meet each planet', '🪐', 'Nature', pairs(
    'Mercury=Smallest planet, closest to the Sun, no moons;Venus=Hottest planet, covered in thick clouds;Earth=The only planet we know with life, one moon;Mars=Red and rusty, has the tallest volcano, Olympus Mons;Jupiter=Biggest planet, has a giant storm called the Great Red Spot;Saturn=Famous for its bright rings of ice and rock;Uranus=Pale blue-green and tipped on its side;Neptune=Deep blue, windy and the farthest planet'
  ).map(function (p) { return [p[0] + ': which fact is true?', p[1]]; }));
  deck('planetorder', 'Planets in order from the Sun', '☀️', 'Nature', pairs(
    '1st planet from the Sun=Mercury;2nd planet from the Sun=Venus;3rd planet from the Sun=Earth;4th planet from the Sun=Mars;5th planet from the Sun=Jupiter;6th planet from the Sun=Saturn;7th planet from the Sun=Uranus;8th planet from the Sun=Neptune'));
  deck('animalfacts', 'Amazing animal facts', '🦁', 'Nature', pairs(
    'Fastest land animal=Cheetah;Biggest animal in the world=Blue whale;Tallest animal=Giraffe;Largest land animal=African elephant;Animal that carries its baby in a pouch=Kangaroo;Black and white bear that eats bamboo=Giant panda;Bird that cannot fly and lives in the cold=Penguin;Animal that changes colour to hide=Chameleon;Insect that makes honey=Bee;Mammal that can fly=Bat;Fastest bird in a dive=Peregrine falcon;Animal with eight arms=Octopus;Animal known as the king of the jungle=Lion;Baby kangaroo is called a=Joey;Baby dog is called a=Puppy;Baby cat is called a=Kitten;Baby cow is called a=Calf;Baby sheep is called a=Lamb;Home of a bee colony=Hive;Home of a bird=Nest'));
  deck('animalhomes', 'Animal homes and food', '🐾', 'Nature', pairs(
    'Rabbit lives in a=Burrow;Spider lives in a=Web;Bear sleeps through winter in a=Den;Beaver builds a=Dam;Fox lives in a=Den;Cow eats=Grass;Panda eats=Bamboo;Frog eats=Insects;Lion eats=Meat;Koala eats=Eucalyptus leaves;Caterpillar turns into a=Butterfly;Tadpole turns into a=Frog'));
  deck('garden', 'Gardening', '🌱', 'Nature', pairs(
    'A plant starts as a=Seed;Plants take in water through their=Roots;Plants make food from sunlight in their=Leaves;The colourful part that makes seeds=Flower;Holds a plant up and carries water=Stem;Plants need sunlight, water and=Air (carbon dioxide);Rotting leaves and peels make=Compost;Worms help the soil by=Mixing it and making it airy;Insects that carry pollen between flowers=Bees;Unwanted plants in a garden=Weeds;Tool for digging small holes=Trowel;Tool for giving water to plants=Watering can;Plants that come back every year=Perennials;A seed begins to grow. This is called=Germination'));
  deck('fruits', 'Fruits', '🍎', 'Nature', pairs(
    'Yellow fruit monkeys love=Banana;Red or green fruit, keeps the doctor away=Apple;Orange citrus fruit full of vitamin C=Orange;Tiny purple fruit that grows in bunches and makes raisins=Grape;Red fruit with seeds on the outside=Strawberry;Spiky tropical fruit with a crown=Pineapple;Sweet orange tropical fruit, king of fruits in India=Mango;Big green fruit with red juicy inside and black seeds=Watermelon;Fuzzy brown fruit with green inside=Kiwi;Sour yellow citrus fruit=Lemon;Soft fruit with a big stone inside, fuzzy skin=Peach;Fruit that dries to become a prune=Plum;Fruit shaped like a bell, green or yellow, juicy=Pear;Small, round and blue fruit=Blueberry'));
  deck('veggies', 'Vegetables', '🥕', 'Nature', pairs(
    'Orange root vegetable that is good for your eyes=Carrot;Red vegetable used in ketchup and salad=Tomato;Green tree-shaped vegetable=Broccoli;Root vegetable used to make chips and mash=Potato;Green leaves that made Popeye strong=Spinach;Vegetable that makes you cry when you cut it=Onion;Long green vegetable used in salads, a cool cucumber=Cucumber;Small green balls in a pod=Peas;Yellow vegetable with kernels on a cob=Corn;White flower-like vegetable=Cauliflower;Purple vegetable, also called brinjal=Eggplant;Crunchy red, green or yellow vegetable that is not hot=Bell pepper;Big orange vegetable carved at Halloween=Pumpkin;Strong smelling bulb that keeps vampires away=Garlic'));
  deck('plantparts', 'Parts we eat', '🥗', 'Nature', pairs(
    'Carrot is a=Root;Potato is a=Tuber (underground stem);Spinach is a=Leaf;Broccoli is a=Flower;Apple is a=Fruit;Peas are=Seeds;Celery is a=Stem;Onion is a=Bulb;Tomato is botanically a=Fruit;Cucumber is botanically a=Fruit;Rice is a=Grain (seed);Cashew is a=Nut'));

  deck('vocab', 'Vocabulary builder', '📖', 'English', pairs(
    'abundant=more than enough, plentiful;ancient=very, very old;brave=not afraid of danger;calm=quiet and peaceful;curious=eager to find out or learn;delicate=light and fine, easy to damage;eager=very keen to do something;enormous=extremely big;fragile=easy to break;generous=happy to give and share;gloomy=dark and sad;grateful=feeling thankful;hesitate=to pause before doing something;humble=not proud or boastful;immense=extremely large;journey=a long trip from one place to another;reluctant=not willing to do something;swift=very fast;scarce=hard to find, not enough;vanish=to disappear suddenly;wander=to walk around without a plan;weary=very tired;bold=confident and not shy;clever=quick to learn and understand;ally=a friend who helps you;barren=empty and unable to grow things;cautious=careful to avoid danger;courage=the strength to face fear;dread=to feel great fear about something;elegant=graceful and stylish;feeble=weak;fierce=wild and strong;glimpse=a quick look;harvest=to gather crops when they are ripe;inspect=to look at something closely;jealous=unhappy because someone has what you want;loyal=always faithful to a friend;mighty=very strong and powerful;nervous=worried or a little afraid;observe=to watch carefully;patient=able to wait calmly;quarrel=an angry argument;rapid=very quick;sincere=honest and truly meant;tremble=to shake a little;unique=the only one of its kind;victory=winning a contest or battle;wise=having good sense and knowledge;yearn=to want something very much;zeal=great energy and enthusiasm;adapt=to change to fit a new situation;conserve=to save and protect;discover=to find something for the first time;exhausted=completely worn out;frequent=happening often;imagine=to picture something in your mind;locate=to find the place of something;miserable=very unhappy;prefer=to like one thing better than another;rescue=to save from danger'
  ).map(function (p) { return [p[0], p[1]]; }));

  deck('spanish', 'Basic Spanish words', '🇪🇸', 'Languages', pairs(
    'hello=hola;goodbye=adiós;please=por favor;thank you=gracias;yes=sí;no=no;water=agua;bread=pan;milk=leche;apple=manzana;cat=gato;dog=perro;house=casa;school=escuela;book=libro;friend=amigo;mother=madre;father=padre;sister=hermana;brother=hermano;one=uno;two=dos;three=tres;four=cuatro;five=cinco;six=seis;seven=siete;eight=ocho;nine=nueve;ten=diez;red=rojo;blue=azul;green=verde;yellow=amarillo;black=negro;white=blanco;sun=sol;moon=luna;big=grande;small=pequeño'
  ), { speak: 'es-ES', speakField: 1, short: 'Spanish', frontHint: 'English to Spanish. Tap the card to see the Spanish word.' });

  deck('hindi', 'Basic Hindi words', '🇮🇳', 'Languages', pairs(
    'hello=नमस्ते (namaste);goodbye=अलविदा (alvida);thank you=धन्यवाद (dhanyavaad);please=कृपया (kripya);yes=हाँ (haan);no=नहीं (nahin);water=पानी (paani);milk=दूध (doodh);mother=माँ (maa);father=पिता (pita);brother=भाई (bhai);sister=बहन (behen);friend=दोस्त (dost);house=घर (ghar);book=किताब (kitaab);school=स्कूल (skool);one=एक (ek);two=दो (do);three=तीन (teen);four=चार (chaar);five=पाँच (paanch);six=छह (chhah);seven=सात (saat);eight=आठ (aath);nine=नौ (nau);ten=दस (das);red=लाल (laal);blue=नीला (neela);green=हरा (hara)'
  ), { speak: 'hi-IN', speakField: 1, short: 'Hindi', frontHint: 'English to Hindi (हिन्दी). Tap the card to see the word and how to say it.' });

  deck('tamil', 'Basic Tamil words', '🇮🇳', 'Languages', pairs(
    'hello=வணக்கம் (vanakkam);goodbye=போய் வருகிறேன் (poi varugiren);thank you=நன்றி (nandri);please=தயவுசெய்து (dayavu seidhu);yes=ஆம் (aam);no=இல்லை (illai);water=தண்ணீர் (thanneer);milk=பால் (paal);mother=அம்மா (amma);father=அப்பா (appa);brother=அண்ணன் (annan);sister=அக்கா (akka);friend=நண்பன் (nanban);house=வீடு (veedu);book=புத்தகம் (puthagam);school=பள்ளி (palli);one=ஒன்று (ondru);two=இரண்டு (irandu);three=மூன்று (moondru);four=நான்கு (naangu);five=ஐந்து (ainthu);six=ஆறு (aaru);seven=ஏழு (ezhu);eight=எட்டு (ettu);nine=ஒன்பது (onbadhu);ten=பத்து (pathu);red=சிவப்பு (sivappu);blue=நீலம் (neelam);green=பச்சை (pachai)'
  ), { speak: 'ta-IN', speakField: 1, short: 'Tamil', frontHint: 'English to Tamil (தமிழ்). Tap the card to see the word and how to say it.' });

  deck('telugu', 'Basic Telugu words', '🇮🇳', 'Languages', pairs(
    'hello=నమస్కారం (namaskaram);goodbye=వెళ్ళొస్తాను (vellostanu);thank you=ధన్యవాదాలు (dhanyavaadaalu);please=దయచేసి (dayachesi);yes=అవును (avunu);no=కాదు (kaadu);water=నీళ్ళు (neellu);milk=పాలు (paalu);mother=అమ్మ (amma);father=నాన్న (naanna);brother=అన్న (anna);sister=అక్క (akka);friend=స్నేహితుడు (snehithudu);house=ఇల్లు (illu);book=పుస్తకం (pustakam);school=పాఠశాల (paathashaala);one=ఒకటి (okati);two=రెండు (rendu);three=మూడు (moodu);four=నాలుగు (naalugu);five=ఐదు (aidu);six=ఆరు (aaru);seven=ఏడు (edu);eight=ఎనిమిది (enimidi);nine=తొమ్మిది (tommidi);ten=పది (padi);red=ఎరుపు (erupu);blue=నీలం (neelam);green=ఆకుపచ్చ (aakupachcha)'
  ), { speak: 'te-IN', speakField: 1, short: 'Telugu', frontHint: 'English to Telugu (తెలుగు). Tap the card to see the word and how to say it.' });

  deck('bengali', 'Basic Bengali words', '🇮🇳', 'Languages', pairs(
    'hello=নমস্কার (nomoshkar);goodbye=বিদায় (biday);thank you=ধন্যবাদ (dhonnobad);please=দয়া করে (doya kore);yes=হ্যাঁ (hyaan);no=না (na);water=জল (jol);milk=দুধ (dudh);mother=মা (maa);father=বাবা (baba);brother=ভাই (bhai);sister=বোন (bon);friend=বন্ধু (bondhu);house=বাড়ি (bari);book=বই (boi);school=স্কুল (school);one=এক (ek);two=দুই (dui);three=তিন (tin);four=চার (char);five=পাঁচ (panch);six=ছয় (chhoy);seven=সাত (shat);eight=আট (aat);nine=নয় (noy);ten=দশ (dosh);red=লাল (laal);blue=নীল (neel);green=সবুজ (sobuj)'
  ), { speak: 'bn-IN', speakField: 1, short: 'Bengali', frontHint: 'English to Bengali (বাংলা). Tap the card to see the word and how to say it.' });

  deck('marathi', 'Basic Marathi words', '🇮🇳', 'Languages', pairs(
    'hello=नमस्कार (namaskar);goodbye=येतो (yeto);thank you=धन्यवाद (dhanyavaad);please=कृपया (kripaya);yes=होय (hoy);no=नाही (naahi);water=पाणी (paani);milk=दूध (doodh);mother=आई (aai);father=बाबा (baba);brother=भाऊ (bhaau);sister=बहीण (bahin);friend=मित्र (mitra);house=घर (ghar);book=पुस्तक (pustak);school=शाळा (shaala);one=एक (ek);two=दोन (don);three=तीन (teen);four=चार (chaar);five=पाच (paach);six=सहा (saha);seven=सात (saat);eight=आठ (aath);nine=नऊ (nau);ten=दहा (daha);red=लाल (laal);blue=निळा (nila);green=हिरवा (hirava)'
  ), { speak: 'mr-IN', speakField: 1, short: 'Marathi', frontHint: 'English to Marathi (मराठी). Tap the card to see the word and how to say it.' });

  deck('gujarati', 'Basic Gujarati words', '🇮🇳', 'Languages', pairs(
    'hello=નમસ્તે (namaste);goodbye=આવજો (aavjo);thank you=આભાર (aabhaar);please=મહેરબાની કરીને (meherbani karine);yes=હા (haa);no=ના (naa);water=પાણી (paani);milk=દૂધ (doodh);mother=મા (maa);father=પિતા (pita);brother=ભાઈ (bhai);sister=બહેન (behen);friend=મિત્ર (mitra);house=ઘર (ghar);book=પુસ્તક (pustak);school=શાળા (shaala);one=એક (ek);two=બે (be);three=ત્રણ (tran);four=ચાર (chaar);five=પાંચ (paanch);six=છ (chha);seven=સાત (saat);eight=આઠ (aath);nine=નવ (nav);ten=દસ (das);red=લાલ (laal);blue=વાદળી (vaadli);green=લીલો (leelo)'
  ), { speak: 'gu-IN', speakField: 1, short: 'Gujarati', frontHint: 'English to Gujarati (ગુજરાતી). Tap the card to see the word and how to say it.' });

  deck('kannada', 'Basic Kannada words', '🇮🇳', 'Languages', pairs(
    'hello=ನಮಸ್ಕಾರ (namaskara);goodbye=ಹೋಗಿ ಬರುತ್ತೇನೆ (hogi baruttene);thank you=ಧನ್ಯವಾದಗಳು (dhanyavaadagalu);please=ದಯವಿಟ್ಟು (dayavittu);yes=ಹೌದು (houdu);no=ಇಲ್ಲ (illa);water=ನೀರು (neeru);milk=ಹಾಲು (haalu);mother=ಅಮ್ಮ (amma);father=ಅಪ್ಪ (appa);brother=ಅಣ್ಣ (anna);sister=ಅಕ್ಕ (akka);friend=ಸ್ನೇಹಿತ (snehita);house=ಮನೆ (mane);book=ಪುಸ್ತಕ (pustaka);school=ಶಾಲೆ (shaale);one=ಒಂದು (ondu);two=ಎರಡು (eradu);three=ಮೂರು (mooru);four=ನಾಲ್ಕು (naalku);five=ಐದು (aidu);six=ಆರು (aaru);seven=ಏಳು (elu);eight=ಎಂಟು (entu);nine=ಒಂಬತ್ತು (ombattu);ten=ಹತ್ತು (hattu);red=ಕೆಂಪು (kempu);blue=ನೀಲಿ (neeli);green=ಹಸಿರು (hasiru)'
  ), { speak: 'kn-IN', speakField: 1, short: 'Kannada', frontHint: 'English to Kannada (ಕನ್ನಡ). Tap the card to see the word and how to say it.' });

  deck('malayalam', 'Basic Malayalam words', '🇮🇳', 'Languages', pairs(
    'hello=നമസ്കാരം (namaskaram);goodbye=പോയി വരാം (poyi varam);thank you=നന്ദി (nandi);please=ദയവായി (dayavayi);yes=അതെ (athe);no=അല്ല (alla);water=വെള്ളം (vellam);milk=പാൽ (paal);mother=അമ്മ (amma);father=അച്ഛൻ (achan);brother=ചേട്ടൻ (chettan);sister=ചേച്ചി (chechi);friend=സുഹൃത്ത് (suhruthu);house=വീട് (veedu);book=പുസ്തകം (pusthakam);school=സ്കൂൾ (school);one=ഒന്ന് (onnu);two=രണ്ട് (randu);three=മൂന്ന് (moonnu);four=നാല് (naalu);five=അഞ്ച് (anchu);six=ആറ് (aaru);seven=ഏഴ് (ezhu);eight=എട്ട് (ettu);nine=ഒൻപത് (onpathu);ten=പത്ത് (pathu);red=ചുവപ്പ് (chuvappu);blue=നീല (neela);green=പച്ച (pachcha)'
  ), { speak: 'ml-IN', speakField: 1, short: 'Malayalam', frontHint: 'English to Malayalam (മലയാളം). Tap the card to see the word and how to say it.' });

  deck('punjabi', 'Basic Punjabi words', '🇮🇳', 'Languages', pairs(
    'hello=ਸਤ ਸ੍ਰੀ ਅਕਾਲ (sat sri akal);goodbye=ਅਲਵਿਦਾ (alvida);thank you=ਧੰਨਵਾਦ (dhanvaad);please=ਕਿਰਪਾ ਕਰਕੇ (kirpa karke);yes=ਹਾਂ (haan);no=ਨਹੀਂ (nahin);water=ਪਾਣੀ (paani);milk=ਦੁੱਧ (duddh);mother=ਮਾਂ (maan);father=ਪਿਤਾ (pita);brother=ਭਰਾ (bhra);sister=ਭੈਣ (bhain);friend=ਦੋਸਤ (dost);house=ਘਰ (ghar);book=ਕਿਤਾਬ (kitaab);school=ਸਕੂਲ (skool);one=ਇੱਕ (ikk);two=ਦੋ (do);three=ਤਿੰਨ (tinn);four=ਚਾਰ (chaar);five=ਪੰਜ (panj);six=ਛੇ (chhe);seven=ਸੱਤ (satt);eight=ਅੱਠ (atth);nine=ਨੌਂ (nau);ten=ਦਸ (das);red=ਲਾਲ (laal);blue=ਨੀਲਾ (neela);green=ਹਰਾ (hara)'
  ), { speak: 'pa-IN', speakField: 1, short: 'Punjabi', frontHint: 'English to Punjabi (ਪੰਜਾਬੀ). Tap the card to see the word and how to say it.' });

  /* ---------- Quiz helpers ---------- */
  function Q(s) {
    return s.trim().split('\n').map(function (l) {
      var p = l.split('|');
      return { q: p[0].trim(), a: p[1].trim(), w: [p[2].trim(), p[3].trim(), p[4].trim()], e: p[5].trim() };
    });
  }
  function put(subj, grade, text) { D.quiz[subj][grade] = Q(text); }

  /* ---------- Science ---------- */
  put('science', 1, `
Which one is a living thing?|A dog|A rock|A chair|A spoon|Dogs are animals, and animals are alive.
What do plants need to grow?|Water and sunlight|Candy|Plastic|Toys|Plants use water, light and air to grow.
Which part of the body do we smell with?|Nose|Ears|Eyes|Hands|Your nose helps you smell.
What does ice become when it melts?|Water|Steam|Sand|Smoke|Ice melts into liquid water.
Which animal can fly?|An eagle|A cow|A fish|A turtle|Eagles have wings and can fly.
What gives us light and heat in the daytime?|The Sun|The Moon|A cloud|The wind|The Sun lights and warms the Earth.
How many legs does a spider have?|8|6|4|10|Spiders have eight legs.
What do we call frozen water?|Ice|Steam|Mud|Juice|Water that freezes is ice.
What do we use our eyes for?|Seeing|Hearing|Smelling|Tasting|Eyes let us see.
What is a baby cat called?|A kitten|A puppy|A calf|A chick|A baby cat is a kitten.
Where do fish live?|In water|In trees|In deserts|Underground|Fish live in water and breathe with gills.
What do we hear with?|Our ears|Our nose|Our knees|Our elbows|Ears let us hear sounds.
`);
  put('science', 2, `
Which animal starts life as a caterpillar?|A butterfly|A frog|A bird|A spider|A caterpillar changes into a butterfly or a moth.
Which of these is a solid?|A brick|Water|Air|Milk|A brick keeps its own shape, so it is a solid.
What force pulls things down toward the Earth?|Gravity|Wind|Sound|Light|Gravity pulls objects toward the ground.
Which part of a plant takes in water from the soil?|The roots|The leaves|The flowers|The petals|Roots soak up water from the soil.
Which of these is a mammal?|A whale|A shark|A frog|A snake|Whales breathe air and feed milk to their babies, so they are mammals.
What do we call animals that eat only plants?|Herbivores|Carnivores|Predators|Insects|Herbivores eat plants.
Which of these makes its own light?|The Sun|The Moon|A mirror|A book|The Moon only reflects sunlight; the Sun makes its own.
What do bees make?|Honey|Milk|Cotton|Butter|Bees turn nectar into honey.
When water gets very cold, it turns into what?|Ice|Steam|Smoke|Sand|Water freezes into ice.
Which of these would a magnet pick up?|An iron nail|A wooden spoon|A plastic cup|A rubber band|Magnets attract iron and steel.
Which animal lays eggs?|A hen|A dog|A cat|A horse|Hens lay eggs; dogs, cats and horses give birth to live young.
`);
  put('science', 3, `
Which gas do humans need to breathe?|Oxygen|Helium|Carbon dioxide|Hydrogen|We breathe in oxygen from the air.
What do plants use to make food from sunlight?|Photosynthesis|Digestion|Evaporation|Condensation|Plants make food by photosynthesis.
What is at the center of our solar system?|The Sun|The Earth|The Moon|Jupiter|The planets orbit the Sun.
Which of these animals has a backbone?|A fish|A worm|A spider|A jellyfish|Fish are vertebrates, which means they have a backbone.
What do we call water turning into a gas when it is heated?|Evaporation|Freezing|Melting|Condensation|Heated water evaporates into water vapor.
Which organ pumps blood around the body?|The heart|The lungs|The stomach|The brain|The heart is a pump.
Which material lets electricity flow through it easily?|Copper|Rubber|Wood|Plastic|Metals such as copper are good conductors.
What causes day and night on Earth?|Earth spinning on its axis|The Moon covering the Sun|Earth moving closer to the Sun|Clouds hiding the Sun|Earth turns once about every 24 hours.
What is the hardest natural material?|Diamond|Gold|Iron|Copper|Diamond is the hardest natural material.
Which force slows down a sliding object?|Friction|Light|Sound|Heat|Friction acts between surfaces that rub together.
How many planets are in our solar system?|8|9|7|10|There are eight planets.
`);
  put('science', 4, `
What are the three common states of matter?|Solid, liquid and gas|Hot, warm and cold|Rock, sand and soil|Heavy, light and medium|Matter is usually a solid, a liquid or a gas.
What do we call an animal that hunts other animals?|A predator|A producer|A decomposer|A herbivore|Predators hunt prey.
What is the most common gas in the air?|Nitrogen|Oxygen|Carbon dioxide|Hydrogen|Air is about 78 percent nitrogen.
Which planet is known as the Red Planet?|Mars|Venus|Mercury|Saturn|Mars looks red because of iron-rich dust.
Which blood vessels carry blood back to the heart?|Veins|Arteries|Bones|Nerves|Veins return blood to the heart; arteries carry it away.
Which type of energy does a moving object have?|Kinetic energy|Potential energy|Nuclear energy|Magnetic energy|Kinetic energy is the energy of motion.
What is the original source of energy for most food chains?|The Sun|Soil|Rocks|Wind|Plants use sunlight to start the food chain.
What is the layer of gases around Earth called?|The atmosphere|The crust|The core|The ocean|The atmosphere surrounds the planet.
What is one job of the skeleton?|It supports and protects the body|It digests food|It pumps blood|It makes light|Bones hold us up and protect organs.
Which of these can sound NOT travel through?|A vacuum|Water|Steel|Air|Sound needs matter to travel through, and a vacuum has none.
What is an electric circuit?|A complete path for electricity to flow|A type of battery|A kind of switch|A type of light bulb|Electricity flows only around a complete loop.
`);
  put('science', 5, `
What is the chemical formula for water?|H₂O|CO₂|O₂|NaCl|Water has two hydrogen atoms and one oxygen atom.
Why can we see the Moon?|It reflects sunlight|It makes its own light|It is on fire|It is a star|The Moon shines because sunlight bounces off it.
Which body system includes the lungs?|The respiratory system|The digestive system|The nervous system|The skeletal system|The lungs help us breathe, so they belong to the respiratory system.
What do we call a solid that dissolves completely in water?|A solute in a solution|An element|A fossil|A magnet|Salt dissolving in water makes a solution.
What are fossils?|Remains or traces of ancient living things|Tools made by people|Crystals in caves|Dried seeds|Fossils are preserved remains or marks of ancient life.
Which of these is a renewable energy source?|Solar power|Coal|Oil|Natural gas|The Sun keeps shining, so solar power is renewable.
What unit do we use to measure force?|The newton|The litre|The metre|The degree Celsius|Force is measured in newtons.
Which gas do plants take in for photosynthesis?|Carbon dioxide|Oxygen|Nitrogen|Helium|Plants take in carbon dioxide through their leaves.
What is the change from caterpillar to butterfly called?|Metamorphosis|Migration|Hibernation|Pollination|Metamorphosis means a big change in body form.
What force keeps the planets in orbit around the Sun?|Gravity|Friction|Magnetism|Wind|The Sun's gravity keeps the planets circling it.
Which part of a flower makes the seeds?|The ovary|The petal|The stem|The root|Seeds form inside the ovary after pollination.
`);
  put('science', 6, `
What is often called the powerhouse of the cell?|The mitochondria|The nucleus|The ribosome|The cell wall|Mitochondria release energy for the cell.
What is the pH of pure water?|7|1|14|0|Pure water is neutral, with a pH of 7.
What are the three main types of rock?|Igneous, sedimentary and metamorphic|Hard, soft and medium|Solid, liquid and gas|Red, grey and black|Rocks are classified by how they form.
What is Earth's outermost layer called?|The crust|The mantle|The outer core|The inner core|We live on the thin outer crust.
What is a substance made of only one type of atom?|An element|A compound|A mixture|A solution|Elements such as oxygen and gold contain one type of atom.
What is the SI unit of energy?|The joule|The newton|The watt|The pascal|Energy is measured in joules.
Which blood cells carry oxygen around the body?|Red blood cells|White blood cells|Platelets|Plasma|Red blood cells contain hemoglobin, which holds oxygen.
About how fast does light travel in a vacuum?|300,000 km per second|300 km per second|3,000 km per second|30 km per second|Light travels about 300,000 kilometers each second.
About how much of the air is oxygen?|21 percent|78 percent|50 percent|1 percent|Oxygen is roughly one fifth of the air.
What is the change from a gas to a liquid called?|Condensation|Evaporation|Melting|Freezing|Water vapor condenses into droplets when it cools.
Who described the laws of motion and gravity?|Isaac Newton|Charles Darwin|Marie Curie|Thomas Edison|Newton published the laws of motion and universal gravitation.
`);
  put('science', 7, `
What is the chemical symbol for sodium?|Na|S|So|Sd|Na comes from the Latin name natrium.
Which particle in an atom has a negative charge?|The electron|The proton|The neutron|The nucleus|Electrons carry negative charge.
What is the formula for average speed?|Distance ÷ time|Distance × time|Time ÷ distance|Mass ÷ volume|Speed is distance divided by time.
Which part of a cell contains most of its DNA?|The nucleus|The cell wall|The vacuole|The chloroplast|The nucleus holds the cell's DNA.
What do we call a reaction that gives out heat?|Exothermic|Endothermic|Neutral|Reversible|Exothermic reactions release heat to the surroundings.
What does a catalyst do?|Speeds up a reaction without being used up|Slows a reaction down|Stops a reaction|Is always used up|A catalyst makes a reaction faster and is not used up.
Which two elements make up most of the Sun?|Hydrogen and helium|Oxygen and carbon|Iron and nickel|Nitrogen and oxygen|The Sun is mostly hydrogen and helium.
What type of wave is sound?|A longitudinal wave|A transverse wave|A radio wave|A gamma wave|Sound is a wave of compressions, which is longitudinal.
What do we call living things that make their own food?|Producers|Consumers|Decomposers|Predators|Plants are producers.
How many chromosomes are in a normal human body cell?|46|23|44|48|Humans have 23 pairs, which is 46 chromosomes.
What is the unit of electrical resistance?|The ohm|The volt|The ampere|The watt|Resistance is measured in ohms.
`);
  put('science', 8, `
The atomic number of an element is the number of what?|Protons|Neutrons|Electron shells|Molecules|The atomic number counts protons in the nucleus.
Which formula is Ohm's law?|V = I × R|V = I ÷ R|I = V × R|R = V × I|Voltage equals current times resistance.
What is the formula for density?|Mass ÷ volume|Mass × volume|Volume ÷ mass|Mass + volume|Density is mass per unit volume.
Which of these is a noble gas?|Neon|Oxygen|Chlorine|Nitrogen|Neon is in group 18, the noble gases.
What are the usual products when an acid reacts with a base?|Salt and water|Hydrogen only|Carbon dioxide only|Oxygen only|This is called neutralization.
Which law says every action has an equal and opposite reaction?|Newton's third law|Newton's first law|Newton's second law|Ohm's law|That is Newton's third law of motion.
Which part of the brain mainly controls balance and coordination?|The cerebellum|The cerebrum|The hypothalamus|The pituitary gland|The cerebellum coordinates movement and balance.
Which sugar do plants make in photosynthesis?|Glucose|Protein|Fat|Salt|Photosynthesis makes glucose and oxygen.
What pH values do acids have?|Less than 7|More than 7|Exactly 7|Exactly 14|Acids have a pH below 7.
Kinetic energy depends on which two things?|Mass and speed|Height and colour|Size and shape|Temperature only|Kinetic energy is half × mass × speed squared.
What is the SI unit of power?|The watt|The joule|The newton|The pascal|One watt is one joule per second.
`);

  /* ---------- Geography ---------- */
  put('geography', 1, `
Which is a big body of salty water?|An ocean|A pond|A puddle|A bath|Oceans hold salt water.
What color is water usually shown on a map?|Blue|Red|Brown|Black|Maps usually show water in blue.
What is a place with lots of sand and very little rain?|A desert|A forest|A lake|A farm|Deserts are dry places.
What do we call a very tall piece of land?|A mountain|A valley|A beach|A pond|Mountains rise high above the land.
In which direction does the Sun rise?|East|West|North|South|The Sun rises in the east.
What is the name of the planet we live on?|Earth|Mars|Venus|Jupiter|We live on planet Earth.
What do we call land with water all around it?|An island|A mountain|A desert|A valley|An island is surrounded by water.
What flows into the sea?|A river|A hill|A desert|A bridge|Rivers run down to the sea.
Which of these is a continent?|Africa|Paris|The Pacific|The Nile|Africa is one of the seven continents.
Where would you find lots of trees?|A forest|A desert|An ocean|A glacier|A forest is full of trees.
What do we call a large area of water surrounded by land?|A lake|A mountain|A desert|A hill|Lakes have land all around them.
`);
  put('geography', 2, `
How many continents are there?|7|5|6|8|There are seven continents.
Which is the largest ocean?|The Pacific Ocean|The Atlantic Ocean|The Indian Ocean|The Arctic Ocean|The Pacific is the biggest and deepest ocean.
What does a compass rose show on a map?|Directions|The weather|The time|Money|It shows north, south, east and west.
Which place is very cold all year?|The North Pole|The Sahara|The Amazon rainforest|A tropical beach|The North Pole is covered in ice.
What is the opposite of north?|South|East|West|Up|South is opposite north.
Which country do kangaroos come from?|Australia|Canada|Brazil|Egypt|Kangaroos are native to Australia.
What is a lake?|Water with land all around it|Land with water all around it|A very tall hill|A dry desert|A lake is water surrounded by land.
On which continent is Egypt?|Africa|Asia|Europe|Australia|Egypt is in northeast Africa.
What is a mountain that can erupt with hot lava called?|A volcano|A valley|An island|A canyon|Volcanoes erupt melted rock called lava.
Which part of Earth is hottest?|Near the equator|Near the North Pole|Near the South Pole|It is the same everywhere|The Sun shines most directly near the equator.
Which is bigger?|An ocean|A pond|A puddle|A pool|Oceans are the largest bodies of water.
`);
  put('geography', 3, `
What is the capital of the United States?|Washington, D.C.|New York|Los Angeles|Chicago|Washington, D.C. is the capital.
Which is the largest continent?|Asia|Africa|Europe|Antarctica|Asia is the biggest continent by area and people.
Which river flows through Egypt?|The Nile|The Amazon|The Thames|The Danube|The Nile runs through Egypt to the Mediterranean Sea.
Which ocean lies between Africa and Australia?|The Indian Ocean|The Atlantic Ocean|The Pacific Ocean|The Arctic Ocean|The Indian Ocean is east of Africa and west of Australia.
What is the tallest mountain above sea level?|Mount Everest|K2|Mount Kilimanjaro|Mont Blanc|Everest is about 8,849 meters high.
What is the capital of France?|Paris|Lyon|Marseille|Nice|Paris is the capital of France.
Which continent is the coldest and covered with ice?|Antarctica|Asia|Australia|Africa|Antarctica is mostly ice.
What is the imaginary line around the middle of the Earth called?|The equator|The Prime Meridian|The Arctic Circle|The Date Line|The equator is at 0 degrees latitude.
What is the capital of Australia?|Canberra|Sydney|Melbourne|Perth|Many people guess Sydney, but Canberra is the capital.
Which country is shaped like a boot?|Italy|Spain|Greece|Norway|Italy looks like a boot on the map.
What is a peninsula?|Land surrounded by water on three sides|Land surrounded by water on all sides|A very dry area|A river that flows underground|A peninsula sticks out into the water.
`);
  put('geography', 4, `
What is the capital of Canada?|Ottawa|Toronto|Vancouver|Montreal|Ottawa is the capital of Canada.
Which is the largest country in the world by area?|Russia|Canada|China|The United States|Russia covers over 17 million square kilometers.
Which US state is the largest by area?|Alaska|Texas|California|Montana|Alaska is more than twice as big as Texas.
What is the capital of Japan?|Tokyo|Osaka|Kyoto|Seoul|Tokyo is the capital of Japan.
Which is the largest hot desert in the world?|The Sahara|The Gobi|The Kalahari|The Thar|The Sahara in Africa is the largest hot desert.
Which river runs through London?|The Thames|The Seine|The Rhine|The Danube|The River Thames flows through London.
How many states are in the United States?|50|48|52|51|There are 50 states.
Which mountain range is often used to divide Europe from Asia?|The Ural Mountains|The Alps|The Andes|The Rocky Mountains|The Urals run through Russia.
What is the capital of Brazil?|Brasília|Rio de Janeiro|São Paulo|Buenos Aires|Brasília became the capital in 1960.
Which ocean is off the west coast of the United States?|The Pacific Ocean|The Atlantic Ocean|The Indian Ocean|The Arctic Ocean|California, Oregon and Washington face the Pacific.
What is the capital of Italy?|Rome|Milan|Venice|Naples|Rome is the capital of Italy.
`);
  put('geography', 5, `
What is the capital of Egypt?|Cairo|Alexandria|Luxor|Giza|Cairo is Egypt's capital.
Which line of latitude is 0 degrees?|The equator|The Prime Meridian|The Tropic of Cancer|The Arctic Circle|The equator is 0 degrees latitude.
What is the largest country in South America?|Brazil|Argentina|Peru|Chile|Brazil covers about half of South America.
In which country is Mount Kilimanjaro?|Tanzania|Kenya|Uganda|Ethiopia|Kilimanjaro is in northeast Tanzania.
What is the capital of India?|New Delhi|Mumbai|Kolkata|Chennai|New Delhi is India's capital.
On which continent is the Amazon rainforest?|South America|Africa|Asia|Europe|Most of the Amazon is in Brazil.
What is the capital of Germany?|Berlin|Munich|Hamburg|Frankfurt|Berlin is the capital of Germany.
The Great Barrier Reef is off the coast of which country?|Australia|Brazil|India|Mexico|It lies off Queensland, Australia.
In which continent are the Alps mainly found?|Europe|Asia|South America|Africa|The Alps run through France, Switzerland, Italy and Austria.
What is the capital of Kenya?|Nairobi|Mombasa|Kampala|Addis Ababa|Nairobi is Kenya's capital.
What is the capital of Mexico?|Mexico City|Cancun|Guadalajara|Monterrey|Mexico City is the capital.
`);
  put('geography', 6, `
What is the capital of Argentina?|Buenos Aires|Santiago|Lima|Montevideo|Buenos Aires is Argentina's capital.
Which is the deepest ocean trench?|The Mariana Trench|The Puerto Rico Trench|The Java Trench|The Kuril Trench|The Mariana Trench in the Pacific is the deepest known.
On which continent are the Himalayas mostly found?|Asia|Africa|Europe|North America|The Himalayas stretch across Nepal, India, Bhutan and China.
What is the line of latitude at about 23.5 degrees north called?|The Tropic of Cancer|The Tropic of Capricorn|The equator|The Arctic Circle|The Tropic of Cancer is at 23.5 degrees north.
What is the capital of Turkey?|Ankara|Istanbul|Izmir|Antalya|Ankara is the capital, though Istanbul is larger.
Which strait separates Spain from Morocco?|The Strait of Gibraltar|The Bering Strait|The Strait of Hormuz|The Panama Canal|The Strait of Gibraltar is only about 14 km wide.
What is the capital of Nigeria?|Abuja|Lagos|Kano|Accra|Abuja replaced Lagos as the capital in 1991.
Which river flows through Paris?|The Seine|The Rhine|The Thames|The Tiber|The Seine runs through Paris.
Which is the smallest continent by area?|Australia (Oceania)|Europe|Antarctica|South America|Australia is the smallest continent.
Which mountains run along the west of South America?|The Andes|The Alps|The Himalayas|The Urals|The Andes are the longest mountain range on land.
In which country is Mount Fuji?|Japan|China|South Korea|Thailand|Mount Fuji is Japan's highest mountain.
`);
  put('geography', 7, `
What is the capital of Russia?|Moscow|Saint Petersburg|Kyiv|Minsk|Moscow is Russia's capital.
The longest international land border in the world is between the United States and which country?|Canada|Mexico|Russia|China|The US-Canada border is about 8,900 km.
What is the capital of Thailand?|Bangkok|Phuket|Hanoi|Manila|Bangkok is Thailand's capital.
What is the Ring of Fire?|A belt of volcanoes and earthquakes around the Pacific Ocean|A desert belt in Africa|A shipping route in the Arctic|A line around the equator|Many volcanoes and quakes occur along the Pacific rim.
Which river flows through Cairo?|The Nile|The Tigris|The Congo|The Niger|Cairo lies on the Nile.
Which continent has the most countries?|Africa|Asia|Europe|South America|Africa has 54 countries.
What is the capital of New Zealand?|Wellington|Auckland|Christchurch|Sydney|Wellington is the capital.
What is a river delta?|Land formed where a river meets the sea|A mountain pass|A desert dune|A glacier|Rivers drop sand and mud where they reach the sea.
Which is the largest island in the world?|Greenland|Madagascar|Borneo|Iceland|Greenland is the largest island (Australia counts as a continent).
What is the capital of Saudi Arabia?|Riyadh|Jeddah|Mecca|Dubai|Riyadh is the capital.
Which line divides Earth into eastern and western hemispheres?|The Prime Meridian|The equator|The Tropic of Cancer|The Arctic Circle|The Prime Meridian is 0 degrees longitude.
`);
  put('geography', 8, `
In which country is Lake Baikal, the deepest lake in the world?|Russia|Canada|China|Finland|Lake Baikal is in Siberia, Russia.
What is the capital of Pakistan?|Islamabad|Karachi|Lahore|Dhaka|Islamabad is Pakistan's capital.
The Danube river flows into which sea?|The Black Sea|The North Sea|The Baltic Sea|The Caspian Sea|The Danube ends in a delta on the Black Sea.
Which is the longest mountain range on land?|The Andes|The Himalayas|The Rocky Mountains|The Alps|The Andes stretch about 7,000 km.
What is the capital of Vietnam?|Hanoi|Ho Chi Minh City|Da Nang|Hue|Hanoi is the capital.
Which of these countries is landlocked?|Nepal|Portugal|Vietnam|Chile|Nepal has no coastline.
Which ocean current warms the climate of western Europe?|The Gulf Stream|The Humboldt Current|The Labrador Current|The Canary Current|The Gulf Stream carries warm water across the Atlantic.
What is the capital of Peru?|Lima|Cusco|Quito|Bogotá|Lima is the capital.
Which two oceans does the Panama Canal connect?|The Atlantic and the Pacific|The Indian and the Pacific|The Atlantic and the Indian|The Arctic and the Pacific|The canal cuts across Panama.
In which region is the Great Rift Valley mostly found?|East Africa|Western Europe|Central Asia|North America|The Great Rift Valley runs through East Africa.
What is the capital of Sweden?|Stockholm|Oslo|Copenhagen|Helsinki|Stockholm is Sweden's capital.
`);

  /* ---------- English ---------- */
  put('english', 1, `
Which word rhymes with cat?|hat|dog|sun|pen|Cat and hat end with the same sound.
Which letter comes after b?|c|a|d|e|The alphabet goes a, b, c.
Which word is a naming word (a noun)?|apple|run|big|quickly|An apple is a thing, so it is a noun.
What is the opposite of hot?|cold|warm|big|wet|Cold is the opposite of hot.
Which sentence is a question?|Where is my hat?|I like cake.|It is red.|Come here.|A question asks something and ends with a question mark.
How many letters are in the word dog?|3|2|4|5|D, o, g makes three letters.
Which word begins with the same sound as ball?|bat|cat|dog|sun|Ball and bat both start with b.
Which letter is a vowel?|e|b|t|m|The vowels are a, e, i, o and u.
What is the plural of cat?|cats|cates|cat's|catz|Add s to make most words plural.
Which word is spelled correctly?|friend|freind|frend|frind|Friend is spelled f-r-i-e-n-d.
Which word fills the gap: She ___ a happy girl.|is|are|am|be|Use is with one person.
`);
  put('english', 2, `
Which word is a verb (an action word)?|jump|table|green|happy|Jump is something you do.
What is the opposite of big?|small|tall|huge|wide|Small is the opposite of big.
Which sentence starts with a capital letter?|The dog ran.|the dog ran.|a cat sat.|it is fun.|Sentences begin with a capital letter.
What is the plural of child?|children|childs|childes|childrens|Child has an irregular plural: children.
Which word is an adjective (describes a noun)?|fluffy|jump|quickly|and|Fluffy tells us what something is like.
Which word fills the gap: They ___ playing.|are|is|am|be|Use are with they.
Which word is a compound word?|sunflower|flower|sunny|garden|Sunflower joins sun and flower.
Which word means almost the same as happy?|glad|sad|angry|tired|Glad and happy are synonyms.
Which mark goes at the end of a statement?|A period|A question mark|A comma|A quotation mark|Statements end with a period.
What is the past tense of walk?|walked|walking|walks|walkt|Add ed to make the past tense of most verbs.
Which word starts with a silent k?|knee|king|kite|key|In knee, the k is not pronounced.
`);
  put('english', 3, `
Which word is a noun?|teacher|slowly|quick|under|A teacher is a person, so it is a noun.
What is the plural of mouse?|mice|mouses|mices|mousees|Mouse becomes mice.
Which sentence is correct?|There are two dogs.|Their are two dogs.|There is two dogs.|Thare are two dogs.|Use are with more than one, and there for a place or existence.
What is the opposite of ancient?|modern|old|aged|historic|Modern means new or recent.
Which word is an adverb?|quickly|quick|quicker|quicken|Quickly tells us how something is done.
What does the prefix un- mean, as in unhappy?|not|again|before|many|Un- means not.
Which word fills the gap: I can ___ the birds singing.|hear|here|hare|heer|Hear is what you do with your ears.
Which word fills the gap: He ___ to school every day.|goes|go|going|gone|Use goes with he, she or it.
What is a synonym of big?|large|tiny|thin|short|Large means big.
What is the past tense of run?|ran|runned|runs|running|Run is an irregular verb: ran.
Which word is a proper noun?|London|city|river|country|Proper nouns are specific names and start with a capital.
`);
  put('english', 4, `
Which word means almost the same as begin?|start|finish|stop|end|Start and begin are synonyms.
Which is correct for one girl who owns a bag?|the girl's bag|the girls bag|the girls' bag|the girl bag|An apostrophe plus s shows that one girl owns it.
What is a simile?|A comparison using like or as|A word that sounds like its meaning|A word with the opposite meaning|A very long sentence|"As brave as a lion" is a simile.
Which word fills the gap: ___ going home now.|They're|Their|There|Thier|They're is short for they are.
In "The tall tree fell." which word is an adjective?|tall|tree|fell|The|Tall describes the tree.
What does the prefix re- mean, as in redo?|again|not|before|under|Re- means again.
Which word is spelled correctly?|necessary|neccessary|necesary|necessery|Necessary has one c and two s.
What is the past tense of swim?|swam|swimmed|swims|swimming|Swim becomes swam.
Which sentence uses a comma correctly?|After lunch, we played outside.|After, lunch we played outside.|After lunch we, played outside.|After lunch we played, outside.|A comma follows an opening phrase.
What is the plural of box?|boxes|boxs|boxen|box's|Add es after x.
What do we call words that sound alike but have different meanings, like pair and pear?|Homophones|Synonyms|Antonyms|Prefixes|Homophones sound the same.
`);
  put('english', 5, `
Which sentence contains a metaphor?|Time is a thief.|Time is like a thief.|He ran fast.|The sun is hot.|A metaphor says one thing is another.
What does enormous mean?|Very big|Very small|Average|Quiet|Enormous means huge.
Which word is a conjunction?|but|run|blue|slowly|But joins two ideas.
Which word fills the gap: ___ raining outside.|It's|Its|Its'|Is|It's is short for it is.
What does the suffix -less mean, as in hopeless?|without|full of|again|more|-less means without.
Which sentence is in the passive voice?|The cake was eaten by Sam.|Sam ate the cake.|Sam is eating the cake.|Sam will eat the cake.|In the passive voice the action is done to the subject.
Which word is a pronoun?|they|run|happy|table|They stands in for a noun.
Which sentence is correct?|He and I went to the park.|Him and me went to the park.|Me and him went to the park.|Him and I went to the park.|Use subject pronouns, he and I, before the verb.
What is an idiom?|A phrase whose meaning is not literal|A very short story|A type of rhyme|A kind of punctuation|"It's raining cats and dogs" is an idiom.
What is the opposite of generous?|stingy|kind|giving|friendly|Stingy means unwilling to give.
Which word is spelled correctly?|definitely|definately|definitly|defanitely|Definitely contains finite.
`);
  put('english', 6, `
Which sentence uses alliteration?|Silly snakes slither softly.|The sun is bright.|She sang loudly.|The cat is black.|Alliteration repeats a starting sound.
What is personification?|Giving human qualities to non-human things|Exaggerating for effect|A comparison using like or as|Repeating a sound|"The wind whispered" is personification.
Which sentence uses a semicolon correctly?|I like tea; he likes coffee.|I like; tea he likes coffee.|I like tea he; likes coffee.|I; like tea he likes coffee.|A semicolon joins two related complete sentences.
What does benevolent mean?|Kind and generous|Angry|Lazy|Clever|Benevolent people want to do good.
Which word is a preposition?|beneath|beautiful|quickly|jump|Beneath shows where something is.
Which word fills the gap: ___ did you invite?|Whom|Who|Whose|Which|Whom is the object form.
What is the main idea of a paragraph?|What it is mostly about|Its first word|Its length|Its last punctuation mark|The main idea is the central point.
Which sentence is an example of hyperbole?|I'm so hungry I could eat a horse.|It is raining.|He ran quickly.|The dog is big.|Hyperbole is deliberate exaggeration.
What is the subject in "The tall boy kicked the ball."?|The tall boy|kicked|the ball|tall|The subject is who or what does the action.
What is the past participle of write?|written|wrote|writed|writing|I have written is the correct form.
Which is a complex sentence?|Because it rained, we stayed in.|We stayed in.|It rained.|We ran and jumped.|It has a main clause and a dependent clause.
`);
  put('english', 7, `
What does a narrator do in a story?|Tells the story|Draws the pictures|Prints the book|Writes the title page|The narrator is the voice that tells the story.
"Her voice was music to my ears" is an example of what?|A metaphor|A simile|Alliteration|Onomatopoeia|It says her voice was music, without using like or as.
Which word is an example of onomatopoeia?|buzz|blue|beautiful|bridge|Buzz sounds like what it means.
What is irony?|When the result is the opposite of what is expected|A comparison using like|A repeated sound|A long description|Irony involves a surprising contrast.
Which is correct: "Neither of the boys ___ here."|is|are|were|have been|Neither is treated as singular.
Which word means almost the same as ambiguous?|unclear|obvious|certain|clear|Ambiguous means it can be understood in more than one way.
What is the theme of a story?|Its central message|Its setting|Its title|Its length|The theme is the big idea the story explores.
Which is the correct use of an apostrophe?|The children's toys|The childrens' toys|The childrens toys|The childrens's toys|Children is already plural, so add 's.
What is the opposite of optimistic?|pessimistic|hopeful|cheerful|confident|A pessimist expects the worst.
What is a thesis statement?|The main argument of an essay|The last sentence of a story|A list of sources|A type of poem|The thesis states what the essay will argue.
Which is a run-on sentence?|I love pizza it is tasty.|I love pizza, and it is tasty.|I love pizza.|It is tasty.|Two sentences are joined without punctuation.
`);
  put('english', 8, `
What is foreshadowing?|Hints about what will happen later|A flashback to the past|A summary of the ending|A story's title|Foreshadowing prepares the reader for what comes next.
What does ubiquitous mean?|Found everywhere|Very rare|Very old|Very loud|Ubiquitous things seem to be in all places.
Which word fills the gap: If I ___ you, I would go.|were|was|am|be|The subjunctive uses were for something unreal.
What is the usual difference between affect and effect?|Affect is usually a verb and effect is usually a noun|Affect is a noun and effect is a verb|They always mean the same|Both are always verbs|The weather can affect us; it has an effect.
A story told using the word I is written in which point of view?|First person|Second person|Third person|Omniscient|First person uses I and we.
Which phrase is an oxymoron?|Deafening silence|Loud noise|Bright light|Quiet whisper|An oxymoron joins opposite ideas.
What does meticulous mean?|Very careful and exact|Careless|Lazy|Quick|Meticulous people notice every detail.
What is a protagonist?|The main character|The villain|The setting|The author|The protagonist is the central character.
Which word fills the gap: I will ___ down for a rest.|lie|lay|laid|lain|Lie means to recline; lay needs an object.
What is an allusion?|A reference to a well-known person, event or work|A repeating sound|A long speech|A type of rhyme|An allusion points to something familiar.
Which sentence has parallel structure?|She likes reading, writing and swimming.|She likes reading, to write and swimming.|She likes to read, writing and to swim.|She likes read, write and swim.|Items in a list should have the same form.
`);

  /* ---------- Maths generators (fresh numbers every run) ---------- */
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function fr(n, d) { var g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : n + '/' + d; }
  function ns(x) { return x < 0 ? '−' + (-x) : String(x); } /* number with real minus */
  function near(ans, neg) {
    var c = shuf([ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, ans + 3, ans - 3, ans + 5, ans - 5]);
    var out = [];
    c.forEach(function (x) { if (out.length < 3 && x !== ans && (neg || x >= 0) && out.indexOf(x) < 0) out.push(x); });
    var k = 11; while (out.length < 3) { if (out.indexOf(ans + k) < 0) out.push(ans + k); k++; }
    return out;
  }
  function M(q, ans, wrongs, e) { return { q: q, a: String(ans), w: wrongs.map(String), e: e }; }
  function MN(q, ans, e, neg) { return M(q, ns(ans), near(ans, neg).map(ns), e); }
  function distinctWrong(ans, cands) {
    var o = [];
    cands.forEach(function (x) { x = String(x); if (x !== String(ans) && o.indexOf(x) < 0) o.push(x); });
    return o;
  }
  function MX(q, ans, cands, e) { /* ans + candidate list (>=3 distinct) */
    var w = distinctWrong(ans, cands).slice(0, 3);
    if (w.length < 3) throw new Error('not enough distractors: ' + q);
    return M(q, ans, w, e);
  }
  function oneOf(q, correct, pool, e) { /* correct item vs three from pool */
    var w = shuf(pool.filter(function (x) { return String(x) !== String(correct); })).slice(0, 3);
    return M(q, correct, w, e);
  }
  function isPrime(n) { if (n < 2) return false; for (var i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; }
  function lcm(a, b) { return a / gcd(a, b) * b; }

  var G = {};
  G[1] = [
    function () { var a = ri(1, 12), b = ri(1, 20 - a); return MN('What is ' + a + ' + ' + b + '?', a + b, 'Count on ' + b + ' from ' + a + ' to get ' + (a + b) + '.'); },
    function () { var a = ri(5, 20), b = ri(1, a - 1); return MN('What is ' + a + ' − ' + b + '?', a - b, 'Take away ' + b + ' from ' + a + ' to get ' + (a - b) + '.'); },
    function () { var s = ri(1, 15); return MN('What number comes next? ' + s + ', ' + (s + 1) + ', ' + (s + 2) + ', __', s + 3, 'Each number is one more than the last.'); },
    function () { var x = ri(1, 9); return MN(x + ' + ? = 10', 10 - x, x + ' and ' + (10 - x) + ' make 10.'); },
    function () { var n = ri(1, 10); return MN('What is double ' + n + '?', 2 * n, 'Double means ' + n + ' + ' + n + ' = ' + (2 * n) + '.'); },
    function () { var n = ri(2, 19), up = Math.random() < 0.5; return MN('What is 1 ' + (up ? 'more' : 'less') + ' than ' + n + '?', up ? n + 1 : n - 1, up ? 'One more than ' + n + ' is ' + (n + 1) + '.' : 'One less than ' + n + ' is ' + (n - 1) + '.'); },
    function () { var ev = 2 * ri(1, 10), od = shuf([1, 3, 5, 7, 9, 11, 13, 15, 17, 19]).slice(0, 3); return M('Which number is even?', ev, od, 'Even numbers can be shared into two equal groups. ' + ev + ' can.'); },
    function () { var s = shuf([ri(1, 9), ri(10, 19), ri(20, 29), ri(30, 39)]); var m = Math.max.apply(null, s); return M('Which is the biggest number?', m, s.filter(function (x) { return x !== m; }), m + ' is bigger than all the others.'); },
    function () { var sh = pick([['triangle', 3], ['square', 4], ['rectangle', 4], ['pentagon', 5], ['hexagon', 6]]); return MN('How many sides does a ' + sh[0] + ' have?', sh[1], 'A ' + sh[0] + ' has ' + sh[1] + ' sides.'); },
    function () { var s = ri(1, 10); return MN('Count by 2s: ' + s + ', ' + (s + 2) + ', ' + (s + 4) + ', __', s + 6, 'Add 2 each time.'); },
    function () { var n = ri(1, 80); return MN('What is 10 more than ' + n + '?', n + 10, 'Adding 10 makes the tens digit go up by one.'); },
    function () { var n = ri(2, 10), e = pick(['🍎', '⭐', '🐟', '🎈']), s = ''; for (var i = 0; i < n; i++) s += e; return MN('How many are there? ' + s, n, 'Count them one by one: ' + n + '.'); }
  ];
  G[2] = [
    function () { var a = ri(10, 60), b = ri(10, 99 - a); return MN('What is ' + a + ' + ' + b + '?', a + b, 'Add the tens and the ones: ' + a + ' + ' + b + ' = ' + (a + b) + '.'); },
    function () { var a = ri(30, 99), b = ri(10, a - 5); return MN('What is ' + a + ' − ' + b + '?', a - b, a + ' − ' + b + ' = ' + (a - b) + '.'); },
    function () { var a = pick([2, 5, 10]), b = ri(1, 10); return MN('What is ' + a + ' × ' + b + '?', a * b, a + ' groups of ' + b + ' make ' + (a * b) + '.'); },
    function () { var n = ri(10, 99); return MN('What is the tens digit in ' + n + '?', Math.floor(n / 10), 'In ' + n + ' the tens digit is ' + Math.floor(n / 10) + '.'); },
    function () { var d = pick([5, 10]), s = d * ri(1, 6); return MN('Count by ' + d + 's: ' + s + ', ' + (s + d) + ', ' + (s + 2 * d) + ', __', s + 3 * d, 'Add ' + d + ' each time.'); },
    function () { var h = ri(2, 20); return MN('What is half of ' + (2 * h) + '?', h, 'Half means sharing into 2 equal parts: ' + h + ' + ' + h + ' = ' + (2 * h) + '.'); },
    function () { var k = ri(2, 6), c = pick([5, 10]); return MN('How many cents are ' + k + ' coins worth ' + c + ' cents each?', k * c, k + ' × ' + c + ' = ' + (k * c) + '.'); },
    function () { var a = ri(1, 9), b = ri(1, 9), c = ri(1, 9); return MN('What is ' + a + ' + ' + b + ' + ' + c + '?', a + b + c, 'Add them one at a time: ' + (a + b) + ' then ' + (a + b + c) + '.'); },
    function () { var a = ri(10, 40), b = a + ri(5, 40); return MN(a + ' + ? = ' + b, b - a, b + ' − ' + a + ' = ' + (b - a) + '.'); },
    function () { var s = shuf([ri(10, 30), ri(31, 50), ri(51, 70), ri(71, 99)]); var m = Math.min.apply(null, s); return M('Which is the smallest number?', m, s.filter(function (x) { return x !== m; }), m + ' is smaller than all the others.'); },
    function () { var t = ri(1, 9); return MN('How many tens are in ' + (t * 10) + '?', t, (t * 10) + ' is ' + t + ' groups of ten.'); }
  ];
  G[3] = [
    function () { var a = ri(2, 10), b = ri(2, 10); return MN('What is ' + a + ' × ' + b + '?', a * b, a + ' × ' + b + ' = ' + (a * b) + '.'); },
    function () { var a = ri(2, 10), b = ri(2, 10); return MN('What is ' + (a * b) + ' ÷ ' + b + '?', a, 'Because ' + a + ' × ' + b + ' = ' + (a * b) + '.'); },
    function () { var a = ri(100, 499), b = ri(100, 499); return MN('What is ' + a + ' + ' + b + '?', a + b, 'Add ones, tens, then hundreds: ' + (a + b) + '.'); },
    function () { var a = ri(300, 999), b = ri(100, a - 50); return MN('What is ' + a + ' − ' + b + '?', a - b, a + ' − ' + b + ' = ' + (a - b) + '.'); },
    function () { var l = ri(4, 15), w = ri(2, l - 1); return MN('A rectangle is ' + l + ' cm long and ' + w + ' cm wide. What is its perimeter in cm?', 2 * (l + w), 'Perimeter = 2 × (' + l + ' + ' + w + ') = ' + (2 * (l + w)) + ' cm.'); },
    function () { var f = pick([2, 3, 4]), k = ri(2, 12), n = f * k; return MN('What is 1/' + f + ' of ' + n + '?', k, n + ' ÷ ' + f + ' = ' + k + '.'); },
    function () { var n = ri(11, 99); if (n % 10 === 5) n++; var r = Math.round(n / 10) * 10; return MN('Round ' + n + ' to the nearest 10.', r, n + ' is closer to ' + r + '.'); },
    function () { var a = ri(2, 9), b = ri(2, 9); return MN(a + ' × ? = ' + (a * b), b, (a * b) + ' ÷ ' + a + ' = ' + b + '.'); },
    function () { var g = ri(3, 9), k = ri(3, 9); return MN('There are ' + g + ' bags with ' + k + ' apples in each bag. How many apples are there in all?', g * k, g + ' × ' + k + ' = ' + (g * k) + '.'); },
    function () { var n = ri(101, 999); return MN('What is the hundreds digit of ' + n + '?', Math.floor(n / 100), 'The digit in the hundreds place of ' + n + ' is ' + Math.floor(n / 100) + '.'); },
    function () { var h = ri(2, 6); return MN('How many minutes are in ' + h + ' hours?', 60 * h, '1 hour is 60 minutes, so ' + h + ' × 60 = ' + (60 * h) + '.', false); }
  ];
  G[4] = [
    function () { var a = ri(12, 99), b = ri(2, 9); return MN('What is ' + a + ' × ' + b + '?', a * b, a + ' × ' + b + ' = ' + (a * b) + '.'); },
    function () { var b = ri(2, 9), a = ri(5, 19); return MN('What is ' + (a * b) + ' ÷ ' + b + '?', a, a + ' × ' + b + ' = ' + (a * b) + '.'); },
    function () { var l = ri(5, 20), w = ri(3, 15); return MN('A rectangle is ' + l + ' m long and ' + w + ' m wide. What is its area in square meters?', l * w, 'Area = length × width = ' + l + ' × ' + w + ' = ' + (l * w) + '.'); },
    function () { var n; do { n = ri(101, 999); } while (n % 100 === 50); var r = Math.round(n / 100) * 100; return MN('Round ' + n + ' to the nearest 100.', r, 'Look at the tens digit to decide: ' + r + '.'); },
    function () { var a = ri(1000, 4999), b = ri(1000, 4999); return MN('What is ' + a + ' + ' + b + '?', a + b, a + ' + ' + b + ' = ' + (a + b) + '.'); },
    function () { var a = ri(3000, 9999), b = ri(1000, a - 500); return MN('What is ' + a + ' − ' + b + '?', a - b, a + ' − ' + b + ' = ' + (a - b) + '.'); },
    function () { var d = pick([2, 3, 4, 5]), n = ri(1, d - 1), k = ri(2, 5); return MN('Find the missing number: ' + n + '/' + d + ' = ?/' + (d * k), n * k, 'Multiply the top and bottom by ' + k + ': ' + (n * k) + '/' + (d * k) + '.'); },
    function () { var s = ri(3, 25); return MN('A square has sides of ' + s + ' cm. What is its perimeter in cm?', 4 * s, '4 × ' + s + ' = ' + (4 * s) + ' cm.'); },
    function () { var a = ri(1, 9), b = ri(2, 9), c = ri(2, 9); return MX('What is ' + a + ' + ' + b + ' × ' + c + '?', a + b * c, [(a + b) * c, a + b + c, a * b + c, a + b * c + 1, a + b * c - 1, a + b * c + 10], 'Multiply first: ' + b + ' × ' + c + ' = ' + (b * c) + ', then add ' + a + '.'); },
    function () { var N = pick([12, 18, 20, 24, 30, 36, 40, 42, 48]), fs = [], i; for (i = 2; i < N; i++) if (N % i === 0) fs.push(i); var f = pick(fs); var non = []; for (i = 2; i < N; i++) if (N % i !== 0) non.push(i); return oneOf('Which number is a factor of ' + N + '?', f, non, N + ' ÷ ' + f + ' = ' + (N / f) + ' with nothing left over.'); },
    function () { var k = ri(3, 9), mult = k * ri(2, 9), non = []; for (var i = 10; i < 90; i++) if (i % k !== 0) non.push(i); return oneOf('Which number is a multiple of ' + k + '?', mult, non, mult + ' ÷ ' + k + ' = ' + (mult / k) + '.'); }
  ];
  function dec1(x) { return (x / 10).toFixed(1); }
  G[5] = [
    function () { var x = ri(11, 99), y = ri(11, 99); return MX('What is ' + dec1(x) + ' + ' + dec1(y) + '?', dec1(x + y), [dec1(x + y + 1), dec1(x + y - 1), dec1(x + y + 10), dec1(x + y - 10), ((x + y) / 100).toFixed(2)], 'Line up the decimal points and add: ' + dec1(x + y) + '.'); },
    function () { var d = ri(5, 12), a = ri(1, d - 3), b = ri(1, d - a - 1); return MX('What is ' + a + '/' + d + ' + ' + b + '/' + d + '?', (a + b) + '/' + d, [(a + b) + '/' + (2 * d), (a + b + 1) + '/' + d, (a + b - 1) + '/' + d, (a * b) + '/' + d, a + '/' + (d + b)], 'When the bottoms are the same, add the tops: ' + (a + b) + '/' + d + '.'); },
    function () { var a = ri(11, 30), b = ri(11, 30); return MN('What is ' + a + ' × ' + b + '?', a * b, a + ' × ' + b + ' = ' + (a * b) + '.'); },
    function () { var b = ri(2, 12), a = ri(11, 99); return MN('What is ' + (a * b) + ' ÷ ' + b + '?', a, a + ' × ' + b + ' = ' + (a * b) + '.'); },
    function () { var p = pick([10, 20, 25, 50]), n = 20 * ri(2, 20), r = p * n / 100; return MN('What is ' + p + '% of ' + n + '?', r, p + '% of ' + n + ' = ' + n + ' × ' + p + '/100 = ' + r + '.'); },
    function () { var pr = pick([[2, 3], [3, 4], [4, 6], [3, 5], [2, 5], [4, 5], [6, 8], [3, 6]]); var l = lcm(pr[0], pr[1]); return MN('What is the smallest number that both ' + pr[0] + ' and ' + pr[1] + ' divide into exactly?', l, 'The lowest common multiple of ' + pr[0] + ' and ' + pr[1] + ' is ' + l + '.'); },
    function () { var N = pick([6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24, 28]), c = 0; for (var i = 1; i <= N; i++) if (N % i === 0) c++; return MN('How many factors does ' + N + ' have?', c, 'Count every number that divides ' + N + ' exactly, including 1 and ' + N + '.'); },
    function () { var l = ri(2, 10), w = ri(2, 10), h = ri(2, 10); return MN('A box is ' + l + ' cm long, ' + w + ' cm wide and ' + h + ' cm high. What is its volume in cubic cm?', l * w * h, 'Volume = ' + l + ' × ' + w + ' × ' + h + ' = ' + (l * w * h) + '.'); },
    function () { var x = ri(11, 99); if (x % 10 === 0) x++; var m = pick([10, 100]); var ans = m === 10 ? x : x * 10; return MX('What is ' + dec1(x) + ' × ' + m + '?', ans, [ans * 10, ans / 10, ans + 1, ans * 100], 'Multiplying by ' + m + ' moves each digit ' + (m === 10 ? 'one' : 'two') + ' place' + (m === 10 ? '' : 's') + ' left.'); },
    function () { var a = ri(2, 9), b = ri(2, 9), c = ri(2, 6), d = ri(1, a * c); return MN('What is (' + a + ' + ' + b + ') × ' + c + ' − ' + d + '?', (a + b) * c - d, 'Brackets first: ' + (a + b) + ', then × ' + c + ' = ' + ((a + b) * c) + ', then − ' + d + '.'); },
    function () { var pr = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43], co = [15, 21, 27, 33, 39, 45, 49, 51, 55, 57, 63, 77, 91]; var p = pick(pr); return oneOf('Which of these is a prime number?', p, co, p + ' can only be divided exactly by 1 and itself.'); },
    function () { var s = []; while (s.length < 4) { var v = ri(100, 999); if (s.indexOf(v) < 0) s.push(v); } var m = Math.max.apply(null, s); var f = function (v) { return (v / 100).toFixed(2); }; return M('Which is the biggest number?', f(m), s.filter(function (v) { return v !== m; }).map(f), 'Compare the whole numbers first, then the tenths, then the hundredths.'); }
  ];
  G[6] = [
    function () { var a = ri(1, 5), b = ri(a + 1, 7), k = ri(2, 9); return MN('Red and blue counters are in the ratio ' + a + ':' + b + '. If there are ' + (a * k) + ' red counters, how many blue counters are there?', b * k, 'Each part is ' + k + ', so blue is ' + b + ' × ' + k + ' = ' + (b * k) + '.'); },
    function () { var p = pick([5, 15, 30, 40, 60, 75]), n = 20 * ri(2, 20), r = p * n / 100; return MN('What is ' + p + '% of ' + n + '?', r, n + ' × ' + p + '/100 = ' + r + '.'); },
    function () { var a = ri(2, 9), b = ri(a + 1, 15); return MN('What is ' + a + ' − ' + b + '?', a - b, 'Going below zero: ' + a + ' − ' + b + ' = ' + ns(a - b) + '.', true); },
    function () { var m = ri(5, 20), v, s, n5; for (;;) { v = []; for (var i = 0; i < 4; i++) v.push(m + ri(-4, 4)); s = v.reduce(function (x, y) { return x + y; }, 0); n5 = 5 * m - s; if (n5 >= 1) break; } v.push(n5); v = shuf(v); return MN('What is the mean of ' + v.join(', ') + '?', m, 'Total ' + (5 * m) + ' ÷ 5 = ' + m + '.'); },
    function () { var b, h; do { b = ri(3, 20); h = ri(3, 20); } while ((b * h) % 2); return MN('A triangle has a base of ' + b + ' cm and a height of ' + h + ' cm. What is its area in square cm?', b * h / 2, 'Area = ½ × base × height = ' + (b * h / 2) + '.'); },
    function () { var pr = pick([[1, 2, 3, 4], [2, 3, 3, 4], [3, 5, 2, 3], [1, 3, 3, 5], [2, 5, 5, 6], [3, 4, 2, 9]]); var a = pr[0], b = pr[1], c = pr[2], d = pr[3]; var ans = fr(a * c, b * d); return MX('What is ' + a + '/' + b + ' × ' + c + '/' + d + '? (simplest form)', ans, [fr(a + c, b + d), fr(a * d, b * c), fr(a * c, b + d), fr(a + c, b * d), fr(a * c + 1, b * d), fr(a * c, b * d + 2), fr(a * c + 2, b * d), fr(a * c, d * c)], 'Multiply the tops and the bottoms, then simplify: ' + ans + '.'); },
    function () { var a = ri(3, 30), b = a + ri(3, 40); return MN('Solve: x + ' + a + ' = ' + b, b - a, 'x = ' + b + ' − ' + a + ' = ' + (b - a) + '.'); },
    function () { var n = ri(3, 15); return MN('What is ' + n + '²?', n * n, n + ' × ' + n + ' = ' + (n * n) + '.'); },
    function () { var g = ri(2, 9), pr = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [2, 7], [3, 7]]); return MN('What is the highest common factor of ' + (g * pr[0]) + ' and ' + (g * pr[1]) + '?', g, 'The biggest number dividing both is ' + g + '.'); },
    function () { var a = ri(2, 9), x = ri(2, 12); return MN('Solve: ' + a + 'x = ' + (a * x), x, 'Divide both sides by ' + a + ': x = ' + x + '.'); },
    function () { var b = ri(3, 15), h = ri(3, 12); return MN('A parallelogram has a base of ' + b + ' cm and a height of ' + h + ' cm. What is its area in square cm?', b * h, 'Area = base × height = ' + (b * h) + '.'); }
  ];
  G[7] = [
    function () { var a = ri(2, 9), x = ri(1, 12), b = ri(1, 15); return MN('Solve: ' + a + 'x + ' + b + ' = ' + (a * x + b), x, 'Subtract ' + b + ': ' + a + 'x = ' + (a * x) + '. Divide by ' + a + ': x = ' + x + '.'); },
    function () { var p = pick([10, 20, 25, 50]), P = 20 * ri(2, 15); var n = P + P * p / 100; return MN('A price of ' + P + ' goes up by ' + p + '%. What is the new price?', n, p + '% of ' + P + ' is ' + (P * p / 100) + ', so the new price is ' + n + '.'); },
    function () { var a = ri(2, 9), b = ri(2, 9), neg = Math.random() < 0.5; var ans = neg ? -a * b : a * b; return MN('What is ' + (neg ? '(−' + a + ') × ' + b : '(−' + a + ') × (−' + b + ')') + '?', ans, neg ? 'Negative × positive gives a negative.' : 'Negative × negative gives a positive.', true); },
    function () { var a = ri(20, 100), b = ri(20, 150 - a); return MN('Two angles of a triangle are ' + a + '° and ' + b + '°. What is the third angle in degrees?', 180 - a - b, 'Angles in a triangle add up to 180°: 180 − ' + (a + b) + ' = ' + (180 - a - b) + '.'); },
    function () { var P = 100 * ri(2, 20), r = ri(2, 10), t = ri(1, 5); return MN('What is the simple interest on ' + P + ' at ' + r + '% per year for ' + t + ' years?', P * r * t / 100, 'Interest = ' + P + ' × ' + r + '/100 × ' + t + ' = ' + (P * r * t / 100) + '.'); },
    function () { var pr = pick([[1, 2, 1, 4], [3, 4, 1, 2], [2, 3, 1, 6], [1, 2, 3, 4], [3, 5, 3, 10], [5, 6, 2, 3], [2, 5, 4, 5]]); var a = pr[0], b = pr[1], c = pr[2], d = pr[3]; var ans = fr(a * d, b * c); return MX('What is ' + a + '/' + b + ' ÷ ' + c + '/' + d + '? (simplest form)', ans, [fr(a * c, b * d), fr(a * d, b + c), fr(b * c, a * d), fr(a * d + 1, b * c), fr(a + d, b + c), fr(a * d, b * c + 1), fr(a * d + 2, b * c), fr(a * c, b + d)], 'Flip the second fraction and multiply: ' + ans + '.'); },
    function () { var s = []; while (s.length < 5) { var v = ri(1, 40); if (s.indexOf(v) < 0) s.push(v); } var med = s.slice().sort(function (x, y) { return x - y; })[2]; return MN('What is the median of ' + s.join(', ') + '?', med, 'Put them in order; the middle value is ' + med + '.'); },
    function () { var r = ri(2, 9), b = ri(2, 9); var tot = r + b; var ans = fr(r, tot); return MX('A bag has ' + r + ' red and ' + b + ' blue marbles. What is the probability of picking a red marble? (simplest form)', ans, [fr(b, tot), fr(r, b), fr(r + 1, tot), fr(tot - 1, tot), fr(b, r), fr(r, tot + 1), fr(r, tot + 2), fr(1, tot)], 'Favorable ' + r + ' out of ' + tot + ' = ' + ans + '.'); },
    function () { var a = ri(2, 9), b = ri(2, 9); return MX('Expand: ' + a + '(x + ' + b + ')', a + 'x + ' + (a * b), [a + 'x + ' + b, 'x + ' + (a * b), (a + 1) + 'x + ' + (a * b), a + 'x + ' + (a + b), a + 'x + ' + (a * b + 1)], 'Multiply both terms inside by ' + a + '.'); },
    function () { var h = ri(2, 6), s = ri(30, 90) ; return MN('A car travels ' + (h * s) + ' km in ' + h + ' hours at a steady speed. What is its speed in km per hour?', s, (h * s) + ' ÷ ' + h + ' = ' + s + '.'); },
    function () { var b = pick([2, 3, 4, 5]), n = ri(2, b === 2 ? 10 : b === 3 ? 5 : 4); var v = Math.pow(b, n); return MN('What is ' + b + '^' + n + '? (' + b + ' multiplied by itself ' + n + ' times)', v, b + '^' + n + ' = ' + v + '.'); },
    function () { var a = ri(20, 160); return MN('An angle measures ' + a + '°. What is its supplement (the angle that makes 180°)?', 180 - a, '180 − ' + a + ' = ' + (180 - a) + '.'); }
  ];
  function lin(a, b) { var s = ns(a) + 'x'; if (a === 1) s = 'x'; if (a === -1) s = '−x'; return s + (b < 0 ? ' − ' + (-b) : ' + ' + b); }
  G[8] = [
    function () { var a, x = ri(-10, 10), b = ri(-12, 12); do { a = ri(-9, 9); } while (Math.abs(a) < 2); var c = a * x + b; return MN('Solve: ' + lin(a, b) + ' = ' + ns(c), x, 'Subtract the constant, then divide by ' + ns(a) + ': x = ' + ns(x) + '.', true); },
    function () { var t = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29]]); var which = ri(0, 2); if (which === 2) return MN('A right triangle has legs of ' + t[0] + ' and ' + t[1] + '. What is the hypotenuse?', t[2], t[0] + '² + ' + t[1] + '² = ' + (t[0] * t[0] + t[1] * t[1]) + ', and its square root is ' + t[2] + '.'); return MN('A right triangle has hypotenuse ' + t[2] + ' and one leg ' + t[1 - which] + '. What is the other leg?', t[which], t[2] + '² − ' + t[1 - which] + '² = ' + (t[which] * t[which]) + ', so the leg is ' + t[which] + '.'); },
    function () { var m = ri(-6, 6), dx = ri(1, 6), x1 = ri(-5, 5), y1 = ri(-5, 5), x2 = x1 + dx, y2 = y1 + m * dx; return MN('What is the slope of the line through (' + ns(x1) + ', ' + ns(y1) + ') and (' + ns(x2) + ', ' + ns(y2) + ')?', m, 'Slope = rise ÷ run = ' + ns(y2 - y1) + ' ÷ ' + dx + ' = ' + ns(m) + '.', true); },
    function () { var k = ri(6, 15); return MN('What is √' + (k * k) + '?', k, k + ' × ' + k + ' = ' + (k * k) + '.'); },
    function () { var x = ri(11, 99); if (x % 10 === 0) x++; var k = ri(2, 6); var ans = x * Math.pow(10, k - 1); var f = function (n) { return n.toLocaleString('en-US'); }; return MX('Write ' + dec1(x) + ' × 10^' + k + ' as an ordinary number.', f(ans), [f(ans * 10), f(ans / 10), f(x * Math.pow(10, k + 1)), f(Math.round(x * Math.pow(10, k - 2)))], 'Move the decimal point ' + k + ' places to the right.'); },
    function () { var b = pick(['x', 'a', 'n']), p = ri(2, 6), q = ri(2, 6), mul = Math.random() < 0.5; var ans = mul ? p + q : p * q; return MN(mul ? 'Simplify: ' + b + '^' + p + ' × ' + b + '^' + q + ' = ' + b + '^?' : 'Simplify: (' + b + '^' + p + ')^' + q + ' = ' + b + '^?', ans, mul ? 'When multiplying powers of the same base, add the exponents: ' + p + ' + ' + q + ' = ' + ans + '.' : 'When raising a power to a power, multiply the exponents: ' + p + ' × ' + q + ' = ' + ans + '.'); },
    function () { var a, b = ri(-9, 9), c = ri(-5, 8); do { a = ri(-6, 6); } while (a === 0); return MN('If f(x) = ' + lin(a, b) + ', what is f(' + ns(c) + ')?', a * c + b, 'Substitute x = ' + ns(c) + ': ' + a + ' × ' + ns(c) + ' + ' + ns(b) + ' = ' + ns(a * c + b) + '.', true); },
    function () { var n = ri(5, 12); return MN('What is the sum of the interior angles of a polygon with ' + n + ' sides (in degrees)?', (n - 2) * 180, 'Sum = (n − 2) × 180 = ' + (n - 2) + ' × 180 = ' + ((n - 2) * 180) + '.'); },
    function () { var x = ri(3, 15), y = ri(1, x - 1), askX = Math.random() < 0.5; return MN('x + y = ' + (x + y) + ' and x − y = ' + (x - y) + '. What is ' + (askX ? 'x' : 'y') + '?', askX ? x : y, 'Add the equations: 2x = ' + (2 * x) + ', so x = ' + x + '; then y = ' + y + '.'); },
    function () { var m = ri(5, 20), v = [ri(m - 4, m + 4), ri(m - 4, m + 4), ri(m - 4, m + 4)], s = v[0] + v[1] + v[2], f = 4 * m - s; if (f < 1) return G[8][9](); return MN('The mean of four numbers is ' + m + '. Three of them are ' + v.join(', ') + '. What is the fourth?', f, 'Total must be 4 × ' + m + ' = ' + (4 * m) + '. ' + (4 * m) + ' − ' + s + ' = ' + f + '.'); },
    function () { var r = ri(3, 12), circ = Math.random() < 0.5; return circ ? MX('A circle has radius ' + r + ' cm. What is its circumference in terms of π?', (2 * r) + 'π', [(r * r) + 'π', r + 'π', (4 * r) + 'π', (2 * r * r) + 'π'], 'Circumference = 2πr = ' + (2 * r) + 'π.') : MX('A circle has radius ' + r + ' cm. What is its area in terms of π?', (r * r) + 'π', [(2 * r) + 'π', r + 'π', (2 * r * r) + 'π', (r * r + 1) + 'π'], 'Area = πr² = ' + (r * r) + 'π.'); }
  ];
  D.mathGens = G;

  g.KC_STUDY = D;
})(typeof window !== 'undefined' ? window : globalThis);
