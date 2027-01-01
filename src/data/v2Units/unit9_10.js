import { V2_DAY_SCHEDULE } from '../v2WordSchedule.js';

export const V2_DAYS_49_TO_60 = [
  // =========================================================================
  // DAY 49 — Why? Because! Nature Detective
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[48],
    newWords: [
      { id: 'd49-because', en: 'because', tr: 'çünkü', de: 'weil', emoji: '💡', exampleEn: 'I like the forest because it is green.', exampleTr: 'Ormanı seviyorum çünkü yeşil.', exampleDe: 'Ich mag den Wald, weil er grün ist.' },
      { id: 'd49-forest', en: 'forest', tr: 'orman', de: 'Wald', emoji: '🌲', exampleEn: 'Tall trees live in the forest.', exampleTr: 'Uzun ağaçlar ormanda yaşar.', exampleDe: 'Hohe Bäume wachsen im Wald.' },
      { id: 'd49-river', en: 'river', tr: 'nehir', de: 'Fluss', emoji: '🏞️', exampleEn: 'The blue river is cool today.', exampleTr: 'Mavi nehir bugün serin.', exampleDe: 'Der blaue Fluss ist heute kühl.' },
      { id: 'd49-mountain', en: 'mountain', tr: 'dağ', de: 'Berg', emoji: '⛰️', exampleEn: 'We climb a high mountain!', exampleTr: 'Yüksek bir dağa tırmanıyoruz!', exampleDe: 'Wir steigen auf einen hohen Berg!' },
      { id: 'd49-waterfall', en: 'waterfall', tr: 'şelale', de: 'Wasserfall', emoji: '💧', exampleEn: 'Listen to the loud waterfall!', exampleTr: 'Gürültülü şelaleyi dinle!', exampleDe: 'Hör den lauten Wasserfall!' },
      { id: 'd49-leaf', en: 'leaf', tr: 'yaprak', de: 'Blatt', emoji: '🍃', exampleEn: 'Look at the green leaf on the rock.', exampleTr: 'Kayanın üstündeki yeşil yaprağa bak.', exampleDe: 'Schau dir das grüne Blatt auf dem Felsen an.' },
    ],
    miniChantLines: [
      { en: 'Why do we hike up the mountain high?', tr: 'Neden yüksek dağa tırmanıyoruz?', de: 'Warum wandern wir den hohen Berg hinauf?', emoji: '⛰️' },
      { en: 'Because we can see the blue sky!', tr: 'Çünkü mavi gökyüzünü görebiliriz!', de: 'Weil wir den blauen Himmel sehen können!', emoji: '💡' },
      { en: 'A river, a waterfall, trees in the forest!', tr: 'Bir nehir, bir şelale, ormanda ağaçlar!', de: 'Ein Fluss, ein Wasserfall, Bäume im Wald!', emoji: '🌲' },
      { en: 'Nature is happy and we are too!', tr: 'Doğa mutlu ve biz de öyleyiz!', de: 'Die Natur ist glücklich und wir auch!', emoji: '🍃' },
    ],
    questions: [
      {
        id: 'd49-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'I love the river because it is cool.',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'I love the river because it is cool.', isCorrect: true },
          { id: 'b', textEn: 'I love the oven because it is loud.', isCorrect: false },
          { id: 'c', textEn: 'I love the coin because it is sour.', isCorrect: false },
        ],
      },
      {
        id: 'd49-q2', type: 'complete_blank', isReview: false,
        promptEn: 'Why do you wear a jacket? ___ it is cold!', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'Because', isCorrect: true },
          { id: 'b', textEn: 'Market', isCorrect: false },
          { id: 'c', textEn: 'Recipe', isCorrect: false },
        ],
      },
      {
        id: 'd49-q3', type: 'situation_pick', isReview: false,
        promptEn: 'You see water falling down a high rock. What is it?', promptTr: 'Yüksek kayadan akan su görüyorsun. Bu nedir?', promptDe: 'Du siehst Wasser von einem hohen Felsen fallen. Was ist das?',
        options: [
          { id: 'a', textEn: 'It is a waterfall!', isCorrect: true },
          { id: 'b', textEn: 'It is a sandwich!', isCorrect: false },
          { id: 'c', textEn: 'It is a pencil!', isCorrect: false },
        ],
      },
      {
        id: 'd49-q4', type: 'complete_blank', isReview: false,
        promptEn: 'Tall green trees grow in the ___.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'forest', isCorrect: true },
          { id: 'b', textEn: 'apron', isCorrect: false },
          { id: 'c', textEn: 'menu', isCorrect: false },
        ],
      },
      {
        id: 'd49-q5', type: 'situation_pick', isReview: false,
        promptEn: 'Look at the tree! What is small and green?', promptTr: 'Ağaca bak! Küçük ve yeşil olan nedir?', promptDe: 'Schau den Baum an! Was ist klein und grün?',
        options: [
          { id: 'a', textEn: 'A leaf!', isCorrect: true },
          { id: 'b', textEn: 'A mountain!', isCorrect: false },
          { id: 'c', textEn: 'A soup!', isCorrect: false },
        ],
      },
      {
        id: 'd49-q6', type: 'complete_blank', isReview: true,
        promptEn: 'This tomato soup is ___!', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'delicious', isCorrect: true },
          { id: 'b', textEn: 'tall', isCorrect: false },
          { id: 'c', textEn: 'rock', isCorrect: false },
        ],
      },
      {
        id: 'd49-q7', type: 'complete_blank', isReview: true,
        promptEn: 'I have got a blue ___ for school.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'backpack', isCorrect: true },
          { id: 'b', textEn: 'river', isCorrect: false },
          { id: 'c', textEn: 'flavor', isCorrect: false },
        ],
      },
      {
        id: 'd49-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the leaves!', promptTr: 'Yaprakları say!', promptDe: 'Zähl die Blätter!',
        sceneVisual: { layout: 'count', subjectEmoji: '🍃', anchorEmoji: '', count: 3, colorHex: '#16a34a' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: false },
          { id: 'b', textEn: 'There are three.', isCorrect: true },
          { id: 'c', textEn: 'There are six.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd49-sb1', targetWords: ['I', 'like', 'the', 'forest', 'because', 'it', 'is', 'green.'], distractorWords: ['hot', 'sour'], fullEn: 'I like the forest because it is green.', hintTr: 'Ormanı seviyorum çünkü yeşil.', hintDe: 'Ich mag den Wald, weil er grün ist.' },
      { id: 'd49-sb2', targetWords: ['We', 'climb', 'the', 'high', 'mountain.'], distractorWords: ['swim', 'cold'], fullEn: 'We climb the high mountain.', hintTr: 'Yüksek dağa tırmanıyoruz.', hintDe: 'Wir steigen auf den hohen Berg.' },
      { id: 'd49-sb3', targetWords: ['The', 'waterfall', 'is', 'loud', 'and', 'cool.'], distractorWords: ['quiet', 'sad'], fullEn: 'The waterfall is loud and cool.', hintTr: 'Şelale gürültülü ve serin.', hintDe: 'Der Wasserfall ist laut und kühl.' },
    ],
    speakTargets: [
      { en: 'Why? Because it is fun!', tr: 'Neden? Çünkü eğlenceli!', de: 'Warum? Weil es Spaß macht!', emoji: '💡' },
      { en: 'Let us hike in the forest!', tr: 'Ormanda yürüyüş yapalım!', de: 'Lass uns im Wald wandern!', emoji: '🌲' },
      { en: 'Look at that high mountain!', tr: 'Şu yüksek dağa bak!', de: 'Schau dir diesen hohen Berg an!', emoji: '⛰️' },
      { en: 'The river is cool and blue.', tr: 'Nehir serin ve mavi.', de: 'Der Fluss ist kühl und blau.', emoji: '🏞️' },
    ],
  },

  // =========================================================================
  // DAY 50 — Dinosaur Museum: Was & Were
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[49],
    newWords: [
      { id: 'd50-dinosaur', en: 'dinosaur', tr: 'dinozor', de: 'Dinosaurier', emoji: '🦕', exampleEn: 'That dinosaur was very big!', exampleTr: 'Şu dinozor çok büyüktü!', exampleDe: 'Dieser Dinosaurier war sehr groß!' },
      { id: 'd50-fossil', en: 'fossil', tr: 'fosil', de: 'Fossil', emoji: '🪨', exampleEn: 'The old fossils were in the rock.', exampleTr: 'Eski fosiller kayanın içindeydi.', exampleDe: 'Die alten Fossilien waren im Felsen.' },
      { id: 'd50-giant', en: 'giant', tr: 'devasa', de: 'riesig', emoji: '🏔️', exampleEn: 'Its tail was long and giant.', exampleTr: 'Kuyruğu uzun ve devasaydı.', exampleDe: 'Sein Schwanz war lang und riesig.' },
      { id: 'd50-museum', en: 'museum', tr: 'müze', de: 'Museum', emoji: '🏛️', exampleEn: 'We went to the museum yesterday.', exampleTr: 'Dün müzeye gittik.', exampleDe: 'Gestern gingen wir ins Museum.' },
      { id: 'd50-roar', en: 'roar', tr: 'kükremek', de: 'brüllen', emoji: '🦖', exampleEn: 'Did the giant dinosaur roar?', exampleTr: 'Dev dinozor kükredi mi?', exampleDe: 'Hat der riesige Dinosaurier gebrüllt?' },
      { id: 'd50-skeleton', en: 'skeleton', tr: 'iskelet', de: 'Skelett', emoji: '🦴', exampleEn: 'Look at the dinosaur skeleton!', exampleTr: 'Dinozor iskeletine bak!', exampleDe: 'Schau dir das Dinosaurier-Skelett an!' },
    ],
    miniChantLines: [
      { en: 'At the museum, what did we see?', tr: 'Müzede ne gördük?', de: 'Was haben wir im Museum gesehen?', emoji: '🏛️' },
      { en: 'A giant dinosaur skeleton, tall as a tree!', tr: 'Ağaç kadar uzun dev bir dinozor iskeleti!', de: 'Ein riesiges Dino-Skelett, hoch wie ein Baum!', emoji: '🦕' },
      { en: 'Its fossils were old, its roar was loud!', tr: 'Fosilleri eskiydi, kükremesi yüksekti!', de: 'Seine Fossilien waren alt, sein Brüllen laut!', emoji: '🦖' },
      { en: 'Amazing bones from long ago!', tr: 'Çok uzun zaman öncesinden harika kemikler!', de: 'Erstaunliche Knochen von vor langer Zeit!', emoji: '🦴' },
    ],
    questions: [
      {
        id: 'd50-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'The giant dinosaur was amazing!',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'The giant dinosaur was amazing!', isCorrect: true },
          { id: 'b', textEn: 'The small spoon was spicy!', isCorrect: false },
          { id: 'c', textEn: 'The blue leaf was loud!', isCorrect: false },
        ],
      },
      {
        id: 'd50-q2', type: 'complete_blank', isReview: false,
        promptEn: 'The old fossils ___ in the museum.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'were', isCorrect: true },
          { id: 'b', textEn: 'was', isCorrect: false },
          { id: 'c', textEn: 'is', isCorrect: false },
        ],
      },
      {
        id: 'd50-q3', type: 'situation_pick', isReview: false,
        promptEn: 'You want to see old dinosaur bones. Where do you go?', promptTr: 'Eski dinozor kemiklerini görmek istiyorsun. Nereye gidersin?', promptDe: 'Du willst alte Dino-Knochen sehen. Wohin gehst du?',
        options: [
          { id: 'a', textEn: 'To the museum!', isCorrect: true },
          { id: 'b', textEn: 'To the oven!', isCorrect: false },
          { id: 'c', textEn: 'To the market!', isCorrect: false },
        ],
      },
      {
        id: 'd50-q4', type: 'complete_blank', isReview: false,
        promptEn: 'The dinosaur ___ very big and long.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'was', isCorrect: true },
          { id: 'b', textEn: 'were', isCorrect: false },
          { id: 'c', textEn: 'are', isCorrect: false },
        ],
      },
      {
        id: 'd50-q5', type: 'situation_pick', isReview: false,
        promptEn: 'What loud sound can a T-Rex make?', promptTr: 'Bir dinozor hangi yüksek sesi çıkarabilir?', promptDe: 'Welches laute Geräusch macht ein Dino?',
        options: [
          { id: 'a', textEn: 'It can roar!', isCorrect: true },
          { id: 'b', textEn: 'It can bake!', isCorrect: false },
          { id: 'c', textEn: 'It can chop!', isCorrect: false },
        ],
      },
      {
        id: 'd50-q6', type: 'complete_blank', isReview: true,
        promptEn: 'I like the river ___ it is cool.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'because', isCorrect: true },
          { id: 'b', textEn: 'apron', isCorrect: false },
          { id: 'c', textEn: 'carrot', isCorrect: false },
        ],
      },
      {
        id: 'd50-q7', type: 'complete_blank', isReview: true,
        promptEn: 'Do we have ___ fresh salad?', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'any', isCorrect: true },
          { id: 'b', textEn: 'much', isCorrect: false },
          { id: 'c', textEn: 'was', isCorrect: false },
        ],
      },
      {
        id: 'd50-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the dinosaurs!', promptTr: 'Dinozorları say!', promptDe: 'Zähl die Dinosaurier!',
        sceneVisual: { layout: 'count', subjectEmoji: '🦕', anchorEmoji: '', count: 2, colorHex: '#10b981' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: true },
          { id: 'b', textEn: 'There are five.', isCorrect: false },
          { id: 'c', textEn: 'There are ten.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd50-sb1', targetWords: ['The', 'dinosaur', 'was', 'giant!'], distractorWords: ['were', 'small'], fullEn: 'The dinosaur was giant!', hintTr: 'Dinozor devasaydı!', hintDe: 'Der Dinosaurier war riesig!' },
      { id: 'd50-sb2', targetWords: ['The', 'fossils', 'were', 'very', 'old.'], distractorWords: ['was', 'sweet'], fullEn: 'The fossils were very old.', hintTr: 'Fosiller çok eskiydi.', hintDe: 'Die Fossilien waren sehr alt.' },
      { id: 'd50-sb3', targetWords: ['We', 'saw', 'a', 'skeleton', 'at', 'the', 'museum.'], distractorWords: ['oven', 'hot'], fullEn: 'We saw a skeleton at the museum.', hintTr: 'Müzede bir iskelet gördük.', hintDe: 'Wir sahen ein Skelett im Museum.' },
    ],
    speakTargets: [
      { en: 'The dinosaur was giant!', tr: 'Dinozor devasaydı!', de: 'Der Dinosaurier war riesig!', emoji: '🦕' },
      { en: 'The fossils were in the museum.', tr: 'Fosiller müzedeydi.', de: 'Die Fossilien waren im Museum.', emoji: '🏛️' },
      { en: 'Look at that long skeleton!', tr: 'Şu uzun iskelete bak!', de: 'Schau dir dieses lange Skelett an!', emoji: '🦴' },
      { en: 'Roar like a big dinosaur!', tr: 'Büyük bir dinozor gibi kükre!', de: 'Brüll wie ein großer Dinosaurier!', emoji: '🦖' },
    ],
  },

  // =========================================================================
  // DAY 51 — Bugs, Ocean & Secret Creatures
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[50],
    newWords: [
      { id: 'd51-butterfly', en: 'butterfly', tr: 'kelebek', de: 'Schmetterling', emoji: '🦋', exampleEn: 'The butterfly has got colorful wings.', exampleTr: 'Kelebeğin renkli kanatları var.', exampleDe: 'Der Schmetterling hat bunte Flügel.' },
      { id: 'd51-spider', en: 'spider', tr: 'örümcek', de: 'Spinne', emoji: '🕷️', exampleEn: 'A spider has got eight legs.', exampleTr: 'Bir örümceğin sekiz bacağı var.', exampleDe: 'Eine Spinne hat acht Beine.' },
      { id: 'd51-beetle', en: 'beetle', tr: 'böcek', de: 'Käfer', emoji: '🪲', exampleEn: 'That small beetle lives on a leaf.', exampleTr: 'Şu küçük böcek yaprakta yaşar.', exampleDe: 'Dieser kleine Käfer lebt auf einem Blatt.' },
      { id: 'd51-shark', en: 'shark', tr: 'köpekbalığı', de: 'Hai', emoji: '🦈', exampleEn: 'A shark lives in the deep ocean.', exampleTr: 'Köpekbalığı derin okyanusta yaşar.', exampleDe: 'Ein Hai lebt im tiefen Ozean.' },
      { id: 'd51-jellyfish', en: 'jellyfish', tr: 'denizanası', de: 'Qualle', emoji: '🪼', exampleEn: 'The jellyfish swims in the sea.', exampleTr: 'Denizanası denizde yüzer.', exampleDe: 'Die Qualle schwimmt im Meer.' },
      { id: 'd51-coral', en: 'coral', tr: 'mercan', de: 'Koralle', emoji: '🪸', exampleEn: 'Fish live in the colorful coral.', exampleTr: 'Balıklar renkli mercanda yaşar.', exampleDe: 'Fische leben in den bunten Korallen.' },
    ],
    miniChantLines: [
      { en: 'A butterfly flies with colorful wings!', tr: 'Kelebek renkli kanatlarıyla uçar!', de: 'Ein Schmetterling fliegt mit bunten Flügeln!', emoji: '🦋' },
      { en: 'A spider has got eight little legs!', tr: 'Örümceğin sekiz küçük bacağı var!', de: 'Eine Spinne hat acht kleine Beine!', emoji: '🕷️' },
      { en: 'A shark and a jellyfish swim in the sea!', tr: 'Köpekbalığı ve denizanası denizde yüzer!', de: 'Ein Hai und eine Qualle schwimmen im Meer!', emoji: '🦈' },
      { en: 'Look at the coral, one, two, three!', tr: 'Mercana bak, bir, iki, üç!', de: 'Schau dir die Koralle an, eins, zwei, drei!', emoji: '🪸' },
    ],
    questions: [
      {
        id: 'd51-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'A spider has got eight legs.',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'A spider has got eight legs.', isCorrect: true },
          { id: 'b', textEn: 'A shark has got blue wings.', isCorrect: false },
          { id: 'c', textEn: 'A leaf has got a menu.', isCorrect: false },
        ],
      },
      {
        id: 'd51-q2', type: 'complete_blank', isReview: false,
        promptEn: 'A shark ___ in the deep ocean.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'lives', isCorrect: true },
          { id: 'b', textEn: 'bakes', isCorrect: false },
          { id: 'c', textEn: 'chops', isCorrect: false },
        ],
      },
      {
        id: 'd51-q3', type: 'situation_pick', isReview: false,
        promptEn: 'Which creature has got colorful wings and flies?', promptTr: 'Hangi canlının renkli kanatları vardır ve uçar?', promptDe: 'Welches Tier hat bunte Flügel und fliegt?',
        options: [
          { id: 'a', textEn: 'A butterfly!', isCorrect: true },
          { id: 'b', textEn: 'A shark!', isCorrect: false },
          { id: 'c', textEn: 'A rock!', isCorrect: false },
        ],
      },
      {
        id: 'd51-q4', type: 'complete_blank', isReview: false,
        promptEn: 'The jellyfish swims near the colorful ___.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'coral', isCorrect: true },
          { id: 'b', textEn: 'pencil', isCorrect: false },
          { id: 'c', textEn: 'trophy', isCorrect: false },
        ],
      },
      {
        id: 'd51-q5', type: 'situation_pick', isReview: false,
        promptEn: 'You see a small bug walking on a green leaf. What is it?', promptTr: 'Yeşil yaprakta yürüyen küçük bir böcek görüyorsun. Bu nedir?', promptDe: 'Du siehst einen kleinen Käfer auf einem Blatt. Was ist das?',
        options: [
          { id: 'a', textEn: 'It is a beetle!', isCorrect: true },
          { id: 'b', textEn: 'It is a museum!', isCorrect: false },
          { id: 'c', textEn: 'It is a sandwich!', isCorrect: false },
        ],
      },
      {
        id: 'd51-q6', type: 'complete_blank', isReview: true,
        promptEn: 'The dinosaur ___ very tall.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'was', isCorrect: true },
          { id: 'b', textEn: 'were', isCorrect: false },
          { id: 'c', textEn: 'many', isCorrect: false },
        ],
      },
      {
        id: 'd51-q7', type: 'complete_blank', isReview: true,
        promptEn: 'I love the forest ___ of the tall trees.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'because', isCorrect: true },
          { id: 'b', textEn: 'often', isCorrect: false },
          { id: 'c', textEn: 'never', isCorrect: false },
        ],
      },
      {
        id: 'd51-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the butterflies!', promptTr: 'Kelebekleri say!', promptDe: 'Zähl die Schmetterlinge!',
        sceneVisual: { layout: 'count', subjectEmoji: '🦋', anchorEmoji: '', count: 4, colorHex: '#06b6d4' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: false },
          { id: 'b', textEn: 'There are four.', isCorrect: true },
          { id: 'c', textEn: 'There are seven.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd51-sb1', targetWords: ['A', 'shark', 'lives', 'in', 'the', 'ocean.'], distractorWords: ['on', 'tree'], fullEn: 'A shark lives in the ocean.', hintTr: 'Köpekbalığı okyanusta yaşar.', hintDe: 'Ein Hai lebt im Ozean.' },
      { id: 'd51-sb2', targetWords: ['A', 'spider', 'has', 'got', 'eight', 'legs.'], distractorWords: ['have', 'wings'], fullEn: 'A spider has got eight legs.', hintTr: 'Örümceğin sekiz bacağı var.', hintDe: 'Eine Spinne hat acht Beine.' },
      { id: 'd51-sb3', targetWords: ['The', 'butterfly', 'is', 'colorful.'], distractorWords: ['salty', 'loud'], fullEn: 'The butterfly is colorful.', hintTr: 'Kelebek renklidir.', hintDe: 'Der Schmetterling ist bunt.' },
    ],
    speakTargets: [
      { en: 'The butterfly has got wings!', tr: 'Kelebeğin kanatları var!', de: 'Der Schmetterling hat Flügel!', emoji: '🦋' },
      { en: 'A jellyfish swims in the sea.', tr: 'Denizanası denizde yüzer.', de: 'Eine Qualle schwimmt im Meer.', emoji: '🪼' },
      { en: 'Look at the colorful coral!', tr: 'Renkli mercana bak!', de: 'Schau dir die bunte Koralle an!', emoji: '🪸' },
      { en: 'A spider has got eight legs.', tr: 'Örümceğin sekiz bacağı var.', de: 'Eine Spinne hat acht Beine.', emoji: '🕷️' },
    ],
  },

  // =========================================================================
  // DAY 52 — Plant a Seed: Science Growth
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[51],
    newWords: [
      { id: 'd52-seed', en: 'seed', tr: 'tohum', de: 'Samen', emoji: '🌰', exampleEn: 'Put the small seed in the soil.', exampleTr: 'Küçük tohumu toprağa koy.', exampleDe: 'Leg den kleinen Samen in die Erde.' },
      { id: 'd52-soil', en: 'soil', tr: 'toprak', de: 'Erde', emoji: '🟫', exampleEn: 'The plant grows in dark soil.', exampleTr: 'Bitki koyu toprakta büyür.', exampleDe: 'Die Pflanze wächst in dunkler Erde.' },
      { id: 'd52-root', en: 'root', tr: 'kök', de: 'Wurzel', emoji: '🫚', exampleEn: 'The root drinks water under the soil.', exampleTr: 'Kök toprağın altından su içer.', exampleDe: 'Die Wurzel trinkt Wasser unter der Erde.' },
      { id: 'd52-sunlight', en: 'sunlight', tr: 'güneş ışığı', de: 'Sonnenlicht', emoji: '☀️', exampleEn: 'Flowers need water and sunlight.', exampleTr: 'Çiçeklerin suya ve güneş ışığına ihtiyacı var.', exampleDe: 'Blumen brauchen Wasser und Sonnenlicht.' },
      { id: 'd52-flower', en: 'flower', tr: 'çiçek', de: 'Blume', emoji: '🌸', exampleEn: 'The seed turns into a pretty flower!', exampleTr: 'Tohum güzel bir çiçeğe dönüşür!', exampleDe: 'Der Samen wird zu einer schönen Blume!' },
      { id: 'd52-grow', en: 'grow', tr: 'büyümek', de: 'wachsen', emoji: '🌱', exampleEn: 'Watch the tall plant grow!', exampleTr: 'Uzun bitkinin büyümesini izle!', exampleDe: 'Schau zu, wie die hohe Pflanze wächst!' },
    ],
    miniChantLines: [
      { en: 'Put a little seed down in the soil!', tr: 'Küçük bir tohumu toprağa koy!', de: 'Leg einen kleinen Samen in die Erde!', emoji: '🌰' },
      { en: 'Give it water, rain, and sunlight!', tr: 'Ona su, yağmur ve güneş ışığı ver!', de: 'Gib ihm Wasser, Regen und Sonnenlicht!', emoji: '☀️' },
      { en: 'Roots grow down and stems grow tall!', tr: 'Kökler aşağı, gövdeler yukarı büyür!', de: 'Wurzeln wachsen nach unten, Stiele nach oben!', emoji: '🌱' },
      { en: 'Turn into a flower, bright and sweet!', tr: 'Parlak ve güzel bir çiçeğe dönüş!', de: 'Werde zu einer bunten, schönen Blume!', emoji: '🌸' },
    ],
    questions: [
      {
        id: 'd52-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'Plants need water and sunlight.',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'Plants need water and sunlight.', isCorrect: true },
          { id: 'b', textEn: 'Plants need drums and glue.', isCorrect: false },
          { id: 'c', textEn: 'Plants need coins and chips.', isCorrect: false },
        ],
      },
      {
        id: 'd52-q2', type: 'complete_blank', isReview: false,
        promptEn: 'The seed turns ___ a colorful flower.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'into', isCorrect: true },
          { id: 'b', textEn: 'under', isCorrect: false },
          { id: 'c', textEn: 'never', isCorrect: false },
        ],
      },
      {
        id: 'd52-q3', type: 'situation_pick', isReview: false,
        promptEn: 'What part of a plant drinks water under the soil?', promptTr: 'Bitkinin hangi kısmı toprağın altından su içer?', promptDe: 'Welcher Teil einer Pflanze trinkt Wasser unter der Erde?',
        options: [
          { id: 'a', textEn: 'The root!', isCorrect: true },
          { id: 'b', textEn: 'The crayon!', isCorrect: false },
          { id: 'c', textEn: 'The waiter!', isCorrect: false },
        ],
      },
      {
        id: 'd52-q4', type: 'complete_blank', isReview: false,
        promptEn: 'Watch the green plant ___ tall!', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'grow', isCorrect: true },
          { id: 'b', textEn: 'roar', isCorrect: false },
          { id: 'c', textEn: 'bake', isCorrect: false },
        ],
      },
      {
        id: 'd52-q5', type: 'situation_pick', isReview: false,
        promptEn: 'You want to plant a flower in the garden. Where does the seed go?', promptTr: 'Bahçeye çiçek ekmek istiyorsun. Tohum nereye gider?', promptDe: 'Du willst im Garten eine Blume pflanzen. Wohin kommt der Samen?',
        options: [
          { id: 'a', textEn: 'In the soil!', isCorrect: true },
          { id: 'b', textEn: 'In the oven!', isCorrect: false },
          { id: 'c', textEn: 'In the trophy!', isCorrect: false },
        ],
      },
      {
        id: 'd52-q6', type: 'complete_blank', isReview: true,
        promptEn: 'A butterfly has got colorful ___.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'wings', isCorrect: true },
          { id: 'b', textEn: 'coins', isCorrect: false },
          { id: 'c', textEn: 'forks', isCorrect: false },
        ],
      },
      {
        id: 'd52-q7', type: 'complete_blank', isReview: true,
        promptEn: 'The old fossils ___ in the museum.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'were', isCorrect: true },
          { id: 'b', textEn: 'was', isCorrect: false },
          { id: 'c', textEn: 'is', isCorrect: false },
        ],
      },
      {
        id: 'd52-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the flowers!', promptTr: 'Çiçekleri say!', promptDe: 'Zähl die Blumen!',
        sceneVisual: { layout: 'count', subjectEmoji: '🌸', anchorEmoji: '', count: 5, colorHex: '#ec4899' },
        options: [
          { id: 'a', textEn: 'There are three.', isCorrect: false },
          { id: 'b', textEn: 'There are five.', isCorrect: true },
          { id: 'c', textEn: 'There are nine.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd52-sb1', targetWords: ['Plants', 'need', 'water', 'and', 'sunlight.'], distractorWords: ['glue', 'sour'], fullEn: 'Plants need water and sunlight.', hintTr: 'Bitkilerin suya ve güneş ışığına ihtiyacı vardır.', hintDe: 'Pflanzen brauchen Wasser und Sonnenlicht.' },
      { id: 'd52-sb2', targetWords: ['The', 'seed', 'grows', 'in', 'the', 'soil.'], distractorWords: ['on', 'oven'], fullEn: 'The seed grows in the soil.', hintTr: 'Tohum toprakta büyür.', hintDe: 'Der Samen wächst in der Erde.' },
      { id: 'd52-sb3', targetWords: ['It', 'turns', 'into', 'a', 'flower.'], distractorWords: ['under', 'loud'], fullEn: 'It turns into a flower.', hintTr: 'Bir çiçeğe dönüşür.', hintDe: 'Es wird zu einer Blume.' },
    ],
    speakTargets: [
      { en: 'Put the seed in the soil.', tr: 'Tohumu toprağa koy.', de: 'Leg den Samen in die Erde.', emoji: '🌰' },
      { en: 'Plants need sunlight and air.', tr: 'Bitkilerin güneş ışığına ve havaya ihtiyacı var.', de: 'Pflanzen brauchen Sonnenlicht und Luft.', emoji: '☀️' },
      { en: 'Watch the flower grow tall!', tr: 'Çiçeğin uzun büyümesini izle!', de: 'Schau zu, wie die Blume hoch wächst!', emoji: '🌸' },
      { en: 'The roots are under the soil.', tr: 'Kökler toprağın altında.', de: 'Die Wurzeln sind unter der Erde.', emoji: '🌱' },
    ],
  },

  // =========================================================================
  // DAY 53 — Protect Our Earth: Should & Shouldn't
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[52],
    newWords: [
      { id: 'd53-recycle', en: 'recycle', tr: 'geri dönüştürmek', de: 'recyceln', emoji: '♻️', exampleEn: 'We should recycle paper and glass.', exampleTr: 'Kağıt ve camı geri dönüştürmeliyiz.', exampleDe: 'Wir sollten Papier und Glas recyceln.' },
      { id: 'd53-plastic', en: 'plastic', tr: 'plastik', de: 'Plastik', emoji: '🧴', exampleEn: 'Put plastic bottles in the bin.', exampleTr: 'Plastik şişeleri kutuya koy.', exampleDe: 'Wirf Plastikflaschen in den Mülleimer.' },
      { id: 'd53-trash', en: 'trash', tr: 'çöp', de: 'Müll', emoji: '🗑️', exampleEn: 'We should not drop trash in the park.', exampleTr: 'Parka çöp atmamalıyız.', exampleDe: 'Wir sollten keinen Müll in den Park werfen.' },
      { id: 'd53-earth', en: 'earth', tr: 'dünya', de: 'Erde', emoji: '🌍', exampleEn: 'Earth is our green home!', exampleTr: 'Dünya bizim yeşil evimiz!', exampleDe: 'Die Erde ist unser grünes Zuhause!' },
      { id: 'd53-save', en: 'save', tr: 'tasarruf etmek / korumak', de: 'sparen / retten', emoji: '💧', exampleEn: 'We should save water every day.', exampleTr: 'Her gün su tasarrufu yapmalıyız.', exampleDe: 'Wir sollten jeden Tag Wasser sparen.' },
      { id: 'd53-energy', en: 'energy', tr: 'enerji', de: 'Energie', emoji: '⚡', exampleEn: 'Turn off the lights to save energy.', exampleTr: 'Enerji tasarrufu için ışıkları kapat.', exampleDe: 'Mach das Licht aus, um Energie zu sparen.' },
    ],
    miniChantLines: [
      { en: 'We should help our Earth stay clean!', tr: 'Dünyamızın temiz kalmasına yardım etmeliyiz!', de: 'Wir sollten helfen, unsere Erde sauber zu halten!', emoji: '🌍' },
      { en: 'Recycle paper and plastic bottles!', tr: 'Kağıt ve plastik şişeleri geri dönüştür!', de: 'Recycel Papier und Plastikflaschen!', emoji: '♻️' },
      { en: 'We should not drop trash on the floor!', tr: 'Yere çöp atmamalıyız!', de: 'Wir sollten keinen Müll auf den Boden werfen!', emoji: '🗑️' },
      { en: 'Save water and energy for our future!', tr: 'Geleceğimiz için su ve enerji tasarrufu yap!', de: 'Spar Wasser und Energie für unsere Zukunft!', emoji: '⚡' },
    ],
    questions: [
      {
        id: 'd53-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'We should recycle plastic bottles.',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'We should recycle plastic bottles.', isCorrect: true },
          { id: 'b', textEn: 'We should drop trash in the river.', isCorrect: false },
          { id: 'c', textEn: 'We should eat loud drums.', isCorrect: false },
        ],
      },
      {
        id: 'd53-q2', type: 'complete_blank', isReview: false,
        promptEn: 'We ___ drop trash in the forest.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: "shouldn't", isCorrect: true },
          { id: 'b', textEn: 'should', isCorrect: false },
          { id: 'c', textEn: 'because', isCorrect: false },
        ],
      },
      {
        id: 'd53-q3', type: 'situation_pick', isReview: false,
        promptEn: 'You leave your bedroom. How do you save energy?', promptTr: 'Yatak odandan çıkıyorsun. Enerji tasarrufu nasıl yaparsın?', promptDe: 'Du verlässt dein Zimmer. Wie sparst du Energie?',
        options: [
          { id: 'a', textEn: 'I turn off the lights!', isCorrect: true },
          { id: 'b', textEn: 'I drop my trash!', isCorrect: false },
          { id: 'c', textEn: 'I buy more plastic!', isCorrect: false },
        ],
      },
      {
        id: 'd53-q4', type: 'complete_blank', isReview: false,
        promptEn: 'We should ___ water and energy.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'save', isCorrect: true },
          { id: 'b', textEn: 'roar', isCorrect: false },
          { id: 'c', textEn: 'chop', isCorrect: false },
        ],
      },
      {
        id: 'd53-q5', type: 'situation_pick', isReview: false,
        promptEn: 'You finish a plastic bottle. What should you do?', promptTr: 'Plastik şişeyi bitirdin. Ne yapmalısın?', promptDe: 'Du hast eine Plastikflasche ausgetrunken. Was solltest du tun?',
        options: [
          { id: 'a', textEn: 'I should recycle it!', isCorrect: true },
          { id: 'b', textEn: 'I should drop it in the sea!', isCorrect: false },
          { id: 'c', textEn: 'I should bake it!', isCorrect: false },
        ],
      },
      {
        id: 'd53-q6', type: 'complete_blank', isReview: true,
        promptEn: 'A seed needs water and ___ to grow.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'sunlight', isCorrect: true },
          { id: 'b', textEn: 'scissors', isCorrect: false },
          { id: 'c', textEn: 'menu', isCorrect: false },
        ],
      },
      {
        id: 'd53-q7', type: 'complete_blank', isReview: true,
        promptEn: 'A shark lives in the deep ___.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'ocean', isCorrect: true },
          { id: 'b', textEn: 'desk', isCorrect: false },
          { id: 'c', textEn: 'oven', isCorrect: false },
        ],
      },
      {
        id: 'd53-q8', type: 'scene_check', isReview: true,
        promptEn: 'Where is the plastic bottle?', promptTr: 'Plastik şişe nerede?', promptDe: 'Wo ist die Plastikflasche?',
        sceneVisual: { layout: 'in', subjectEmoji: '🧴', anchorEmoji: '🗑️', count: 1, colorHex: '#10b981' },
        options: [
          { id: 'a', textEn: 'It is in the bin.', isCorrect: true },
          { id: 'b', textEn: 'It is under the bin.', isCorrect: false },
          { id: 'c', textEn: 'It is on the bed.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd53-sb1', targetWords: ['We', 'should', 'recycle', 'paper.'], distractorWords: ['drop', 'sad'], fullEn: 'We should recycle paper.', hintTr: 'Kağıdı geri dönüştürmeliyiz.', hintDe: 'Wir sollten Papier recyceln.' },
      { id: 'd53-sb2', targetWords: ['We', "shouldn't", 'drop', 'trash.'], distractorWords: ['save', 'hot'], fullEn: "We shouldn't drop trash.", hintTr: 'Çöp atmamalıyız.', hintDe: 'Wir sollten keinen Müll werfen.' },
      { id: 'd53-sb3', targetWords: ['Save', 'energy', 'for', 'our', 'earth!'], distractorWords: ['sour', 'loud'], fullEn: 'Save energy for our earth!', hintTr: 'Dünyamız için enerji tasarrufu yap!', hintDe: 'Spar Energie für unsere Erde!' },
    ],
    speakTargets: [
      { en: 'We should keep Earth clean!', tr: 'Dünyamızı temiz tutmalıyız!', de: 'Wir sollten die Erde sauber halten!', emoji: '🌍' },
      { en: 'Recycle plastic and paper!', tr: 'Plastiği ve kağıdı geri dönüştür!', de: 'Recycel Plastik und Papier!', emoji: '♻️' },
      { en: 'Turn off the lights to save energy.', tr: 'Enerji tasarrufu için ışıkları kapat.', de: 'Mach das Licht aus, um Energie zu sparen.', emoji: '⚡' },
      { en: "We shouldn't drop trash!", tr: 'Çöp atmamalıyız!', de: 'Wir sollten keinen Müll werfen!', emoji: '🗑️' },
    ],
  },

  // =========================================================================
  // DAY 54 — Unit 9 Boss Show: Planet & Dino Ranger!
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[53],
    newWords: [
      { id: 'd54-ranger', en: 'ranger', tr: 'doğa koruyucusu', de: 'Ranger', emoji: '🧢', exampleEn: 'I am a brave Earth ranger!', exampleTr: 'Cesur bir doğa koruyucusuyum!', exampleDe: 'Ich bin ein mutiger Erd-Ranger!' },
      { id: 'd54-nature', en: 'nature', tr: 'doğa', de: 'Natur', emoji: '🌿', exampleEn: 'I protect wild nature every day.', exampleTr: 'Vahşi doğayı her gün koruyorum.', exampleDe: 'Ich schütze jeden Tag die wilde Natur.' },
      { id: 'd54-protect', en: 'protect', tr: 'korumak', de: 'schützen', emoji: '🛡️', exampleEn: 'We should protect our green earth.', exampleTr: 'Yeşil dünyamızı korumalıyız.', exampleDe: 'Wir sollten unsere grüne Erde schützen.' },
      { id: 'd54-wild', en: 'wild', tr: 'vahşi / doğal', de: 'wild', emoji: '🐾', exampleEn: 'Wild animals live in the forest.', exampleTr: 'Vahşi hayvanlar ormanda yaşar.', exampleDe: 'Wilde Tiere leben im Wald.' },
      { id: 'd54-discovery', en: 'discovery', tr: 'keşif', de: 'Entdeckung', emoji: '🧭', exampleEn: 'Finding a fossil is a big discovery!', exampleTr: 'Fosil bulmak büyük bir keşiftir!', exampleDe: 'Ein Fossil zu finden ist eine große Entdeckung!' },
      { id: 'd54-volcano', en: 'volcano', tr: 'yanardağ', de: 'Vulkan', emoji: '🌋', exampleEn: 'The old volcano was hot and high.', exampleTr: 'Eski yanardağ sıcak ve yüksekti.', exampleDe: 'Der alte Vulkan war heiß und hoch.' },
    ],
    miniChantLines: [
      { en: 'Put on your ranger hat and map!', tr: 'Ranger şapkanı tak ve haritanı al!', de: 'Setz deinen Rangerhut auf und nimm die Karte!', emoji: '🧢' },
      { en: 'Explore the volcano, river, and sea!', tr: 'Yanardağı, nehri ve denizi keşfet!', de: 'Entdecke den Vulkan, den Fluss und das Meer!', emoji: '🌋' },
      { en: 'Protect wild nature, every leaf and tree!', tr: 'Vahşi doğayı, her yaprağı ve ağacı koru!', de: 'Schütze die wilde Natur, jedes Blatt und jeden Baum!', emoji: '🌿' },
      { en: 'A big discovery for Deniz, hooray!', tr: 'Deniz için büyük bir keşif, yaşasın!', de: 'Eine große Entdeckung für Deniz, hurra!', emoji: '🧭' },
    ],
    questions: [
      {
        id: 'd54-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'I protect wild nature every day!',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'I protect wild nature every day!', isCorrect: true },
          { id: 'b', textEn: 'I bake spicy coins every day!', isCorrect: false },
          { id: 'c', textEn: 'I drop plastic trash every day!', isCorrect: false },
        ],
      },
      {
        id: 'd54-q2', type: 'complete_blank', isReview: false,
        promptEn: 'Finding a dino fossil is a big ___!', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'discovery', isCorrect: true },
          { id: 'b', textEn: 'sandwich', isCorrect: false },
          { id: 'c', textEn: 'homework', isCorrect: false },
        ],
      },
      {
        id: 'd54-q3', type: 'situation_pick', isReview: false,
        promptEn: 'Who helps protect trees, rivers, and wild animals?', promptTr: 'Ağaçları, nehirleri ve vahşi hayvanları korumaya kim yardım eder?', promptDe: 'Wer hilft, Bäume, Flüsse und wilde Tiere zu schützen?',
        options: [
          { id: 'a', textEn: 'A nature ranger!', isCorrect: true },
          { id: 'b', textEn: 'A salty chip!', isCorrect: false },
          { id: 'c', textEn: 'A paper boat!', isCorrect: false },
        ],
      },
      {
        id: 'd54-q4', type: 'complete_blank', isReview: false,
        promptEn: 'The giant ___ was hot long ago.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'volcano', isCorrect: true },
          { id: 'b', textEn: 'apron', isCorrect: false },
          { id: 'c', textEn: 'flute', isCorrect: false },
        ],
      },
      {
        id: 'd54-q5', type: 'complete_blank', isReview: true,
        promptEn: 'We ___ recycle plastic bottles.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'should', isCorrect: true },
          { id: 'b', textEn: "shouldn't", isCorrect: false },
          { id: 'c', textEn: 'never', isCorrect: false },
        ],
      },
      {
        id: 'd54-q6', type: 'complete_blank', isReview: true,
        promptEn: 'The giant dinosaur ___ amazing!', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'was', isCorrect: true },
          { id: 'b', textEn: 'were', isCorrect: false },
          { id: 'c', textEn: 'are', isCorrect: false },
        ],
      },
      {
        id: 'd54-q7', type: 'complete_blank', isReview: true,
        promptEn: 'I protect Earth ___ it is our home.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'because', isCorrect: true },
          { id: 'b', textEn: 'often', isCorrect: false },
          { id: 'c', textEn: 'much', isCorrect: false },
        ],
      },
      {
        id: 'd54-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the trees!', promptTr: 'Ağaçları say!', promptDe: 'Zähl die Bäume!',
        sceneVisual: { layout: 'count', subjectEmoji: '🌲', anchorEmoji: '', count: 4, colorHex: '#15803d' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: false },
          { id: 'b', textEn: 'There are four.', isCorrect: true },
          { id: 'c', textEn: 'There are eight.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd54-sb1', targetWords: ['I', 'am', 'a', 'nature', 'ranger!'], distractorWords: ['sour', 'loud'], fullEn: 'I am a nature ranger!', hintTr: 'Ben bir doğa koruyucusuyum!', hintDe: 'Ich bin ein Natur-Ranger!' },
      { id: 'd54-sb2', targetWords: ['We', 'should', 'protect', 'wild', 'animals.'], distractorWords: ['drop', 'sad'], fullEn: 'We should protect wild animals.', hintTr: 'Vahşi hayvanları korumalıyız.', hintDe: 'Wir sollten wilde Tiere schützen.' },
      { id: 'd54-sb3', targetWords: ['What', 'a', 'great', 'discovery!'], distractorWords: ['cold', 'bed'], fullEn: 'What a great discovery!', hintTr: 'Ne harika bir keşif!', hintDe: 'Was für eine tolle Entdeckung!' },
    ],
    speakTargets: [
      { en: 'I am a dino and nature ranger!', tr: 'Ben bir dinozor ve doğa koruyucusuyum!', de: 'Ich bin ein Dino- und Natur-Ranger!', emoji: '🦖' },
      { en: 'We should protect our Earth!', tr: 'Dünyamızı korumalıyız!', de: 'Wir sollten unsere Erde schützen!', emoji: '🌍' },
      { en: 'Look at that tall volcano!', tr: 'Şu yüksek yanardağa bak!', de: 'Schau dir diesen hohen Vulkan an!', emoji: '🌋' },
      { en: 'Keep exploring, Deniz!', tr: 'Keşfetmeye devam et, Deniz!', de: 'Entdecke weiter, Deniz!', emoji: '🧭' },
    ],
  },

  // =========================================================================
  // DAY 55 — Did You Have Fun? (Past Questions)
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[54],
    newWords: [
      { id: 'd55-did', en: 'did', tr: 'yaptı / mi (geçmiş)', de: 'tat / machte', emoji: '❓', exampleEn: 'Did you have fun at the park?', exampleTr: 'Parkta eğlendin mi?', exampleDe: 'Hattest du Spaß im Park?' },
      { id: 'd55-didnt', en: "didn't", tr: 'yapmadı (geçmiş)', de: 'tat nicht', emoji: '🙅', exampleEn: "No, I didn't watch TV last night.", exampleTr: 'Hayır, dün gece TV izlemedim.', exampleDe: 'Nein, ich habe gestern Abend nicht ferngesehen.' },
      { id: 'd55-laughed', en: 'laughed', tr: 'güldü', de: 'lachte', emoji: '😄', exampleEn: 'We laughed at the funny movie!', exampleTr: 'Komik filme güldük!', exampleDe: 'Wir lachten über den lustigen Film!' },
      { id: 'd55-visited', en: 'visited', tr: 'ziyaret etti', de: 'besuchte', emoji: '🏡', exampleEn: 'I visited grandma last weekend.', exampleTr: 'Geçen hafta sonu anneannemi ziyaret ettim.', exampleDe: 'Ich besuchte am Wochenende Oma.' },
      { id: 'd55-watched', en: 'watched', tr: 'izledi', de: 'schaute', emoji: '🎬', exampleEn: 'Did you watch the show? Yes, I did!', exampleTr: 'Gösteriyi izledin mi? Evet, izledim!', exampleDe: 'Hast du die Show geschaut? Ja!' },
      { id: 'd55-climbed', en: 'climbed', tr: 'tırmandı', de: 'kletterte', emoji: '🧗', exampleEn: 'We climbed a green hill together.', exampleTr: 'Birlikte yeşil bir tepeye tırmandık.', exampleDe: 'Wir kletterten zusammen auf einen grünen Hügel.' },
    ],
    miniChantLines: [
      { en: 'Did you have fun yesterday?', tr: 'Dün eğlendin mi?', de: 'Hattest du gestern Spaß?', emoji: '❓' },
      { en: 'Yes, I did! We laughed all day!', tr: 'Evet! Bütün gün güldük!', de: 'Ja! Wir haben den ganzen Tag gelacht!', emoji: '😄' },
      { en: 'We visited grandma and climbed the hill!', tr: 'Anneanneyi ziyaret ettik ve tepeye tırmandık!', de: 'Wir besuchten Oma und kletterten auf den Hügel!', emoji: '🧗' },
      { en: 'We watched a movie and had a great night!', tr: 'Film izledik ve harika bir gece geçirdik!', de: 'Wir schauten einen Film und hatten einen tollen Abend!', emoji: '🎬' },
    ],
    questions: [
      {
        id: 'd55-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'Did you watch the show? Yes, I did!',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'Did you watch the show? Yes, I did!', isCorrect: true },
          { id: 'b', textEn: 'Did you bake the hill? No, I slept!', isCorrect: false },
          { id: 'c', textEn: 'Did you climb the movie? Yes, it is sour!', isCorrect: false },
        ],
      },
      {
        id: 'd55-q2', type: 'complete_blank', isReview: false,
        promptEn: '___ you visit grandpa last weekend?', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'Did', isCorrect: true },
          { id: 'b', textEn: 'Are', isCorrect: false },
          { id: 'c', textEn: 'Should', isCorrect: false },
        ],
      },
      {
        id: 'd55-q3', type: 'situation_pick', isReview: false,
        promptEn: 'Did you watch the funny movie? You say yes!', promptTr: 'Komik filmi izledin mi? Evet diyorsun!', promptDe: 'Hast du den lustigen Film geschaut? Du sagst ja!',
        options: [
          { id: 'a', textEn: 'Yes, I did! I laughed a lot!', isCorrect: true },
          { id: 'b', textEn: 'No, I am a volcano!', isCorrect: false },
          { id: 'c', textEn: 'Yes, it is cheap!', isCorrect: false },
        ],
      },
      {
        id: 'd55-q4', type: 'complete_blank', isReview: false,
        promptEn: 'No, I ___ climb the big mountain.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: "didn't", isCorrect: true },
          { id: 'b', textEn: 'often', isCorrect: false },
          { id: 'c', textEn: 'many', isCorrect: false },
        ],
      },
      {
        id: 'd55-q5', type: 'complete_blank', isReview: true,
        promptEn: 'I am a brave nature ___!', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'ranger', isCorrect: true },
          { id: 'b', textEn: 'apron', isCorrect: false },
          { id: 'c', textEn: 'carrot', isCorrect: false },
        ],
      },
      {
        id: 'd55-q6', type: 'complete_blank', isReview: true,
        promptEn: 'The old dinosaur ___ giant.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'was', isCorrect: true },
          { id: 'b', textEn: 'were', isCorrect: false },
          { id: 'c', textEn: 'are', isCorrect: false },
        ],
      },
      {
        id: 'd55-q7', type: 'complete_blank', isReview: true,
        promptEn: 'We ___ recycle paper and plastic.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'should', isCorrect: true },
          { id: 'b', textEn: "shouldn't", isCorrect: false },
          { id: 'c', textEn: 'never', isCorrect: false },
        ],
      },
      {
        id: 'd55-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the hills!', promptTr: 'Tepeleri say!', promptDe: 'Zähl die Hügel!',
        sceneVisual: { layout: 'count', subjectEmoji: '⛰️', anchorEmoji: '', count: 3, colorHex: '#059669' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: false },
          { id: 'b', textEn: 'There are three.', isCorrect: true },
          { id: 'c', textEn: 'There are six.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd55-sb1', targetWords: ['Did', 'you', 'have', 'fun?'], distractorWords: ['are', 'sour'], fullEn: 'Did you have fun?', hintTr: 'Eğlendin mi?', hintDe: 'Hattest du Spaß?' },
      { id: 'd55-sb2', targetWords: ['We', 'visited', 'grandma', 'last', 'weekend.'], distractorWords: ['tomorrow', 'wet'], fullEn: 'We visited grandma last weekend.', hintTr: 'Geçen hafta sonu anneanneyi ziyaret ettik.', hintDe: 'Wir besuchten am Wochenende Oma.' },
      { id: 'd55-sb3', targetWords: ['We', 'laughed', 'at', 'the', 'movie.'], distractorWords: ['under', 'cold'], fullEn: 'We laughed at the movie.', hintTr: 'Filme güldük.', hintDe: 'Wir lachten über den Film.' },
    ],
    speakTargets: [
      { en: 'Did you have fun yesterday?', tr: 'Dün eğlendin mi?', de: 'Hattest du gestern Spaß?', emoji: '❓' },
      { en: 'Yes, I did! I loved it!', tr: 'Evet! Çok sevdim!', de: 'Ja! Ich fand es toll!', emoji: '😄' },
      { en: "No, I didn't watch TV.", tr: 'Hayır, TV izlemedim.', de: 'Nein, ich habe nicht ferngesehen.', emoji: '🙅' },
      { en: 'We climbed a big hill!', tr: 'Büyük bir tepeye tırmandık!', de: 'Wir kletterten auf einen großen Hügel!', emoji: '🧗' },
    ],
  },

  // =========================================================================
  // DAY 56 — Treasure Map & Directions
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[55],
    newWords: [
      { id: 'd56-left', en: 'left', tr: 'sol', de: 'links', emoji: '⬅️', exampleEn: 'Turn left at the big tree.', exampleTr: 'Büyük ağaçta sola dön.', exampleDe: 'Bieg am großen Baum links ab.' },
      { id: 'd56-right', en: 'right', tr: 'sağ', de: 'rechts', emoji: '➡️', exampleEn: 'Turn right at the corner.', exampleTr: 'Köşede sağa dön.', exampleDe: 'Bieg an der Ecke rechts ab.' },
      { id: 'd56-straight', en: 'straight', tr: 'düz', de: 'geradeaus', emoji: '⬆️', exampleEn: 'Go straight down the path!', exampleTr: 'Yolda düz git!', exampleDe: 'Geh den Weg geradeaus!' },
      { id: 'd56-bridge', en: 'bridge', tr: 'köprü', de: 'Brücke', emoji: '🌉', exampleEn: 'Cross the bridge over the river.', exampleTr: 'Nehrin üzerindeki köprüden geç.', exampleDe: 'Geh über die Brücke über dem Fluss.' },
      { id: 'd56-corner', en: 'corner', tr: 'köşe', de: 'Ecke', emoji: '↪️', exampleEn: 'The bakery is on the corner.', exampleTr: 'Fırın köşede.', exampleDe: 'Die Bäckerei ist an der Ecke.' },
      { id: 'd56-between', en: 'between', tr: 'arasında', de: 'zwischen', emoji: '↔️', exampleEn: 'The gold box is between the trees.', exampleTr: 'Altın kutu ağaçların arasında.', exampleDe: 'Die Goldkiste ist zwischen den Bäumen.' },
    ],
    miniChantLines: [
      { en: 'Look at the map and walk with me!', tr: 'Haritaya bak ve benimle yürü!', de: 'Schau auf die Karte und geh mit mir!', emoji: '🗺️' },
      { en: 'Go straight ahead to the old bridge!', tr: 'Eski köprüye doğru düz git!', de: 'Geh geradeaus zur alten Brücke!', emoji: '🌉' },
      { en: 'Turn left, turn right at the corner!', tr: 'Köşede sola dön, sağa dön!', de: 'Bieg links ab, bieg rechts ab an der Ecke!', emoji: '↪️' },
      { en: 'Between the trees is the gold box!', tr: 'Ağaçların arasında altın kutu var!', de: 'Zwischen den Bäumen ist die Goldkiste!', emoji: '↔️' },
    ],
    questions: [
      {
        id: 'd56-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'Go straight and cross the bridge!',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'Go straight and cross the bridge!', isCorrect: true },
          { id: 'b', textEn: 'Turn left and bake the corner!', isCorrect: false },
          { id: 'c', textEn: 'Walk between the sour lemons!', isCorrect: false },
        ],
      },
      {
        id: 'd56-q2', type: 'complete_blank', isReview: false,
        promptEn: 'Turn ___ at the corner.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'right', isCorrect: true },
          { id: 'b', textEn: 'salad', isCorrect: false },
          { id: 'c', textEn: 'spicy', isCorrect: false },
        ],
      },
      {
        id: 'd56-q3', type: 'situation_pick', isReview: false,
        promptEn: 'You want to cross the blue river. What do you walk on?', promptTr: 'Mavi nehri geçmek istiyorsun. Neyin üstünden yürürsün?', promptDe: 'Du willst über den Fluss gehen. Worüber läufst du?',
        options: [
          { id: 'a', textEn: 'On the bridge!', isCorrect: true },
          { id: 'b', textEn: 'On the spoon!', isCorrect: false },
          { id: 'c', textEn: 'On the cloud!', isCorrect: false },
        ],
      },
      {
        id: 'd56-q4', type: 'complete_blank', isReview: false,
        promptEn: 'The box is ___ the two trees.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'between', isCorrect: true },
          { id: 'b', textEn: 'laughed', isCorrect: false },
          { id: 'c', textEn: 'sweet', isCorrect: false },
        ],
      },
      {
        id: 'd56-q5', type: 'complete_blank', isReview: true,
        promptEn: '___ you watch the movie yesterday?', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'Did', isCorrect: true },
          { id: 'b', textEn: 'Was', isCorrect: false },
          { id: 'c', textEn: 'Should', isCorrect: false },
        ],
      },
      {
        id: 'd56-q6', type: 'complete_blank', isReview: true,
        promptEn: 'A shark lives in the deep ___.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'ocean', isCorrect: true },
          { id: 'b', textEn: 'desk', isCorrect: false },
          { id: 'c', textEn: 'oven', isCorrect: false },
        ],
      },
      {
        id: 'd56-q7', type: 'complete_blank', isReview: true,
        promptEn: 'Look at that tall ___!', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'volcano', isCorrect: true },
          { id: 'b', textEn: 'eraser', isCorrect: false },
          { id: 'c', textEn: 'cheese', isCorrect: false },
        ],
      },
      {
        id: 'd56-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the maps!', promptTr: 'Haritaları say!', promptDe: 'Zähl die Karten!',
        sceneVisual: { layout: 'count', subjectEmoji: '🗺️', anchorEmoji: '', count: 2, colorHex: '#d97706' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: true },
          { id: 'b', textEn: 'There are four.', isCorrect: false },
          { id: 'c', textEn: 'There are ten.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd56-sb1', targetWords: ['Turn', 'left', 'at', 'the', 'corner.'], distractorWords: ['in', 'loud'], fullEn: 'Turn left at the corner.', hintTr: 'Köşede sola dön.', hintDe: 'Bieg an der Ecke links ab.' },
      { id: 'd56-sb2', targetWords: ['Go', 'straight', 'to', 'the', 'bridge.'], distractorWords: ['sleep', 'sad'], fullEn: 'Go straight to the bridge.', hintTr: 'Köprüye düz git.', hintDe: 'Geh geradeaus zur Brücke.' },
      { id: 'd56-sb3', targetWords: ['It', 'is', 'between', 'the', 'trees.'], distractorWords: ['under', 'sour'], fullEn: 'It is between the trees.', hintTr: 'Ağaçların arasında.', hintDe: 'Es ist zwischen den Bäumen.' },
    ],
    speakTargets: [
      { en: 'Turn left at the corner!', tr: 'Köşede sola dön!', de: 'Bieg an der Ecke links ab!', emoji: '⬅️' },
      { en: 'Turn right and cross the bridge!', tr: 'Sağa dön ve köprüden geç!', de: 'Bieg rechts ab und geh über die Brücke!', emoji: '🌉' },
      { en: 'Go straight down the path.', tr: 'Yolda düz git.', de: 'Geh den Weg geradeaus.', emoji: '⬆️' },
      { en: 'It is between the two trees.', tr: 'İki ağacın arasında.', de: 'Es ist zwischen den zwei Bäumen.', emoji: '↔️' },
    ],
  },

  // =========================================================================
  // DAY 57 — Secret Irregular Past Verbs
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[56],
    newWords: [
      { id: 'd57-found', en: 'found', tr: 'buldu', de: 'fand', emoji: '🔍', exampleEn: 'I found a magic clue yesterday!', exampleTr: 'Dün sihirli bir ipucu buldum!', exampleDe: 'Ich fand gestern einen magischen Hinweis!' },
      { id: 'd57-made', en: 'made', tr: 'yaptı', de: 'machte', emoji: '🛠️', exampleEn: 'We made a big cardboard castle.', exampleTr: 'Büyük bir karton kale yaptık.', exampleDe: 'Wir machten eine große Pappburg.' },
      { id: 'd57-took', en: 'took', tr: 'aldı / götürdü', de: 'nahm', emoji: '🎒', exampleEn: 'She took the map to school.', exampleTr: 'Haritayı okula götürdü.', exampleDe: 'Sie nahm die Karte mit in die Schule.' },
      { id: 'd57-gave', en: 'gave', tr: 'verdi', de: 'gab', emoji: '🎁', exampleEn: 'Dad gave me a shiny gift!', exampleTr: 'Babam bana parlak bir hediye verdi!', exampleDe: 'Papa gab mir ein tolles Geschenk!' },
      { id: 'd57-came', en: 'came', tr: 'geldi', de: 'kam', emoji: '🚪', exampleEn: 'My friends came home early.', exampleTr: 'Arkadaşlarım eve erken geldi.', exampleDe: 'Meine Freunde kamen früh heim.' },
      { id: 'd57-clue', en: 'clue', tr: 'ipucu', de: 'Hinweis', emoji: '📜', exampleEn: 'Follow the first clue on the letter.', exampleTr: 'Mektuptaki ilk ipucunu takip et.', exampleDe: 'Folg dem ersten Hinweis im Brief.' },
    ],
    miniChantLines: [
      { en: 'Find turns to found, make turns to made!', tr: 'Find "found" olur, make "made" olur!', de: 'Aus find wird found, aus make wird made!', emoji: '⏳' },
      { en: 'Take turns to took, give turns to gave!', tr: 'Take "took" olur, give "gave" olur!', de: 'Aus take wird took, aus give wird gave!', emoji: '🎁' },
      { en: 'My friends came early to play with me!', tr: 'Arkadaşlarım oynamaya erken geldi!', de: 'Meine Freunde kamen früh zum Spielen!', emoji: '😄' },
      { en: 'I found a magic clue under the tree!', tr: 'Ağacın altında sihirli bir ipucu buldum!', de: 'Ich fand einen magischen Hinweis unter dem Baum!', emoji: '📜' },
    ],
    questions: [
      {
        id: 'd57-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'I found a magic clue yesterday!',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'I found a magic clue yesterday!', isCorrect: true },
          { id: 'b', textEn: 'I gave a salty soup to the bridge!', isCorrect: false },
          { id: 'c', textEn: 'I took a loud corner home!', isCorrect: false },
        ],
      },
      {
        id: 'd57-q2', type: 'complete_blank', isReview: false,
        promptEn: 'Yesterday dad ___ me a gift!', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'gave', isCorrect: true },
          { id: 'b', textEn: 'give', isCorrect: false },
          { id: 'c', textEn: 'boil', isCorrect: false },
        ],
      },
      {
        id: 'd57-q3', type: 'situation_pick', isReview: false,
        promptEn: 'You find a little note on the map. What is it?', promptTr: 'Haritada küçük bir not buldun. Bu nedir?', promptDe: 'Du findest eine kleine Notiz auf der Karte. Was ist das?',
        options: [
          { id: 'a', textEn: 'It is a clue!', isCorrect: true },
          { id: 'b', textEn: 'It is a salad!', isCorrect: false },
          { id: 'c', textEn: 'It is a drum!', isCorrect: false },
        ],
      },
      {
        id: 'd57-q4', type: 'complete_blank', isReview: false,
        promptEn: 'My friends ___ back home early.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'came', isCorrect: true },
          { id: 'b', textEn: 'come', isCorrect: false },
          { id: 'c', textEn: 'chop', isCorrect: false },
        ],
      },
      {
        id: 'd57-q5', type: 'complete_blank', isReview: true,
        promptEn: 'Cross the ___ over the river.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'bridge', isCorrect: true },
          { id: 'b', textEn: 'carrot', isCorrect: false },
          { id: 'c', textEn: 'oven', isCorrect: false },
        ],
      },
      {
        id: 'd57-q6', type: 'complete_blank', isReview: true,
        promptEn: 'We ___ grandma last weekend.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'visited', isCorrect: true },
          { id: 'b', textEn: 'bake', isCorrect: false },
          { id: 'c', textEn: 'sour', isCorrect: false },
        ],
      },
      {
        id: 'd57-q7', type: 'complete_blank', isReview: true,
        promptEn: 'The old fossils ___ in the museum.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'were', isCorrect: true },
          { id: 'b', textEn: 'was', isCorrect: false },
          { id: 'c', textEn: 'is', isCorrect: false },
        ],
      },
      {
        id: 'd57-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the clues!', promptTr: 'İpuçlarını say!', promptDe: 'Zähl die Hinweise!',
        sceneVisual: { layout: 'count', subjectEmoji: '📜', anchorEmoji: '', count: 3, colorHex: '#b45309' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: false },
          { id: 'b', textEn: 'There are three.', isCorrect: true },
          { id: 'c', textEn: 'There are five.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd57-sb1', targetWords: ['I', 'found', 'a', 'clue!'], distractorWords: ['find', 'loud'], fullEn: 'I found a clue!', hintTr: 'Bir ipucu buldum!', hintDe: 'Ich fand einen Hinweis!' },
      { id: 'd57-sb2', targetWords: ['Dad', 'gave', 'me', 'a', 'gift.'], distractorWords: ['give', 'sour'], fullEn: 'Dad gave me a gift.', hintTr: 'Babam bana bir hediye verdi.', hintDe: 'Papa gab mir ein Geschenk.' },
      { id: 'd57-sb3', targetWords: ['We', 'made', 'a', 'big', 'castle.'], distractorWords: ['make', 'cold'], fullEn: 'We made a big castle.', hintTr: 'Büyük bir kale yaptık.', hintDe: 'Wir machten eine große Burg.' },
    ],
    speakTargets: [
      { en: 'I found a magic clue!', tr: 'Sihirli bir ipucu buldum!', de: 'Ich fand einen magischen Hinweis!', emoji: '🔍' },
      { en: 'We made a robot yesterday.', tr: 'Dün bir robot yaptık.', de: 'Wir machten gestern einen Roboter.', emoji: '🛠️' },
      { en: 'She took the map to school.', tr: 'Haritayı okula götürdü.', de: 'Sie nahm die Karte mit zur Schule.', emoji: '🗺️' },
      { en: 'My friend came home and smiled!', tr: 'Arkadaşım eve geldi ve gülümsedi!', de: 'Mein Freund kam heim und lächelte!', emoji: '😄' },
    ],
  },

  // =========================================================================
  // DAY 58 — Camping Under the Stars
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[57],
    newWords: [
      { id: 'd58-tent', en: 'tent', tr: 'çadır', de: 'Zelt', emoji: '⛺', exampleEn: 'We sleep in a warm tent.', exampleTr: 'Sıcak bir çadırda uyuruz.', exampleDe: 'Wir schlafen in einem warmen Zelt.' },
      { id: 'd58-campfire', en: 'campfire', tr: 'kamp ateşi', de: 'Lagerfeuer', emoji: '🔥', exampleEn: 'The campfire glows in the dark.', exampleTr: 'Kamp ateşi karanlıkta parlar.', exampleDe: 'Das Lagerfeuer leuchtet im Dunkeln.' },
      { id: 'd58-flashlight', en: 'flashlight', tr: 'el feneri', de: 'Taschenlampe', emoji: '🔦', exampleEn: 'I could see with my flashlight!', exampleTr: 'El fenerimle görebildim!', exampleDe: 'Mit meiner Taschenlampe konnte ich sehen!' },
      { id: 'd58-lantern', en: 'lantern', tr: 'fener', de: 'Lantern / Laterne', emoji: '🏮', exampleEn: 'The yellow lantern is bright.', exampleTr: 'Sarı fener parlak.', exampleDe: 'Die gelbe Laterne ist hell.' },
      { id: 'd58-woods', en: 'woods', tr: 'koru / orman', de: 'Wald', emoji: '🌲', exampleEn: 'We camp in the quiet woods.', exampleTr: 'Sessiz ormanda kamp yapıyoruz.', exampleDe: 'Wir zelten im ruhigen Wald.' },
      { id: 'd58-owl', en: 'owl', tr: 'baykuş', de: 'Eule', emoji: '🦉', exampleEn: 'We could hear an owl at night!', exampleTr: 'Gece bir baykuş duyabildik!', exampleDe: 'Nachts konnten wir eine Eule hören!' },
    ],
    miniChantLines: [
      { en: 'In the woods under the sky!', tr: 'Gökyüzünün altında ormanda!', de: 'Im Wald unter dem Himmel!', emoji: '🌲' },
      { en: 'A bright campfire glowing high!', tr: 'Yüksekte parlayan parlak kamp ateşi!', de: 'Ein helles Lagerfeuer!', emoji: '🔥' },
      { en: 'I could hear a clever owl!', tr: 'Zeki bir baykuş duyabildim!', de: 'Ich konnte eine kluge Eule hören!', emoji: '🦉' },
      { en: 'Lantern and flashlight in my tent!', tr: 'Çadırımda fener ve el feneri!', de: 'Laterne und Taschenlampe in meinem Zelt!', emoji: '⛺' },
    ],
    questions: [
      {
        id: 'd58-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'We could hear an owl in the woods.',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'We could hear an owl in the woods.', isCorrect: true },
          { id: 'b', textEn: 'We could bake a tent in the soup.', isCorrect: false },
          { id: 'c', textEn: 'We could swim on the flashlight.', isCorrect: false },
        ],
      },
      {
        id: 'd58-q2', type: 'complete_blank', isReview: false,
        promptEn: 'I ___ see in the dark with no light!', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: "couldn't", isCorrect: true },
          { id: 'b', textEn: 'could', isCorrect: false },
          { id: 'c', textEn: 'often', isCorrect: false },
        ],
      },
      {
        id: 'd58-q3', type: 'situation_pick', isReview: false,
        promptEn: 'It is dark in the woods. What do you turn on?', promptTr: 'Ormanda hava karanlık. Neyi açarsın?', promptDe: 'Es ist dunkel im Wald. Was machst du an?',
        options: [
          { id: 'a', textEn: 'My flashlight!', isCorrect: true },
          { id: 'b', textEn: 'My carrot!', isCorrect: false },
          { id: 'c', textEn: 'My eraser!', isCorrect: false },
        ],
      },
      {
        id: 'd58-q4', type: 'complete_blank', isReview: false,
        promptEn: 'We sleep in a warm ___ when we camp.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'tent', isCorrect: true },
          { id: 'b', textEn: 'menu', isCorrect: false },
          { id: 'c', textEn: 'corner', isCorrect: false },
        ],
      },
      {
        id: 'd58-q5', type: 'complete_blank', isReview: true,
        promptEn: 'She ___ the map to school yesterday.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'took', isCorrect: true },
          { id: 'b', textEn: 'take', isCorrect: false },
          { id: 'c', textEn: 'boil', isCorrect: false },
        ],
      },
      {
        id: 'd58-q6', type: 'complete_blank', isReview: true,
        promptEn: 'The gold box is ___ the two trees.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'between', isCorrect: true },
          { id: 'b', textEn: 'sour', isCorrect: false },
          { id: 'c', textEn: 'salty', isCorrect: false },
        ],
      },
      {
        id: 'd58-q7', type: 'complete_blank', isReview: true,
        promptEn: 'Plants need water and ___.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'sunlight', isCorrect: true },
          { id: 'b', textEn: 'glue', isCorrect: false },
          { id: 'c', textEn: 'apron', isCorrect: false },
        ],
      },
      {
        id: 'd58-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the owls!', promptTr: 'Baykuşları say!', promptDe: 'Zähl die Eulen!',
        sceneVisual: { layout: 'count', subjectEmoji: '🦉', anchorEmoji: '', count: 2, colorHex: '#4f46e5' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: true },
          { id: 'b', textEn: 'There are four.', isCorrect: false },
          { id: 'c', textEn: 'There are seven.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd58-sb1', targetWords: ['We', 'could', 'see', 'the', 'stars.'], distractorWords: ['sour', 'in'], fullEn: 'We could see the stars.', hintTr: 'Yıldızları görebildik.', hintDe: 'Wir konnten die Sterne sehen.' },
      { id: 'd58-sb2', targetWords: ['The', 'campfire', 'is', 'warm.'], distractorWords: ['cold', 'loud'], fullEn: 'The campfire is warm.', hintTr: 'Kamp ateşi sıcak.', hintDe: 'Das Lagerfeuer ist warm.' },
      { id: 'd58-sb3', targetWords: ['I', 'sleep', 'in', 'a', 'tent.'], distractorWords: ['on', 'oven'], fullEn: 'I sleep in a tent.', hintTr: 'Bir çadırda uyurum.', hintDe: 'Ich schlafe in einem Zelt.' },
    ],
    speakTargets: [
      { en: 'We could hear an owl!', tr: 'Bir baykuş duyabildik!', de: 'Wir konnten eine Eule hören!', emoji: '🦉' },
      { en: 'Turn on the bright flashlight.', tr: 'Parlak el fenerini aç.', de: 'Mach die helle Taschenlampe an.', emoji: '🔦' },
      { en: 'The campfire glows in the dark.', tr: 'Kamp ateşi karanlıkta parlar.', de: 'Das Lagerfeuer leuchtet im Dunkeln.', emoji: '🔥' },
      { en: 'Camping in the woods is fun!', tr: 'Ormanda kamp yapmak eğlenceli!', de: 'Zelten im Wald macht Spaß!', emoji: '⛺' },
    ],
  },

  // =========================================================================
  // DAY 59 — Mystery at the Castle
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[58],
    newWords: [
      { id: 'd59-castle', en: 'castle', tr: 'şato / kale', de: 'Burg / Schloss', emoji: '🏰', exampleEn: 'The old castle has a giant gate.', exampleTr: 'Eski şatonun dev bir kapısı var.', exampleDe: 'Die alte Burg hat ein riesiges Tor.' },
      { id: 'd59-key', en: 'key', tr: 'anahtar', de: 'Schlüssel', emoji: '🗝️', exampleEn: 'This golden key opens the door!', exampleTr: 'Bu altın anahtar kapıyı açar!', exampleDe: 'Dieser goldene Schlüssel öffnet die Tür!' },
      { id: 'd59-secret', en: 'secret', tr: 'gizli / sır', de: 'Geheimnis', emoji: '🤫', exampleEn: 'We found a secret door behind the wall.', exampleTr: 'Duvarın arkasında gizli bir kapı bulduk.', exampleDe: 'Wir fanden eine Geheimtür hinter der Wand.' },
      { id: 'd59-shadow', en: 'shadow', tr: 'gölge', de: 'Schatten', emoji: '👥', exampleEn: 'I saw a shadow in the dark!', exampleTr: 'Karanlıkta bir gölge gördüm!', exampleDe: 'Ich sah einen Schatten im Dunkeln!' },
      { id: 'd59-whisper', en: 'whisper', tr: 'fısıldamak', de: 'flüstern', emoji: '🗣️', exampleEn: 'Did someone whisper behind us?', exampleTr: 'Arkamızda biri fısıldadı mı?', exampleDe: 'Hat jemand hinter uns geflüstert?' },
      { id: 'd59-mystery', en: 'mystery', tr: 'gizem', de: 'Rätsel / Geheimnis', emoji: '🕵️', exampleEn: 'What a fun castle mystery!', exampleTr: 'Ne eğlenceli bir şato gizemi!', exampleDe: 'Was für ein lustiges Burgrätsel!' },
    ],
    miniChantLines: [
      { en: 'Open the gate with the shiny key!', tr: 'Parlak anahtarla kapıyı aç!', de: 'Öffne das Tor mit dem glänzenden Schlüssel!', emoji: '🗝️' },
      { en: 'What is the secret mystery?', tr: 'Gizli gizem nedir?', de: 'Was ist das geheime Rätsel?', emoji: '🕵️' },
      { en: 'Someone whispered behind the wall!', tr: 'Biri duvarın arkasında fısıldadı!', de: 'Jemand flüsterte hinter der Wand!', emoji: '🤫' },
      { en: 'I saw something shiny on the floor!', tr: 'Yerde parlak bir şey gördüm!', de: 'Ich sah etwas Glänzendes auf dem Boden!', emoji: '🏰' },
    ],
    questions: [
      {
        id: 'd59-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'I heard something behind the door.',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'I heard something behind the door.', isCorrect: true },
          { id: 'b', textEn: 'I baked someone under the shadow.', isCorrect: false },
          { id: 'c', textEn: 'I ate a key in the woods.', isCorrect: false },
        ],
      },
      {
        id: 'd59-q2', type: 'complete_blank', isReview: false,
        promptEn: 'Did ___ whisper behind the gate?', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'someone', isCorrect: true },
          { id: 'b', textEn: 'sour', isCorrect: false },
          { id: 'c', textEn: 'carrot', isCorrect: false },
        ],
      },
      {
        id: 'd59-q3', type: 'situation_pick', isReview: false,
        promptEn: 'The castle gate is locked! What do you need?', promptTr: 'Şato kapısı kilitli! Neye ihtiyacın var?', promptDe: 'Das Burgtor ist verschlossen! Was brauchst du?',
        options: [
          { id: 'a', textEn: 'I need the golden key!', isCorrect: true },
          { id: 'b', textEn: 'I need a wet owl!', isCorrect: false },
          { id: 'c', textEn: 'I need a salty chip!', isCorrect: false },
        ],
      },
      {
        id: 'd59-q4', type: 'complete_blank', isReview: false,
        promptEn: 'I saw ___ shiny on the castle wall.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'something', isCorrect: true },
          { id: 'b', textEn: 'did', isCorrect: false },
          { id: 'c', textEn: 'never', isCorrect: false },
        ],
      },
      {
        id: 'd59-q5', type: 'complete_blank', isReview: true,
        promptEn: 'I ___ see with my flashlight.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'could', isCorrect: true },
          { id: 'b', textEn: 'bake', isCorrect: false },
          { id: 'c', textEn: 'many', isCorrect: false },
        ],
      },
      {
        id: 'd59-q6', type: 'complete_blank', isReview: true,
        promptEn: 'I ___ a magic clue yesterday.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'found', isCorrect: true },
          { id: 'b', textEn: 'find', isCorrect: false },
          { id: 'c', textEn: 'grow', isCorrect: false },
        ],
      },
      {
        id: 'd59-q7', type: 'complete_blank', isReview: true,
        promptEn: 'Turn ___ at the big corner.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'left', isCorrect: true },
          { id: 'b', textEn: 'soup', isCorrect: false },
          { id: 'c', textEn: 'tent', isCorrect: false },
        ],
      },
      {
        id: 'd59-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the keys!', promptTr: 'Anahtarları say!', promptDe: 'Zähl die Schlüssel!',
        sceneVisual: { layout: 'count', subjectEmoji: '🗝️', anchorEmoji: '', count: 4, colorHex: '#eab308' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: false },
          { id: 'b', textEn: 'There are four.', isCorrect: true },
          { id: 'c', textEn: 'There are six.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd59-sb1', targetWords: ['I', 'heard', 'something', 'quiet!'], distractorWords: ['sour', 'in'], fullEn: 'I heard something quiet!', hintTr: 'Sessiz bir şey duydum!', hintDe: 'Ich hörte etwas Leises!' },
      { id: 'd59-sb2', targetWords: ['The', 'key', 'opens', 'the', 'gate.'], distractorWords: ['sleep', 'sad'], fullEn: 'The key opens the gate.', hintTr: 'Anahtar kapıyı açar.', hintDe: 'Der Schlüssel öffnet das Tor.' },
      { id: 'd59-sb3', targetWords: ['What', 'a', 'fun', 'mystery!'], distractorWords: ['cold', 'bed'], fullEn: 'What a fun mystery!', hintTr: 'Ne eğlenceli bir gizem!', hintDe: 'Was für ein lustiges Rätsel!' },
    ],
    speakTargets: [
      { en: 'I saw something shiny!', tr: 'Parlak bir şey gördüm!', de: 'Ich sah etwas Glänzendes!', emoji: '✨' },
      { en: 'Did someone whisper?', tr: 'Biri fısıldadı mı?', de: 'Hat jemand geflüstert?', emoji: '🤫' },
      { en: 'The key opens the secret door!', tr: 'Anahtar gizli kapıyı açar!', de: 'Der Schlüssel öffnet die Geheimtür!', emoji: '🗝️' },
      { en: 'This castle mystery is fun!', tr: 'Bu şato gizemi eğlenceli!', de: 'Dieses Burgrätsel macht Spaß!', emoji: '🏰' },
    ],
  },

  // =========================================================================
  // DAY 60 — Unit 10 Boss Show: Master Mystery Solver!
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[59],
    newWords: [
      { id: 'd60-detective', en: 'detective', tr: 'dedektif', de: 'Detektiv', emoji: '🕵️', exampleEn: 'I am a smart detective today!', exampleTr: 'Bugün zeki bir dedektifim!', exampleDe: 'Heute bin ich ein kluger Detektiv!' },
      { id: 'd60-compass', en: 'compass', tr: 'pusula', de: 'Kompass', emoji: '🧭', exampleEn: 'Follow the compass north!', exampleTr: 'Pusulayı kuzeye doğru takip et!', exampleDe: 'Folg dem Kompass nach Norden!' },
      { id: 'd60-footprint', en: 'footprint', tr: 'ayak izi', de: 'Fußabdruck', emoji: '👣', exampleEn: 'We saw giant footprints on the path.', exampleTr: 'Yolda dev ayak izleri gördük.', exampleDe: 'Wir sahen riesige Fußabdrücke auf dem Weg.' },
      { id: 'd60-treasure', en: 'treasure', tr: 'hazine', de: 'Schatz', emoji: '💰', exampleEn: 'We found the golden treasure chest!', exampleTr: 'Altın hazine sandığını bulduk!', exampleDe: 'Wir fanden die goldene Schatztruhe!' },
      { id: 'd60-solved', en: 'solved', tr: 'çözdü', de: 'löste', emoji: '✅', exampleEn: 'We solved the mystery adventure!', exampleTr: 'Gizemli macerayı çözdük!', exampleDe: 'Wir lösten das geheimnisvolle Abenteuer!' },
      { id: 'd60-adventure', en: 'adventure', tr: 'macera', de: 'Abenteuer', emoji: '🗺️', exampleEn: 'What a real adventure, Deniz!', exampleTr: 'Ne gerçek bir macera, Deniz!', exampleDe: 'Was für ein echtes Abenteuer, Deniz!' },
    ],
    miniChantLines: [
      { en: 'Look at the compass, follow the clue!', tr: 'Pusulaya bak, ipucunu takip et!', de: 'Schau auf den Kompass, folg dem Hinweis!', emoji: '🧭' },
      { en: 'Footprints lead to the treasure chest!', tr: 'Ayak izleri hazine sandığına gider!', de: 'Fußabdrücke führen zur Schatztruhe!', emoji: '👣' },
      { en: 'Detective Deniz solved the case!', tr: 'Dedektif Deniz olayı çözdü!', de: 'Detektiv Deniz löste den Fall!', emoji: '🕵️' },
      { en: 'A golden medal for the best!', tr: 'En iyisi için altın madalya!', de: 'Eine Goldmedaille für den Besten!', emoji: '🏅' },
    ],
    questions: [
      {
        id: 'd60-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'We solved the mystery adventure!',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'We solved the mystery adventure!', isCorrect: true },
          { id: 'b', textEn: 'We baked the compass salad!', isCorrect: false },
          { id: 'c', textEn: 'We dropped the footprint oven!', isCorrect: false },
        ],
      },
      {
        id: 'd60-q2', type: 'complete_blank', isReview: false,
        promptEn: 'Follow the ___ north to the treasure!', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'compass', isCorrect: true },
          { id: 'b', textEn: 'sandwich', isCorrect: false },
          { id: 'c', textEn: 'eraser', isCorrect: false },
        ],
      },
      {
        id: 'd60-q3', type: 'situation_pick', isReview: false,
        promptEn: 'You find gold coins in a box. What did you find?', promptTr: 'Bir kutuda altın paralar buldun. Ne buldun?', promptDe: 'Du findest Goldmünzen in einer Kiste. Was hast du gefunden?',
        options: [
          { id: 'a', textEn: 'I found the treasure!', isCorrect: true },
          { id: 'b', textEn: 'I found a loud owl!', isCorrect: false },
          { id: 'c', textEn: 'I found a cold soup!', isCorrect: false },
        ],
      },
      {
        id: 'd60-q4', type: 'complete_blank', isReview: false,
        promptEn: 'Detective Deniz ___ the mystery!', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'solved', isCorrect: true },
          { id: 'b', textEn: 'chopped', isCorrect: false },
          { id: 'c', textEn: 'slept', isCorrect: false },
        ],
      },
      {
        id: 'd60-q5', type: 'complete_blank', isReview: true,
        promptEn: 'Did ___ open the secret gate?', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'someone', isCorrect: true },
          { id: 'b', textEn: 'salty', isCorrect: false },
          { id: 'c', textEn: 'cheap', isCorrect: false },
        ],
      },
      {
        id: 'd60-q6', type: 'complete_blank', isReview: true,
        promptEn: 'We ___ under the stars in a tent.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'camp', isCorrect: true },
          { id: 'b', textEn: 'roar', isCorrect: false },
          { id: 'c', textEn: 'glue', isCorrect: false },
        ],
      },
      {
        id: 'd60-q7', type: 'complete_blank', isReview: true,
        promptEn: 'Turn ___ at the bridge.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'right', isCorrect: true },
          { id: 'b', textEn: 'carrot', isCorrect: false },
          { id: 'c', textEn: 'pencil', isCorrect: false },
        ],
      },
      {
        id: 'd60-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the treasure chests!', promptTr: 'Hazine sandıklarını say!', promptDe: 'Zähl die Schatztruhen!',
        sceneVisual: { layout: 'count', subjectEmoji: '💰', anchorEmoji: '', count: 3, colorHex: '#eab308' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: false },
          { id: 'b', textEn: 'There are three.', isCorrect: true },
          { id: 'c', textEn: 'There are six.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd60-sb1', targetWords: ['We', 'solved', 'the', 'mystery!'], distractorWords: ['sour', 'in'], fullEn: 'We solved the mystery!', hintTr: 'Gizemi çözdük!', hintDe: 'Wir lösten das Rätsel!' },
      { id: 'd60-sb2', targetWords: ['Follow', 'the', 'compass', 'north.'], distractorWords: ['bake', 'sad'], fullEn: 'Follow the compass north.', hintTr: 'Pusulayı kuzeye takip et.', hintDe: 'Folg dem Kompass nach Norden.' },
      { id: 'd60-sb3', targetWords: ['I', 'found', 'the', 'gold', 'treasure!'], distractorWords: ['find', 'cold'], fullEn: 'I found the gold treasure!', hintTr: 'Altın hazineyi buldum!', hintDe: 'Ich fand den Goldschatz!' },
    ],
    speakTargets: [
      { en: 'I am Detective Deniz!', tr: 'Ben Dedektif Deniz!', de: 'Ich bin Detektiv Deniz!', emoji: '🕵️' },
      { en: 'We solved the mystery adventure!', tr: 'Gizemli macerayı çözdük!', de: 'Wir lösten das Abenteuer!', emoji: '✅' },
      { en: 'Look at those big footprints!', tr: 'Şu büyük ayak izlerine bak!', de: 'Schau dir diese großen Fußabdrücke an!', emoji: '👣' },
      { en: 'We found the treasure chest!', tr: 'Hazine sandığını bulduk!', de: 'Wir fanden die Schatztruhe!', emoji: '💰' },
    ],
  },
];
