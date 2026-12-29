/* Study question generator. Adds many more quiz questions to KC_STUDY.quiz (science, geography, english).
   Facts come from small tables below; wrong answers are picked automatically from the same table.
   No AI, no network: everything is plain data and a seeded random picker, so the pool is the same on every load. */
(function (g) {
  'use strict';
  var D = g.KC_STUDY;
  if (!D || !D.quiz) return;

  var S = 987654321;
  function rnd() { S = (S * 1664525 + 1013904223) >>> 0; return S / 4294967296; }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function trim(x) { return String(x).trim(); }
  function uniq(a) { var s = {}, o = []; a.forEach(function (x) { var k = x.toLowerCase(); if (!s[k]) { s[k] = 1; o.push(x); } }); return o; }
  function art(w) { return /^[aeiou]/i.test(w) ? 'an' : 'a'; }
  function cap(w) { return w.charAt(0).toUpperCase() + w.slice(1); }
  function M(fn) { try { fn(); } catch (e) { /* a broken table must never break the page */ } }

  var TX = {};
  function ok(x) { return typeof x === 'string' && x.trim().length > 0 && !/undefined|NaN/.test(x); }
  function seenText(s, gr) {
    var k = s + '.' + gr;
    if (!TX[k]) { TX[k] = {}; (D.quiz[s][gr] || []).forEach(function (q) { TX[k][q.q] = 1; }); }
    return TX[k];
  }
  function add(s, gr, q, a, w, e) {
    try {
      if (!D.quiz[s] || !D.quiz[s][gr] || !w || w.length !== 3) return false;
      if (!ok(q) || !ok(a) || !ok(e)) return false;
      var all = [a].concat(w), sd = {}, i;
      for (i = 0; i < 4; i++) { if (!ok(all[i])) return false; var lk = all[i]; if (sd[lk]) return false; sd[lk] = 1; }
      var t = seenText(s, gr); if (t[q]) return false; t[q] = 1;
      D.quiz[s][gr].push({ q: q, a: a, w: w.slice(), e: e });
      return true;
    } catch (x) { return false; }
  }
  /* pick 3 wrong answers from pool, never equal to the answer, never equal to each other, never in the excluded set */
  function dis(a, pool, ex) {
    var la = a.toLowerCase(), sd = {}, c = [];
    pool.forEach(function (p) { var lp = p.toLowerCase(); if (lp !== la && !sd[lp] && !(ex && ex[lp])) { sd[lp] = 1; c.push(p); } });
    return c.length < 3 ? null : shuf(c).slice(0, 3);
  }
  function rows(s) { return s.trim().split('\n').map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) { return l.split('|').map(trim); }); }
  function kv(s) { return s.split(';').map(function (x) { var i = x.indexOf('='); return [x.slice(0, i).trim(), x.slice(i + 1).trim()]; }); }
  /* T: rows of [question, answer, explanation, optional "wrong1,wrong2,wrong3"] added to grades g1..g2 */
  function T(subj, g1, g2, rs, pool, ex) {
    var P = pool || uniq(rs.map(function (r) { return r[1]; }));
    rs.forEach(function (r) {
      var w = r[3] ? r[3].split(',').map(trim) : dis(r[1], P, ex);
      if (!w || w.length !== 3) return;
      for (var gr = g1; gr <= g2; gr++) add(subj, gr, r[0], r[1], w, r[2]);
    });
  }
  /* H: hand written lines "question|answer|wrong|wrong|wrong|explanation" */
  function H(subj, g1, g2, text) {
    rows(text).forEach(function (r) {
      if (r.length !== 6) return;
      for (var gr = g1; gr <= g2; gr++) add(subj, gr, r[0], r[1], [r[2], r[3], r[4]], r[5]);
    });
  }

  /* =====================================================================
     SCIENCE
     ===================================================================== */
  M(function () { /* baby animals */
    var A = kv('cat=kitten;dog=puppy;cow=calf;horse=foal;sheep=lamb;chicken=chick;duck=duckling;goat=kid;pig=piglet;kangaroo=joey;swan=cygnet;deer=fawn;goose=gosling;fish=fry;eagle=eaglet;owl=owlet;bear=cub;lion=cub;tiger=cub;elephant=calf;giraffe=calf;zebra=foal;donkey=foal');
    var pool = A.map(function (r) { return r[1]; });
    T('science', 1, 3, A.map(function (r) { return ['What is a baby ' + r[0] + ' called?', r[1], 'A baby ' + r[0] + ' is called ' + art(r[1]) + ' ' + r[1] + '.']; }), pool);
    var U = kv('kitten=cat;puppy=dog;lamb=sheep;duckling=duck;joey=kangaroo;cygnet=swan;fawn=deer;gosling=goose;piglet=pig;eaglet=eagle;owlet=owl;fry=fish');
    T('science', 2, 4, U.map(function (r) { return [cap(art(r[0])) + ' ' + r[0] + ' is a baby what?', r[1], cap(art(r[0])) + ' ' + r[0] + ' is a baby ' + r[1] + '.']; }),
      ['cat', 'dog', 'cow', 'horse', 'sheep', 'duck', 'goat', 'pig', 'kangaroo', 'swan', 'deer', 'goose', 'eagle', 'owl', 'fish', 'hen']);
  });

  M(function () { /* animal sounds */
    var A = kv('cow=moo;dog=bark;cat=meow;duck=quack;sheep=baa;horse=neigh;pig=oink;hen=cluck;lion=roar;owl=hoot;bee=buzz;snake=hiss;mouse=squeak;rooster=crow;elephant=trumpet;frog=croak;donkey=bray');
    T('science', 1, 2, A.map(function (r) { return ['What sound does ' + art(r[0]) + ' ' + r[0] + ' make?', r[1], cap(art(r[0])) + ' ' + r[0] + ' goes "' + r[1] + '".']; }),
      ['moo', 'bark', 'meow', 'quack', 'baa', 'neigh', 'oink', 'cluck', 'roar', 'hoot', 'buzz', 'squeak', 'crow', 'trumpet', 'croak', 'bray']);
  });

  M(function () { /* body coverings */
    var A = kv('bird=Feathers;hen=Feathers;owl=Feathers;duck=Feathers;parrot=Feathers;fish=Scales;snake=Scales;lizard=Scales;dog=Fur;cat=Fur;bear=Fur;rabbit=Fur;turtle=A shell;snail=A shell;crab=A shell');
    T('science', 1, 3, A.map(function (r) { return ['What covers the body of ' + art(r[0]) + ' ' + r[0] + '?', r[1], cap(art(r[0])) + ' ' + r[0] + ' is covered by ' + r[1].toLowerCase() + '.']; }), ['Feathers', 'Scales', 'Fur', 'A shell']);
  });

  M(function () { /* senses and body parts */
    var A = kv('eyes=Seeing;ears=Hearing;nose=Smelling;tongue=Tasting;skin=Touching');
    T('science', 1, 2, A.map(function (r) { return ['What do we use our ' + r[0] + ' for?', r[1], 'Our ' + r[0] + ' help us with ' + r[1].toLowerCase() + '.']; }), A.map(function (r) { return r[1]; }));
    var B = kv('see=Eyes;hear=Ears;smell=Nose;taste=Tongue;feel hot and cold=Skin');
    T('science', 1, 2, B.map(function (r) { return ['Which part of the body do we use to ' + r[0] + '?', r[1], 'We use our ' + r[1].toLowerCase() + ' to ' + r[0] + '.']; }), ['Eyes', 'Ears', 'Nose', 'Tongue', 'Skin', 'Elbow', 'Knee']);
  });

  M(function () { /* plant parts */
    T('science', 1, 3, rows(
      'Which part of a plant holds it in the soil and takes in water?|Roots|Roots anchor the plant and soak up water.\n' +
      'Which part of a plant holds up the leaves and flowers?|Stem|The stem holds the plant up and carries water.\n' +
      'Which part of a plant makes food using sunlight?|Leaves|Leaves make food by photosynthesis.\n' +
      'Which part of a plant often has colorful petals?|Flower|Flowers have petals and help the plant make seeds.\n' +
      'Which part of a plant has seeds inside it?|Fruit|Fruits hold and protect the seeds.\n' +
      'What does a new plant grow from?|Seed|A seed grows into a new plant.'),
      ['Roots', 'Stem', 'Leaves', 'Flower', 'Fruit', 'Seed'], null);
    var A = kv('carrot=Root;radish=Root;beetroot=Root;spinach=Leaf;lettuce=Leaf;cabbage=Leaf;asparagus=Stem;broccoli=Flower;cauliflower=Flower;apple=Fruit;mango=Fruit;orange=Fruit;banana=Fruit;rice=Seed;wheat=Seed');
    T('science', 2, 5, A.map(function (r) {
      var q = r[0] === 'rice' || r[0] === 'wheat' ? 'The grains of ' + r[0] + ' are which part of the plant?' : 'Which part of a plant do we eat when we eat ' + (r[0] === 'broccoli' || r[0] === 'cauliflower' || r[0] === 'cabbage' || r[0] === 'spinach' || r[0] === 'lettuce' || r[0] === 'asparagus' ? r[0] : art(r[0]) + ' ' + r[0]) + '?';
      return [q, r[1], r[0] === 'rice' || r[0] === 'wheat' ? 'Grains are the seeds of the plant.' : cap(r[0]) + ' is the ' + r[1].toLowerCase() + ' of its plant.'];
    }), ['Root', 'Stem', 'Leaf', 'Flower', 'Fruit', 'Seed']);
  });

  M(function () { /* habitats: wrong answers chosen from places that are clearly wrong for the animal */
    var W = {
      Desert: 'Ocean,Rainforest,Arctic,Pond,Farm', Ocean: 'Desert,Rainforest,Grassland,Farm', Rainforest: 'Desert,Ocean,Arctic,Antarctica,Farm',
      Grassland: 'Ocean,Arctic,Antarctica,Pond', Farm: 'Desert,Ocean,Rainforest,Arctic', Arctic: 'Desert,Rainforest,Grassland,Farm',
      Antarctica: 'Desert,Rainforest,Grassland,Farm', Pond: 'Desert,Arctic,Ocean,Antarctica'
    };
    var PH = { Desert: 'the desert', Ocean: 'the ocean', Rainforest: 'the rainforest', Grassland: 'the grassland', Farm: 'a farm', Arctic: 'the Arctic', Antarctica: 'Antarctica', Pond: 'a pond' };
    var A = kv('camel=Desert;cactus=Desert;sloth=Rainforest;toucan=Rainforest;orangutan=Rainforest;lion=Grassland;zebra=Grassland;giraffe=Grassland;whale=Ocean;dolphin=Ocean;shark=Ocean;octopus=Ocean;jellyfish=Ocean;seahorse=Ocean;polar bear=Arctic;emperor penguin=Antarctica;cow=Farm;pig=Farm;hen=Farm;sheep=Farm;frog=Pond');
    T('science', 1, 3, A.map(function (r) {
      var w = shuf(W[r[1]].split(',')).slice(0, 3).join(',');
      return [r[0] === 'cactus' ? 'Where does a cactus grow best?' : 'Where does ' + art(r[0]) + ' ' + r[0] + ' live?', r[1], r[0] === 'cactus' ? 'Cactus plants grow in deserts.' : (cap(art(r[0])) + ' ' + r[0] + ' lives in ' + PH[r[1]] + '.').replace('lives in a farm', 'lives on a farm'), w];
    }));
  });

  M(function () { /* animal homes */
    T('science', 1, 3, rows(
      'Where does a bird build its home?|A nest|Birds build nests for their eggs.|A web,A kennel,A burrow\n' +
      'What do we call a home for bees?|A hive|Bees live together in a hive.|A web,A burrow,A kennel\n' +
      'What is a spider\'s home called?|A web|Spiders spin webs to catch food and to live in.|A kennel,A hive,A burrow\n' +
      'Where does a rabbit live underground?|A burrow|A rabbit digs a burrow.|A hive,A web,A coop\n' +
      'What do we call a bear\'s winter home?|A den|Bears sleep in a den in winter.|A hive,A web,A kennel\n' +
      'What do we call a dog\'s little house?|A kennel|A kennel is a shelter for a dog.|A hive,A web,A coop\n' +
      'Where do hens sleep and lay eggs on a farm?|A coop|A coop is a house for hens.|A hive,A web,A kennel\n' +
      'What is a pig\'s home on a farm called?|A pigsty|A pigsty is where pigs are kept.|A hive,A web,A coop\n' +
      'Where does a horse sleep at night on a farm?|A stable|A stable is a building for horses.|A hive,A web,A burrow\n' +
      'What is a beaver\'s home called?|A lodge|Beavers build lodges from sticks and mud.|A hive,A coop,A web\n' +
      'Where do cows shelter on a farm?|A barn|A barn gives farm animals shelter.|A nest,A web,A hive'));
  });

  M(function () { /* how animals move */
    var A = kv('fish=It swims;whale=It swims;dolphin=It swims;shark=It swims;eagle=It flies;bee=It flies;owl=It flies;butterfly=It flies;snake=It slithers;kangaroo=It hops;rabbit=It hops;grasshopper=It hops');
    T('science', 1, 2, A.map(function (r) { return ['How does ' + art(r[0]) + ' ' + r[0] + ' move?', r[1], cap(art(r[0])) + ' ' + r[0] + ' ' + r[1].slice(3) + '.']; }), ['It swims', 'It flies', 'It hops', 'It slithers']);
  });

  M(function () { /* animal groups */
    var G = {
      Mammal: 'Mammals are warm-blooded, have hair or fur and feed their babies milk.',
      Bird: 'Birds have feathers, wings and lay eggs.',
      Fish: 'Fish live in water and breathe with gills.',
      Reptile: 'Reptiles are cold-blooded with dry, scaly skin.',
      Amphibian: 'Amphibians start life in water and live on land as adults.',
      Insect: 'Insects have six legs and three body parts.',
      Arachnid: 'Arachnids have eight legs and two body parts.',
      Crustacean: 'Crustaceans have a hard shell and many legs, and most live in water.',
      Mollusk: 'Mollusks have soft bodies, and many have a shell.'
    };
    var A = kv('dog=Mammal;cat=Mammal;whale=Mammal;dolphin=Mammal;bat=Mammal;elephant=Mammal;cow=Mammal;horse=Mammal;kangaroo=Mammal;bear=Mammal;rabbit=Mammal;monkey=Mammal;giraffe=Mammal;seal=Mammal;lion=Mammal;' +
      'eagle=Bird;penguin=Bird;ostrich=Bird;owl=Bird;duck=Bird;parrot=Bird;chicken=Bird;hummingbird=Bird;' +
      'shark=Fish;salmon=Fish;goldfish=Fish;seahorse=Fish;tuna=Fish;' +
      'snake=Reptile;lizard=Reptile;crocodile=Reptile;turtle=Reptile;tortoise=Reptile;gecko=Reptile;chameleon=Reptile;' +
      'frog=Amphibian;toad=Amphibian;newt=Amphibian;salamander=Amphibian;' +
      'ant=Insect;bee=Insect;butterfly=Insect;beetle=Insect;ladybug=Insect;grasshopper=Insect;dragonfly=Insect;mosquito=Insect;wasp=Insect;moth=Insect;' +
      'spider=Arachnid;scorpion=Arachnid;crab=Crustacean;lobster=Crustacean;shrimp=Crustacean;snail=Mollusk;octopus=Mollusk;squid=Mollusk;clam=Mollusk');
    var core = ['Mammal', 'Bird', 'Fish', 'Reptile', 'Amphibian', 'Insect'], all = Object.keys(G);
    var base = A.filter(function (r) { return core.indexOf(r[1]) >= 0; }), ext = A.filter(function (r) { return core.indexOf(r[1]) < 0; });
    function mk(r) { return [(r[0] === 'seal' ? 'A seal' : cap(art(r[0])) + ' ' + r[0]) + ' belongs to which animal group?', r[1], cap(art(r[0])) + ' ' + r[0] + ' is ' + art(r[1]) + ' ' + r[1].toLowerCase() + '. ' + G[r[1]]]; }
    T('science', 2, 4, base.map(mk), core);
    T('science', 5, 7, base.concat(ext).map(mk), all);
    T('science', 2, 5, rows(
      'Which group of animals has feathers?|Birds|Birds are the only animals with feathers.|Mammals,Fish,Reptiles\n' +
      'Which group of animals feeds its babies milk?|Mammals|Mammals make milk for their young.|Birds,Fish,Insects\n' +
      'Which group of animals breathes with gills and lives in water?|Fish|Fish get oxygen from water through gills.|Mammals,Reptiles,Birds\n' +
      'Which group of animals has dry, scaly skin and is cold-blooded?|Reptiles|Snakes and lizards are reptiles.|Mammals,Birds,Fish\n' +
      'Which group of animals starts life in water and later lives on land, with moist skin?|Amphibians|Frogs and toads are amphibians.|Reptiles,Mammals,Birds\n' +
      'Which group of animals has six legs?|Insects|All insects have six legs and three body parts.|Spiders,Birds,Fish'));
    T('science', 4, 7, rows(
      'Which animals have eight legs and two body parts?|Arachnids|Spiders and scorpions are arachnids.|Insects,Crustaceans,Mollusks\n' +
      'Which group of animals has a hard outer shell and lives mostly in water, like crabs?|Crustaceans|Crabs, lobsters and shrimp are crustaceans.|Arachnids,Insects,Amphibians\n' +
      'Which group has soft bodies and includes snails and octopuses?|Mollusks|Snails, clams and octopuses are mollusks.|Crustaceans,Reptiles,Insects\n' +
      'Which animals have a backbone?|Vertebrates|Mammals, birds, fish, reptiles and amphibians are vertebrates.|Invertebrates,Insects,Arachnids\n' +
      'Which animals have no backbone?|Invertebrates|Insects, spiders, snails and worms have no backbone.|Vertebrates,Mammals,Birds'));
  });

  M(function () { /* diet */
    var E = { Herbivore: 'eats only plants', Carnivore: 'eats only meat', Omnivore: 'eats both plants and meat' };
    var A = kv('cow=Herbivore;horse=Herbivore;rabbit=Herbivore;deer=Herbivore;giraffe=Herbivore;elephant=Herbivore;sheep=Herbivore;goat=Herbivore;zebra=Herbivore;koala=Herbivore;hippopotamus=Herbivore;' +
      'lion=Carnivore;tiger=Carnivore;wolf=Carnivore;crocodile=Carnivore;eagle=Carnivore;owl=Carnivore;cheetah=Carnivore;polar bear=Carnivore;dolphin=Carnivore;snake=Carnivore;' +
      'human=Omnivore;pig=Omnivore;chicken=Omnivore;crow=Omnivore;raccoon=Omnivore;brown bear=Omnivore;duck=Omnivore');
    T('science', 3, 5, A.map(function (r) { return ['What kind of eater is ' + (r[0] === 'human' ? 'a human' : art(r[0]) + ' ' + r[0]) + '?', r[1], (r[0] === 'human' ? 'A human' : cap(art(r[0])) + ' ' + r[0]) + ' ' + E[r[1]] + ', so it is ' + art(r[1]) + ' ' + r[1].toLowerCase() + '.']; }),
      ['Herbivore', 'Carnivore', 'Omnivore', 'Insectivore']);
    T('science', 2, 4, rows(
      'What do we call an animal that eats only plants?|Herbivore|Herbivores eat only plants.|Carnivore,Omnivore,Predator\n' +
      'What do we call an animal that eats only meat?|Carnivore|Carnivores eat other animals.|Herbivore,Omnivore,Producer\n' +
      'What do we call an animal that eats both plants and meat?|Omnivore|Omnivores eat plants and animals.|Herbivore,Carnivore,Decomposer'));
    T('science', 1, 3, rows(
      'What does a cow mostly eat?|Grass|Cows eat grass and hay.|Fish,Meat,Insects\n' +
      'What does a panda mostly eat?|Bamboo|Giant pandas eat mostly bamboo.|Fish,Grass,Honey\n' +
      'What does a koala eat?|Eucalyptus leaves|Koalas eat the leaves of eucalyptus trees.|Fish,Bamboo,Grass\n' +
      'What do bees collect from flowers to make honey?|Nectar|Bees turn nectar into honey.|Water,Seeds,Leaves\n' +
      'What do caterpillars mostly eat?|Leaves|Caterpillars munch on leaves.|Fish,Meat,Nectar\n' +
      'What does an anteater eat?|Ants|An anteater licks up ants and termites.|Grass,Fish,Leaves'));
  });

  M(function () { /* states of matter */
    var A = kv('a rock=Solid;an ice cube=Solid;a wooden chair=Solid;a brick=Solid;a coin=Solid;a pencil=Solid;a metal spoon=Solid;a book=Solid;a key=Solid;a glass window=Solid;' +
      'water=Liquid;milk=Liquid;orange juice=Liquid;cooking oil=Liquid;vinegar=Liquid;rain=Liquid;lemonade=Liquid;' +
      'air=Gas;steam=Gas;oxygen=Gas;helium=Gas;carbon dioxide=Gas;nitrogen=Gas;hydrogen=Gas');
    var E = { Solid: 'keeps its own shape', Liquid: 'flows and takes the shape of its container', Gas: 'spreads out to fill any space' };
    function mk2(r) { return ['Which state of matter is ' + r[0] + '?', r[1], cap(r[0]) + ' is ' + art(r[1]) + ' ' + r[1].toLowerCase() + ': it ' + E[r[1]] + '.']; }
    T('science', 2, 4, A.map(mk2), ['Solid', 'Liquid', 'Gas', 'Energy']);
    T('science', 5, 7, A.map(mk2), ['Solid', 'Liquid', 'Gas', 'Plasma']);
    T('science', 3, 6, rows(
      'What do we call the change from a solid to a liquid?|Melting|Heat makes a solid melt.|Freezing,Evaporation,Condensation\n' +
      'What do we call the change from a liquid to a solid?|Freezing|Cooling makes a liquid freeze.|Melting,Evaporation,Condensation\n' +
      'What do we call the change from a liquid to a gas?|Evaporation|Heat makes liquid turn into gas.|Freezing,Melting,Condensation\n' +
      'What do we call the change from a gas to a liquid?|Condensation|Cooling makes a gas turn into liquid, like dew on grass.|Evaporation,Melting,Freezing\n' +
      'What do we call it when a solid changes straight into a gas?|Sublimation|Dry ice does this: it never becomes a liquid.|Melting,Condensation,Freezing\n' +
      'At what temperature does pure water freeze at sea level?|0 degrees Celsius|Water freezes at 0 degrees Celsius.|10 degrees Celsius,50 degrees Celsius,100 degrees Celsius\n' +
      'At what temperature does pure water boil at sea level?|100 degrees Celsius|Water boils at 100 degrees Celsius.|0 degrees Celsius,50 degrees Celsius,10 degrees Celsius'));
  });

  M(function () { /* organs and what they do */
    var A = rows(
      'heart|Pumps blood around the body|Which organ pumps blood around the body?\n' +
      'lungs|Take in oxygen and let out carbon dioxide|Which organs take in the oxygen we breathe?\n' +
      'brain|Controls the body and lets us think|Which organ controls the body and lets us think?\n' +
      'stomach|Breaks down the food we swallow|Which organ breaks down food after we swallow it?\n' +
      'muscles|Help the body move|Which body parts pull on bones to help us move?\n' +
      'skin|Covers and protects the body|Which organ covers and protects the whole outside of the body?\n' +
      'kidneys|Filter waste from the blood|Which organs filter waste from our blood?\n' +
      'teeth|Bite and chew food|Which body parts bite and chew our food?\n' +
      'small intestine|Takes nutrients from food into the blood|Which organ takes nutrients from food into the blood?\n' +
      'esophagus|Carries food to the stomach|Which tube carries swallowed food to the stomach?\n' +
      'windpipe|Carries air to the lungs|Which tube carries air down to the lungs?\n' +
      'liver|Makes bile to help digest fat|Which organ makes bile to help digest fat?\n' +
      'spinal cord|Carries messages between the brain and the body|Which body part carries messages between the brain and the body?\n' +
      'bones|Hold the body up and give it shape|Which body parts hold the body up and give it shape?');
    var fn = A.map(function (r) { return r[1]; }), nm = A.map(function (r) { return cap(r[0]); });
    T('science', 2, 6, A.map(function (r) { return ['What is the main job of the ' + r[0] + '?', r[1], 'Main job of the ' + r[0] + ': ' + r[1].charAt(0).toLowerCase() + r[1].slice(1) + '.']; }), fn);
    T('science', 3, 7, A.map(function (r) { return [r[2], cap(r[0]), 'Main job of the ' + r[0] + ': ' + r[1].charAt(0).toLowerCase() + r[1].slice(1) + '.']; }), nm);
  });

  M(function () { /* body systems */
    var A = kv('heart=Circulatory;arteries=Circulatory;veins=Circulatory;lungs=Respiratory;windpipe=Respiratory;brain=Nervous;spinal cord=Nervous;nerves=Nervous;stomach=Digestive;small intestine=Digestive;large intestine=Digestive;esophagus=Digestive;' +
      'skull=Skeletal;femur=Skeletal;ribs=Skeletal;biceps=Muscular;heart muscle=Muscular;kidneys=Urinary;bladder=Urinary');
    A = A.filter(function (r) { return r[0] !== 'heart muscle'; });
    var PL = { arteries: 1, veins: 1, lungs: 1, nerves: 1, ribs: 1, kidneys: 1 };
    T('science', 5, 8, A.map(function (r) {
      var pl = PL[r[0]];
      return ['Which body system ' + (pl ? 'do' : 'does') + ' the ' + r[0] + ' belong to?', r[1] + ' system', 'The ' + r[0] + ' ' + (pl ? 'are' : 'is') + ' part of the ' + r[1].toLowerCase() + ' system.'];
    }), ['Circulatory system', 'Respiratory system', 'Nervous system', 'Digestive system', 'Skeletal system', 'Muscular system', 'Urinary system']);
  });

  M(function () { /* planets */
    var P = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'], O = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'], r1 = [], i;
    for (i = 0; i < 8; i++) r1.push(['Which planet is the ' + O[i] + ' from the Sun?', P[i], P[i] + ' is number ' + (i + 1) + ' counting outward from the Sun.']);
    T('science', 3, 8, r1, P);
    var r2 = [], r3 = [], r4 = [];
    for (i = 0; i < 7; i++) r2.push(['Moving away from the Sun, which planet comes right after ' + P[i] + '?', P[i + 1], P[i + 1] + ' comes right after ' + P[i] + '.']);
    for (i = 1; i < 8; i++) r3.push(['Which planet comes just before ' + P[i] + ' on the way out from the Sun?', P[i - 1], P[i - 1] + ' comes just before ' + P[i] + '.']);
    for (i = 1; i < 7; i++) r4.push(['Which planet lies between ' + P[i - 1] + ' and ' + P[i + 1] + '?', P[i], P[i] + ' lies between ' + P[i - 1] + ' and ' + P[i + 1] + '.']);
    T('science', 4, 8, r2.concat(r3), P);
    T('science', 5, 8, r4, P);
    T('science', 3, 8, rows(
      'Which planet is closest to the Sun?|Mercury|Mercury is the closest planet to the Sun.\n' +
      'Which planet is the largest in our solar system?|Jupiter|Jupiter is the biggest planet.\n' +
      'Which planet is the smallest in our solar system?|Mercury|Mercury is the smallest planet.\n' +
      'Which planet is the hottest?|Venus|Venus has a thick atmosphere that traps heat, so it is even hotter than Mercury.\n' +
      'Which planet is best known for its bright rings?|Saturn|Saturn\'s rings are easy to see through a telescope.|Mercury,Venus,Mars\n' +
      'Which planet is sometimes called the Blue Planet?|Earth|Oceans cover most of Earth\'s surface.|Mercury,Venus,Mars\n' +
      'Which planet is the farthest from the Sun?|Neptune|Neptune is the eighth and farthest planet.\n' +
      'Which planet spins on its side?|Uranus|Uranus is tilted so far that it rolls around the Sun on its side.\n' +
      'Which planet has a giant storm called the Great Red Spot?|Jupiter|The Great Red Spot is a huge storm on Jupiter.\n' +
      'Which planet has the biggest volcano in the solar system, Olympus Mons?|Mars|Olympus Mons is on Mars.\n' +
      'Which planet is the only one known to have life?|Earth|Earth is the only planet where life is known to exist.|Mercury,Venus,Mars'));
    T('science', 4, 8, rows(
      'Which planet is named after the Roman god of war?|Mars|Mars was named after the Roman god of war.|Venus,Jupiter,Saturn\n' +
      'Which planet is named after the Roman messenger of the gods?|Mercury|Mercury was the fast messenger god.|Mars,Venus,Neptune\n' +
      'Which planet is named after the Roman goddess of love and beauty?|Venus|Venus is named after the goddess of love.|Mars,Jupiter,Mercury\n' +
      'Which planet is named after the king of the Roman gods?|Jupiter|Jupiter was the king of the gods.|Mars,Venus,Mercury\n' +
      'Which planet is named after the Roman god of the sea?|Neptune|Neptune was the god of the sea.|Mars,Venus,Mercury\n' +
      'Which planet is named after the Roman god of farming?|Saturn|Saturn was the Roman god of farming.|Venus,Mars,Mercury\n' +
      'Which planet takes about 365 days to go around the Sun?|Earth|One Earth year is about 365 days.|Mercury,Jupiter,Neptune\n' +
      'Pluto is now called a what?|Dwarf planet|Pluto is a dwarf planet.|Moon,Comet,Star\n' +
      'Which of these is a dwarf planet?|Pluto|Pluto is a dwarf planet.|Mars,Venus,Neptune'));
    T('science', 6, 8, rows(
      'Which planet has the shortest year, about 88 Earth days?|Mercury|Mercury is closest to the Sun, so it goes round it fastest.\n' +
      'Which is the largest rocky planet?|Earth|Earth is the biggest of the four rocky planets.|Mercury,Venus,Mars'));
    var K = kv('Mercury=Rocky planet;Venus=Rocky planet;Earth=Rocky planet;Mars=Rocky planet;Jupiter=Gas giant;Saturn=Gas giant;Uranus=Ice giant;Neptune=Ice giant');
    T('science', 5, 8, K.map(function (r) { return ['What type of planet is ' + r[0] + '?', r[1], r[0] + ' is ' + art(r[1]) + ' ' + r[1].toLowerCase() + '.']; }), ['Rocky planet', 'Gas giant', 'Ice giant', 'Dwarf planet']);
  });

  M(function () { /* instruments and units */
    var A = rows(
      'thermometer|Temperature|Which tool measures temperature?\n' +
      'barometer|Air pressure|Which tool measures air pressure?\n' +
      'anemometer|Wind speed|Which tool measures wind speed?\n' +
      'rain gauge|Rainfall|Which tool measures how much rain has fallen?\n' +
      'stopwatch|Time|Which tool measures short amounts of time?\n' +
      'ammeter|Electric current|Which tool measures electric current?\n' +
      'voltmeter|Voltage|Which tool measures voltage?\n' +
      'speedometer|Speed|Which tool in a car shows speed?\n' +
      'seismograph|Earthquake vibrations|Which tool records earthquake vibrations?\n' +
      'microscope|Tiny things made bigger|Which tool makes tiny things look bigger?\n' +
      'telescope|Faraway objects like stars|Which tool helps us see faraway objects like stars?\n' +
      'compass|Direction|Which tool shows direction using magnetism?\n' +
      'hygrometer|Humidity|Which tool measures humidity in the air?\n' +
      'weather vane|Wind direction|Which tool shows the direction the wind is blowing from?\n' +
      'measuring cylinder|Volume of a liquid|Which tool measures the volume of a liquid?');
    var us = A.map(function (r) { return r[1]; });
    T('science', 3, 7, A.map(function (r) { return ['What does ' + art(r[0]) + ' ' + r[0] + ' measure or do?', r[1], cap(art(r[0])) + ' ' + r[0] + ' is used for: ' + r[1].toLowerCase() + '.']; }), us);
    T('science', 3, 7, A.map(function (r) { return [r[2], cap(r[0]), cap(r[0]) + ' is the tool for this job.']; }), A.map(function (r) { return cap(r[0]); }));
    T('science', 5, 8, rows(
      'What is the SI unit of force?|Newton|Force is measured in newtons.\n' +
      'What is the SI unit of energy?|Joule|Energy is measured in joules.\n' +
      'What is the SI unit of power?|Watt|Power is measured in watts.\n' +
      'What is the SI unit of electric current?|Ampere|Current is measured in amperes (amps).\n' +
      'What is the SI unit of voltage?|Volt|Voltage is measured in volts.\n' +
      'What is the SI unit of electrical resistance?|Ohm|Resistance is measured in ohms.\n' +
      'What is the SI unit of frequency?|Hertz|Frequency is measured in hertz.\n' +
      'What is the SI unit of pressure?|Pascal|Pressure is measured in pascals.\n' +
      'What is the SI unit of length?|Meter|Length is measured in meters.\n' +
      'What is the SI unit of mass?|Kilogram|Mass is measured in kilograms.\n' +
      'What is the SI unit of time?|Second|Time is measured in seconds.\n' +
      'What is the SI unit of temperature?|Kelvin|Scientists measure temperature in kelvin.'));
  });

  M(function () { /* chemical elements */
    var EL = kv('Hydrogen=H;Helium=He;Lithium=Li;Beryllium=Be;Boron=B;Carbon=C;Nitrogen=N;Oxygen=O;Fluorine=F;Neon=Ne;Sodium=Na;Magnesium=Mg;Aluminum=Al;Silicon=Si;Phosphorus=P;Sulfur=S;Chlorine=Cl;Argon=Ar;Potassium=K;Calcium=Ca;Titanium=Ti;Chromium=Cr;Manganese=Mn;Iron=Fe;Cobalt=Co;Nickel=Ni;Copper=Cu;Zinc=Zn;Bromine=Br;Krypton=Kr;Silver=Ag;Tin=Sn;Iodine=I;Xenon=Xe;Tungsten=W;Platinum=Pt;Gold=Au;Mercury=Hg;Lead=Pb');
    var easy = { Hydrogen: 1, Helium: 1, Carbon: 1, Nitrogen: 1, Oxygen: 1, Neon: 1, Sodium: 1, Calcium: 1, Iron: 1, Copper: 1, Gold: 1, Silver: 1, Sulfur: 1, Chlorine: 1, Aluminum: 1, Zinc: 1, Tin: 1, Lead: 1, Mercury: 1, Potassium: 1, Magnesium: 1 };
    var syms = EL.map(function (r) { return r[1]; }), names = EL.map(function (r) { return r[0]; });
    var E1 = EL.filter(function (r) { return easy[r[0]]; }), E2 = EL;
    function f1(r) { return ['What is the chemical symbol for ' + r[0].toLowerCase() + '?', r[1], r[1] + ' is the symbol for ' + r[0].toLowerCase() + '.']; }
    function f2(r) { return ['Which element has the chemical symbol ' + r[1] + '?', r[0], r[1] + ' is the symbol for ' + r[0].toLowerCase() + '.']; }
    T('science', 5, 8, E1.map(f1), syms); T('science', 5, 8, E1.map(f2), names);
    T('science', 6, 8, E2.map(f1), syms); T('science', 6, 8, E2.map(f2), names);
    var AN = { Hydrogen: 1, Helium: 2, Lithium: 3, Beryllium: 4, Boron: 5, Carbon: 6, Nitrogen: 7, Oxygen: 8, Fluorine: 9, Neon: 10, Sodium: 11, Magnesium: 12, Aluminum: 13, Silicon: 14, Phosphorus: 15, Sulfur: 16, Chlorine: 17, Argon: 18, Potassium: 19, Calcium: 20, Titanium: 22, Chromium: 24, Manganese: 25, Iron: 26, Cobalt: 27, Nickel: 28, Copper: 29, Zinc: 30, Bromine: 35, Krypton: 36, Silver: 47, Tin: 50, Xenon: 54, Tungsten: 74, Platinum: 78, Gold: 79, Mercury: 80, Lead: 82 };
    var ar = Object.keys(AN).map(function (k) { return ['What is the atomic number of ' + k.toLowerCase() + '?', String(AN[k]), 'The atomic number is the number of protons. ' + k + ' has ' + AN[k] + '.']; });
    var pool = Object.keys(AN).map(function (k) { return String(AN[k]); });
    T('science', 7, 8, ar, pool);
    var ST = kv('Hydrogen=Gas;Oxygen=Gas;Nitrogen=Gas;Helium=Gas;Neon=Gas;Chlorine=Gas;Argon=Gas;Mercury=Liquid;Bromine=Liquid;Iron=Solid;Gold=Solid;Copper=Solid;Carbon=Solid;Sulfur=Solid;Silicon=Solid;Sodium=Solid;Aluminum=Solid;Iodine=Solid;Silver=Solid;Lead=Solid');
    T('science', 6, 8, ST.map(function (r) { return ['At room temperature, what state of matter is ' + r[0].toLowerCase() + '?', r[1], r[0] + ' is ' + art(r[1]) + ' ' + r[1].toLowerCase() + ' at room temperature.']; }), ['Solid', 'Liquid', 'Gas', 'Plasma']);
    var MT = kv('Iron=Metal;Copper=Metal;Gold=Metal;Silver=Metal;Aluminum=Metal;Zinc=Metal;Tin=Metal;Lead=Metal;Sodium=Metal;Magnesium=Metal;Nickel=Metal;Carbon=Nonmetal;Oxygen=Nonmetal;Nitrogen=Nonmetal;Sulfur=Nonmetal;Hydrogen=Nonmetal;Chlorine=Nonmetal;Phosphorus=Nonmetal;Iodine=Nonmetal;Helium=Nonmetal;Neon=Nonmetal;Silicon=Metalloid;Boron=Metalloid');
    T('science', 7, 8, MT.map(function (r) { return ['Is ' + r[0].toLowerCase() + ' a metal, a nonmetal or a metalloid?', r[1], r[0] + ' is ' + art(r[1]) + ' ' + r[1].toLowerCase() + '.']; }), ['Metal', 'Nonmetal', 'Metalloid', 'Alloy']);
    T('science', 6, 8, rows(
      'What is the chemical formula for water?|H₂O|Water has two hydrogen atoms and one oxygen atom.\n' +
      'What is the chemical formula for carbon dioxide?|CO₂|Carbon dioxide has one carbon atom and two oxygen atoms.\n' +
      'What is the chemical formula for table salt?|NaCl|Salt is made of sodium and chlorine.\n' +
      'What is the chemical formula for the oxygen we breathe?|O₂|Oxygen gas has two oxygen atoms joined together.\n' +
      'What is the chemical formula for methane?|CH₄|Methane has one carbon atom and four hydrogen atoms.\n' +
      'What is the chemical formula for ammonia?|NH₃|Ammonia has one nitrogen atom and three hydrogen atoms.\n' +
      'What is the chemical formula for glucose, a simple sugar?|C₆H₁₂O₆|Glucose has 6 carbon, 12 hydrogen and 6 oxygen atoms.\n' +
      'What is the chemical formula for hydrochloric acid?|HCl|Hydrochloric acid is hydrogen joined with chlorine.\n' +
      'What is the chemical formula for limestone and chalk?|CaCO₃|Calcium carbonate is calcium, carbon and oxygen.\n' +
      'What is the chemical formula for ozone?|O₃|Ozone has three oxygen atoms.'));
  });

  M(function () { /* rocks */
    var A = kv('granite=Igneous;basalt=Igneous;obsidian=Igneous;pumice=Igneous;sandstone=Sedimentary;limestone=Sedimentary;shale=Sedimentary;conglomerate=Sedimentary;coal=Sedimentary;marble=Metamorphic;slate=Metamorphic;quartzite=Metamorphic;gneiss=Metamorphic;schist=Metamorphic');
    var E = { Igneous: 'Igneous rocks form when melted rock cools and hardens.', Sedimentary: 'Sedimentary rocks form from layers of sediment pressed together.', Metamorphic: 'Metamorphic rocks form when heat and pressure change other rocks.' };
    T('science', 5, 8, A.map(function (r) { return ['Which type of rock is ' + r[0] + '?', r[1], cap(r[0]) + ' is ' + art(r[1]) + ' ' + r[1].toLowerCase() + ' rock. ' + E[r[1]]]; }), ['Igneous', 'Sedimentary', 'Metamorphic', 'Magma']);
  });

  M(function () { /* food chains */
    var C = [['grass', 'grasshopper', 'frog', 'snake'], ['leaves', 'caterpillar', 'small bird', 'hawk'], ['grass', 'mouse', 'snake', 'eagle'], ['algae', 'shrimp', 'small fish', 'heron'], ['phytoplankton', 'krill', 'fish', 'seal'],
      ['grass', 'rabbit', 'fox'], ['grass', 'zebra', 'lion'], ['seaweed', 'sea urchin', 'sea otter'], ['clover', 'rabbit', 'hawk']];
    var rs = [];
    C.forEach(function (c) {
      var ch = c.join(' → '), top = c[c.length - 1], filler = ['the Sun'];
      function w(excl) { return c.filter(function (x) { return x !== excl; }).concat(filler).slice(0, 3).join(','); }
      rs.push(['In the food chain ' + ch + ', which one is the producer?', c[0], c[0] + ' is the producer because it makes its own food using sunlight.', c.slice(1).concat(filler).slice(0, 3).join(',')]);
      rs.push(['In the food chain ' + ch + ', which animal is the top predator?', top, 'The ' + top + ' is at the end of the chain, so nothing in this chain eats it.', c.slice(0, -1).concat(filler).slice(-3).join(',')]);
      rs.push(['In the food chain ' + ch + ', which animal is the primary consumer?', c[1], 'The ' + c[1] + ' is the first animal in the chain: it eats the ' + c[0] + '.', [c[0]].concat(c.slice(2)).concat(filler).slice(0, 3).join(',')]);
      rs.push(['Where does the energy in the food chain ' + ch + ' first come from?', 'The Sun', 'Almost all the energy in food chains starts as sunlight.', c.slice(0, 3).join(',')]);
    });
    T('science', 3, 6, rs);
    T('science', 3, 7, rows(
      'What do we call a living thing that makes its own food?|Producer|Plants are producers.|Consumer,Decomposer,Predator\n' +
      'What do we call an animal that eats other animals?|Predator|Predators hunt and eat prey.|Producer,Herbivore,Decomposer\n' +
      'What do we call an animal that is hunted by another animal?|Prey|Prey animals are eaten by predators.|Predator,Producer,Decomposer\n' +
      'What do mushrooms and bacteria do to dead plants and animals?|Break them down|Decomposers recycle nutrients back into the soil.|Make them grow,Hunt them,Pollinate them\n' +
      'What do the arrows in a food chain show?|Which way energy flows|An arrow points from the food to the animal that eats it.|Which animal is fastest,Which animal is biggest,Where animals live\n' +
      'What is a food web?|Many food chains linked together|A food web shows how food chains connect.|A spider\'s web with food,A list of foods,A type of farm'));
  });

  M(function () { /* materials, light, machines, energy */
    var C = kv('a copper wire=Conductor;an iron nail=Conductor;aluminum foil=Conductor;a steel spoon=Conductor;a silver ring=Conductor;a gold chain=Conductor;a graphite pencil lead=Conductor;a plastic comb=Insulator;a rubber glove=Insulator;a dry wooden spoon=Insulator;a glass jar=Insulator;a cotton cloth=Insulator;a sheet of paper=Insulator;a ceramic mug=Insulator');
    T('science', 3, 6, C.map(function (r) { return ['Is ' + r[0] + ' an electrical conductor or an insulator?', r[1], cap(r[0]) + ' is ' + art(r[1]) + ' ' + r[1].toLowerCase() + (r[1] === 'Conductor' ? ': electricity can flow through it.' : ': electricity cannot flow through it easily.')]; }), ['Conductor', 'Insulator', 'Magnet', 'Switch']);
    var L = kv('clear glass=Transparent;plastic wrap=Transparent;clean water=Transparent;a clear window=Transparent;wax paper=Translucent;frosted glass=Translucent;tissue paper=Translucent;tracing paper=Translucent;a wooden door=Opaque;a brick wall=Opaque;a metal sheet=Opaque;cardboard=Opaque;a stone=Opaque');
    var LE = { Transparent: 'lets almost all light pass through so you can see clearly', Translucent: 'lets some light through but you cannot see clearly', Opaque: 'blocks light completely' };
    T('science', 4, 6, L.map(function (r) { return ['Which word describes ' + r[0] + ': transparent, translucent or opaque?', r[1], cap(r[0]) + ' is ' + r[1].toLowerCase() + ': it ' + LE[r[1]] + '.']; }), ['Transparent', 'Translucent', 'Opaque', 'Luminous']);
    var M2 = kv('a seesaw=Lever;a crowbar=Lever;a bottle opener=Lever;a ramp=Inclined plane;a playground slide=Inclined plane;a wheelchair ramp=Inclined plane;a flagpole rope=Pulley;a well bucket rope=Pulley;a doorknob=Wheel and axle;a steering wheel=Wheel and axle;a knife blade=Wedge;a door stopper=Wedge;the thread on a bolt=Screw;the thread on a jar lid=Screw');
    T('science', 4, 6, M2.map(function (r) { return ['Which simple machine is ' + r[0] + '?', r[1], cap(r[0]) + ' is ' + art(r[1]) + ' ' + r[1].toLowerCase() + '.']; }), ['Lever', 'Pulley', 'Wheel and axle', 'Inclined plane', 'Wedge', 'Screw']);
    var N = kv('a rolling ball=Kinetic energy;a running child=Kinetic energy;a moving bicycle=Kinetic energy;a book on a high shelf=Potential energy;a stretched rubber band=Potential energy;a ball held high in the air=Potential energy;a bowl of pasta=Chemical energy;a battery=Chemical energy;a glowing light bulb=Light energy;a hot stove=Heat energy');
    T('science', 4, 6, N.map(function (r) { return ['Which kind of energy is easiest to see in ' + r[0] + '?', r[1], cap(r[0]) + ' shows ' + r[1].toLowerCase() + '.']; }), ['Kinetic energy', 'Potential energy', 'Chemical energy', 'Light energy', 'Heat energy']);
  });

  M(function () { /* numbers in science */
    function ints(a, c) { var o = [], s = {}; s[a] = 1; c.concat([a + 1, a + 2, a * 2, a + 10, a + 5, a + 20]).forEach(function (x) { if (x > 0 && x === Math.floor(x) && !s[x]) { s[x] = 1; o.push(x); } }); return o.slice(0, 3); }
    function put(g1, g2, q, a, cands, unit, e) {
      var w = ints(a, cands).map(function (x) { return x + ' ' + unit; });
      for (var gr = g1; gr <= g2; gr++) add('science', gr, q, a + ' ' + unit, w, e);
    }
    [[60, 2], [100, 4], [150, 3], [240, 4], [90, 3], [200, 5], [45, 3], [36, 4], [500, 10], [120, 6], [80, 2], [300, 6]].forEach(function (p) {
      var s = p[0] / p[1];
      put(6, 8, 'A car travels ' + p[0] + ' kilometers in ' + p[1] + ' hours at a steady speed. What is its speed?', s, [s * 2, s / 2, p[0] - p[1]], 'km/h', 'Speed = distance ÷ time = ' + p[0] + ' ÷ ' + p[1] + ' = ' + s + ' km/h.');
    });
    [[40, 3], [60, 2], [25, 4], [90, 5], [50, 6], [15, 8], [120, 3], [75, 4]].forEach(function (p) {
      var d = p[0] * p[1];
      put(6, 8, 'A train goes ' + p[0] + ' kilometers every hour. How far does it go in ' + p[1] + ' hours?', d, [p[0] + p[1], p[0] * (p[1] + 1), d / 2], 'km', 'Distance = speed × time = ' + p[0] + ' × ' + p[1] + ' = ' + d + ' km.');
    });
    [[60, 20], [100, 25], [90, 30], [48, 12], [150, 50], [72, 18]].forEach(function (p) {
      var t = p[0] / p[1];
      put(7, 8, 'A cyclist rides ' + p[0] + ' kilometers at ' + p[1] + ' km/h. How many hours does the ride take?', t, [t * 2, t + 1, t + 3], 'hours', 'Time = distance ÷ speed = ' + p[0] + ' ÷ ' + p[1] + ' = ' + t + ' hours.');
    });
    [[200, 50], [90, 30], [120, 40], [75, 25], [160, 20], [300, 100]].forEach(function (p) {
      var d = p[0] / p[1];
      put(7, 8, 'A block has a mass of ' + p[0] + ' g and a volume of ' + p[1] + ' cm³. What is its density?', d, [d * 2, d + 1, d + 3], 'g/cm³', 'Density = mass ÷ volume = ' + p[0] + ' ÷ ' + p[1] + ' = ' + d + ' g/cm³.');
    });
    [[12, 3], [24, 6], [9, 3], [20, 4], [30, 5], [18, 2]].forEach(function (p) {
      var r = p[0] / p[1];
      put(8, 8, 'A circuit has a voltage of ' + p[0] + ' volts and a current of ' + p[1] + ' amps. What is the resistance?', r, [r * 2, r + 1, r + 3], 'ohms', 'Resistance = voltage ÷ current = ' + p[0] + ' ÷ ' + p[1] + ' = ' + r + ' ohms.');
    });
    [[5, 2], [10, 3], [4, 5], [8, 4], [6, 6], [20, 2]].forEach(function (p) {
      var f = p[0] * p[1];
      put(8, 8, 'What force is needed to accelerate ' + art(String(p[0])) + ' ' + p[0] + ' kg object at ' + p[1] + ' m/s²?', f, [f + p[1], f * 2, p[0] + p[1]], 'N', 'Force = mass × acceleration = ' + p[0] + ' × ' + p[1] + ' = ' + f + ' newtons.');
    });
    [[10, 4], [25, 2], [6, 5], [15, 3], [8, 8], [30, 2]].forEach(function (p) {
      var w = p[0] * p[1];
      put(8, 8, 'A force of ' + p[0] + ' newtons moves an object ' + p[1] + ' meters in the direction of the force. How much work is done?', w, [w + p[1], w * 2, p[0] + p[1]], 'J', 'Work = force × distance = ' + p[0] + ' × ' + p[1] + ' = ' + w + ' joules.');
    });
    [[2, 'meters', 'centimeters', 100], [3, 'meters', 'centimeters', 100], [5, 'kilometers', 'meters', 1000], [4, 'kilometers', 'meters', 1000], [2, 'kilograms', 'grams', 1000], [6, 'kilograms', 'grams', 1000], [3, 'liters', 'milliliters', 1000], [7, 'liters', 'milliliters', 1000], [4, 'centimeters', 'millimeters', 10], [9, 'centimeters', 'millimeters', 10]].forEach(function (p) {
      var a = p[0] * p[3];
      put(4, 6, 'How many ' + p[2] + ' are in ' + p[0] + ' ' + p[1] + '?', a, [a / 10, a * 10, a + p[3]], p[2], p[0] + ' × ' + p[3] + ' = ' + a + ' ' + p[2] + '.');
    });
  });

  /* =====================================================================
     GEOGRAPHY
     ===================================================================== */
  var CONT = ['Africa', 'Antarctica', 'Asia', 'Europe', 'North America', 'South America', 'Australia (Oceania)'];
  var CONT6 = CONT.filter(function (c) { return c !== 'Antarctica'; });

  M(function () { /* countries: capitals, continents, languages, currencies, cities */
    var T1 = rows(
      'United States|Washington, D.C.|North America\nCanada|Ottawa|North America\nMexico|Mexico City|North America\nBrazil|Brasília|South America\nArgentina|Buenos Aires|South America\n' +
      'United Kingdom|London|Europe\nFrance|Paris|Europe\nGermany|Berlin|Europe\nItaly|Rome|Europe\nSpain|Madrid|Europe\nRussia|Moscow|-\nChina|Beijing|Asia\nJapan|Tokyo|Asia\nIndia|New Delhi|Asia\n' +
      'Australia|Canberra|Australia (Oceania)\nEgypt|Cairo|Africa\nKenya|Nairobi|Africa');
    var T2 = rows(
      'Portugal|Lisbon|Europe\nNetherlands|Amsterdam|Europe\nBelgium|Brussels|Europe\nAustria|Vienna|Europe\nGreece|Athens|Europe\nPoland|Warsaw|Europe\nSweden|Stockholm|Europe\nNorway|Oslo|Europe\nDenmark|Copenhagen|Europe\nFinland|Helsinki|Europe\nIreland|Dublin|Europe\nIceland|Reykjavik|Europe\n' +
      'Turkey|Ankara|-\nSaudi Arabia|Riyadh|Asia\nPakistan|Islamabad|Asia\nThailand|Bangkok|Asia\nVietnam|Hanoi|Asia\nSouth Korea|Seoul|Asia\nNew Zealand|Wellington|Australia (Oceania)\n' +
      'Cuba|Havana|North America\nPeru|Lima|South America\nChile|Santiago|South America\nColombia|Bogotá|South America\nMorocco|Rabat|Africa\nEthiopia|Addis Ababa|Africa\nGhana|Accra|Africa\nNigeria|Abuja|Africa');
    var T3 = rows(
      'Czech Republic|Prague|Europe\nHungary|Budapest|Europe\nRomania|Bucharest|Europe\nBulgaria|Sofia|Europe\nSerbia|Belgrade|Europe\nCroatia|Zagreb|Europe\nUkraine|Kyiv|Europe\nEstonia|Tallinn|Europe\nLatvia|Riga|Europe\nLithuania|Vilnius|Europe\nSlovakia|Bratislava|Europe\nSlovenia|Ljubljana|Europe\n' +
      'Iran|Tehran|Asia\nIraq|Baghdad|Asia\nJordan|Amman|Asia\nLebanon|Beirut|Asia\nQatar|Doha|Asia\nMalaysia|Kuala Lumpur|Asia\nPhilippines|Manila|Asia\nBangladesh|Dhaka|Asia\nNepal|Kathmandu|Asia\nMongolia|Ulaanbaatar|Asia\nCambodia|Phnom Penh|Asia\nLaos|Vientiane|Asia\nBhutan|Thimphu|Asia\nUnited Arab Emirates|Abu Dhabi|Asia\nOman|Muscat|Asia\n' +
      'Venezuela|Caracas|South America\nEcuador|Quito|South America\nUruguay|Montevideo|South America\nParaguay|Asunción|South America\nJamaica|Kingston|North America\nCosta Rica|San José|North America\nDominican Republic|Santo Domingo|North America\nGuatemala|Guatemala City|North America\n' +
      'Tunisia|Tunis|Africa\nAlgeria|Algiers|Africa\nSenegal|Dakar|Africa\nUganda|Kampala|Africa\nZambia|Lusaka|Africa\nZimbabwe|Harare|Africa\nMozambique|Maputo|Africa\nAngola|Luanda|Africa\nNamibia|Windhoek|Africa\nMadagascar|Antananarivo|Africa\nRwanda|Kigali|Africa\nBotswana|Gaborone|Africa\nMali|Bamako|Africa\nCameroon|Yaoundé|Africa');
    var TRAP = {
      'Australia': 'Sydney,Melbourne,Brisbane', 'Canada': 'Toronto,Vancouver,Montreal', 'Brazil': 'Rio de Janeiro,São Paulo,Salvador', 'United States': 'New York City,Los Angeles,Chicago',
      'Turkey': 'Istanbul,Izmir,Antalya', 'India': 'Mumbai,Kolkata,Chennai', 'New Zealand': 'Auckland,Christchurch,Queenstown', 'Nigeria': 'Lagos,Kano,Ibadan', 'Morocco': 'Casablanca,Marrakesh,Fez',
      'Pakistan': 'Karachi,Lahore,Peshawar', 'Vietnam': 'Ho Chi Minh City,Da Nang,Hue', 'China': 'Shanghai,Hong Kong,Guangzhou', 'Kenya': 'Mombasa,Kisumu,Nakuru', 'Egypt': 'Alexandria,Giza,Luxor',
      'Italy': 'Milan,Venice,Naples', 'Germany': 'Munich,Hamburg,Frankfurt', 'Spain': 'Barcelona,Seville,Valencia', 'France': 'Marseille,Lyon,Nice', 'Japan': 'Osaka,Kyoto,Yokohama',
      'Poland': 'Krakow,Gdansk,Wroclaw', 'Peru': 'Cusco,Arequipa,Trujillo', 'Argentina': 'Cordoba,Rosario,Mendoza', 'Colombia': 'Medellin,Cali,Cartagena', 'Mexico': 'Guadalajara,Monterrey,Cancún',
      'Russia': 'Saint Petersburg,Novosibirsk,Kazan', 'United Kingdom': 'Manchester,Liverpool,Birmingham', 'Netherlands': 'Rotterdam,Utrecht,Eindhoven', 'Saudi Arabia': 'Jeddah,Mecca,Medina',
      'South Korea': 'Busan,Incheon,Daegu', 'Thailand': 'Chiang Mai,Phuket,Pattaya', 'Greece': 'Thessaloniki,Patras,Heraklion', 'Ireland': 'Cork,Galway,Limerick', 'Austria': 'Salzburg,Graz,Innsbruck',
      'Belgium': 'Antwerp,Bruges,Ghent', 'Portugal': 'Porto,Faro,Coimbra', 'Sweden': 'Gothenburg,Malmö,Uppsala', 'Norway': 'Bergen,Trondheim,Stavanger', 'Denmark': 'Aarhus,Odense,Aalborg',
      'Finland': 'Tampere,Turku,Espoo', 'Chile': 'Valparaíso,Concepción,Antofagasta', 'Cuba': 'Santiago de Cuba,Varadero,Camagüey', 'Ethiopia': 'Dire Dawa,Gondar,Mekelle', 'Ghana': 'Kumasi,Tamale,Cape Coast',
      'United Arab Emirates': 'Dubai,Sharjah,Ajman', 'Iran': 'Isfahan,Shiraz,Tabriz', 'Iraq': 'Basra,Mosul,Erbil'
    };
    var allCaps = T1.concat(T2, T3).map(function (r) { return r[1]; }), allCountries = T1.concat(T2, T3).map(function (r) { return r[0]; });
    function capRows(tier) {
      return tier.map(function (r) {
        var nm = (/States|Kingdom|Emirates|Dominican Republic|Czech Republic/.test(r[0]) ? 'the ' : '') + r[0];
        var w = TRAP[r[0]] ? shuf(TRAP[r[0]].split(',')).join(',') : null;
        return ['What is the capital of ' + nm + '?', r[1], r[1] + ' is the capital of ' + nm + '.', w];
      });
    }
    function revRows(tier) { return tier.map(function (r) { return [r[1] + ' is the capital city of which country?', r[0], r[1] + ' is the capital of ' + r[0] + '.']; }); }
    function contRows(tier) {
      return tier.filter(function (r) { return r[2] !== '-'; }).map(function (r) {
        var nm = (/States|Kingdom|Emirates|Dominican Republic|Czech Republic/.test(r[0]) ? 'the ' : '') + r[0];
        return ['On which continent is ' + nm + '?', r[2], cap(nm) + ' is in ' + r[2] + '.'];
      });
    }
    T('geography', 2, 4, capRows(T1), allCaps); T('geography', 4, 6, capRows(T2), allCaps); T('geography', 6, 8, capRows(T3), allCaps);
    T('geography', 4, 6, revRows(T1), allCountries); T('geography', 5, 7, revRows(T2), allCountries); T('geography', 7, 8, revRows(T3), allCountries);
    T('geography', 2, 5, contRows(T1), CONT6); T('geography', 4, 6, contRows(T2), CONT6); T('geography', 6, 8, contRows(T3), CONT);
    /* grade 8 mixes in the harder capitals, and tier 2 capitals again */
    T('geography', 7, 8, capRows(T2), allCaps);

    var LANG = kv('Brazil=Portuguese;France=French;Germany=German;Italy=Italian;Spain=Spanish;Mexico=Spanish;Japan=Japanese;China=Mandarin Chinese;Russia=Russian;Greece=Greek;Netherlands=Dutch;Portugal=Portuguese;Turkey=Turkish;Sweden=Swedish;Poland=Polish;Vietnam=Vietnamese;Thailand=Thai;South Korea=Korean;Egypt=Arabic;Saudi Arabia=Arabic;Argentina=Spanish;Peru=Spanish;Hungary=Hungarian;Finland=Finnish;Norway=Norwegian;Denmark=Danish;Ukraine=Ukrainian;Romania=Romanian;Bangladesh=Bengali;Mongolia=Mongolian;Nepal=Nepali;Cambodia=Khmer;Iceland=Icelandic;Ethiopia=Amharic;Chile=Spanish;Cuba=Spanish');
    var langPool = uniq(LANG.map(function (r) { return r[1]; }));
    T('geography', 5, 8, LANG.map(function (r) { return ['What is the main language spoken in ' + r[0] + '?', r[1], r[1] + ' is the main language of ' + r[0] + '.']; }), langPool);
    var CUR = kv('Japan=Yen;United Kingdom=Pound;United States=Dollar;India=Rupee;China=Yuan;Russia=Ruble;Mexico=Peso;Brazil=Real;South Africa=Rand;South Korea=Won;France=Euro;Germany=Euro;Italy=Euro;Spain=Euro;Canada=Dollar;Australia=Dollar;Sweden=Krona;Poland=Zloty;Turkey=Lira;Thailand=Baht;Vietnam=Dong;Malaysia=Ringgit;Saudi Arabia=Riyal;Switzerland=Franc;Norway=Krone');
    var curPool = uniq(CUR.map(function (r) { return r[1]; }));
    T('geography', 6, 8, CUR.map(function (r) { var nm = /States|Kingdom/.test(r[0]) ? 'the ' + r[0] : r[0]; return ['What is the main currency of ' + nm + '?', r[1], 'The ' + r[1].toLowerCase() + ' is the main currency of ' + nm + '.']; }), curPool);
    var LM = kv('the Eiffel Tower=France;Big Ben=United Kingdom;the Statue of Liberty=United States;the Taj Mahal=India;the Great Wall=China;the Pyramids of Giza=Egypt;the Colosseum=Italy;the Leaning Tower of Pisa=Italy;the Sydney Opera House=Australia;Machu Picchu=Peru;Christ the Redeemer=Brazil;Mount Fuji=Japan;the CN Tower=Canada;the Acropolis=Greece;Petra=Jordan;Angkor Wat=Cambodia;Stonehenge=United Kingdom;the Golden Gate Bridge=United States;the Brandenburg Gate=Germany;Mount Kilimanjaro=Tanzania;the Burj Khalifa=United Arab Emirates;the Little Mermaid statue=Denmark;the Alhambra=Spain;the Sagrada Família=Spain;Red Square=Russia;Hagia Sophia=Turkey;Uluru=Australia;Table Mountain=South Africa;Chichén Itzá=Mexico;the Galápagos Islands=Ecuador;the Forbidden City=China;the Petronas Towers=Malaysia;Mount Rushmore=United States;the Grand Canyon=United States;Loch Ness=United Kingdom;the Great Barrier Reef=Australia;the Kremlin=Russia;the Blue Mosque=Turkey');
    var lmPool = ['France', 'United Kingdom', 'United States', 'India', 'China', 'Egypt', 'Italy', 'Australia', 'Peru', 'Brazil', 'Japan', 'Canada', 'Greece', 'Jordan', 'Cambodia', 'Germany', 'Tanzania', 'United Arab Emirates', 'Denmark', 'Spain', 'Russia', 'Turkey', 'South Africa', 'Mexico', 'Ecuador', 'Malaysia', 'Norway', 'Kenya', 'Argentina', 'Thailand'];
    var lmEasy = { 'the Eiffel Tower': 1, 'Big Ben': 1, 'the Statue of Liberty': 1, 'the Taj Mahal': 1, 'the Great Wall': 1, 'the Pyramids of Giza': 1, 'the Colosseum': 1, 'the Sydney Opera House': 1, 'Christ the Redeemer': 1, 'Mount Fuji': 1, 'the CN Tower': 1, 'the Leaning Tower of Pisa': 1, 'the Great Barrier Reef': 1, 'Machu Picchu': 1 };
    function lmRows(f) { return LM.filter(f).map(function (r) { return ['In which country is ' + r[0] + '?', r[1], cap(r[0]) + ' is in ' + r[1] + '.']; }); }
    T('geography', 2, 5, lmRows(function (r) { return lmEasy[r[0]]; }), lmPool);
    T('geography', 4, 8, lmRows(function () { return true; }), lmPool);
    var CT = kv('Sydney=Australia;Toronto=Canada;Mumbai=India;Rio de Janeiro=Brazil;Barcelona=Spain;Milan=Italy;Kyoto=Japan;Istanbul=Turkey;Shanghai=China;Venice=Italy;Munich=Germany;Marseille=France;New York City=United States;Alexandria=Egypt;Casablanca=Morocco;Lagos=Nigeria;Mombasa=Kenya;Florence=Italy;Seville=Spain;Osaka=Japan;Auckland=New Zealand;Cape Town=South Africa;Kolkata=India;Karachi=Pakistan;Dubai=United Arab Emirates;Vancouver=Canada;Lyon=France;Hamburg=Germany;Krakow=Poland;Cusco=Peru;São Paulo=Brazil;Chicago=United States;Los Angeles=United States;Melbourne=Australia;Chennai=India');
    var ctPool = lmPool.concat(['New Zealand', 'Morocco', 'Nigeria', 'Pakistan', 'Poland', 'Colombia']);
    T('geography', 4, 7, CT.map(function (r) { return ['In which country is the city of ' + r[0] + '?', r[1], r[0] + ' is a city in ' + r[1] + '.']; }), ctPool);
  });

  M(function () { /* US states */
    var deck = null;
    D.decks.forEach(function (d) { if (d.id === 'states') deck = d; });
    if (!deck) return;
    var ST = deck.cards.map(function (c) { var m = /^Capital of (.+)\?$/.exec(c[0]); return m ? [m[1], c[1]] : null; }).filter(Boolean);
    if (ST.length < 40) return;
    var caps = ST.map(function (r) { return r[1]; }), names = ST.map(function (r) { return r[0]; });
    var well = { California: 1, Texas: 1, Florida: 1, 'New York': 1, Alaska: 1, Hawaii: 1, Illinois: 1, Arizona: 1, Georgia: 1, Massachusetts: 1, Colorado: 1, Washington: 1, Pennsylvania: 1, Ohio: 1, Michigan: 1, Nevada: 1, Oregon: 1, Louisiana: 1, Virginia: 1, Utah: 1 };
    function qa(r) { return ['What is the capital of the state of ' + r[0] + '?', r[1], r[1] + ' is the capital of ' + r[0] + '.']; }
    function qb(r) { return [r[1] + ' is the capital of which US state?', r[0], r[1] + ' is the capital of ' + r[0] + '.']; }
    T('geography', 3, 8, ST.filter(function (r) { return well[r[0]]; }).map(qa), caps);
    T('geography', 4, 8, ST.filter(function (r) { return !well[r[0]]; }).map(qa), caps);
    T('geography', 5, 8, ST.map(qb), names);
    var AB = 'Alabama=AL;Alaska=AK;Arizona=AZ;Arkansas=AR;California=CA;Colorado=CO;Connecticut=CT;Delaware=DE;Florida=FL;Georgia=GA;Hawaii=HI;Idaho=ID;Illinois=IL;Indiana=IN;Iowa=IA;Kansas=KS;Kentucky=KY;Louisiana=LA;Maine=ME;Maryland=MD;Massachusetts=MA;Michigan=MI;Minnesota=MN;Mississippi=MS;Missouri=MO;Montana=MT;Nebraska=NE;Nevada=NV;New Hampshire=NH;New Jersey=NJ;New Mexico=NM;New York=NY;North Carolina=NC;North Dakota=ND;Ohio=OH;Oklahoma=OK;Oregon=OR;Pennsylvania=PA;Rhode Island=RI;South Carolina=SC;South Dakota=SD;Tennessee=TN;Texas=TX;Utah=UT;Vermont=VT;Virginia=VA;Washington=WA;West Virginia=WV;Wisconsin=WI;Wyoming=WY';
    var ab = kv(AB);
    T('geography', 5, 8, ab.map(function (r) { return ['What is the two-letter postal abbreviation for ' + r[0] + '?', r[1], r[1] + ' stands for ' + r[0] + '.']; }), ab.map(function (r) { return r[1]; }));
    var SL = kv('the Grand Canyon=Arizona;the Alamo=Texas;Mount Rushmore=South Dakota;the Golden Gate Bridge=California;the Space Needle=Washington;the Gateway Arch=Missouri;the Liberty Bell=Pennsylvania;Walt Disney World=Florida;Old Faithful geyser=Wyoming;Pearl Harbor=Hawaii;Denali=Alaska;the Hollywood sign=California;the Kennedy Space Center=Florida;the American side of Niagara Falls=New York;Plymouth Rock=Massachusetts;Mount Rainier=Washington;Independence Hall=Pennsylvania;Waikiki Beach=Hawaii');
    T('geography', 3, 7, SL.map(function (r) { return ['In which US state can you find ' + r[0] + '?', r[1], cap(r[0]) + ' is in ' + r[1] + '.']; }), names);
  });

  M(function () { /* animals, rivers, mountains, deserts */
    var AN = rows(
      'kangaroos|Australia (Oceania)\nkoalas|Australia (Oceania)\nplatypuses|Australia (Oceania)\nwombats|Australia (Oceania)\nTasmanian devils|Australia (Oceania)\nkiwi birds|Australia (Oceania)\n' +
      'emperor penguins|Antarctica\ngiraffes|Africa\ngorillas|Africa\nmeerkats|Africa\nokapis|Africa\nchimpanzees|Africa\nAfrican elephants|Africa\n' +
      'capybaras|South America\nanacondas|South America\ngiant pandas|Asia\nBengal tigers|Asia\norangutans|Asia\nsnow leopards|Asia\nAsian elephants|Asia\nbald eagles|North America');
    T('geography', 2, 5, AN.map(function (r) { return ['On which continent do wild ' + r[0] + ' live?', r[1], 'Wild ' + r[0] + ' live in ' + r[1] + '.']; }), CONT);
    var RV = kv('Nile=Africa;Amazon=South America;Mississippi=North America;Yangtze=Asia;Ganges=Asia;Danube=Europe;Thames=Europe;Murray=Australia (Oceania);Rhine=Europe;Volga=Europe;Missouri=North America;Colorado=North America;Indus=Asia;Mekong=Asia;Congo=Africa;Zambezi=Africa;Yamuna=Asia;Seine=Europe;Hudson=North America;Yellow=Asia;Orinoco=South America;Niger=Africa');
    T('geography', 4, 7, RV.map(function (r) { return ['On which continent does the ' + (r[0] === 'Yellow' ? 'Yellow River' : r[0] + ' River') + ' flow?', r[1], 'The ' + (r[0] === 'Yellow' ? 'Yellow River' : r[0] + ' River') + ' is in ' + r[1] + '.']; }), CONT6);
    var MT = kv('Mount Everest=Asia;Mount Kilimanjaro=Africa;Denali=North America;Aconcagua=South America;Mont Blanc=Europe;Mount Fuji=Asia;Mount Kosciuszko=Australia (Oceania);Vinson Massif=Antarctica;the Matterhorn=Europe;K2=Asia;Mount Rainier=North America;Mount Kenya=Africa;the Himalayas=Asia;the Andes=South America;the Alps=Europe;the Rocky Mountains=North America;the Atlas Mountains=Africa;the Appalachian Mountains=North America;the Great Dividing Range=Australia (Oceania);the Carpathian Mountains=Europe');
    T('geography', 4, 8, MT.map(function (r) { return ['On which continent ' + (/^the .*s$/.test(r[0]) ? 'are ' : 'is ') + r[0] + '?', r[1], cap(r[0]) + ' ' + (/^the .*s$/.test(r[0]) ? 'are' : 'is') + ' in ' + r[1] + '.']; }), CONT);
    var DS = kv('the Sahara Desert=Africa;the Gobi Desert=Asia;the Kalahari Desert=Africa;the Atacama Desert=South America;the Arabian Desert=Asia;the Thar Desert=Asia;the Mojave Desert=North America;the Namib Desert=Africa;the Great Victoria Desert=Australia (Oceania);the Sonoran Desert=North America;the Patagonian Desert=South America');
    T('geography', 4, 8, DS.map(function (r) { return ['On which continent is ' + r[0] + '?', r[1], cap(r[0]) + ' is in ' + r[1] + '.']; }), CONT6);
  });

  M(function () { /* landforms, directions, maps, weather, transport, community: very simple */
    T('geography', 1, 3, rows(
      'A very high landform that rises above the land around it is called a ...?|Mountain|A mountain is much higher than a hill.\n' +
      'A big body of salty water is called an ...?|Ocean|Oceans are huge and salty.\n' +
      'Land that has water all around it is called an ...?|Island|An island is surrounded by water.\n' +
      'A stream of water that flows across the land is called a ...?|River|Rivers flow toward the sea.\n' +
      'A large area of land covered with trees is called a ...?|Forest|A forest is full of trees.\n' +
      'A dry place with lots of sand and very little rain is a ...?|Desert|Deserts get very little rain.\n' +
      'A body of water with land all around it is called a ...?|Lake|A lake is surrounded by land.\n' +
      'A rounded piece of land that is lower than a mountain is a ...?|Hill|A hill is smaller than a mountain.\n' +
      'Flat land with very few hills is called a ...?|Plain|A plain is flat and good for farming.\n' +
      'A low area of land between hills or mountains is a ...?|Valley|A valley lies between higher land.\n' +
      'A landform with an opening where hot melted rock can erupt is a ...?|Volcano|Hot melted rock comes out of a volcano.\n' +
      'The sandy or pebbly edge of the sea is a ...?|Beach|You can play on a beach.\n' +
      'Water that falls over the edge of a cliff is a ...?|Waterfall|A waterfall drops from a high place.\n' +
      'A huge, slow-moving river of ice is a ...?|Glacier|Glaciers are made of ice and move very slowly.\n' +
      'A hot, rainy forest near the equator is a ...?|Rainforest|Rainforests are warm, wet and full of life.'),
      ['Mountain', 'Ocean', 'Island', 'River', 'Forest', 'Desert', 'Lake', 'Hill', 'Plain', 'Valley', 'Volcano', 'Beach', 'Waterfall', 'Glacier', 'Rainforest'], { volcano: 1, valley: 1, hill: 1 });
    T('geography', 3, 6, rows(
      'Land that has water on three sides is called a ...?|Peninsula|A peninsula sticks out into the sea.|Island,Lake,Valley\n' +
      'A deep, wide valley with steep rock sides is a ...?|Canyon|A river can carve a canyon over millions of years.|Plain,Island,Beach\n' +
      'A flat-topped hill with steep sides is a ...?|Mesa|A mesa is common in dry places like the southwestern United States.|Delta,Bay,Glacier\n' +
      'Land that forms where a river meets the sea is a ...?|Delta|A delta forms from sand and mud left by the river.|Canyon,Peninsula,Volcano\n' +
      'Part of the ocean that is partly surrounded by land is a ...?|Bay|A bay is a curve in the coast.|Plateau,Delta,Canyon\n' +
      'A high, flat area of land is a ...?|Plateau|A plateau is a flat area high above sea level.|Delta,Bay,Valley\n' +
      'A narrow strip of water that links two larger bodies of water is a ...?|Strait|A strait joins two seas or oceans.|Delta,Plateau,Peninsula'));
    H('geography', 1, 3, `
Which direction does the Sun rise from?|East|West|North|South|The Sun rises in the east.
Which direction is the Sun in when it sets?|West|East|North|South|The Sun sets in the west.
Which direction is the opposite of north?|South|East|West|Up|South is opposite to north.
Which direction is the opposite of east?|West|North|South|Down|West is opposite to east.
What tool helps us find directions?|A compass|A ruler|A clock|A scale|A compass needle points north.
What does a map help us do?|Find places|Cook food|Tell time|Hear music|Maps show us where places are.
What is a globe?|A model of the Earth|A kind of ball game|A map of one city|A type of lamp|A globe is a round model of our planet.
What shape is the Earth?|Round like a ball|Flat like a plate|Square like a box|Pointy like a cone|The Earth is shaped like a ball.
Which season is usually the hottest?|Summer|Winter|Autumn|Spring|Summer has the longest, warmest days.
Which season is usually the coldest?|Winter|Summer|Autumn|Spring|Winter is the coldest season.
Which season do many trees lose their red, orange and yellow leaves?|Autumn|Spring|Summer|Winter|Leaves change color and fall in autumn.
After the cold winter, which season brings new buds and flowers?|Spring|Autumn|Winter|Summer|Spring is when plants wake up and grow.
What do we call air that moves?|Wind|Rain|Snow|Fog|Moving air is wind.
What falls from clouds and makes the ground wet?|Rain|Sand|Leaves|Dust|Rain falls from clouds.
What do we wear to stay warm when it is snowing?|A warm coat|Swimming shorts|Sandals|A sun hat|A warm coat keeps us cozy in the cold.
What do we use to stay dry when it rains?|An umbrella|Sunglasses|A kite|Sandals|An umbrella keeps the rain off.
What kind of day has no clouds and a bright Sun?|A sunny day|A rainy day|A snowy day|A foggy day|Sun shines on a sunny day.
Which vehicle travels on water?|A boat|A train|A bus|A bicycle|Boats float and travel on water.
Which vehicle flies in the sky?|An airplane|A bus|A boat|A train|Airplanes have wings and fly.
Which vehicle runs on rails?|A train|A boat|A car|An airplane|Trains run on tracks called rails.
Which vehicle can travel into space?|A rocket|A bus|A boat|A bicycle|Rockets carry astronauts into space.
Which vehicle has two wheels and pedals?|A bicycle|A bus|A truck|A train|You pedal a bicycle to make it go.
Which vehicle carries children to school?|A school bus|A boat|A rocket|A submarine|A school bus is used to take students to school.
Which vehicle can travel under the sea?|A submarine|A bus|A bicycle|A helicopter|A submarine goes underwater.
Which vehicle has big blades on top that spin?|A helicopter|A bicycle|A boat|A tractor|A helicopter's blades lift it into the air.
Where do we borrow books to read?|A library|A bakery|A farm|A fire station|A library lends books.
Where do we go to see a doctor when we are sick?|A hospital|A library|A bakery|A park|Doctors and nurses work in a hospital.
Where do firefighters work?|A fire station|A library|A bakery|A school|Firefighters work from a fire station.
Where do we go to learn with a teacher?|A school|A farm|A bakery|A fire station|Teachers and students are at school.
Where do we buy fresh bread and cakes?|A bakery|A library|A hospital|A post office|A bakery sells bread and cakes.
Where do farmers grow crops and keep animals?|A farm|A library|A hospital|A bank|Farmers work on farms.
Where do we send letters and parcels?|A post office|A bakery|A farm|A park|The post office sends mail.
Where can we see many kinds of animals?|A zoo|A library|A bakery|A bank|Zoos take care of many kinds of animals.
Where do airplanes take off and land?|An airport|A library|A bakery|A farm|Airplanes use runways at an airport.
Where do police officers work?|A police station|A bakery|A library|A farm|Police officers work from a police station.
Where can we go to swim?|A swimming pool|A library|A bakery|A bank|A swimming pool is for swimming.
Where can we see old objects and paintings?|A museum|A bakery|A farm|A fire station|Museums keep and show special things.
Where do trains stop so people can get on and off?|A train station|A library|A farm|A bakery|People wait for trains at a station.
Where can we play on swings and slides?|A playground|A bank|A hospital|A bakery|Playgrounds have swings and slides.
`);
    H('geography', 2, 5, `
What is the imaginary line around the middle of the Earth called?|The equator|The Prime Meridian|The Tropic of Cancer|The Arctic Circle|The equator splits Earth into the Northern and Southern Hemispheres.
Which is the largest ocean?|Pacific Ocean|Atlantic Ocean|Indian Ocean|Arctic Ocean|The Pacific Ocean is the biggest and deepest ocean.
Which is the smallest ocean?|Arctic Ocean|Pacific Ocean|Indian Ocean|Atlantic Ocean|The Arctic Ocean is the smallest ocean.
Which continent is the largest?|Asia|Africa|Europe|Australia|Asia is the largest continent.
Which continent is the smallest?|Australia|Europe|Antarctica|South America|Australia is the smallest continent.
Which ocean lies between North America and Europe?|Atlantic Ocean|Pacific Ocean|Indian Ocean|Arctic Ocean|The Atlantic Ocean lies between them.
Are places near the equator usually hotter or colder than places near the poles?|Hotter|Colder|The same|Much windier|The Sun shines more directly near the equator.
What does a map key (legend) show?|What the symbols on the map mean|How tall the mountains are|What time it is|Who made the map|A key explains the symbols used on a map.
What is the compass rose on a map?|A symbol that shows directions|A kind of flower|A scale of miles|A list of cities|The compass rose shows north, south, east and west.
What does a map scale tell us?|How map distances match real distances|The temperature|The names of rivers|The time of day|A scale helps us measure real distances on a map.
Which direction is between north and east?|Northeast|Southwest|Northwest|Southeast|Northeast sits halfway between north and east.
Which direction is between south and west?|Southwest|Northeast|Southeast|Northwest|Southwest sits halfway between south and west.
If you face north, which direction is on your right?|East|West|South|North|East is on your right when you face north.
If you face north, which direction is on your left?|West|East|South|North|West is on your left when you face north.
What is a capital city?|The city where a country's government meets|The biggest shop in town|The oldest house in a city|The city's airport|A capital is the center of government.
What is a continent?|A very large area of land|A type of ocean|A small town|A kind of river|There are seven continents on Earth.
What do we call a line that separates one country from another?|A border|A river|A coast|A hill|A border marks where one country ends and another begins.
What is the capital city of the United States?|Washington, D.C.|New York City|Los Angeles|Chicago|The president works in Washington, D.C.
How many states are in the United States?|50|48|52|45|There are fifty states.
Which country is directly north of the United States?|Canada|Mexico|Brazil|Cuba|Canada is the United States' northern neighbor.
Which country is directly south of the United States?|Mexico|Canada|Brazil|Cuba|Mexico shares the southern border of the United States.
`);
    H('geography', 3, 8, `
Which of these is the tallest mountain above sea level?|Mount Everest|Mount Kilimanjaro|Mont Blanc|Mount Fuji|Mount Everest is the highest mountain above sea level.
What is the largest hot desert in the world?|The Sahara|The Gobi|The Kalahari|The Mojave|The Sahara in Africa is the largest hot desert.
Which river flows through Egypt?|The Nile|The Amazon|The Mississippi|The Danube|The Nile runs through Egypt to the Mediterranean Sea.
Which European country is shaped like a boot?|Italy|Spain|France|Greece|Italy's outline looks like a boot.
Which US state is made up of islands?|Hawaii|Alaska|Florida|Maine|Hawaii is a chain of islands in the Pacific Ocean.
Which ocean is on the east coast of the United States?|Atlantic Ocean|Pacific Ocean|Indian Ocean|Arctic Ocean|The Atlantic Ocean is on the east coast.
Which ocean is on the west coast of the United States?|Pacific Ocean|Atlantic Ocean|Indian Ocean|Arctic Ocean|The Pacific Ocean is on the west coast.
Which US state is the biggest by area?|Alaska|Texas|California|Montana|Alaska is more than twice the size of Texas.
Which sea lies between Europe and Africa?|Mediterranean Sea|Red Sea|Black Sea|Caribbean Sea|The Mediterranean Sea lies between southern Europe and northern Africa.
Which country is also a continent?|Australia|Greenland|Iceland|Japan|Australia is both a country and a continent.
`);
    H('geography', 4, 8, `
Which is the smallest US state by area?|Rhode Island|Delaware|Connecticut|Hawaii|Rhode Island is the smallest state.
Which two US states are not connected to the other 48?|Alaska and Hawaii|Texas and Florida|Maine and Oregon|Alaska and Texas|Alaska and Hawaii are not part of the contiguous United States.
Which of these is one of the Great Lakes?|Lake Erie|Lake Victoria|Lake Baikal|Lake Titicaca|Erie is one of the five Great Lakes.
Which of these is a Great Lake?|Lake Superior|Lake Victoria|Lake Tanganyika|Lake Chad|Superior is the largest of the Great Lakes.
Which mountains run along the western side of North America?|Rocky Mountains|Appalachian Mountains|Alps|Andes|The Rockies stretch from Canada to New Mexico.
Which mountains lie in the eastern United States?|Appalachian Mountains|Rocky Mountains|Alps|Himalayas|The Appalachians are in the east.
Which rainforest is the largest in the world?|The Amazon|The Congo|The Daintree|The Sundarbans|The Amazon rainforest covers much of northern South America.
Which is the largest country in the world by area?|Russia|Canada|China|United States|Russia is the largest country by area.
Which continent has no countries?|Antarctica|Australia|Europe|Africa|Antarctica has no countries and no permanent population.
Which river flows through London?|The Thames|The Seine|The Danube|The Rhine|The River Thames flows through London.
Which river flows through Paris?|The Seine|The Thames|The Rhine|The Danube|The Seine flows through Paris.
What is a natural resource?|Something from nature that people use|Anything made in a factory|A kind of building|A type of money|Water, wood and coal are natural resources.
What is the main difference between weather and climate?|Weather is short-term; climate is the long-term pattern|They are exactly the same|Weather happens only in winter|Climate happens only in deserts|Weather changes daily; climate is the usual weather over many years.
`);
    H('geography', 5, 8, `
Which is the smallest country in the world?|Vatican City|Monaco|Malta|Liechtenstein|Vatican City is the smallest country by area.
Which is the largest island in the world?|Greenland|Madagascar|Borneo|Iceland|Greenland is the largest island (Australia counts as a continent).
Which canal links the Atlantic and Pacific Oceans?|Panama Canal|Suez Canal|Erie Canal|Kiel Canal|The Panama Canal lets ships cross between the two oceans.
Which continent has the most countries?|Africa|Asia|Europe|South America|Africa has more countries than any other continent.
Which imaginary lines measure distance north and south of the equator?|Latitude|Longitude|Altitude|Elevation|Lines of latitude run east to west and measure north and south.
Which imaginary lines measure distance east and west of the Prime Meridian?|Longitude|Latitude|Altitude|Elevation|Lines of longitude run from pole to pole.
What is the latitude of the equator?|0 degrees|90 degrees|23.5 degrees|180 degrees|The equator is at 0 degrees latitude.
What is found at 90 degrees north latitude?|The North Pole|The equator|The Tropic of Cancer|The Prime Meridian|The North Pole is the northernmost point on Earth.
Which biome has very cold, treeless land with frozen ground?|Tundra|Desert|Rainforest|Savanna|Tundra has permanently frozen soil called permafrost.
Which biome is hot and rainy all year, with very tall trees?|Tropical rainforest|Tundra|Desert|Taiga|Tropical rainforests are warm and wet all year.
Which biome is a grassland with scattered trees and wet and dry seasons?|Savanna|Tundra|Taiga|Rainforest|The African savanna is a famous example.
Which biome is a huge forest of cone-bearing evergreen trees in cold northern lands?|Taiga|Savanna|Desert|Rainforest|The taiga (boreal forest) stretches across northern Canada, Europe and Asia.
Where does a river begin?|Its source|Its mouth|Its delta|Its coast|A river starts at its source.
What do we call the place where a river meets the sea?|Its mouth|Its source|Its tributary|Its meander|A river ends at its mouth.
What is a smaller river that flows into a larger river called?|A tributary|A delta|A source|A lagoon|A tributary joins a bigger river.
What is erosion?|Wearing away and moving of rock and soil by wind or water|The melting of snow|The growth of plants|A type of earthquake|Erosion slowly changes the shape of the land.
What do we call goods that a country sells to other countries?|Exports|Imports|Taxes|Loans|Exports leave a country to be sold elsewhere.
What do we call goods that a country buys from other countries?|Imports|Exports|Taxes|Loans|Imports come into a country from elsewhere.
What is population density?|How many people live in each area of land|The total number of cities|The height of mountains|A type of climate|Density compares the number of people with the size of the area.
Which of these is a renewable resource?|Wind|Coal|Oil|Natural gas|Wind will not run out.
`);
    H('geography', 6, 8, `
Which line of latitude is at about 23.5 degrees north of the equator?|The Tropic of Cancer|The Tropic of Capricorn|The Arctic Circle|The Prime Meridian|The Tropic of Cancer marks the northern edge of the tropics.
Which line of latitude is at about 23.5 degrees south of the equator?|The Tropic of Capricorn|The Tropic of Cancer|The Antarctic Circle|The Prime Meridian|The Tropic of Capricorn marks the southern edge of the tropics.
The Prime Meridian passes through which place near London?|Greenwich|Oxford|Cambridge|Windsor|The Prime Meridian (0 degrees longitude) runs through Greenwich.
The International Date Line follows roughly which line of longitude?|180 degrees|0 degrees|90 degrees east|90 degrees west|The date changes as you cross near 180 degrees longitude.
Where do most of the world's earthquakes and volcanoes happen around the Pacific Ocean?|The Ring of Fire|The Bermuda Triangle|The Tropic of Cancer|The Great Rift|The Ring of Fire circles the Pacific Ocean.
What do we call the huge slabs of Earth's crust that slowly move?|Tectonic plates|Glaciers|Deltas|Currents|Plates move a few centimeters each year.
Which is the world's longest mountain range on land?|The Andes|The Himalayas|The Rockies|The Alps|The Andes run along the west of South America.
What is the deepest known part of the world's oceans?|The Mariana Trench|The Java Trench|The Peru-Chile Trench|The Puerto Rico Trench|The Mariana Trench in the Pacific Ocean is the deepest.
Which Great Lake lies entirely inside the United States?|Lake Michigan|Lake Superior|Lake Erie|Lake Ontario|Lake Michigan is the only Great Lake completely in the United States.
Which lake is the deepest in the world?|Lake Baikal|Lake Superior|Lake Victoria|Lake Tanganyika|Lake Baikal in Russia is the deepest lake.
Which waterfall is the tallest in the world?|Angel Falls|Niagara Falls|Victoria Falls|Iguazu Falls|Angel Falls in Venezuela is the tallest waterfall.
Which mountains are the traditional dividing line between Europe and Asia in Russia?|The Ural Mountains|The Alps|The Andes|The Rockies|The Urals mark the traditional border.
Which canal links the Mediterranean Sea and the Red Sea?|Suez Canal|Panama Canal|Erie Canal|Kiel Canal|The Suez Canal in Egypt shortens the sea route between Europe and Asia.
What is a delta?|Land formed where a river leaves sediment at its mouth|A very high mountain|A kind of desert|A deep ocean trench|Deltas are made of sand and mud left by rivers.
What is an archipelago?|A group of islands|A type of desert|A large lake|A river system|Japan and Indonesia are archipelagos.
What is a monsoon?|A seasonal wind that brings heavy rain|A kind of desert|A mountain|A volcano|Monsoons bring a rainy season to parts of Asia.
Which climate zone is found near the equator?|Tropical|Polar|Temperate|Arctic|Tropical zones are warm all year.
An area that gets very little rain, under about 250 millimeters a year, is usually a ...?|Desert|Rainforest|Wetland|Temperate forest|Deserts get very little rain.
`);
  });

  /* =====================================================================
     ENGLISH
     ===================================================================== */
  var LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  M(function () { /* rhymes */
    var FAM = {
      at: 'cat,hat,bat,mat,rat,sat,fat,pat', an: 'can,fan,man,pan,ran,van,tan', ig: 'big,dig,pig,wig,fig,jig', op: 'hop,mop,top,pop,stop,shop', ot: 'hot,pot,dot,not,cot,lot,got',
      un: 'sun,run,fun,bun,spun', ug: 'bug,hug,mug,rug,jug,dug,tug', ed: 'bed,red,led,fed,wed,shed', ell: 'bell,well,fell,sell,tell,shell,yell', ake: 'cake,lake,make,take,bake,snake,shake',
      ing: 'ring,sing,king,wing,swing,spring,string', ay: 'day,play,say,way,stay,gray,hay,may,tray', ight: 'light,night,right,might,fight,bright,tight,sight', ock: 'clock,rock,sock,lock,block,dock',
      ain: 'rain,train,pain,main,brain,chain,plain', ook: 'book,look,cook,hook,took,shook', oat: 'boat,coat,goat,float,throat', eep: 'sleep,deep,keep,jeep,sheep,beep,peep', ice: 'rice,mice,nice,ice,twice,slice',
      ound: 'sound,round,found,ground,pound,hound', all: 'ball,call,fall,wall,tall,small'
    };
    var keys = Object.keys(FAM), all = [];
    keys.forEach(function (k) { FAM[k] = FAM[k].split(','); all = all.concat(FAM[k]); });
    var rs = [];
    keys.forEach(function (k) {
      FAM[k].forEach(function (w) {
        var others = FAM[k].filter(function (x) { return x !== w; }), a = others[Math.floor(rnd() * others.length)];
        var wr = all.filter(function (x) { return FAM[k].indexOf(x) < 0; });
        rs.push(['Which word rhymes with \'' + w + '\'?', a, cap(w) + ' and ' + a + ' both end with -' + k + '.', shuf(wr).slice(0, 3).join(',')]);
      });
    });
    T('english', 1, 3, rs);
  });

  M(function () { /* alphabet */
    var rs = [], i;
    function near(i, a) { var p = []; for (var j = i - 2; j <= i + 4; j++) if (j >= 0 && j < 26 && LET[j] !== a) p.push(LET[j]); return p; }
    for (i = 0; i < 25; i++) rs.push(['Which letter comes right after ' + LET[i] + ' in the alphabet?', LET[i + 1], LET[i + 1] + ' comes right after ' + LET[i] + '.', shuf(near(i + 1, LET[i + 1])).slice(0, 3).join(',')]);
    for (i = 1; i < 26; i++) rs.push(['Which letter comes right before ' + LET[i] + ' in the alphabet?', LET[i - 1], LET[i - 1] + ' comes right before ' + LET[i] + '.', shuf(near(i - 1, LET[i - 1])).slice(0, 3).join(',')]);
    for (i = 1; i < 25; i++) rs.push(['Which letter comes between ' + LET[i - 1] + ' and ' + LET[i + 1] + '?', LET[i], LET[i] + ' sits between ' + LET[i - 1] + ' and ' + LET[i + 1] + '.', shuf(near(i, LET[i])).slice(0, 3).join(',')]);
    T('english', 1, 2, rs);
    var low = LET.map(function (l) { return l.toLowerCase(); });
    T('english', 1, 2, LET.map(function (l) { return ['Which small letter goes with the capital letter ' + l + '?', l.toLowerCase(), l + ' is the capital and ' + l.toLowerCase() + ' is the small letter.']; }), low);
    T('english', 1, 2, LET.map(function (l) { return ['Which capital letter goes with the small letter ' + l.toLowerCase() + '?', l, l.toLowerCase() + ' is the small letter and ' + l + ' is the capital.']; }), LET);
  });

  M(function () { /* beginning sounds */
    var G = { b: 'ball,bat,bed,boat', c: 'cat,cup,cow,cake', d: 'dog,duck,door,doll', f: 'fish,fan,frog,fork', g: 'goat,girl,gift,goose', h: 'hat,horse,hand,house', j: 'jar,jam,jet,jump', l: 'lamp,leaf,lion,log', m: 'moon,mouse,milk,map', n: 'net,nose,nest,nut', p: 'pig,pen,pan,pie', r: 'rain,rabbit,ring,rose', s: 'sun,sock,seven,star', t: 'tree,tent,toy,tiger', w: 'web,wolf,wind,worm', v: 'van,vase,vest,violin', z: 'zoo,zip,zebra,zero' };
    var keys = Object.keys(G), all = [], rs = [], rs2 = [];
    keys.forEach(function (k) { G[k] = G[k].split(','); all = all.concat(G[k]); });
    keys.forEach(function (k) {
      G[k].forEach(function (w, i) {
        var a = G[k][(i + 1 + Math.floor(rnd() * (G[k].length - 1))) % G[k].length];
        if (a === w) a = G[k][(i + 1) % G[k].length];
        rs.push(['Which word begins with the same sound as \'' + w + '\'?', a, w + ' and ' + a + ' both begin with the letter ' + k.toUpperCase() + '.', shuf(all.filter(function (x) { return G[k].indexOf(x) < 0; })).slice(0, 3).join(',')]);
        rs2.push(['What letter does the word \'' + w + '\' begin with?', k.toUpperCase(), 'The word ' + w + ' begins with the letter ' + k.toUpperCase() + '.', shuf(keys.filter(function (x) { return x !== k; })).slice(0, 3).map(function (x) { return x.toUpperCase(); }).join(',')]);
      });
    });
    T('english', 1, 2, rs); T('english', 1, 2, rs2);
  });

  M(function () { /* syllables */
    var W = 'cat;dog;sun;frog;milk;tree;book;fish;jump;hand;chair;cloud;ap-ple;ti-ger;hap-py;wa-ter;pen-cil;gar-den;mon-key;win-dow;rab-bit;pil-low;ta-ble;flow-er;sum-mer;doc-tor;bas-ket;pic-ture;ba-by;ba-na-na;el-e-phant;com-pu-ter;um-brel-la;but-ter-fly;to-ma-to;di-no-saur;po-ta-to;al-pha-bet;hos-pi-tal;beau-ti-ful;an-i-mal;spa-ghet-ti;re-mem-ber;kan-ga-roo;oc-to-pus;croc-o-dile;pine-ap-ple;yes-ter-day;cat-er-pil-lar;wa-ter-mel-on;hel-i-cop-ter;al-li-ga-tor;cal-cu-la-tor;in-vis-i-ble;re-frig-er-a-tor;un-be-liev-a-ble;im-ag-i-na-tion;u-ni-ver-si-ty;mul-ti-pli-ca-tion;in-for-ma-tion'.split(';');
    var rs = [];
    W.forEach(function (h) {
      var n = h.split('-').length, w = h.replace(/-/g, ''), c = [n - 1, n + 1, n + 2, n - 2].filter(function (x) { return x >= 1; });
      var wr = c.slice(0, 3).map(String);
      rs.push([n, ['How many syllables (beats) are in the word \'' + w + '\'?', String(n), w + ' is said as ' + h.replace(/-/g, ' - ') + ', so it has ' + n + ' syllable' + (n > 1 ? 's' : '') + '.', wr.join(',')]]);
    });
    T('english', 1, 3, rs.filter(function (r) { return r[0] <= 3; }).map(function (r) { return r[1]; }));
    T('english', 3, 5, rs.filter(function (r) { return r[0] >= 3; }).map(function (r) { return r[1]; }));
  });

  M(function () { /* days and months */
    var D7 = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    var M12 = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    function seq(L, noun, wrap) {
      var rs = [], n = L.length, i;
      for (i = 0; i < n - 1; i++) rs.push(['Which ' + noun + ' comes right after ' + L[i] + '?', L[i + 1], L[i + 1] + ' comes right after ' + L[i] + '.']);
      for (i = 1; i < n; i++) rs.push(['Which ' + noun + ' comes right before ' + L[i] + '?', L[i - 1], L[i - 1] + ' comes right before ' + L[i] + '.']);
      for (i = 1; i < n - 1; i++) rs.push(['Which ' + noun + ' comes between ' + L[i - 1] + ' and ' + L[i + 1] + '?', L[i], L[i] + ' comes between ' + L[i - 1] + ' and ' + L[i + 1] + '.']);
      return rs;
    }
    T('english', 1, 3, seq(D7, 'day', 0), D7);
    T('english', 1, 3, seq(M12, 'month', 0), M12);
    H('english', 1, 3, `
How many days are in a week?|7|5|6|10|There are seven days in a week.
How many months are in a year?|12|10|11|13|There are twelve months in a year.
Which is the first month of the year?|January|December|March|June|The year starts with January.
Which is the last month of the year?|December|January|November|August|The year ends with December.
Which day comes right after Sunday?|Monday|Saturday|Friday|Tuesday|A new week starts with Monday.
Which month comes right after December?|January|November|February|October|After December a new year starts with January.
Which two days make up the weekend?|Saturday and Sunday|Monday and Tuesday|Friday and Monday|Wednesday and Thursday|The weekend is Saturday and Sunday.
`);
  });

  M(function () { /* opposites */
    function parse(s) { return s.split(';').map(function (x) { var p = x.split(':'), a = p[0].split('='); return [a[0], a[1], p[1] || a[1]]; }); }
    function mk(list) {
      var tagAns = {};
      list.forEach(function (r) { (tagAns[r[2]] = tagAns[r[2]] || []).push(r[1].toLowerCase()); });
      var pool = list.map(function (r) { return r[1]; });
      return list.map(function (r) {
        var ex = {}; (tagAns[r[2]] || []).forEach(function (x) { ex[x] = 1; });
        var w = dis(r[1], pool, ex);
        return ['What is the opposite of \'' + r[0] + '\'?', r[1], '\'' + cap(r[0]) + '\' and \'' + r[1] + '\' are opposites.', w ? w.join(',') : null];
      });
    }
    var easy = parse('hot=cold:T;up=down:P;big=small:S;fast=slow:M;day=night;in=out:P;open=shut;full=empty;happy=sad;tall=short:S;hard=soft;wet=dry;yes=no;push=pull;left=right:P;front=back:P;early=late:M;clean=dirty;loud=quiet;come=go;laugh=cry;sit=stand;win=lose;buy=sell;give=take;boy=girl;inside=outside:P;above=below:P;near=far:P;thick=thin:S;strong=weak;awake=asleep;always=never;sunrise=sunset:M;summer=winter:M;first=last:M;begin=end:M;young=old');
    var mid = parse('brave=cowardly;generous=selfish;ancient=modern;expand=contract:U;increase=decrease:U;ascend=descend:U;victory=defeat:V;success=failure:V;accept=refuse:R;allow=forbid:R;arrive=depart;include=exclude;borrow=lend;remember=forget;polite=rude;honest=dishonest;possible=impossible;visible=invisible;different=same;innocent=guilty;friend=enemy;peace=war;pleasant=unpleasant;careful=careless;major=minor;rural=urban;natural=artificial;permanent=temporary;simple=complex;positive=negative;separate=combine;attack=defend;common=rare;empty=full;noisy=silent');
    var hard = parse('transparent=opaque;temporary=permanent;optimistic=pessimistic;abundant=scarce;vague=precise;conceal=reveal;hostile=friendly;humble=arrogant;verbose=concise;maximum=minimum;inferior=superior;voluntary=compulsory;advantage=disadvantage;ignorance=knowledge;fragile=sturdy;diligent=lazy;frugal=wasteful;sincere=insincere;reluctant=eager;brief=lengthy;discourage=encourage;prohibit=permit;rigid=flexible;tolerant=intolerant;mortal=immortal;ancient=modern;expand=contract:U;increase=decrease:U;victory=defeat:V');
    T('english', 1, 4, mk(easy)); T('english', 3, 6, mk(mid)); T('english', 6, 8, mk(hard));
  });

  M(function () { /* synonym clusters: level 0 easy, level 1 medium, level 2 hard; clusters never overlap in meaning */
    var CL = [
      'big,large,huge;enormous,gigantic,massive;colossal,immense', 'small,little,tiny;minute,miniature;diminutive', 'happy,glad,cheerful;joyful,delighted;elated,jubilant', 'sad,unhappy;gloomy,miserable;sorrowful,melancholy',
      'fast,quick;rapid,swift;speedy', 'begin,start;commence;initiate', 'pretty,lovely;beautiful,attractive;gorgeous,stunning', 'smart,clever;intelligent;brilliant,ingenious', 'tired,sleepy;weary,drowsy;exhausted,fatigued',
      'cold,chilly;freezing,icy;frigid', 'scared,afraid;frightened,fearful;terrified', 'angry,mad;furious,irate;enraged', 'jump,leap;bound,vault', 'shout,yell;holler,bellow', 'walk,stroll;amble,saunter',
      'nice,kind;friendly,pleasant;amiable,benevolent', 'mistake,error;blunder,slip', 'tidy,neat;orderly,organized;immaculate,spotless', 'brave,bold;courageous,fearless;valiant,intrepid', 'calm,peaceful;tranquil,serene;placid',
      'difficult,hard;tough,challenging;arduous,strenuous', 'easy,simple;effortless,straightforward', 'wet,damp;soaked,drenched;saturated,sodden', 'old,aged;ancient,antique;archaic', 'strange,odd;peculiar,unusual;bizarre,eccentric',
      'famous,well-known;renowned,celebrated;illustrious,eminent', 'help,aid;assist,support', 'choose,pick;select', 'buy,purchase;acquire', 'end,finish;conclude,complete;terminate', 'show,display;exhibit,reveal;demonstrate',
      'idea,notion;concept', 'rich,wealthy;prosperous,affluent;opulent', 'rude,impolite;discourteous,insolent', 'polite,courteous;respectful,civil;gracious', 'delicious,tasty;scrumptious,appetizing',
      'sure,certain;confident,positive;convinced', 'plentiful,abundant;ample,copious', 'scarce,rare;sparse,meager', 'obvious,clear;evident,apparent;conspicuous', 'essential,necessary;vital,crucial;indispensable',
      'fragile,delicate;breakable,flimsy;frail', 'generous,giving;charitable,unselfish', 'frugal,thrifty;economical,sparing', 'eager,keen;enthusiastic,avid;zealous,ardent', 'reluctant,unwilling;hesitant,loath',
      'diligent,hardworking;industrious,conscientious', 'honest,truthful;sincere,genuine;candid', 'stubborn,obstinate;headstrong', 'ridiculous,silly;absurd,foolish;preposterous', 'journey,trip;voyage,expedition',
      'home,house;residence,dwelling', 'friend,pal;companion,buddy;ally,comrade', 'child,kid;youngster,youth;juvenile', 'talk,speak;chat,converse', 'ask,question;inquire,query', 'make,build;create,construct;manufacture',
      'think,ponder;consider,reflect;contemplate', 'cry,weep;sob,wail', 'laugh,giggle;chuckle,chortle', 'run,sprint;dash,race', 'throw,toss;hurl,fling', 'grab,seize;snatch', 'fix,repair;mend,restore;renovate',
      'tell,inform;notify,announce', 'trouble,problem;difficulty,hardship;dilemma'
    ].map(function (c) { var out = []; c.split(';').forEach(function (lv, i) { lv.split(',').forEach(function (w) { out.push({ w: w, l: i }); }); }); return out; });
    var rs = { 0: [], 1: [], 2: [] };
    var byLevel = { 0: [], 1: [], 2: [] };
    CL.forEach(function (c, ci) { c.forEach(function (m) { byLevel[m.l].push({ w: m.w, c: ci }); }); });
    CL.forEach(function (c, ci) {
      c.forEach(function (p) {
        var same = c.filter(function (m) { return m.w !== p.w && m.l === p.l; }), any = c.filter(function (m) { return m.w !== p.w; });
        var cand = same.length ? same : any;
        if (!cand.length) return;
        var a = cand[Math.floor(rnd() * cand.length)], lv = Math.max(p.l, a.l);
        var pool = byLevel[lv].filter(function (x) { return x.c !== ci; }).map(function (x) { return x.w; });
        if (pool.length < 3) pool = byLevel[1].concat(byLevel[0]).filter(function (x) { return x.c !== ci; }).map(function (x) { return x.w; });
        var w = dis(a.w, pool);
        if (!w) return;
        rs[lv].push(['Which word means almost the same as \'' + p.w + '\'?', a.w, '\'' + cap(p.w) + '\' and \'' + a.w + '\' mean almost the same thing.', w.join(',')]);
      });
    });
    T('english', 1, 5, rs[0].filter(function (r, i) { return i % 1 === 0; })); T('english', 4, 7, rs[1]); T('english', 6, 8, rs[2]);
  });

  M(function () { /* plurals */
    function pl(w) {
      if (/(s|x|z|ch|sh)$/.test(w)) return w + 'es';
      if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + 'ies';
      return w + 's';
    }
    function bad(w, right) { // plausible wrong plurals
      var c = [w + 's', w + 'es', w + 'ies', w.replace(/y$/, 'ies'), w.replace(/f$/, 'ves'), w + 'en', w + '\'s'];
      var o = [], i; for (i = 0; i < c.length; i++) if (c[i] !== right && o.indexOf(c[i]) < 0) o.push(c[i]);
      return o;
    }
    var reg = 'cat dog book tree hat ball cup bed pen bird frog star door chair apple horse flower house table pencil rabbit window'.split(' ');
    var es = 'box bus dish fox glass watch church brush wish dress bench class kiss lunch peach sandwich'.split(' ');
    var ies = 'baby puppy story city lady fly party berry penny family country body candy'.split(' ');
    var ves = 'leaf wolf knife shelf loaf life wife calf half thief'.split(' ');
    var VES = { leaf: 'leaves', wolf: 'wolves', knife: 'knives', shelf: 'shelves', loaf: 'loaves', life: 'lives', wife: 'wives', calf: 'calves', half: 'halves', thief: 'thieves' };
    var irr = [['child', 'children', 'childs,childes,childrens'], ['man', 'men', 'mans,manes,mens'], ['woman', 'women', 'womans,womanes,womens'], ['foot', 'feet', 'foots,feets,footes'], ['tooth', 'teeth', 'tooths,teeths,toothes'], ['mouse', 'mice', 'mouses,mices,meese'], ['goose', 'geese', 'gooses,gees,geeses'], ['person', 'people', 'persons,peoples,persones'], ['ox', 'oxen', 'oxes,oxens,oxn']];
    var rs = [];
    reg.concat(es, ies).forEach(function (w) { var r = pl(w); rs.push(['What is the plural of \'' + w + '\' (more than one)?', r, 'More than one ' + w + ' is ' + r + '.', bad(w, r).slice(0, 3).join(',')]); });
    T('english', 1, 3, rs.filter(function (r, i) { return i < reg.length + es.length + ies.length; }));
    var rs2 = [];
    ves.forEach(function (w) { rs2.push(['What is the plural of \'' + w + '\'?', VES[w], 'Words ending in f or fe often change to -ves: ' + w + ' becomes ' + VES[w] + '.', [w + 's', w + 'es', w.replace(/fe?$/, 'ies')].join(',')]); });
    irr.forEach(function (r) { rs2.push(['What is the plural of \'' + r[0] + '\'?', r[1], '\'' + cap(r[0]) + '\' is an irregular noun; its plural is \'' + r[1] + '\'.', r[2]]); });
    T('english', 2, 5, rs2);
    T('english', 4, 6, [['What is the plural of \'potato\'?', 'potatoes', 'Potato adds -es.', 'potatos,potatoies,potatoss'], ['What is the plural of \'tomato\'?', 'tomatoes', 'Tomato adds -es.', 'tomatos,tomatoies,tomatoss'], ['What is the plural of \'piano\'?', 'pianos', 'Piano just adds -s.', 'pianoes,pianoos,pianoss'], ['What is the plural of \'photo\'?', 'photos', 'Photo just adds -s.', 'photoes,photoos,photoss'], ['What is the plural of \'sheep\'?', 'sheep', 'Sheep stays the same in the plural.', 'sheeps,sheepes,sheepen'], ['What is the plural of \'deer\'?', 'deer', 'Deer stays the same in the plural.', 'deers,deeres,deeren'], ['What is the plural of \'fish\' when you mean several of the same kind?', 'fish', 'Fish is often the same in the plural.', 'fishes,fishs,fishen'], ['What is the plural of \'cactus\'?', 'cacti', 'Cactus comes from Latin and its usual plural is cacti.', 'cactuses,cactis,cactus\'s'], ['What is the plural of \'analysis\'?', 'analyses', 'Analysis changes to analyses.', 'analysises,analysis,analysi'], ['What is the plural of \'phenomenon\'?', 'phenomena', 'Phenomenon comes from Greek; the plural is phenomena.', 'phenomenons,phenomenas,phenomenia'], ['What is the plural of \'bacterium\'?', 'bacteria', 'Bacterium changes to bacteria.', 'bacteriums,bacterias,bacteriae'], ['What is the plural of \'crisis\'?', 'crises', 'Crisis changes to crises.', 'crisises,crisis,crisi']]);
  });

  M(function () { /* past tense */
    var irr = 'go:went:goed,gone,goes;eat:ate:eated,eaten,eats;run:ran:runned,runed,running;see:saw:seed,seen,sawed;swim:swam:swimmed,swum,swimed;write:wrote:writed,written,writ;sing:sang:singed,sung,singd;drink:drank:drinked,drunk,drinken;give:gave:gived,given,gaved;take:took:taked,taken,tooked;make:made:maked,maden,mades;come:came:comed,comen,camed;fly:flew:flied,flown,flewed;bring:brought:bringed,broughted,brang;buy:bought:buyed,boughten,buught;catch:caught:catched,cought,caughted;think:thought:thinked,thaught,thoughted;begin:began:beginned,begun,begined;break:broke:breaked,broken,broked;speak:spoke:speaked,spoken,spoked;know:knew:knowed,known,knowd;grow:grew:growed,grown,grewed;draw:drew:drawed,drawn,drewed;throw:threw:throwed,thrown,thrawn;sleep:slept:sleeped,sleapt,sleepd;keep:kept:keeped,keept,kepted;leave:left:leaved,lefted,leaven;feel:felt:feeled,felted,feelt;sit:sat:sitted,sate,sitten;stand:stood:standed,stooded,stoud;hide:hid:hided,hidded,hidd;ride:rode:rided,roden,roded;tell:told:telled,tolded,toled;teach:taught:teached,teached,tought;find:found:finded,fundd,founded;forget:forgot:forgetted,forgotted,forgeted';
    var rs = [];
    irr.split(';').forEach(function (s) { var p = s.split(':'); rs.push(['What is the past tense of \'' + p[0] + '\'? (Yesterday I ...)', p[1], 'The past tense of \'' + p[0] + '\' is \'' + p[1] + '\'.', p[2]]); });
    T('english', 2, 5, rs);
    var regv = 'jump:jumped;walk:walked;play:played;help:helped;look:looked;paint:painted;clean:cleaned;talk:talked;want:wanted;open:opened;stop:stopped;hop:hopped;plan:planned;carry:carried;study:studied;try:tried;cry:cried;love:loved;dance:danced;smile:smiled;bake:baked;hug:hugged;drop:dropped;copy:copied;share:shared';
    var rs2 = [];
    regv.split(';').forEach(function (s) {
      var p = s.split(':'), w = p[0], r = p[1];
      var c = [w + 'd', w + 'ed', w + 'ied', w + w.slice(-1) + 'ed', w.replace(/y$/, 'ed'), w.replace(/e$/, '') + 'ed', w.replace(/y$/, 'ied'), w + 'en'];
      var o = []; c.forEach(function (x) { if (x !== r && o.indexOf(x) < 0 && x !== w) o.push(x); });
      rs2.push(['What is the past tense of \'' + w + '\'? (Yesterday I ...)', r, 'Add the past-tense ending: ' + w + ' becomes ' + r + '.', o.slice(0, 3).join(',')]);
    });
    T('english', 1, 4, rs2);
  });

  M(function () { /* homophones, confusables: hand-written */
    H('english', 2, 5, `
Choose the right word: I can ____ the birds singing.|hear|here|hair|hare|You hear with your ears; 'here' means in this place.
Choose the right word: Come over ____ and sit by me.|here|hear|hire|heir|'Here' means in this place.
Choose the right word: The cat chased ____ tail.|its|it's|its'|it is's|'Its' shows belonging; 'it's' means 'it is'.
Choose the right word: ____ a lovely day today.|It's|Its|Its'|Is it|'It's' is short for 'it is'.
Choose the right word: ____ going to the park after school.|We're|Were|Where|Wear|'We're' is short for 'we are'.
Choose the right word: Put your coat over ____.|there|their|they're|thear|'There' tells you the place.
Choose the right word: The children put on ____ shoes.|their|there|they're|thier|'Their' shows that the shoes belong to them.
Choose the right word: ____ my best friends.|They're|Their|There|Theyre|'They're' is short for 'they are'.
Choose the right word: I have ____ apples in my bag.|two|to|too|tue|'Two' is the number 2.
Choose the right word: I want to come ____.|too|to|two|tu|'Too' can mean 'also'.
Choose the right word: We walked ____ school together.|to|too|two|tow|'To' shows the direction we walked.
Choose the right word: The ____ is shining brightly today.|sun|son|sunn|sum|The sun is the star we see in the daytime.
Choose the right word: My ____ is nine years old.|son|sun|sunn|sone|A son is a male child.
Choose the right word: Please ____ your name at the top of the page.|write|right|rite|wright|'Write' means to put words on paper.
Choose the right word: You turned the correct way. That is ____.|right|write|rite|wright|'Right' means correct.
Choose the right word: I will ____ you a letter.|write|right|rite|rhite|'Write' means to put words on paper.
Choose the right word: The ____ blew the leaves off the trees.|wind|wined|whind|winde|Wind is moving air.
Choose the right word: The ____ is very cold in winter.|weather|whether|wether|wheather|'Weather' is rain, sun, snow and wind.
Choose the right word: I do not know ____ to go left or right.|whether|weather|wether|wheather|'Whether' introduces a choice.
Choose the right word: I will ____ my red jumper today.|wear|where|ware|wair|'Wear' means to have clothes on.
Choose the right word: ____ did you put my book?|Where|Wear|Were|Ware|'Where' asks about a place.
Choose the right word: I ____ at the park yesterday.|was|were|is|are|'I was' is correct for one person in the past.
Choose the right word: The knight rode a white ____.|horse|hoarse|hores|horce|A horse is an animal you can ride. 'Hoarse' describes a rough voice.
Choose the right word: After shouting all day, his voice was ____.|hoarse|horse|hoarce|hoarss|'Hoarse' describes a rough, scratchy voice.
Choose the right word: I would like a ____ of cake.|piece|peace|pease|peice|'Piece' means a part of something.
Choose the right word: The two countries lived in ____.|peace|piece|pease|peice|'Peace' means calm and no fighting.
Choose the right word: She put the ____ in the washing machine.|clothes|close|cloths's|clothes's|'Clothes' are what you wear.
Choose the right word: The ____ flew high in the sky.|plane|plain|playne|plaen|A plane is an aircraft.
Choose the right word: I ____ a big fish at the lake.|saw|sore|sor|sawe|'Saw' is the past tense of 'see'.
Choose the right word: The dog hurt its ____ paw.|sore|saw|soar|sor|'Sore' means painful.
Choose the right word: The eagle will ____ high above the mountain.|soar|sore|saw|sor|'Soar' means to fly high.
Choose the right word: I can ____ a flower growing in the garden.|see|sea|se|c|'See' is what you do with your eyes.
Choose the right word: We swam in the ____.|sea|see|se|cee|The sea is salty water.
Choose the right word: The ____ is the part of a plant that grows under the ground.|root|route|rout|rute|The root is the part of a plant under the ground.
Choose the right word: We took the shortest ____ to school.|route|root|rout|rute|A route is a way you travel.
Choose the right word: I ____ a new bike for my birthday.|bought|brought|boughten|bot|'Bought' means paid for something.
Choose the right word: She ____ her lunch to school in a bag.|brought|bought|brang|broughten|'Brought' means carried something to a place.
`);
    H('english', 5, 8, `
Choose the right word: The dog wagged ____ tail.|its|it's|its'|it is|'Its' shows belonging; 'it's' means 'it is'.
Choose the right word: ____ going to rain this afternoon.|It's|Its|Its'|Is|'It's' means 'it is'.
Choose the right word: ____ coat is this?|Whose|Who's|Whos|Whoes|'Whose' asks who owns something; 'who's' means 'who is'.
Choose the right word: ____ coming to the party tonight?|Who's|Whose|Whos|Whoes|'Who's' means 'who is'.
Choose the right word: The medicine did not ____ my headache.|affect|effect|afect|effet|'Affect' is a verb that means to change or influence something.
Choose the right word: The medicine had a good ____ on my headache.|effect|affect|efect|affet|'Effect' is a noun that means a result.
Choose the right word: Please ____ the rules before you start.|accept|except|expect's|acept|'Accept' means to receive or agree to something.
Choose the right word: Everyone ____ Sam arrived on time.|except|accept|acept|excpet|'Except' means 'not including'.
Choose the right word: I would like some ____ about the trip.|advice|advise|advize|advyce|'Advice' is a noun; 'advise' is the verb.
Choose the right word: Can you ____ me which book to read?|advise|advice|advize|advyce|'Advise' is a verb meaning to give advice.
Choose the right word: There are fewer apples than yesterday. Which word fits? There are ____ apples.|fewer|less|lesser|littler|Use 'fewer' for things you can count.
Choose the right word: There is ____ water in the jug than before.|less|fewer|lesser|littler|Use 'less' for amounts you cannot count one by one.
Choose the right word: The cat sat ____ the sofa and the mat.|between|among|amid|beyond|Use 'between' for two things.
Choose the right word: The teacher stood ____ the large group of students.|among|between|betwixt|amid's|Use 'among' for more than two.
Choose the right word: She is ____ than her brother.|taller|more tall|most tall|tallest|Add -er to a short adjective to compare two things.
Choose the right word: This is the ____ mountain in the country.|highest|higher|more high|most high|Add -est to a short adjective to compare three or more things.
Choose the right word: I ____ my homework before dinner.|finished|have finish|finish's|finishd|Past tense of 'finish' is 'finished'.
Choose the right word: Neither of the boys ____ late.|was|were|are|be|'Neither' is singular, so it takes 'was'.
Choose the right word: He did the work ____.|well|good|goodly|wellest|'Well' is an adverb; 'good' is an adjective.
Choose the right word: She is a ____ singer.|good|well|goodly|wellest|'Good' is an adjective that describes the singer.
Choose the right word: He ran ____ to catch the bus.|quickly|quick|quickier|quickest|An adverb (quickly) describes how he ran.
Choose the right word: My brother and ____ went to the shop.|I|me|myself|mine|'I' is the subject. Test: 'I went to the shop.'
Choose the right word: She gave the book to my sister and ____.|me|I|myself|mine|'Me' is the object. Test: 'She gave the book to me.'
Choose the right word: I need to ____ down because I am tired.|lie|lay|lye|lei|'Lie' means to rest in a flat position.
Choose the right word: The ____ of the school is very kind.|principal|principle|princeple|princepal|The 'principal' is the head of a school.
Choose the right word: Honesty is an important ____.|principle|principal|princeple|principel|A 'principle' is a rule or belief.
`);
  });

  M(function () { /* spelling from decks */
    var BL = { neighbour: 1, marvellous: 1, through: 1, neighbor: 1, favorite: 1, quiet: 1, every: 1, world: 1, calendar: 1, queue: 1, marvelous: 1, color: 1 };
    var VOW = 'aeiou';
    function muts(w) {
      var o = [], i, m;
      for (i = 1; i < w.length - 2; i++) { // swap adjacent
        if (w[i] !== w[i + 1]) { m = w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2); o.push(m); }
      }
      for (i = 1; i < w.length - 1; i++) { // delete one letter
        if (w[i] !== w[i - 1] && w[i] !== w[i + 1]) o.push(w.slice(0, i) + w.slice(i + 1));
      }
      for (i = 1; i < w.length - 1; i++) { // double a letter
        if (w[i] !== w[i + 1] && w[i] !== w[i - 1]) o.push(w.slice(0, i + 1) + w[i] + w.slice(i + 1));
      }
      for (i = 1; i < w.length - 1; i++) { // vowel replace
        if (VOW.indexOf(w[i]) >= 0) VOW.split('').forEach(function (v) { if (v !== w[i]) o.push(w.slice(0, i) + v + w.slice(i + 1)); });
      }
      return o;
    }
    var out = { 2: [], 3: [], 4: [], 5: [] }, ids = { 2: 'spell2', 3: 'spell3', 4: 'spell4', 5: 'spell5' };
    var allWords = {};
    [2, 3, 4, 5].forEach(function (k) { D.decks.forEach(function (d) { if (d.id === ids[k]) d.cards.forEach(function (c) { allWords[c[1].toLowerCase()] = 1; }); }); });
    [2, 3, 4, 5].forEach(function (k) {
      D.decks.forEach(function (d) {
        if (d.id !== ids[k]) return;
        d.cards.forEach(function (c) {
          var w = c[1].toLowerCase();
          if (w.length < 5 || BL[w] || /[^a-z]/.test(w)) return;
          var ms = uniq(muts(w)).filter(function (m) { return m !== w && !allWords[m]; });
          if (ms.length < 3) return;
          ms = shuf(ms).slice(0, 3);
          out[k].push([c[0].replace('_____', '_____') + '  Which spelling is correct?', w, cap(w) + ' is spelled ' + w.split('').join('-') + '.', ms.join(',')]);
        });
      });
    });
    T('english', 2, 4, out[2]); T('english', 3, 6, out[3]); T('english', 4, 7, out[4]); T('english', 5, 8, out[5]);
  });

  M(function () { /* contractions */
    var C = 'do not:don\'t;does not:doesn\'t;did not:didn\'t;is not:isn\'t;are not:aren\'t;was not:wasn\'t;were not:weren\'t;have not:haven\'t;has not:hasn\'t;had not:hadn\'t;will not:won\'t;would not:wouldn\'t;could not:couldn\'t;should not:shouldn\'t;can not:can\'t;I am:I\'m;you are:you\'re;we are:we\'re;they are:they\'re;he is:he\'s;she is:she\'s;it is:it\'s;I will:I\'ll;you will:you\'ll;we will:we\'ll;they will:they\'ll;I have:I\'ve;we have:we\'ve;they have:they\'ve;I would:I\'d;let us:let\'s;that is:that\'s;who is:who\'s;what is:what\'s;there is:there\'s;here is:here\'s'.split(';').map(function (x) { return x.split(':'); });
    C = C.filter(function (c) { return c[0] !== 'can not'; }).concat([['cannot', 'can\'t']]);
    var rs = [], rv = [];
    C.forEach(function (c) {
      var base = c[1].replace(/'.*$/, ''), alts = [];
      var wr = shuf(C.filter(function (x) { return x[1] !== c[1]; })).slice(0, 6).map(function (x) { return x[1]; });
      var nopost = c[1].replace('\'', ''); if (nopost !== c[1]) alts.push(nopost);
      var wrong = uniq([nopost].concat(wr.filter(function (x) { return x !== nopost; }))).slice(0, 3);
      rs.push(['What is the short form (contraction) of \'' + c[0] + '\'?', c[1], c[1] + ' is short for ' + c[0] + '.', wrong.join(',')]);
      var wl = shuf(C.filter(function (x) { return x[0] !== c[0]; })).slice(0, 3).map(function (x) { return x[0]; });
      rv.push(['What two words does \'' + c[1] + '\' stand for?', c[0], c[1] + ' is short for ' + c[0] + '.', wl.join(',')]);
    });
    T('english', 2, 4, rs); T('english', 3, 5, rv);
    H('english', 3, 6, `
In 'don't', what does the apostrophe show?|A missing letter|Belonging|A question|A pause|The apostrophe replaces the missing letter 'o' in 'do not'.
In 'Sam's bike', what does the apostrophe show?|Belonging|A missing letter|A plural|A question|'Sam's' tells you the bike belongs to Sam.
Which sentence correctly shows that one dog owns a big bone?|The dog's bone is big.|The dogs's bone is big.|The dogs bone is big.|The dog bone's is big.|For one dog, add 's to show it owns the bone.
Which is correct for two or more girls who own a ball?|The girls' ball|The girl's ball|The girls's ball|The girls ball'|After a plural noun ending in s, just add an apostrophe.
`);
  });

  M(function () { /* parts of speech */
    var N = 'dog cat tree book teacher river school apple city doctor ball window garden mountain bird chair'.split(' ');
    var V = 'run jump swim read write sing laugh climb throw dance paint cook'.split(' ');
    var A = 'big small red happy tall soft cold bright quiet fast funny heavy'.split(' ');
    var AV = 'quickly slowly loudly softly carefully happily badly easily gently bravely'.split(' ');
    var PP = 'in on under over beside behind between through across';
    var rs = [];
    function mk(list, label, explain, others) {
      list.forEach(function (w) {
        rs.push(['In English, the word \'' + w + '\' is usually a ' + label + '. Which part of speech is that?', label === 'adverb' ? 'adverb' : label, '\'' + cap(w) + '\' is usually ' + art(label) + ' ' + label + ': ' + explain, null]);
      });
    }
    var ALL = ['noun', 'verb', 'adjective', 'adverb', 'preposition', 'pronoun', 'conjunction'];
    var rs = [];
    function part(list, label, exp) {
      list.forEach(function (w) {
        rs.push(['What part of speech is the word \'' + w + '\' most often used as?', label, cap(w) + ' is most often ' + art(label) + ' ' + label + ' (' + exp + ').', shuf(ALL.filter(function (x) { return x !== label; })).slice(0, 3).join(',')]);
      });
    }
    part(N.slice(0, 11), 'noun', 'a person, place or thing');
    part(V.slice(0, 8), 'verb', 'an action word');
    part(A.slice(0, 8), 'adjective', 'it describes a noun');
    part(AV.slice(0, 7), 'adverb', 'it describes how something is done');
    part(PP.split(' '), 'preposition', 'it shows position or direction');
    part('and but or because so although while'.split(' '), 'conjunction', 'it joins words or ideas');
    part('he she they we it him her them'.split(' '), 'pronoun', 'it replaces a noun');
    // words that are ambiguous like 'run','paint','cook','dance','read','write' are fine for verb/noun? remove noun-able ones from wrong lists by only including them as verbs where 'noun' is also a distractor -> filter below
    rs = rs.filter(function (r) { return !/\'(run|paint|cook|dance|jump|swim|laugh|climb|throw|ball|book|dog|cat|garden|fast|quiet|soft|cold|bright|so|while|but|in|on|over|across|through|it|her|ball|school|apple)\'/.test(r[0]); });
    T('english', 2, 5, rs);
    var S = [
      ['The big dog barked loudly.', 'dog', 'noun', 'The word dog names an animal, so it is the noun.', 'big,barked,loudly'],
      ['The big dog barked loudly.', 'big', 'adjective', 'Big describes the dog, so it is an adjective.', 'dog,barked,loudly'],
      ['The big dog barked loudly.', 'barked', 'verb', 'Barked is the action.', 'big,dog,loudly'],
      ['The big dog barked loudly.', 'loudly', 'adverb', 'Loudly tells how the dog barked.', 'big,dog,barked'],
      ['Mia kicked the red ball.', 'kicked', 'verb', 'Kicked is the action.', 'Mia,red,the'],
      ['Mia kicked the red ball.', 'red', 'adjective', 'Red describes the ball.', 'Mia,kicked,the'],
      ['Mia kicked the red ball.', 'Mia', 'noun', 'Mia is a name, so it is a (proper) noun.', 'kicked,red,the'],
      ['The tired children walked slowly home.', 'tired', 'adjective', 'Tired describes the children.', 'children,walked,slowly'],
      ['The tired children walked slowly home.', 'slowly', 'adverb', 'Slowly tells how they walked.', 'tired,children,walked'],
      ['The tired children walked slowly home.', 'walked', 'verb', 'Walked is the action.', 'tired,children,slowly'],
      ['The cat sleeps under the table.', 'under', 'preposition', 'Under shows where the cat sleeps.', 'cat,sleeps,table'],
      ['The cat sleeps under the table.', 'sleeps', 'verb', 'Sleeps is the action.', 'cat,under,table'],
      ['She sang a beautiful song.', 'beautiful', 'adjective', 'Beautiful describes the song.', 'sang,song,She'],
      ['She sang a beautiful song.', 'sang', 'verb', 'Sang is the action.', 'beautiful,song,She'],
      ['She sang a beautiful song.', 'song', 'noun', 'Song names a thing.', 'sang,beautiful,She'],
      ['We ate lunch and then we played outside.', 'and', 'conjunction', 'And joins two parts of the sentence.', 'ate,lunch,outside'],
      ['The birds flew over the quiet lake.', 'over', 'preposition', 'Over shows the position of the flying.', 'birds,flew,lake'],
      ['The birds flew over the quiet lake.', 'quiet', 'adjective', 'Quiet describes the lake.', 'birds,flew,over'],
      ['The birds flew over the quiet lake.', 'birds', 'noun', 'Birds names animals.', 'flew,over,quiet'],
      ['He carefully opened the heavy door.', 'carefully', 'adverb', 'Carefully tells how he opened the door.', 'opened,heavy,door'],
      ['He carefully opened the heavy door.', 'heavy', 'adjective', 'Heavy describes the door.', 'carefully,opened,door'],
      ['He carefully opened the heavy door.', 'opened', 'verb', 'Opened is the action.', 'carefully,heavy,door'],
      ['They played football in the park.', 'in', 'preposition', 'In shows the place of the playing.', 'They,played,park'],
      ['They played football in the park.', 'They', 'pronoun', 'They takes the place of a noun.', 'played,football,park'],
      ['My brother gave her a gift.', 'her', 'pronoun', 'Her takes the place of a person\'s name.', 'brother,gave,gift'],
      ['My brother gave her a gift.', 'gift', 'noun', 'Gift names a thing.', 'her,gave,My'],
      ['The brave knight fought the fierce dragon.', 'brave', 'adjective', 'Brave describes the knight.', 'knight,fought,dragon'],
      ['The brave knight fought the fierce dragon.', 'fought', 'verb', 'Fought is the action.', 'brave,knight,dragon']
    ];
    // Question text must be unique; sentence + target makes it so.
    var rs3 = S.map(function (s) {
      var parts = ['noun', 'verb', 'adjective', 'adverb', 'preposition', 'pronoun', 'conjunction'].filter(function (x) { return x !== s[2]; });
      return ['In the sentence "' + s[0] + '", what part of speech is the word \'' + s[1] + '\'?', s[2], s[3], shuf(parts).slice(0, 3).join(',')];
    });
    T('english', 3, 7, rs3);
    H('english', 2, 5, `
Which kind of word names a person, place or thing?|noun|verb|adjective|adverb|A noun names a person, place or thing.
Which kind of word shows an action?|verb|noun|adjective|preposition|A verb is an action (or being) word.
Which kind of word describes a noun?|adjective|adverb|verb|conjunction|An adjective describes a noun.
Which kind of word tells how an action is done?|adverb|adjective|noun|pronoun|An adverb describes a verb (how, when or where).
Which kind of word takes the place of a noun?|pronoun|adjective|conjunction|preposition|He, she and they are pronouns.
Which kind of word joins words or sentences together?|conjunction|verb|adverb|noun|And, but and or are conjunctions.
Which kind of word shows where something is, like on, under or beside?|preposition|conjunction|pronoun|adjective|A preposition shows position or direction.
Which word in this list is a proper noun?|London|city|river|country|A proper noun is the special name of a particular place or person.
Which word is a common noun?|city|London|Monday|Mia|A common noun names a general thing and has no capital letter unless it starts a sentence.
Which sentence is a question?|Where is my hat?|I lost my hat.|Find my hat.|What a nice hat!|A question asks for an answer and ends with a question mark.
Which sentence is a command?|Close the door.|The door is closed.|Is the door closed?|What a big door!|A command tells someone to do something.
Which sentence is an exclamation?|What a beautiful day!|It is a beautiful day.|Is it a beautiful day?|Enjoy the beautiful day.|An exclamation shows strong feeling and ends with an exclamation mark.
Which sentence is a statement?|The sun is hot.|Is the sun hot?|Come into the sun.|How hot the sun is!|A statement tells something and ends with a full stop.
Which word is a verb in: The girls laughed loudly.|laughed|girls|loudly|The|Laughed is the action.
How many words are in: The little cat slept.|4|3|5|2|Count the words: The, little, cat, slept.
`);
    H('english', 5, 8, `
What is a pronoun?|A word that takes the place of a noun|A word that describes a noun|A word that shows action|A word that joins sentences|A pronoun such as he, she or they replaces a noun.
What is an adverb?|A word that describes a verb, adjective or another adverb|A word that names a person|A word that joins two clauses|A word that replaces a noun|Adverbs tell how, when, where or how much.
What is a conjunction?|A word that joins words, phrases or clauses|A word that names a thing|A word that describes a verb|A word that shows feeling only|Examples are and, but, or and because.
What is a preposition?|A word that shows how a noun relates to another word|A word that describes a noun|A word that replaces a noun|A word that shows action|Examples are in, on, under and between.
What is an interjection?|A word that shows sudden feeling, such as 'Wow!'|A word that joins sentences|A word that names a person|A word that describes a noun|Interjections express emotion.
What is a clause?|A group of words with a subject and a verb|A single word|A group of words without a verb|A mark of punctuation|A clause has a subject and a verb.
What is the subject of a sentence?|The person or thing doing the action|The action itself|The word that describes a noun|The punctuation at the end|The subject does or is the thing the sentence is about.
What is the predicate of a sentence?|The part that tells what the subject does or is|The name of the subject|Only the first word|Only the punctuation|The predicate contains the verb and what follows.
A simple sentence has...|one independent clause|two or more independent clauses only|no verb|only a noun|A simple sentence has a single independent clause.
What is a compound sentence?|Two independent clauses joined by a conjunction|A sentence with no verb|A sentence with only one word|A sentence with a question mark|For example: I like tea, and she likes juice.
What is a complex sentence?|A sentence with an independent and a dependent clause|A sentence with only one noun|A sentence with no subject|A list of words|For example: I stayed in because it rained.
What is the tense of 'She will travel tomorrow'?|Future|Past|Present|Perfect past|'Will' shows the action is yet to happen.
What is the tense of 'They walked home'?|Past|Present|Future|Present continuous|'Walked' is the past tense.
What is the tense of 'I am reading a book'?|Present continuous|Simple past|Simple future|Past perfect|'Am reading' shows an action happening now.
What is the tense of 'He has finished his homework'?|Present perfect|Simple past|Future|Present continuous|'Has finished' is the present perfect.
In 'The ball was thrown by Ali', the sentence is in the...|passive voice|active voice|future tense|imperative mood|The subject receives the action.
In 'Ali threw the ball', the sentence is in the...|active voice|passive voice|conditional mood|future tense|The subject does the action.
Which sentence is in the imperative mood?|Please sit down.|He sits down.|Did he sit down?|He will sit down.|An imperative gives a command or request.
`);
  });

  M(function () { /* prefixes, suffixes, root words */
    var MEAN = { un: 'not', re: 'again', dis: 'not or the opposite of', mis: 'wrongly', pre: 'before', 'in': 'not', im: 'not', non: 'not', over: 'too much', under: 'below or not enough' };
    var CUR = 'spell:mis:pre,over,under;behave:mis:pre,over,under;understand:mis:pre,re,over;lead:mis:pre,over,under;view:pre:mis,under,non;school:pre:mis,over,under;historic:pre:mis,over,re;stand:under:mis,pre,non;sleep:over:mis,pre,re;cook:over:mis,non,dis;eat:over:mis,pre,non;line:under:mis,pre,non;happy:un:mis,pre,over;kind:un:mis,pre,over;fair:un:mis,pre,over;lock:un:mis,pre,non;tidy:un:mis,pre,over;agree:dis:mis,pre,over;appear:dis:mis,pre,over;obey:dis:mis,pre,over;honest:dis:mis,pre,re;visible:in:mis,pre,re;complete:in:pre,over,under;possible:im:mis,pre,re;polite:im:mis,pre,re;perfect:im:mis,pre,re;patient:im:mis,pre,re;stop:non:mis,pre,re;fiction:non:mis,pre,re;sense:non:mis,pre,re;stick:non:mis,pre,re'.split(';');
    var rs = CUR.map(function (c) { var p = c.split(':'); return ['Which prefix can you add to \'' + p[0] + '\' to make \'' + p[1] + p[0] + '\'?', p[1], 'The prefix ' + p[1] + '- makes ' + p[1] + p[0] + '.', p[2]]; });
    T('english', 3, 6, rs);
    var rs2 = [['un', 'unhappy'], ['re', 'rewrite'], ['dis', 'disagree'], ['mis', 'misspell'], ['pre', 'preview'], ['in', 'invisible'], ['im', 'impossible'], ['non', 'nonstop'], ['over', 'overcook'], ['under', 'underline']].map(function (p) {
      var pf = p[0], ans = MEAN[pf];
      var wrong = uniq(Object.keys(MEAN).map(function (k) { return MEAN[k]; })).filter(function (x) { return x !== ans && x !== 'not' && x !== 'not or the opposite of'; });
      return ['What does the prefix \'' + pf + '-\' usually mean (as in \'' + p[1] + '\')?', ans, 'The prefix ' + pf + '- usually means "' + ans + '".', shuf(wrong).slice(0, 3).join(',')];
    });
    T('english', 4, 8, rs2);
    var SUF = 'ful:full of;less:without;ly:in a way that is;ness:the state of being;er:a person who or more;able:able to be;ment:the result of;ish:somewhat or like;ous:full of;ion:the act of';
    H('english', 3, 6, `
What does the suffix -ful mean, as in 'helpful'?|full of|without|again|not|-ful means full of, so helpful means full of help.
What does the suffix -less mean, as in 'careless'?|without|full of|again|too much|-less means without, so careless means without care.
What does the suffix -ly do to 'slow'?|Makes an adverb (slowly)|Makes it a plural|Makes it past tense|Makes it mean 'not'|-ly turns many adjectives into adverbs.
What is the root word of 'unhappy'?|happy|unhap|py|hap|Remove the prefix un- to get the root word.
What is the root word of 'carefully'?|care|careful|fully|ful|Remove -ful and -ly to find the root.
What is the root word of 'rewriting'?|write|rewrite|writ|ring|Remove re- and -ing, keeping the base word.
What is the root word of 'kindness'?|kind|kin|ness|kinds|Remove the suffix -ness.
What is the root word of 'disagreement'?|agree|disagree|agreement|reement|Remove dis- and -ment.
What is the root word of 'misunderstood'?|understand|stand|misunder|understood|The root is understand; stood is the past form.
What is the root word of 'impossible'?|possible|possib|poss|impos|Remove the prefix im-.
What is the root word of 'thankful'?|thank|than|thanks|fulthank|Remove the suffix -ful.
What is the root word of 'painter'?|paint|pain|painte|ter|Remove the suffix -er.
Which word means 'a person who teaches'?|teacher|teachful|teachless|teachly|The suffix -er can mean 'a person who'.
Which word means 'without hope'?|hopeless|hopeful|hopely|hopeness|-less means without.
Which word means 'full of joy'?|joyful|joyless|joyly|joyment|-ful means full of.
Which word means 'to fill again'?|refill|unfill|disfill|misfill|re- means again.
Which word means 'not able'?|unable|reable|preable|overable|un- means not.
Which word means 'to spell wrongly'?|misspell|respell|prespell|unspell|mis- means wrongly.
Which word means 'to cook too long'?|overcook|undercook|precook|miscook's|over- means too much.
Which word means 'to look at before'?|preview|review|overview|misview|pre- means before.
`);
    H('english', 6, 8, `
What does the prefix 'anti-' mean, as in 'antiseptic'?|against|before|under|again|Anti- means against.
What does the prefix 'sub-' mean, as in 'submarine'?|under|over|between|again|Sub- means under or below.
What does the prefix 'inter-' mean, as in 'international'?|between|within|against|before|Inter- means between or among.
What does the prefix 'trans-' mean, as in 'transport'?|across|under|before|against|Trans- means across or through.
What does the prefix 'semi-' mean, as in 'semicircle'?|half|double|three|under|Semi- means half.
What does the prefix 'tri-' mean, as in 'triangle'?|three|two|four|half|Tri- means three.
What does the prefix 'bi-' mean, as in 'bicycle'?|two|three|four|half|Bi- means two.
What does the prefix 'multi-' mean, as in 'multicolored'?|many|two|half|none|Multi- means many.
What does the prefix 'auto-' mean, as in 'automobile'?|self|other|across|under|Auto- means self.
What does the prefix 'micro-' mean, as in 'microscope'?|very small|very large|before|between|Micro- means small.
What does the prefix 'tele-' mean, as in 'telephone'?|far away|very small|against|under|Tele- means far or distant.
What does the root 'aqua' refer to, as in 'aquarium'?|water|earth|fire|air|Aqua is Latin for water.
What does the root 'terra' refer to, as in 'terrain'?|land or earth|water|sky|fire|Terra is Latin for earth or land.
What does the root 'port' mean, as in 'transport'?|carry|write|see|hear|Port means carry.
What does the root 'scrib' or 'script' mean, as in 'describe'?|write|see|carry|hear|Scrib/script means write.
What does the root 'spect' mean, as in 'inspect'?|look|hear|write|carry|Spect means look.
What does the root 'aud' mean, as in 'audience'?|hear|see|write|speak|Aud means hear.
What does the root 'bio' mean, as in 'biology'?|life|earth|water|star|Bio means life.
What does the root 'geo' mean, as in 'geography'?|earth|water|sky|life|Geo means earth.
What does the root 'graph' mean, as in 'autograph'?|write|measure|speak|carry|Graph means write or draw.
What does the root 'phon' mean, as in 'telephone'?|sound|sight|touch|taste|Phon means sound.
What does the root 'chron' mean, as in 'chronology'?|time|space|color|sound|Chron means time.
What does the suffix '-ology' mean, as in 'biology'?|the study of|a person who|full of|without|-ology means the study of.
What does the suffix '-phobia' mean, as in 'claustrophobia'?|fear|love|study|power|-phobia means an extreme fear.
`);
  });

  M(function () { /* punctuation, capitals */
    H('english', 1, 3, `
Which mark goes at the end of a question?|?|.|!|,|A question ends with a question mark.
Which mark goes at the end of a statement?|.|?|!|,|A statement ends with a full stop.
Which mark shows strong feeling or a shout?|!|.|,|?|An exclamation mark shows strong feeling.
Which letter should a sentence start with?|A capital letter|A small letter|A number|A comma|Every sentence starts with a capital letter.
Which sentence about a dog called Max is written correctly?|My dog is called Max.|my dog is called max.|My dog is called max|my Dog is Called Max.|It starts with a capital, names have capitals and it ends with a full stop.
Which asking sentence is written correctly?|Can you help me?|can you help me?|Can you help me.|can you help me|It starts with a capital and ends with a question mark.
Which sentence about going to London is written correctly?|We went to London on Monday.|we went to london on monday.|We went to london on Monday.|We went to London on monday.|Names of places and days start with capitals.
Which is the correct way to write the name of a girl?|Lily|lily|LiLy|lILY|Names start with a capital letter.
Which of these words is a day of the week that needs a capital letter?|Tuesday|table|tomorrow|tired|Days of the week start with a capital letter.
Which of these words is a city name that needs a capital letter?|Paris|bread|river|chair|The name of a city starts with a capital letter.
Which word is a proper noun that needs a capital letter?|Monday|dinner|morning|weekend|Days of the week are proper nouns.
Which of these is a month name that needs a capital letter?|July|summer|winter|spring|Months of the year start with capitals; seasons do not.
Which pronoun is always written with a capital letter?|I|you|we|he|The word 'I' is always a capital.
`);
    H('english', 3, 6, `
Which sentence uses a comma correctly in a list?|I bought apples, pears, and bananas.|I bought, apples pears and bananas.|I bought apples pears, and, bananas.|I, bought apples pears bananas.|Commas separate items in a list.
Which sentence has correct speech marks?|"Come here," said Mum.|"Come here, said Mum."|Come here," said Mum.|"Come here" said, Mum.|Speech marks go around the words that are spoken.
One girl owns a blue coat. Which sentence has the apostrophe in the right place?|The girl's coat is blue.|The girls' coat is blue.|The girl coat's is blue.|The girls coat is blue'.|An apostrophe plus s shows that one girl owns the coat.
Which sentence needs a question mark?|What time is it|Come in please|I like pizza|Stop right there|The sentence asks something.
Which sentence is punctuated correctly?|After lunch, we went to the park.|After lunch we, went to the park.|After, lunch we went to the park.|After lunch we went to the park,|A comma follows the opening phrase.
What does a colon (:) often introduce?|A list|A question|A name|A shout|A colon often introduces a list or an explanation.
What does a full stop show?|The end of a sentence|A pause in a list|A missing letter|Ownership|A full stop ends a sentence.
Which punctuation mark shows ownership or a missing letter?|Apostrophe|Comma|Colon|Hyphen|The apostrophe does both jobs.
What is a hyphen used for?|Joining words, such as 'well-known'|Ending a sentence|Asking a question|Showing a shout|A hyphen joins words or parts of words.
What are the marks called that go around spoken words?|Speech marks (quotation marks)|Brackets|Hyphens|Colons|Speech marks show what someone says.
Which speech sentence for Tom is correct?|"I am hungry," said Tom.|"I am hungry" said Tom.|"I am hungry." said Tom|"i am hungry," said Tom.|Add a comma inside the speech marks before 'said Tom'.
Which sentence about Ravi visiting Mumbai is written correctly?|On Friday, Ravi visited Mumbai.|On friday, Ravi visited mumbai.|On Friday, ravi visited Mumbai.|on Friday Ravi visited Mumbai.|Names of days, people and places start with capital letters.
`);
    H('english', 6, 8, `
Which sentence uses a semicolon correctly?|I like tea; my sister prefers coffee.|I like; tea my sister prefers coffee.|I like tea my sister; prefers coffee.|I like tea my; sister prefers coffee.|A semicolon joins two closely related independent clauses.
Which sentence uses a colon correctly?|You will need three things: a pencil, paper and a ruler.|You will need: three things a pencil, paper and a ruler.|You will: need three things a pencil, paper and a ruler.|You will need three things a pencil: paper and a ruler.|A colon comes after a complete clause and introduces a list.
Which sentence uses commas around extra information correctly?|My uncle, who lives in Delhi, is visiting us.|My uncle who lives, in Delhi is visiting us.|My, uncle who lives in Delhi, is visiting us.|My uncle who lives in Delhi is, visiting us.|Commas can mark off extra information that could be removed.
Which sentence is a run-on (comma splice) that needs fixing?|It was late, we went home.|It was late, so we went home.|It was late; we went home.|It was late. We went home.|Two independent clauses joined by only a comma form a comma splice.
Which punctuation mark can show a break in thought, like this — or this?|Dash|Hyphen|Colon|Apostrophe|A dash can show a break or add extra information.
Which is the correct use of the apostrophe?|The children's toys were everywhere.|The childrens' toys were everywhere.|The childrens toys were everywhere.|The children toys' were everywhere.|'Children' is already plural, so add 's.
Which is the correct possessive for a football match belonging to several boys?|The boys' football match|The boy's football match.|The boys's football match|The boys football match'|A plural noun ending in s takes just an apostrophe.
Which is the correct possessive for 'James'?|James's book|James' books's|Jame's book|James book'|Add 's to a singular name, even one ending in s (James's is widely accepted).
Which sentence uses brackets (parentheses) correctly?|The festival (held every spring) is popular.|The festival (held every spring is popular).|The (festival held every spring) is popular.|The festival held (every spring is popular.|Brackets enclose extra information.
Which is the best use of an ellipsis (...)?|To show words are left out or a trailing off|To end a question|To show ownership|To show a list|An ellipsis shows omitted words or a pause.
`);
  });

  M(function () { /* collective nouns, animal words, vocabulary */
    var CN = 'a flock:birds,sheep;a herd:cows,elephants;a pack:wolves;a school:fish;a swarm:bees;a pride:lions;a colony:ants;a litter:puppies;a bunch:bananas;a bouquet:flowers;a fleet:ships;a crowd:people;a gaggle:geese;a team:players;a band:musicians;a bunch:grapes;a pod:whales;a troop:monkeys;a class:students;a pair:shoes;a deck:cards;a stack:pancakes;a pile:books;a cluster:stars;a library:books';
    var rs = [];
    var pool = ['a flock', 'a herd', 'a pack', 'a school', 'a swarm', 'a pride', 'a colony', 'a litter', 'a pod', 'a gaggle', 'a troop', 'a fleet', 'a crowd'];
    var K = [['What do we call a group of fish swimming together?', 'a school', 'A group of fish is called a school.', 'a pack,a pride,a litter'], ['What do we call a group of lions?', 'a pride', 'A group of lions is a pride.', 'a flock,a school,a herd'], ['What do we call a group of wolves?', 'a pack', 'A group of wolves is a pack.', 'a pride,a flock,a swarm'], ['What do we call a group of bees flying together?', 'a swarm', 'A group of bees is a swarm.', 'a herd,a pack,a flock'], ['What do we call a group of sheep?', 'a flock', 'A group of sheep is a flock.', 'a pride,a pack,a swarm'], ['What do we call a group of cows?', 'a herd', 'A group of cows is a herd.', 'a flock,a school,a pride'], ['What do we call a group of geese on the ground?', 'a gaggle', 'A group of geese is a gaggle.', 'a pride,a litter,a swarm'], ['What do we call a group of whales?', 'a pod', 'A group of whales is a pod.', 'a flock,a pack,a swarm'], ['What do we call a group of ants living together?', 'a colony', 'A group of ants is a colony.', 'a flock,a pride,a gaggle'], ['What do we call a group of puppies born together?', 'a litter', 'Puppies born together are a litter.', 'a flock,a swarm,a pod'], ['What do we call a group of ships?', 'a fleet', 'A group of ships is a fleet.', 'a herd,a pride,a litter'], ['What do we call a group of monkeys?', 'a troop', 'A group of monkeys is a troop.', 'a pod,a pride,a litter'], ['What do we call a group of musicians who play together?', 'a band', 'Musicians who play together form a band.', 'a herd,a litter,a flock'], ['What do we call a bunch of flowers arranged to give as a gift?', 'a bouquet', 'A bouquet is a bunch of flowers.', 'a fleet,a pod,a colony']];
    T('english', 2, 6, K);
    var V = 'ample:plenty, more than enough:very small,not enough,hidden;reluctant:unwilling:eager,tired,clever;generous:giving freely:selfish,shy,noisy;fragile:easily broken:very heavy,very old,very bright;abundant:plentiful:rare,dull,fast;vivid:bright and clear:dull,quiet,tiny;ancient:very old:very new,very small,very loud;enormous:extremely large:tiny,fast,silent;fatigue:great tiredness:great joy,great speed,great hunger;hesitate:pause before acting:rush ahead,shout,laugh;vanish:disappear:appear,grow,break;peculiar:strange:ordinary,tidy,friendly;triumph:a great victory:a small mistake,a long journey,a quiet moment;tranquil:calm and peaceful:loud and busy,dark and cold,fast and bright';
    var rs2 = [];
    V.split(';').forEach(function (s) {
      var p = s.split(':'); if (p.length !== 3 || /[^\x00-\x7f]/.test(s)) return;
      var wr = p[2].split(',');
      rs2.push(['What does the word \'' + p[0] + '\' mean?', p[1].replace(', more than enough', ''), '\'' + cap(p[0]) + '\' means ' + p[1].replace(', more than enough', '') + '.', wr.join(',')]);
    });
    T('english', 4, 7, rs2);
  });

  M(function () { /* vocabulary, harder, grade 5-8 */
    H('english', 5, 8, `
What does 'benevolent' mean?|kind and generous|angry and bitter|lazy and slow|loud and rude|Benevolent describes someone who wants to do good for others.
What does 'candid' mean?|honest and direct|secret|shy|careless|A candid person speaks openly and truthfully.
What does 'meticulous' mean?|very careful about details|messy|quick and rough|bored|A meticulous worker pays close attention to detail.
What does 'ubiquitous' mean?|found everywhere|extremely rare|very old|hard to see|Something ubiquitous seems to be everywhere at once.
What does 'ambiguous' mean?|having more than one possible meaning|very clear|very loud|very old|An ambiguous statement can be understood in different ways.
What does 'resilient' mean?|able to recover quickly|easily broken|very quiet|very expensive|A resilient person or thing bounces back.
What does 'pragmatic' mean?|practical and sensible|dreamy|angry|forgetful|A pragmatic person focuses on what works.
What does 'inevitable' mean?|certain to happen|impossible|unlikely|unknown|An inevitable event cannot be avoided.
What does 'obsolete' mean?|no longer used|brand new|very popular|very small|Something obsolete has been replaced by something newer.
What does 'diligent' mean?|hardworking and careful|lazy|noisy|careless|A diligent student works steadily and carefully.
What does 'frugal' mean?|careful with money|very rich|very generous|very hungry|A frugal person avoids waste.
What does 'eloquent' mean?|able to speak clearly and well|silent|rude|confused|An eloquent speaker uses words fluently and persuasively.
What does 'scarce' mean?|hard to find, not enough|everywhere|brand new|heavy|When something is scarce there is very little of it.
What does 'compassion' mean?|sympathy and concern for others|anger at others|boredom|pride in oneself|Compassion is caring about the suffering of others.
What does 'perseverance' mean?|keeping going despite difficulty|giving up quickly|being very fast|being very quiet|Perseverance is steady effort even when it is hard.
What does 'reluctant' mean?|unwilling and hesitant|very eager|very strong|very early|A reluctant person does not want to do something.
What does 'hostile' mean?|unfriendly|welcoming|sleepy|generous|A hostile person acts like an enemy.
What does 'lucid' mean?|clear and easy to understand|confusing|dark|very old|Lucid writing is clear.
What does 'concise' mean?|brief but complete|long and wordy|confusing|silly|A concise answer uses few words.
What does 'verbose' mean?|using too many words|using very few words|silent|loud|A verbose speaker talks more than necessary.
What does 'indigenous' mean?|native to a place|from another planet|brand new|very large|Indigenous people or plants originally belong to a region.
What does 'nocturnal' mean?|active at night|active in the day|always asleep|very cold|Owls are nocturnal.
What does 'omnivore' mean, in biology?|an animal that eats plants and animals|an animal that eats only plants|an animal that eats only meat|an animal that eats only insects|Omni means all.
What does 'abundant' mean?|plentiful|rare|tiny|slow|Abundant means there is plenty.
What does 'persuade' mean?|to convince someone to do or believe something|to force someone with a weapon|to hide something|to forget something|To persuade is to convince by reasons.
What does 'anonymous' mean?|having no name given|very famous|very loud|very tall|An anonymous letter has no named author.
What does 'sceptical' (or skeptical) mean?|doubtful, not easily convinced|trusting everything|very angry|very happy|A sceptic asks for proof before believing.
What does 'ironic' mean?|the opposite of what you expect|very funny|very sad|very old|Irony is when what happens is the opposite of what is expected.
What does 'bias' mean in writing?|an unfair leaning to one side|a fair view of both sides|a type of poem|a punctuation mark|Bias favors one side without being fair.
What does 'fact' mean, as opposed to 'opinion'?|something that can be proved true|a personal feeling|a guess|a wish|Facts can be checked; opinions are beliefs.
What does 'summary' mean?|a short account of the main points|a long story|a list of rules|a poem|A summary gives only the main points.
What does 'inference' mean in reading?|a conclusion drawn from clues|a word-for-word copy|a title|a rhyme|An inference uses evidence from the text to work out something not directly stated.
What does 'theme' mean in a story?|the main message or idea|the first sentence|the number of pages|the author's name|The theme is the big idea behind a story.
What does 'setting' mean in a story?|where and when it takes place|who wrote it|the ending|the title|The setting is the time and place of a story.
What does 'plot' mean in a story?|the sequence of events|the main character's name|the author's life|the cover design|The plot is what happens in the story.
What is the 'climax' of a story?|the most exciting or tense moment|the first page|the title|the last word|The climax is the turning point or highest point of tension.
What does 'narrator' mean?|the voice telling a story|the person who prints a book|the main villain|a type of poem|The narrator tells the story.
`);
  });

  M(function () { /* idioms, similes, figurative language */
    var ID = [
      ['It\'s raining cats and dogs', 'It is raining very heavily', 'It is raining animals,It has stopped raining,It is a light drizzle'],
      ['Break a leg', 'Good luck', 'Hurt yourself,Run away,Be careful'],
      ['A piece of cake', 'Very easy', 'Very tasty,Very small,Very expensive'],
      ['Under the weather', 'Feeling unwell', 'Standing in the rain,Very happy,Very cold'],
      ['Once in a blue moon', 'Very rarely', 'Every night,Every month,Very often'],
      ['Spill the beans', 'Tell a secret', 'Drop some food,Cook dinner,Plant seeds'],
      ['Hit the books', 'Study hard', 'Throw books,Visit the library,Tear pages'],
      ['Cost an arm and a leg', 'Be very expensive', 'Be very cheap,Cause an injury,Be very heavy'],
      ['Let the cat out of the bag', 'Reveal a secret by accident', 'Open a pet shop,Lose a pet,Pack a suitcase'],
      ['The ball is in your court', 'It is your turn to decide or act', 'You are playing tennis now,You have lost the game,You must leave'],
            ['Burn the midnight oil', 'Work late into the night', 'Cook a meal at night,Light a fire,Waste money'],
      ['Call it a day', 'Stop working for now', 'Name the day,Start a new job,Take a holiday'],
      ['Cry over spilled milk', 'Be upset about something that cannot be changed', 'Clean up a mess,Drink too much,Make a delicious drink'],
      ['Hold your horses', 'Wait and be patient', 'Ride faster,Stop a race,Buy a horse'],
      ['Jump on the bandwagon', 'Join something popular', 'Start a parade,Play in a band,Drive a wagon'],
      ['On cloud nine', 'Extremely happy', 'Very high in the sky,Feeling sick,Very sleepy'],
      ['Beat around the bush', 'Avoid getting to the point', 'Hit a plant,Go for a walk,Hunt animals'],
      ['Barking up the wrong tree', 'Making the wrong choice or accusing the wrong person', 'Talking to a dog,Climbing a tree,Looking for a pet'],
      ['Out of the blue', 'Suddenly and unexpectedly', 'Very sadly,Very slowly,Very coldly'],
      ['Get cold feet', 'Become nervous about doing something', 'Have a chill,Walk in snow,Get new shoes'],
      ['Pull someone\'s leg', 'Play a joke on them', 'Help them walk,Hurt them,Run past them'],
                  ['The early bird catches the worm', 'People who start early have an advantage', 'Birds like worms,Worms get up early,Late people are lucky'],
      ['A blessing in disguise', 'Something that seems bad but turns out good', 'A gift in a box,A hidden costume,A lucky charm'],
      ['Actions speak louder than words', 'What you do matters more than what you say', 'Shouting is best,Talking is useless,Be quiet always'],
      ['Don\'t judge a book by its cover', 'Do not decide about something only from how it looks', 'Read every book,Buy books with nice covers,Never read old books'],
      ['Better late than never', 'It is better to do something late than not at all', 'Always be late,Never do it,Late is worst'],
      ['Practice makes perfect', 'Doing something repeatedly helps you improve', 'Perfect people never practice,Practice is a waste,You must be perfect first']
    ].map(function (r) { return ['What does the idiom "' + r[0] + '" mean?', r[1], '"' + r[0] + '" is an idiom meaning: ' + r[1].toLowerCase() + '.', r[2]]; });
    T('english', 3, 8, ID);
    var SIM = [['as busy as a ...', 'bee', 'dog,cat,mouse'], ['as light as a ...', 'feather', 'rock,brick,anchor'], ['as quiet as a ...', 'mouse', 'lion,drum,bell'], ['as brave as a ...', 'lion', 'mouse,rabbit,sheep'], ['as cold as ...', 'ice', 'fire,soup,sand'], ['as sweet as ...', 'honey', 'lemon,salt,vinegar'], ['as fast as a ...', 'cheetah', 'snail,tortoise,sloth'], ['as slow as a ...', 'snail', 'cheetah,rabbit,hawk'], ['as strong as an ...', 'ox', 'ant,mouse,feather'], ['as wise as an ...', 'owl', 'ant,fish,worm'], ['as hungry as a ...', 'wolf', 'rock,stone,tree'], ['as stubborn as a ...', 'mule', 'bee,duck,bird'], ['as clear as ...', 'crystal', 'mud,smoke,coal'], ['as old as the ...', 'hills', 'moon,sand,news'], ['as flat as a ...', 'pancake', 'ball,hill,mountain'], ['as blind as a ...', 'bat', 'hawk,eagle,owl'], ['as gentle as a ...', 'lamb', 'tiger,shark,bear'], ['as cool as a ...', 'cucumber', 'oven,volcano,coal'], ['as proud as a ...', 'peacock', 'worm,mouse,snail'], ['as green as ...', 'grass', 'snow,coal,milk']];
    T('english', 2, 6, SIM.map(function (s) { return ['Complete the simile: ' + s[0], s[1], 'The common simile is "' + s[0].replace('...', s[1]) + '".', s[2]]; }));
    H('english', 3, 8, `
"The wind whispered through the trees." This is an example of...|personification|simile|alliteration|onomatopoeia|The wind is given a human action (whispering).
"She is as tall as a giraffe." This is an example of...|simile|metaphor|personification|hyperbole|A simile compares two things using 'as' or 'like'.
"Time is a thief." This is an example of...|metaphor|simile|onomatopoeia|alliteration|A metaphor says one thing IS another without using 'like' or 'as'.
"Buzz, hiss, pop!" are examples of...|onomatopoeia|alliteration|simile|metaphor|Onomatopoeia words sound like what they name.
"Peter Piper picked a peck of pickled peppers." This shows...|alliteration|rhyme|simile|metaphor|Alliteration repeats the same starting sound.
"I have told you a million times!" is an example of...|hyperbole|simile|rhyme|alliteration|Hyperbole is deliberate exaggeration.
Which of these is a metaphor?|The classroom was a zoo.|The classroom was like a zoo.|The classroom was noisy.|The classroom is on the first floor.|A metaphor says one thing is another.
Which of these is a simile?|He ran like the wind.|He was the wind.|He ran quickly.|He ran in the park.|A simile uses 'like' or 'as'.
Which of these is personification?|The sun smiled down on us.|The sun is hot.|The sun is like a lamp.|The sun is a star.|Personification gives human actions to a non-human thing.
Which of these is an example of alliteration?|Silly snakes slither slowly.|The cat sat on the mat.|It is raining outside.|My dog is brown.|The same 's' sound repeats at the start of words.
What do we call words that sound like the noise they name, such as 'bang'?|Onomatopoeia|Alliteration|Metaphor|Simile|Onomatopoeia imitates sounds.
`);
    H('english', 5, 8, `
What does a sentence like "My bag weighs a ton" use?|hyperbole|understatement|simile|rhyme|Hyperbole exaggerates for effect.
What is an oxymoron?|Two opposite words used together, like 'deafening silence'|A very long word|A word that sounds like its meaning|A rhyming pair|An oxymoron combines contradictory terms.
Which phrase is an oxymoron?|Deafening silence|Bright light|Loud noise|Cold ice|The two words contradict each other.
What is a pun?|A joke that plays on words with similar sounds or double meanings|A very long sentence|A word that sounds like its meaning|A poem with 14 lines|Puns use wordplay.
What is an allusion?|A brief reference to a well-known person, event or work|A full retelling|A type of rhyme|A very long sentence|Allusions refer to things the reader may already know.
What is foreshadowing?|Hints about what will happen later|A summary of the ending|The first line of a book|The author's biography|Foreshadowing gives early clues.
What is irony?|When the outcome is the opposite of what is expected|Using words that sound alike|Repeating a beginning sound|Comparing with 'like' or 'as'|Irony plays on contrast between expectation and reality.
What is an idiom?|A phrase whose meaning is not literal|A rhyming word|A type of punctuation|A very short story|'Break a leg' is an idiom for good luck.
What is imagery?|Language that appeals to the senses|A list of rules|A type of rhyme|A punctuation mark|Imagery helps readers see, hear, smell, taste or feel.
What is the mood of a story?|The feeling the reader gets|The place where it is set|The author's name|The number of chapters|Mood is the atmosphere of a piece of writing.
What is a protagonist?|The main character|The villain|The narrator only|The author|The protagonist is the central character.
What is an antagonist?|A character who opposes the main character|The main character|The narrator|The author|The antagonist works against the protagonist.
In which point of view is a story told by 'I'?|First person|Second person|Third person|Fourth person|'I' and 'we' signal the first person.
In which point of view is a story told with 'he', 'she' and 'they'?|Third person|First person|Second person|Zero person|'He' and 'she' signal the third person.
What is a stereotype?|An oversimplified idea about a group of people|A true fact|A type of poem|A sentence type|Stereotypes assume all members of a group are alike.
What is a flashback?|A scene that goes back to an earlier time|A scene that jumps to the future|The last line of a story|A type of rhyme|A flashback interrupts the story with an earlier event.
What is a cliffhanger?|An ending that leaves the outcome uncertain|A story set on a cliff|A happy ending|A story without a plot|Cliffhangers make readers want the next part.
`);
  });

  M(function () { /* poetry, authors, genres */
    var AU = [['Roald Dahl', 'Charlie and the Chocolate Factory', 'Harry Potter and the Philosopher\'s Stone,The Lion, the Witch and the Wardrobe,Alice in Wonderland'], ['J. K. Rowling', 'Harry Potter and the Philosopher\'s Stone', 'Charlie and the Chocolate Factory,Matilda,The Hobbit'], ['Roald Dahl', 'Matilda', 'Harry Potter and the Goblet of Fire,The Hobbit,Peter Pan'], ['J. R. R. Tolkien', 'The Hobbit', 'Matilda,Peter Pan,Treasure Island'], ['C. S. Lewis', 'The Lion, the Witch and the Wardrobe', 'The Hobbit,Matilda,Peter Pan'], ['Lewis Carroll', 'Alice\'s Adventures in Wonderland', 'Peter Pan,The Hobbit,Matilda'], ['J. M. Barrie', 'Peter Pan', 'Alice\'s Adventures in Wonderland,The Hobbit,Matilda'], ['Beatrix Potter', 'The Tale of Peter Rabbit', 'Matilda,The Hobbit,Peter Pan'], ['E. B. White', 'Charlotte\'s Web', 'The Hobbit,Matilda,Peter Pan'], ['Dr. Seuss', 'The Cat in the Hat', 'Matilda,Charlotte\'s Web,The Hobbit'], ['Eric Carle', 'The Very Hungry Caterpillar', 'Matilda,The Hobbit,Charlotte\'s Web'], ['Rudyard Kipling', 'The Jungle Book', 'Peter Pan,The Hobbit,Matilda'], ['Mark Twain', 'The Adventures of Tom Sawyer', 'Peter Pan,The Hobbit,Matilda'], ['Louisa May Alcott', 'Little Women', 'Peter Pan,The Hobbit,Matilda'], ['Robert Louis Stevenson', 'Treasure Island', 'Peter Pan,Little Women,Matilda'], ['L. Frank Baum', 'The Wonderful Wizard of Oz', 'Peter Pan,The Hobbit,Matilda'], ['Jules Verne', 'Twenty Thousand Leagues Under the Sea', 'Peter Pan,The Hobbit,Little Women'], ['Anna Sewell', 'Black Beauty', 'Peter Pan,The Hobbit,Little Women'], ['Ruskin Bond', 'The Blue Umbrella', 'Peter Pan,The Hobbit,Little Women']];
    var rs = [], rs2 = [];
    var authors = uniq(AU.map(function (a) { return a[0]; }));
    AU.forEach(function (a) {
      rs.push(['Who wrote the book \'' + a[1] + '\'?', a[0], a[1] + ' was written by ' + a[0] + '.', null]);
    });
    T('english', 3, 8, rs.map(function (r) { var w = dis(r[1], authors); return w ? [r[0], r[1], r[2], w.join(',')] : null; }).filter(Boolean));
    H('english', 2, 8, `
Which of these is a made-up story, not a true one?|A fairy tale|A biography|A newspaper report|A science textbook|Fairy tales are fiction.
What is a story about a real person's life, written by someone else, called?|A biography|An autobiography|A fable|A diary|A biography is about someone else's life.
What is a story about a person's own life, written by themselves, called?|An autobiography|A biography|A fable|A riddle|Auto means self.
What kind of story teaches a lesson and often has animals that talk?|A fable|A newspaper report|A recipe|A timetable|Fables end with a moral.
What is the lesson at the end of a fable called?|The moral|The plot|The setting|The title|The moral is the lesson.
What do we call a book of true information about a topic?|Non-fiction|Fiction|A fairy tale|A legend|Non-fiction contains facts.
`);
    H('english', 3, 8, `
In poetry, what is a stanza?|A group of lines forming a section of a poem|A single word|A rhyme only|The title|A stanza is like a paragraph in a poem.
What do we call a line of poetry?|A verse line|A paragraph|A chapter|A clause|Poems are written in lines.
What is rhyme?|Words that end in the same sound|Words that start with the same sound|Words that mean the same|Words that mean the opposite|'Cat' and 'hat' rhyme.
What is a haiku?|A short Japanese poem, traditionally in three lines of 5, 7 and 5 syllables|A very long poem|A poem with 14 lines|A poem with no lines|A haiku is short and often about nature.
How many lines does a limerick have?|5|3|4|14|A limerick has five lines and a funny rhythm.
How many lines does a sonnet have?|14|8|10|20|A sonnet traditionally has fourteen lines.
How many lines does a couplet have?|2|3|4|5|A couplet is a pair of lines.
What does a poet's use of 'rhythm' mean?|The beat or pattern of sounds|The title|The final word|The author's name|Rhythm is the beat of the poem.
What is a 'verse' of a poem?|A group of lines|A single letter|A title|A chapter|A verse is a section of a poem.
What is free verse?|Poetry without a fixed rhyme or rhythm|Poetry with strict rhyme|A poem with only two words|A poem that must rhyme|Free verse does not follow a regular pattern.
`);
  });

  M(function () { /* subject-verb agreement, grammar fixes */
    var rs = [], pairs = [['The dog', 'barks', 'bark'], ['The boys', 'play', 'plays'], ['My sister', 'sings', 'sing'], ['The birds', 'fly', 'flies'], ['Our teacher', 'reads', 'read'], ['The children', 'run', 'runs'], ['She', 'walks', 'walk'], ['They', 'walk', 'walks'], ['The cat', 'sleeps', 'sleep'], ['The cats', 'sleep', 'sleeps'], ['He', 'likes', 'like'], ['We', 'like', 'likes'], ['A bird', 'builds', 'build'], ['Many birds', 'build', 'builds'], ['My mother', 'cooks', 'cook'], ['The girls', 'dance', 'dances']];
    pairs.forEach(function (p) {
      var base = p[1].length < p[2].length ? p[1] : p[2];
      rs.push(['Choose the correct verb: ' + p[0] + ' ____ every day.', p[1], p[0] + ' ' + p[1] + ' is correct because the verb must match the subject.', p[2] + ',is ' + base + ',are ' + base]);
    });
    T('english', 3, 6, rs);
    H('english', 5, 8, `
Which sentence is correct about each of the students and a book?|Each of the students has a book.|Each of the students have a book.|Each of the students are having a book.|Each of the students having a book.|'Each' is singular, so it takes 'has'.
Which sentence is correct about neither of the answers?|Neither of the answers is right.|Neither of the answers are right.|Neither of the answers were right.|Neither of the answers be right.|'Neither' is singular.
Which sentence is correct about three books on a desk?|There are three books on the desk.|There is three books on the desk.|There be three books on the desk.|There was three books on the desk.|The plural 'books' needs the plural verb 'are'.
Which sentence is correct about two people going to the park?|She and I went to the park.|Her and me went to the park.|Her and I went to the park.|She and me went to the park.|Use subject pronouns (she, I) as the subject.
Which sentence is correct when starting with the words between you and someone?|Between you and me, it was fun.|Between you and I, it was fun.|Between I and you, it was fun.|Between he and I, it was fun.|After a preposition, use the object pronoun 'me'.
Which sentence is correct about already having eaten?|I have already eaten.|I have already ate.|I has already eaten.|I have already eating.|The present perfect uses 'have' plus the past participle 'eaten'.
Which sentence is correct about having gone home?|They have gone home.|They have went home.|They has gone home.|They have going home.|'Gone' is the past participle of 'go'.
Which sentence is correct about a boy and broccoli?|He doesn't like broccoli.|He don't like broccoli.|He doesn't likes broccoli.|He not like broccoli.|With 'he', use 'doesn't' plus the base verb.
Which sentence has no double negative about money?|I don't have any money.|I don't have no money.|I haven't got no money.|I ain't got no money.|Use only one negative word.
Which sentence is a fragment (not a complete sentence)?|Running down the street.|She ran down the street.|The dog barked.|Birds fly.|A complete sentence needs a subject and a verb.
`);
  });

  M(function () { /* science, hand written */
    H('science', 1, 3, `
What do plants need to grow?|Water, light and air|Only toys|Only sugar|Only darkness|Plants need water, light and air to grow.
What do we call the star that lights up our day?|The Sun|The Moon|A planet|A comet|The Sun is the star at the center of our solar system.
What do we see in the sky at night that shines by reflecting sunlight?|The Moon|The Sun|A cloud|A rainbow|The Moon does not make its own light.
Which of these is a living thing?|A tree|A rock|A chair|A cup|Living things grow, need food and water, and have babies.
Which of these is not a living thing?|A stone|A dog|A flower|A fish|A stone does not grow, eat or breathe.
What do fish use to breathe in water?|Gills|Lungs only|Wings|Fur|Fish take oxygen from water with their gills.
What do birds have that helps them fly?|Wings and feathers|Fins|Scales|Four legs only|Feathers and wings let birds fly.
Which animal lays eggs?|A hen|A dog|A cow|A cat|Hens lay eggs.
What is frozen water called?|Ice|Steam|Fog|Dew|Water turns to ice when it freezes.
What do we call water falling from clouds?|Rain|Wind|Sunshine|Dust|Rain is water falling from clouds.
What do we call very hot, dry weather with no rain for a long time?|Drought|Flood|Snowstorm|Fog|A drought is a long time without enough rain.
Which season is usually the coldest?|Winter|Summer|Spring|Autumn|Winter is the coldest season in most places.
Which sense do we use our nose for?|Smell|Taste|Hearing|Sight|We smell with our noses.
Which part of the body helps you to hear?|Ears|Eyes|Nose|Hands|We hear with our ears.
Which part of the body do you use to see?|Eyes|Ears|Tongue|Elbows|We see with our eyes.
What do we use our tongue for?|Tasting|Smelling|Hearing|Seeing|The tongue helps us taste.
What do our lungs help us do?|Breathe|Think|Hear|See|Lungs take in air.
What does our heart do?|Pumps blood|Helps us hear|Digests food|Helps us see|The heart pumps blood around the body.
What do we need to eat to stay healthy?|A mix of different foods|Only sweets|Nothing|Only salt|A balanced diet keeps us healthy.
What should we do to keep our teeth healthy?|Brush them twice a day|Never brush them|Eat lots of sweets|Chew pencils|Brushing removes food that can cause holes in teeth.
What do we use to see things up close, like tiny insects?|A magnifying glass|A ruler|A thermometer|A clock|A magnifying glass makes small things look bigger.
What does a thermometer measure?|Temperature|Weight|Length|Time|A thermometer measures how hot or cold something is.
What does a ruler measure?|Length|Temperature|Weight|Time|A ruler measures length.
Which is heavier?|A big rock|A feather|A leaf|A balloon|A rock is much heavier than a feather.
What happens to ice when it gets warm?|It melts|It grows|It turns green|It disappears forever|Ice melts into water when it is heated.
What happens to water when it is boiled?|It turns into steam|It turns to ice|It turns to sand|It stays the same|Water becomes steam (water vapor) when it boils.
What is the name of our planet?|Earth|Mars|Venus|Jupiter|We live on planet Earth.
What do magnets attract?|Some metals like iron|Wood|Paper|Plastic|Magnets pull iron objects toward them.
Which of these would a magnet pick up?|An iron nail|A wooden spoon|A plastic cup|A glass marble|Iron is attracted to a magnet.
What does a plant's root do?|Takes in water from the soil|Makes seeds|Catches insects|Makes noise|Roots drink up water and hold the plant in place.
What part of a plant is usually green and makes food using sunlight?|Leaf|Root|Seed|Soil|Leaves make food with sunlight.
Which animal is a mammal?|A dolphin|A shark|A trout|A crab|Dolphins are mammals; they breathe air and feed milk to their young.
Which animal is a reptile?|A snake|A frog|A dog|A fish|Snakes are reptiles with dry, scaly skin.
Which animal is an insect?|A beetle|A spider|A snail|A worm|Insects have six legs; beetles are insects.
How many legs does an insect have?|6|4|8|10|Insects have six legs.
How many legs does a spider have?|8|6|4|10|Spiders have eight legs, so they are not insects.
What do caterpillars turn into?|Butterflies or moths|Beetles|Frogs|Worms|A caterpillar changes into a butterfly or moth.
What does a tadpole grow into?|A frog|A fish|A turtle|A snake|A tadpole changes into a frog.
Which of these can float on water?|A wooden stick|A coin|A stone|A key|Wood is lighter than water so it floats.
Which of these will sink in water?|A stone|A cork|A dry leaf|A feather|A stone is heavier than the same amount of water.
What is a shadow?|A dark shape made when light is blocked|A kind of light|A type of cloud|A sound|Shadows form when an object blocks light.
What do we call the time from sunrise to sunset?|Day|Night|Winter|Season|Day is when the Sun is up.
Where does the Sun appear to rise?|In the east|In the west|In the north|In the south|The Sun rises in the east and sets in the west.
Where does the Sun appear to set?|In the west|In the east|In the north|In the south|The Sun sets in the west.
What do we call the force that pulls things down to the ground?|Gravity|Wind|Sound|Light|Gravity pulls things toward Earth.
What makes a sound?|Something that vibrates|Something that is still|Something that is cold|Something that is far away|Sounds are made when things vibrate (move back and forth quickly).
Which would be loudest?|A drum being hit hard|A whisper|A sleeping cat|A falling feather|Hitting a drum hard makes big vibrations and a loud sound.
`);
    H('science', 3, 6, `
What do we call the way water moves from sea to sky to land and back again?|The water cycle|The food chain|The rock cycle|The life cycle|The water cycle moves water around the Earth.
What happens during evaporation?|Liquid water turns into water vapor|Water vapor turns into liquid|Water turns to ice|Rain falls to the ground|Heat turns liquid water into a gas.
What happens during condensation?|Water vapor turns into tiny drops of liquid water|Water turns to ice|Liquid water turns into vapor|Rain soaks into the soil|Condensation forms clouds.
What do we call water that falls from clouds as rain, snow, sleet or hail?|Precipitation|Evaporation|Condensation|Collection|Precipitation is water falling from the sky.
Why do we have day and night?|The Earth spins on its axis|The Sun moves around the Earth|The Moon blocks the Sun|The Earth moves closer to the Sun|One full spin of Earth takes about 24 hours.
Why do we have seasons?|The Earth's axis is tilted as it orbits the Sun|The Earth gets closer and further from the Sun|The Moon changes size|The Sun switches on and off|The tilt changes how directly sunlight hits each part of Earth.
How long does the Earth take to orbit the Sun once?|About 365 days|About 30 days|About 24 hours|About 7 days|One orbit is about one year.
How long does the Moon take to orbit the Earth once?|About 27 to 29 days|About 24 hours|About 365 days|About 7 days|The Moon orbits Earth in roughly a month.
What is the name for the Moon's changing shape as seen from Earth?|Phases|Seasons|Eclipses|Tides|The Moon's phases depend on how much of its sunlit side we can see.
What do we call it when the Moon passes between the Sun and the Earth and blocks the Sun?|A solar eclipse|A lunar eclipse|A phase|A season|The Moon's shadow falls on part of Earth.
What are the stages of a butterfly's life cycle in order?|Egg, larva, pupa, adult|Egg, pupa, larva, adult|Larva, egg, adult, pupa|Adult, egg, pupa, larva|The stages are egg, larva (caterpillar), pupa (chrysalis), adult.
What is the part of a flower that makes seeds called?|The ovary (inside the pistil)|The petal|The stem|The root|The ovary becomes the fruit and holds the seeds.
What do we call the movement of pollen from one flower to another?|Pollination|Germination|Evaporation|Photosynthesis|Pollination helps plants make seeds.
What do we call the first growth of a seed into a new plant?|Germination|Pollination|Condensation|Migration|A seed germinates when it sprouts.
What gas do plants take in from the air for photosynthesis?|Carbon dioxide|Oxygen|Nitrogen|Helium|Plants use carbon dioxide, water and light to make food.
What gas do plants release during photosynthesis?|Oxygen|Carbon dioxide|Nitrogen|Helium|Photosynthesis releases oxygen.
What do producers in a food chain use to make their food?|Sunlight|Other animals|Rocks|Plastic|Plants and other producers use energy from the Sun.
What is a predator?|An animal that hunts other animals for food|An animal that eats only plants|An animal that is hunted|A plant that makes food|Predators hunt prey.
What is prey?|An animal that is hunted by another animal|An animal that hunts|A plant|A type of rock|Prey are eaten by predators.
What is a decomposer?|An organism that breaks down dead plants and animals|A plant that makes food|An animal that hunts|A rock that forms slowly|Fungi and bacteria are decomposers.
Which of these is a decomposer?|A mushroom|A tree|A lion|A butterfly|Mushrooms (fungi) break down dead material.
What is camouflage?|Colors or patterns that help an animal blend in|A loud noise|A kind of food|A nest|Camouflage helps animals hide.
What is hibernation?|A long, deep sleep some animals have in winter|Moving to a warm place|Hunting at night|Laying eggs|Hibernating animals save energy through winter.
What is migration?|Moving from one place to another with the seasons|Sleeping all winter|Changing color|Laying eggs|Many birds migrate to find food or warmer weather.
What is an adaptation?|A feature that helps a living thing survive|A kind of weather|A type of rock|A tool for measuring|Thick fur on a polar bear is an adaptation to cold.
What is a habitat?|The natural home of a plant or animal|A kind of food|A type of tool|A planet|A habitat provides food, water and shelter.
What is an ecosystem?|Living and non-living things interacting in an area|A single animal|A kind of rock|A type of weather|An ecosystem includes plants, animals and their environment.
What is a fossil?|The preserved remains or traces of a long-dead living thing|A new bone|A kind of tree|A type of metal|Fossils are found in rock.
What is the layer of the Earth we live on called?|The crust|The core|The mantle|The atmosphere|The crust is the thin outer layer.
What is the hottest part of the Earth, at its center?|The core|The crust|The atmosphere|The ocean|The core is extremely hot.
What are tiny pieces of rock, sand and dead plants that plants grow in called?|Soil|Magma|Lava|Gas|Soil is a mixture of tiny rock pieces and decayed matter.
What do we call melted rock that comes out of a volcano?|Lava|Sand|Ash only|Gravel|Melted rock above ground is called lava.
What causes an earthquake?|Plates in the Earth's crust moving|The Moon changing|Heavy rain|The wind|Earthquakes occur when parts of the crust move suddenly.
What instrument is used to measure air temperature?|A thermometer|A barometer|An anemometer|A rain gauge|A thermometer measures temperature.
What instrument measures wind speed?|An anemometer|A thermometer|A barometer|A telescope|An anemometer measures wind speed.
What instrument measures air pressure?|A barometer|A thermometer|A ruler|A microscope|Barometers measure air pressure.
What is a force?|A push or a pull|A kind of light|A type of food|A sound|Forces change how things move.
What force slows a sliding object down when two surfaces rub together?|Friction|Gravity|Magnetism|Light|Friction opposes motion.
What unit do we use to measure force?|Newton|Meter|Gram|Second|The newton (N) is the SI unit of force.
Which tool measures the mass of an object?|A balance|A ruler|A thermometer|A stopwatch|A balance compares or measures mass.
What is the unit of mass in the metric system that we use for everyday objects?|The kilogram|The meter|The liter|The second|The kilogram is the base SI unit of mass.
What do we call the amount of space an object takes up?|Volume|Mass|Density|Weight|Volume is the space occupied.
Which of these is a renewable energy source?|Solar energy|Coal|Oil|Natural gas|The Sun keeps shining, so solar energy is renewable.
Which of these is a fossil fuel?|Coal|Wind|Sunlight|Water power|Coal formed from ancient plants.
What is a circuit?|A complete path for electricity to flow|A kind of battery|A kind of light|A type of metal|Electricity flows around a circuit.
What happens when a switch in a circuit is open?|The current stops|The current flows faster|The battery grows|The wire melts|An open switch breaks the circuit.
What material is a good conductor of electricity?|Copper|Rubber|Wood|Glass|Metals like copper let electricity flow easily.
What part of a lamp circuit stores and provides the energy?|The battery|The wire|The switch|The bulb's glass|A battery provides energy to the circuit.
What do we call a material that does NOT let heat or electricity pass through easily?|An insulator|A conductor|A circuit|A magnet|Rubber and plastic are insulators.
Which color of light is bent the most when passing through a prism?|Violet|Red|Green|Yellow|Violet bends the most; red the least.
What are the colors of the rainbow in order, starting with red?|Red, orange, yellow, green, blue, indigo, violet|Red, yellow, orange, green, blue, violet, indigo|Violet, blue, red, yellow, green, orange, indigo|Blue, red, green, yellow, orange, violet, indigo|The order is red, orange, yellow, green, blue, indigo, violet.
What do we call a pattern of changing air pressure and temperature, like rain or sun?|Weather|Climate|Season|Gravity|Weather is the day-to-day conditions.
What is climate?|The usual weather of a place over many years|The weather today|The weather tomorrow|The color of the sky|Climate is long-term average weather.
`);
    H('science', 5, 8, `
What is photosynthesis?|The process plants use to make food from light, water and carbon dioxide|The process of animals breathing|The process of water turning to vapor|The process of rock forming|Plants make glucose and release oxygen.
What is the green pigment in plants that captures light?|Chlorophyll|Hemoglobin|Keratin|Melanin|Chlorophyll absorbs light for photosynthesis.
Where in a plant cell does photosynthesis happen?|Chloroplasts|Mitochondria|Nucleus|Vacuole|Chloroplasts contain chlorophyll.
Which organelle is called the powerhouse of the cell?|Mitochondria|Nucleus|Ribosome|Cell wall|Mitochondria release energy from food through respiration.
Which part of the cell contains the genetic material (DNA)?|Nucleus|Cell wall|Vacuole|Cytoplasm|The nucleus holds the DNA.
Which structure gives plant cells their rigid shape?|Cell wall|Cell membrane|Nucleus|Mitochondria|The cell wall is made of cellulose.
Which structure controls what enters and leaves a cell?|Cell membrane|Cell wall|Chloroplast|Nucleus|The membrane is a selective barrier.
What is the basic unit of life?|The cell|The atom|The organ|The tissue|All living things are made of cells.
What do we call a group of similar cells working together?|A tissue|An organ|A system|An atom|Tissues form organs.
What does DNA carry?|Genetic information|Oxygen|Energy only|Water|DNA contains the instructions for living things.
What do we call different forms of a gene?|Alleles|Enzymes|Proteins|Tissues|Alleles are versions of the same gene.
What is a mutation?|A change in DNA|A kind of cell|A type of food|A type of wave|A mutation is a change in the genetic code.
What are the building blocks of proteins?|Amino acids|Sugars|Fatty acids|Vitamins|Proteins are made of chains of amino acids.
Which type of blood cell carries oxygen?|Red blood cell|White blood cell|Platelet|Plasma|Red blood cells contain hemoglobin.
Which type of blood cell helps fight infection?|White blood cell|Red blood cell|Platelet|Plasma|White blood cells are part of the immune system.
Which blood vessels carry blood away from the heart?|Arteries|Veins|Capillaries|Nerves|Arteries carry blood away from the heart.
Which are the smallest blood vessels?|Capillaries|Arteries|Veins|Nerves|Capillaries are tiny and exchange materials with tissues.
What is the main function of the lungs?|Exchange oxygen and carbon dioxide|Pump blood|Digest food|Filter blood|Gas exchange happens in the alveoli.
What is the function of the small intestine?|Absorbing nutrients from food|Storing urine|Making bile|Pumping blood|Most nutrient absorption happens in the small intestine.
What is the function of the kidneys?|Filtering blood and making urine|Pumping blood|Digesting protein|Making hormones for the brain only|Kidneys remove waste and extra water from blood.
Which part of the nervous system sends signals around the body?|Nerves|Bones|Muscles|Veins|Nerves carry electrical messages.
What do we call the chemical messengers that travel in the blood?|Hormones|Enzymes|Vitamins|Minerals|Hormones are released by glands.
What is the function of enzymes?|They speed up chemical reactions|They carry oxygen|They store energy only|They form bones|Enzymes are biological catalysts.
Which organ system protects the body from disease?|Immune system|Skeletal system|Digestive system|Endocrine system|The immune system defends against germs.
Which vitamin do we make when sunlight shines on our skin?|Vitamin D|Vitamin A|Vitamin C|Vitamin B12|Sunlight helps the skin make vitamin D.
Which nutrient is the main source of energy for the body?|Carbohydrates|Vitamins|Water only|Minerals|Carbohydrates provide quick energy.
Which nutrient is needed for growth and repair?|Protein|Water only|Salt|Fiber|Proteins build and repair tissues.
Which gas makes up most of Earth's atmosphere?|Nitrogen|Oxygen|Carbon dioxide|Hydrogen|About 78 percent of air is nitrogen.
Approximately what percent of air is oxygen?|21 percent|50 percent|78 percent|1 percent|Air is about 21 percent oxygen.
What is the layer of gases around the Earth called?|The atmosphere|The crust|The mantle|The ocean|The atmosphere surrounds the planet.
What is the name of the layer of the atmosphere closest to the ground?|Troposphere|Stratosphere|Mesosphere|Thermosphere|Weather happens in the troposphere.
Which layer of the atmosphere contains the ozone layer?|Stratosphere|Troposphere|Mesosphere|Exosphere|The ozone layer is in the stratosphere.
What is the greenhouse effect?|Gases in the atmosphere trapping heat|The cooling of the Earth|The growing of plants indoors|The reflection of all sunlight|Greenhouse gases keep Earth warm.
Which gas is a major greenhouse gas produced when fossil fuels burn?|Carbon dioxide|Helium|Neon|Argon|Burning fuels releases carbon dioxide.
What are the three main types of rock?|Igneous, sedimentary, metamorphic|Hard, soft, medium|Red, black, white|Solid, liquid, gas|These are the three rock types.
What do we call the slow movement of Earth's crust in large pieces?|Plate tectonics|Erosion|Weathering|Deposition|Plates move a few centimeters each year.
What do we call the breaking down of rocks into smaller pieces by wind, water or ice?|Weathering|Condensation|Photosynthesis|Combustion|Weathering breaks rock into sediment.
What is erosion?|The moving of weathered rock and soil by wind, water or ice|The forming of a volcano|The melting of ice only|The growing of plants|Erosion carries sediment from one place to another.
What is a renewable resource?|A resource that can be replaced naturally in a short time|A resource that is used up forever|A kind of fossil fuel|A kind of metal|Wind and sunlight are renewable.
What is a non-renewable resource?|A resource that takes millions of years to form|A resource that never runs out|Wind|Sunlight|Coal and oil are non-renewable.
Which is a chemical change?|Burning wood|Melting ice|Cutting paper|Breaking glass|Burning makes new substances.
Which is a physical change?|Melting ice|Burning wood|Rusting iron|Baking a cake|Melting changes state but not the substance.
What happens to particles when a substance is heated?|They move faster|They stop moving|They disappear|They shrink to nothing|Heat gives particles more energy.
What is a mixture?|Two or more substances that are not chemically joined|One pure element|A single atom|A kind of compound|A mixture can be separated by physical means.
Which method separates salt from salt water?|Evaporation|Filtering|Using a magnet|Sieving|Evaporating the water leaves salt behind.
Which method separates sand from water?|Filtering|Evaporation|Using a magnet|Burning|A filter traps the sand.
What is a solution?|A mixture where one substance dissolves in another|A mixture of solids only|A kind of acid|A kind of metal|Salt dissolves in water to make a solution.
What is the pH of a neutral substance like pure water?|7|0|14|1|A pH of 7 is neutral.
Which of these is an acid?|Lemon juice|Soap|Baking soda|Bleach|Lemon juice contains citric acid.
Which particle has a positive charge?|Proton|Electron|Neutron|Photon|Protons are positive.
Which particle has a negative charge?|Electron|Proton|Neutron|Nucleus|Electrons are negative.
Which particle has no electrical charge?|Neutron|Proton|Electron|Ion|Neutrons are neutral.
Where are protons and neutrons found in an atom?|In the nucleus|Orbiting the nucleus|Outside the atom|Only in molecules|The nucleus contains protons and neutrons.
What is the speed of light, approximately?|300,000 kilometers per second|300 kilometers per second|3,000 kilometers per hour|30 kilometers per second|Light travels about 300,000 km per second.
Which is faster, sound or light?|Light|Sound|They are the same|It depends on the weather|Light travels much faster than sound.
Does sound travel through a vacuum (empty space)?|No|Yes|Only for loud sounds|Only for high sounds|Sound needs a medium such as air or water.
What does a convex lens do to light?|Brings rays together (converges)|Spreads rays out only|Absorbs all light|Makes light heavier|Convex lenses focus light.
What is the term for light bouncing off a surface?|Reflection|Refraction|Absorption|Diffraction|Reflection is light bouncing back.
What is the term for light bending as it passes from air into water?|Refraction|Reflection|Absorption|Insulation|Refraction is bending caused by a change in speed.
What does a transformer do?|Changes the voltage of electricity|Makes electricity from the Sun|Stores a charge|Measures current|Transformers step voltage up or down.
Which instrument measures electric current?|Ammeter|Voltmeter|Thermometer|Barometer|An ammeter measures current in amps.
Which instrument measures voltage?|Voltmeter|Ammeter|Thermometer|Anemometer|A voltmeter measures potential difference.
What kind of energy does a moving object have?|Kinetic energy|Potential energy|Chemical energy|Nuclear energy|Moving things have kinetic energy.
What kind of energy does a stretched rubber band have?|Elastic potential energy|Kinetic energy|Sound energy|Light energy|Stored energy in a stretched band is elastic potential.
What does the law of conservation of energy say?|Energy cannot be created or destroyed, only changed|Energy is always lost|Energy can be made from nothing|Energy only exists in light|Energy changes form but the total stays the same.
What is the main gas in the Sun?|Hydrogen|Oxygen|Carbon dioxide|Iron|The Sun is mostly hydrogen and helium.
What is a galaxy?|A huge group of stars, gas and dust held together by gravity|A single star|A kind of planet|A type of moon|Our galaxy is the Milky Way.
What is the name of our galaxy?|The Milky Way|Andromeda|The Sombrero Galaxy|The Whirlpool Galaxy|Earth is in the Milky Way.
What is a light-year a unit of?|Distance|Time|Speed|Mass|A light-year is how far light travels in one year.
Which planet has the most noticeable rings?|Saturn|Mars|Mercury|Earth|Saturn's rings are the most visible.
What force keeps the planets in orbit around the Sun?|Gravity|Magnetism|Friction|Sound|The Sun's gravity holds planets in orbit.
Who developed the theory of gravity and laws of motion?|Isaac Newton|Albert Einstein|Charles Darwin|Marie Curie|Newton published the laws of motion and universal gravitation.
Who proposed the theory of evolution by natural selection?|Charles Darwin|Isaac Newton|Marie Curie|Galileo|Darwin published On the Origin of Species in 1859.
Who is known for the theory of relativity?|Albert Einstein|Isaac Newton|Galileo Galilei|Louis Pasteur|Einstein developed relativity.
Who discovered penicillin?|Alexander Fleming|Louis Pasteur|Marie Curie|Edward Jenner|Fleming noticed mold killing bacteria in 1928.
Who is known for research on radioactivity and won two Nobel Prizes?|Marie Curie|Rosalind Franklin|Ada Lovelace|Florence Nightingale|Marie Curie won Nobel Prizes in physics and chemistry.
Who made the first successful smallpox vaccine?|Edward Jenner|Alexander Fleming|Marie Curie|Isaac Newton|Jenner developed the vaccine in 1796.
Who first used a telescope to study the Moon and Jupiter's moons in the early 1600s?|Galileo Galilei|Isaac Newton|Albert Einstein|Charles Darwin|Galileo observed moons orbiting Jupiter.
Who is known as the father of modern genetics, from his pea plant experiments?|Gregor Mendel|Charles Darwin|Louis Pasteur|Isaac Newton|Mendel studied inheritance in pea plants.
Which Indian scientist won the Nobel Prize in Physics in 1930 for work on light scattering?|C. V. Raman|Homi Bhabha|A. P. J. Abdul Kalam|Vikram Sarabhai|Raman discovered the Raman effect.
`);
    H('science', 2, 8, `
What do we call the process of living things making more of their own kind?|Reproduction|Respiration|Digestion|Excretion|Reproduction produces new living things.
What gas do humans breathe in that the body needs?|Oxygen|Nitrogen|Helium|Methane|Our bodies use oxygen to release energy from food.
What gas do humans breathe out?|Carbon dioxide|Oxygen only|Helium|Hydrogen|We breathe out carbon dioxide along with other gases.
How many bones does an adult human body have, approximately?|206|106|306|56|An adult has 206 bones.
Which is the largest organ of the human body?|Skin|Heart|Brain|Liver|The skin covers the whole body.
Which part of the body controls thinking and memory?|Brain|Stomach|Kidney|Lung|The brain is the control center.
Which bone protects your brain?|Skull|Rib|Femur|Spine|The skull encloses the brain.
Which bones protect your heart and lungs?|Ribs|Skull|Femur|Pelvis|The rib cage protects the chest organs.
What is the longest bone in the human body?|Femur (thigh bone)|Humerus|Rib|Skull|The femur is the longest bone.
What do muscles do?|Pull on bones to make us move|Carry oxygen|Digest food|Make hormones|Muscles contract to move bones.
What helps move food down from the mouth to the stomach?|The esophagus|The windpipe|The kidney|The heart|The esophagus carries food to the stomach.
Where does most digestion of food start?|The mouth|The knee|The ear|The hand|Chewing starts digestion.
What substance is made in the mouth to help digest food?|Saliva|Blood|Bile|Sweat|Saliva begins to break food down.
What does the digestive system do?|Breaks food down so the body can use it|Moves the body|Controls thinking|Makes sounds|Digestion extracts nutrients from food.
`);
  });

})(window);
