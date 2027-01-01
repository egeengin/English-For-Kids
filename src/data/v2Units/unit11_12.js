import { V2_DAY_SCHEDULE } from '../v2WordSchedule.js';

export const V2_DAYS_61_TO_72 = [
  // =========================================================================
  // DAY 61 — Checker Deniz Tech Lab: Magnets & Circuits
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[60],
    newWords: [
      { id: 'd61-battery', en: 'battery', tr: 'pil', de: 'Batterie', emoji: '🔋', exampleEn: 'This battery gives power to the light.', exampleTr: 'Bu pil ışığa güç verir.', exampleDe: 'Diese Batterie gibt dem Licht Strom.' },
      { id: 'd61-magnet', en: 'magnet', tr: 'mıknatıs', de: 'Magnet', emoji: '🧲', exampleEn: 'A magnet pulls metal things!', exampleTr: 'Mıknatıs metal şeyleri çeker!', exampleDe: 'Ein Magnet zieht Metall an!' },
      { id: 'd61-mirror', en: 'mirror', tr: 'ayna', de: 'Spiegel', emoji: '🪞', exampleEn: 'Look in the shiny mirror!', exampleTr: 'Parlak aynaya bak!', exampleDe: 'Schau in den glänzenden Spiegel!' },
      { id: 'd61-switch', en: 'switch', tr: 'anahtar / düğme', de: 'Schalter', emoji: '🔛', exampleEn: 'If you press the switch, it glows!', exampleTr: 'Anahtara basarsan parlar!', exampleDe: 'Wenn du den Schalter drückst, leuchtet es!' },
      { id: 'd61-wire', en: 'wire', tr: 'kablo / tel', de: 'Kabel / Draht', emoji: '🔌', exampleEn: 'Connect the blue wire to the battery.', exampleTr: 'Mavi kabloyu pile bağla.', exampleDe: 'Verbinde das blaue Kabel mit der Batterie.' },
      { id: 'd61-circuit', en: 'circuit', tr: 'devre', de: 'Stromkreis', emoji: '💡', exampleEn: 'If the wire connects, the circuit works!', exampleTr: 'Kablo bağlanırsa devre çalışır!', exampleDe: 'Wenn das Kabel verbunden ist, funktioniert der Stromkreis!' },
    ],
    miniChantLines: [
      { en: 'Connect the battery, wire, and light!', tr: 'Pili, kabloyu ve ışığı bağla!', de: 'Verbinde Batterie, Kabel und Licht!', emoji: '🔋' },
      { en: 'Press the switch, it glows so bright!', tr: 'Anahtara bas, çok parlak yanıyor!', de: 'Drück den Schalter, es leuchtet so hell!', emoji: '💡' },
      { en: 'A magnet pulls metal, one, two, three!', tr: 'Mıknatıs metali çeker, bir, iki, üç!', de: 'Ein Magnet zieht Metall an, eins, zwei, drei!', emoji: '🧲' },
      { en: 'Test it in the lab with me!', tr: 'Benimle laboratuvarda test et!', de: 'Teste es im Labor mit mir!', emoji: '🔬' },
    ],
    questions: [
      {
        id: 'd61-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'If you press the switch, it glows!',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'If you press the switch, it glows!', isCorrect: true },
          { id: 'b', textEn: 'If you eat the mirror, it sings!', isCorrect: false },
          { id: 'c', textEn: 'If you bake a wire, it swims!', isCorrect: false },
        ],
      },
      {
        id: 'd61-q2', type: 'complete_blank', isReview: false,
        promptEn: 'A ___ pulls metal things.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'magnet', isCorrect: true },
          { id: 'b', textEn: 'salad', isCorrect: false },
          { id: 'c', textEn: 'owl', isCorrect: false },
        ],
      },
      {
        id: 'd61-q3', type: 'situation_pick', isReview: false,
        promptEn: 'You want your lamp to turn on. What do you press?', promptTr: 'Lambanın yanmasını istiyorsun. Neye basarsın?', promptDe: 'Du willst das Licht anmachen. Was drückst du?',
        options: [
          { id: 'a', textEn: 'I press the switch!', isCorrect: true },
          { id: 'b', textEn: 'I press the river!', isCorrect: false },
          { id: 'c', textEn: 'I press the carrot!', isCorrect: false },
        ],
      },
      {
        id: 'd61-q4', type: 'complete_blank', isReview: false,
        promptEn: 'If the wire connects, the ___ works!', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'circuit', isCorrect: true },
          { id: 'b', textEn: 'tent', isCorrect: false },
          { id: 'c', textEn: 'leaf', isCorrect: false },
        ],
      },
      {
        id: 'd61-q5', type: 'complete_blank', isReview: true,
        promptEn: 'We ___ the mystery adventure!', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'solved', isCorrect: true },
          { id: 'b', textEn: 'baked', isCorrect: false },
          { id: 'c', textEn: 'loud', isCorrect: false },
        ],
      },
      {
        id: 'd61-q6', type: 'complete_blank', isReview: true,
        promptEn: 'Turn ___ at the corner.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'left', isCorrect: true },
          { id: 'b', textEn: 'soup', isCorrect: false },
          { id: 'c', textEn: 'sour', isCorrect: false },
        ],
      },
      {
        id: 'd61-q7', type: 'complete_blank', isReview: true,
        promptEn: 'We ___ recycle plastic bottles.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'should', isCorrect: true },
          { id: 'b', textEn: 'did', isCorrect: false },
          { id: 'c', textEn: 'could', isCorrect: false },
        ],
      },
      {
        id: 'd61-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the magnets!', promptTr: 'Mıknatısları say!', promptDe: 'Zähl die Magnete!',
        sceneVisual: { layout: 'count', subjectEmoji: '🧲', anchorEmoji: '', count: 3, colorHex: '#dc2626' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: false },
          { id: 'b', textEn: 'There are three.', isCorrect: true },
          { id: 'c', textEn: 'There are six.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd61-sb1', targetWords: ['A', 'magnet', 'pulls', 'metal.'], distractorWords: ['bakes', 'soft'], fullEn: 'A magnet pulls metal.', hintTr: 'Mıknatıs metali çeker.', hintDe: 'Ein Magnet zieht Metall an.' },
      { id: 'd61-sb2', targetWords: ['Connect', 'the', 'wire', 'to', 'the', 'battery.'], distractorWords: ['in', 'loud'], fullEn: 'Connect the wire to the battery.', hintTr: 'Kabloyu pile bağla.', hintDe: 'Verbinde das Kabel mit der Batterie.' },
      { id: 'd61-sb3', targetWords: ['Press', 'the', 'switch', 'now!'], distractorWords: ['sleep', 'sad'], fullEn: 'Press the switch now!', hintTr: 'Şimdi anahtara bas!', hintDe: 'Drück jetzt den Schalter!' },
    ],
    speakTargets: [
      { en: 'A magnet pulls metal!', tr: 'Mıknatıs metali çeker!', de: 'Ein Magnet zieht Metall an!', emoji: '🧲' },
      { en: 'If you press the switch, it glows!', tr: 'Anahtara basarsan parlar!', de: 'Wenn du den Schalter drückst, leuchtet es!', emoji: '💡' },
      { en: 'The circuit works!', tr: 'Devre çalışıyor!', de: 'Der Stromkreis funktioniert!', emoji: '🔌' },
      { en: 'This battery gives power.', tr: 'Bu pil güç verir.', de: 'Diese Batterie gibt Strom.', emoji: '🔋' },
    ],
  },

  // =========================================================================
  // DAY 62 — My Robot Helper: Going To
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[61],
    newWords: [
      { id: 'd62-button', en: 'button', tr: 'tuş / düğme', de: 'Knopf', emoji: '🔘', exampleEn: 'Tap the green button on the screen.', exampleTr: 'Ekrandaki yeşil düğmeye dokun.', exampleDe: 'Tipp auf den grünen Knopf auf dem Bildschirm.' },
      { id: 'd62-screen', en: 'screen', tr: 'ekran', de: 'Bildschirm', emoji: '🖥️', exampleEn: 'The robot screen shows a smile.', exampleTr: 'Robot ekranı bir gülümseme gösteriyor.', exampleDe: 'Der Roboter-Bildschirm zeigt ein Lächeln.' },
      { id: 'd62-sensor', en: 'sensor', tr: 'sensör', de: 'Sensor', emoji: '📡', exampleEn: 'The sensor sees the wall.', exampleTr: 'Sensör duvarı görüyor.', exampleDe: 'Der Sensor sieht die Wand.' },
      { id: 'd62-invent', en: 'invent', tr: 'icat etmek', de: 'erfinden', emoji: '💡', exampleEn: 'I am going to invent a smart helper.', exampleTr: 'Akıllı bir yardımcı icat edeceğim.', exampleDe: 'Ich werde einen klugen Helfer erfinden.' },
      { id: 'd62-program', en: 'program', tr: 'programlamak', de: 'programmieren', emoji: '💻', exampleEn: 'We are going to program the robot!', exampleTr: 'Robotu programlayacağız!', exampleDe: 'Wir werden den Roboter programmieren!' },
      { id: 'd62-repair', en: 'repair', tr: 'tamir etmek', de: 'reparieren', emoji: '🛠️', exampleEn: 'Let us repair the broken wire.', exampleTr: 'Bozuk kabloyu tamir edelim.', exampleDe: 'Lass uns das Kabel reparieren.' },
    ],
    miniChantLines: [
      { en: 'I am going to invent a robot friend!', tr: 'Bir robot arkadaş icat edeceğim!', de: 'Ich werde einen Roboterfreund erfinden!', emoji: '🤖' },
      { en: 'Tap the button, look at the screen!', tr: 'Düğmeye bas, ekrana bak!', de: 'Drück den Knopf, schau auf den Bildschirm!', emoji: '🖥️' },
      { en: 'Program the sensor, fix and repair!', tr: 'Sensörü programla, onar ve tamir et!', de: 'Programmier den Sensor, mach ihn heil!', emoji: '🛠️' },
      { en: 'Our smart helper works everywhere!', tr: 'Akıllı yardımcımız her yerde çalışır!', de: 'Unser kluger Helfer arbeitet überall!', emoji: '📡' },
    ],
    questions: [
      {
        id: 'd62-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'We are going to program the robot!',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'We are going to program the robot!', isCorrect: true },
          { id: 'b', textEn: 'We are going to bake the screen!', isCorrect: false },
          { id: 'c', textEn: 'We are going to eat the button!', isCorrect: false },
        ],
      },
      {
        id: 'd62-q2', type: 'complete_blank', isReview: false,
        promptEn: 'I am ___ to invent a smart machine.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'going', isCorrect: true },
          { id: 'b', textEn: 'sour', isCorrect: false },
          { id: 'c', textEn: 'heavy', isCorrect: false },
        ],
      },
      {
        id: 'd62-q3', type: 'situation_pick', isReview: false,
        promptEn: 'Your robot helper is not working. What do you do?', promptTr: 'Robot yardımcın çalışmıyor. Ne yaparsın?', promptDe: 'Dein Roboterhelfer geht nicht. Was machst du?',
        options: [
          { id: 'a', textEn: 'I repair the robot!', isCorrect: true },
          { id: 'b', textEn: 'I drop the robot in the river!', isCorrect: false },
          { id: 'c', textEn: 'I bake the robot!', isCorrect: false },
        ],
      },
      {
        id: 'd62-q4', type: 'complete_blank', isReview: false,
        promptEn: 'The robot ___ sees the wall.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'sensor', isCorrect: true },
          { id: 'b', textEn: 'cheese', isCorrect: false },
          { id: 'c', textEn: 'leaf', isCorrect: false },
        ],
      },
      {
        id: 'd62-q5', type: 'complete_blank', isReview: true,
        promptEn: 'The ___ pulls metal things.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'magnet', isCorrect: true },
          { id: 'b', textEn: 'carrot', isCorrect: false },
          { id: 'c', textEn: 'owl', isCorrect: false },
        ],
      },
      {
        id: 'd62-q6', type: 'complete_blank', isReview: true,
        promptEn: 'Yesterday I ___ a secret clue!', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'found', isCorrect: true },
          { id: 'b', textEn: 'find', isCorrect: false },
          { id: 'c', textEn: 'boil', isCorrect: false },
        ],
      },
      {
        id: 'd62-q7', type: 'complete_blank', isReview: true,
        promptEn: 'We ___ under the bright stars.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'camp', isCorrect: true },
          { id: 'b', textEn: 'glue', isCorrect: false },
          { id: 'c', textEn: 'salt', isCorrect: false },
        ],
      },
      {
        id: 'd62-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the robots!', promptTr: 'Robotları say!', promptDe: 'Zähl die Roboter!',
        sceneVisual: { layout: 'count', subjectEmoji: '🤖', anchorEmoji: '', count: 2, colorHex: '#0284c7' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: true },
          { id: 'b', textEn: 'There are four.', isCorrect: false },
          { id: 'c', textEn: 'There are ten.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd62-sb1', targetWords: ['I', 'am', 'going', 'to', 'invent', 'a', 'robot.'], distractorWords: ['went', 'cold'], fullEn: 'I am going to invent a robot.', hintTr: 'Bir robot icat edeceğim.', hintDe: 'Ich werde einen Roboter erfinden.' },
      { id: 'd62-sb2', targetWords: ['Tap', 'the', 'green', 'button.'], distractorWords: ['eat', 'sad'], fullEn: 'Tap the green button.', hintTr: 'Yeşil düğmeye dokun.', hintDe: 'Tipp auf den grünen Knopf.' },
      { id: 'd62-sb3', targetWords: ['We', 'can', 'repair', 'the', 'wire.'], distractorWords: ['swim', 'hot'], fullEn: 'We can repair the wire.', hintTr: 'Kabloyu tamir edebiliriz.', hintDe: 'Wir können das Kabel reparieren.' },
    ],
    speakTargets: [
      { en: 'I am going to program the robot!', tr: 'Robotu programlayacağım!', de: 'Ich werde den Roboter programmieren!', emoji: '💻' },
      { en: 'Tap the button on the screen.', tr: 'Ekrandaki düğmeye dokun.', de: 'Tipp auf den Knopf auf dem Bildschirm.', emoji: '🔘' },
      { en: 'The sensor sees the wall.', tr: 'Sensör duvarı görüyor.', de: 'Der Sensor sieht die Wand.', emoji: '📡' },
      { en: 'Let us repair our machine!', tr: 'Makinemizi tamir edelim!', de: 'Lass uns unsere Maschine reparieren!', emoji: '🛠️' },
    ],
  },

  // =========================================================================
  // DAY 63 — Super Vehicles & Travel
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[62],
    newWords: [
      { id: 'd63-helicopter', en: 'helicopter', tr: 'helikopter', de: 'Hubschrauber', emoji: '🚁', exampleEn: 'The helicopter flies over the clouds.', exampleTr: 'Helikopter bulutların üstünde uçar.', exampleDe: 'Der Hubschrauber fliegt über die Wolken.' },
      { id: 'd63-submarine', en: 'submarine', tr: 'denizaltı', de: 'U-Boot', emoji: '🛥️', exampleEn: 'A submarine travels under the sea.', exampleTr: 'Denizaltı denizin altında gider.', exampleDe: 'Ein U-Boot fährt unter dem Meer.' },
      { id: 'd63-rocket', en: 'rocket', tr: 'roket', de: 'Rakete', emoji: '🚀', exampleEn: 'We travel to space by rocket!', exampleTr: 'Uzaya roketle gideriz!', exampleDe: 'Wir fliegen mit der Rakete ins Weltall!' },
      { id: 'd63-ferry', en: 'ferry', tr: 'vapur', de: 'Fähre', emoji: '⛴️', exampleEn: 'The ferry goes across the blue waves.', exampleTr: 'Vapur mavi dalgaların üzerinden geçer.', exampleDe: 'Die Fähre fährt über die blauen Wellen.' },
      { id: 'd63-bicycle', en: 'bicycle', tr: 'bisiklet', de: 'Fahrrad', emoji: '🚲', exampleEn: 'I ride my bicycle to the park.', exampleTr: 'Parka bisikletimle giderim.', exampleDe: 'Ich fahre mit dem Fahrrad in den Park.' },
      { id: 'd63-track', en: 'track', tr: 'ray / parkur', de: 'Gleis / Strecke', emoji: '🛤️', exampleEn: 'The fast train runs on the track.', exampleTr: 'Hızlı tren rayda gider.', exampleDe: 'Der schnelle Zug fährt auf dem Gleis.' },
    ],
    miniChantLines: [
      { en: 'By rocket to the stars up high!', tr: 'Roketle yüksekteki yıldızlara!', de: 'Mit der Rakete hoch zu den Sternen!', emoji: '🚀' },
      { en: 'By helicopter in the sky!', tr: 'Helikopterle gökyüzünde!', de: 'Mit dem Hubschrauber am Himmel!', emoji: '🚁' },
      { en: 'By submarine under the sea!', tr: 'Denizaltıyla denizin altında!', de: 'Mit dem U-Boot unter dem Meer!', emoji: '🛥️' },
      { en: 'Or by bicycle, ride with me!', tr: 'Ya da bisikletle, benimle sür!', de: 'Oder mit dem Fahrrad, fahr mit mir!', emoji: '🚲' },
    ],
    questions: [
      {
        id: 'd63-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'A submarine travels under the sea.',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'A submarine travels under the sea.', isCorrect: true },
          { id: 'b', textEn: 'A bicycle travels on the moon.', isCorrect: false },
          { id: 'c', textEn: 'A rocket swims in the soup.', isCorrect: false },
        ],
      },
      {
        id: 'd63-q2', type: 'complete_blank', isReview: false,
        promptEn: 'We travel to the park ___ bicycle.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'by', isCorrect: true },
          { id: 'b', textEn: 'in', isCorrect: false },
          { id: 'c', textEn: 'under', isCorrect: false },
        ],
      },
      {
        id: 'd63-q3', type: 'situation_pick', isReview: false,
        promptEn: 'You have no bike and no bus. How do you go?', promptTr: 'Bisikletin ve otobüsün yok. Nasıl gidersin?', promptDe: 'Du hast kein Rad und keinen Bus. Wie gehst du?',
        options: [
          { id: 'a', textEn: 'I go on foot!', isCorrect: true },
          { id: 'b', textEn: 'I go by magnet!', isCorrect: false },
          { id: 'c', textEn: 'I go by salad!', isCorrect: false },
        ],
      },
      {
        id: 'd63-q4', type: 'complete_blank', isReview: false,
        promptEn: 'The big train runs on the ___.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'track', isCorrect: true },
          { id: 'b', textEn: 'spoon', isCorrect: false },
          { id: 'c', textEn: 'mirror', isCorrect: false },
        ],
      },
      {
        id: 'd63-q5', type: 'complete_blank', isReview: true,
        promptEn: 'We are going to ___ our robot helper.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'program', isCorrect: true },
          { id: 'b', textEn: 'sour', isCorrect: false },
          { id: 'c', textEn: 'cheetah', isCorrect: false },
        ],
      },
      {
        id: 'd63-q6', type: 'complete_blank', isReview: true,
        promptEn: 'If you press the ___, the light turns on.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'switch', isCorrect: true },
          { id: 'b', textEn: 'salad', isCorrect: false },
          { id: 'c', textEn: 'tent', isCorrect: false },
        ],
      },
      {
        id: 'd63-q7', type: 'complete_blank', isReview: true,
        promptEn: 'Look at the ___ on your map.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'compass', isCorrect: true },
          { id: 'b', textEn: 'oven', isCorrect: false },
          { id: 'c', textEn: 'apron', isCorrect: false },
        ],
      },
      {
        id: 'd63-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the rockets!', promptTr: 'Roketleri say!', promptDe: 'Zähl die Raketen!',
        sceneVisual: { layout: 'count', subjectEmoji: '🚀', anchorEmoji: '', count: 4, colorHex: '#2563eb' },
        options: [
          { id: 'a', textEn: 'There are three.', isCorrect: false },
          { id: 'b', textEn: 'There are four.', isCorrect: true },
          { id: 'c', textEn: 'There are eight.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd63-sb1', targetWords: ['We', 'travel', 'by', 'rocket!'], distractorWords: ['on', 'sour'], fullEn: 'We travel by rocket!', hintTr: 'Roketle yolculuk ederiz!', hintDe: 'Wir fliegen mit der Rakete!' },
      { id: 'd63-sb2', targetWords: ['The', 'ferry', 'goes', 'across', 'the', 'sea.'], distractorWords: ['under', 'bed'], fullEn: 'The ferry goes across the sea.', hintTr: 'Vapur denizden karşıya geçer.', hintDe: 'Die Fähre fährt über das Meer.' },
      { id: 'd63-sb3', targetWords: ['I', 'ride', 'my', 'bicycle', 'fast.'], distractorWords: ['swim', 'cold'], fullEn: 'I ride my bicycle fast.', hintTr: 'Bisikletimi hızlı sürerim.', hintDe: 'Ich fahre schnell Fahrrad.' },
    ],
    speakTargets: [
      { en: 'Let us fly in a rocket!', tr: 'Bir roketle uçalım!', de: 'Lass uns in einer Rakete fliegen!', emoji: '🚀' },
      { en: 'The helicopter is in the sky.', tr: 'Helikopter gökyüzünde.', de: 'Der Hubschrauber ist am Himmel.', emoji: '🚁' },
      { en: 'A submarine travels under the sea.', tr: 'Denizaltı denizin altında gider.', de: 'Ein U-Boot fährt unter dem Meer.', emoji: '🛥️' },
      { en: 'I go to school by bicycle.', tr: 'Okula bisikletle giderim.', de: 'Ich fahre mit dem Fahrrad zur Schule.', emoji: '🚲' },
    ],
  },

  // =========================================================================
  // DAY 64 — Community Jobs & Heroes
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[63],
    newWords: [
      { id: 'd64-firefighter', en: 'firefighter', tr: 'itfaiyeci', de: 'Feuerwehrmann', emoji: '👩‍🚒', exampleEn: 'A brave firefighter helps people.', exampleTr: 'Cesur bir itfaiyeci insanlara yardım eder.', exampleDe: 'Ein mutiger Feuerwehrmann hilft Menschen.' },
      { id: 'd64-pilot', en: 'pilot', tr: 'pilot', de: 'Pilot', emoji: '🧑‍✈️', exampleEn: 'The pilot flies a big airplane.', exampleTr: 'Pilot büyük bir uçak uçurur.', exampleDe: 'Der Pilot fliegt ein großes Flugzeug.' },
      { id: 'd64-teacher', en: 'teacher', tr: 'öğretmen', de: 'Lehrer', emoji: '👩‍🏫', exampleEn: 'Our teacher is kind and smart.', exampleTr: 'Öğretmenimiz nazik ve zeki.', exampleDe: 'Unsere Lehrerin ist nett und klug.' },
      { id: 'd64-engineer', en: 'engineer', tr: 'mühendis', de: 'Ingenieur', emoji: '👷', exampleEn: 'An engineer builds smart machines.', exampleTr: 'Mühendis akıllı makineler yapar.', exampleDe: 'Ein Ingenieur baut kluge Maschinen.' },
      { id: 'd64-vet', en: 'vet', tr: 'veteriner', de: 'Tierarzt', emoji: '🩺', exampleEn: 'The vet helps sick animals.', exampleTr: 'Veteriner hasta hayvanlara yardım eder.', exampleDe: 'Der Tierarzt hilft kranken Tieren.' },
      { id: 'd64-builder', en: 'builder', tr: 'inşaatçı / usta', de: 'Bauarbeiter', emoji: '🧱', exampleEn: 'The builder makes a safe house.', exampleTr: 'Usta güvenli bir ev yapar.', exampleDe: 'Der Bauarbeiter baut ein sicheres Haus.' },
    ],
    miniChantLines: [
      { en: 'What do you do? We help people!', tr: 'Ne iş yapıyorsun? İnsanlara yardım ederiz!', de: 'Was machst du? Wir helfen Menschen!', emoji: '🤝' },
      { en: 'Firefighter, pilot, vet, and teacher!', tr: 'İtfaiyeci, pilot, veteriner ve öğretmen!', de: 'Feuerwehr, Pilot, Tierarzt und Lehrer!', emoji: '👩‍🚒' },
      { en: 'Engineer and builder, brave and strong!', tr: 'Mühendis ve usta, cesur ve güçlü!', de: 'Ingenieur und Bauarbeiter, mutig und stark!', emoji: '👷' },
      { en: 'Helping our town all day long!', tr: 'Bütün gün şehrimize yardım ediyoruz!', de: 'Wir helfen unserer Stadt den ganzen Tag!', emoji: '🏘️' },
    ],
    questions: [
      {
        id: 'd64-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'A vet helps sick animals.',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'A vet helps sick animals.', isCorrect: true },
          { id: 'b', textEn: 'A pilot bakes sweet soup.', isCorrect: false },
          { id: 'c', textEn: 'A builder flies a lemon.', isCorrect: false },
        ],
      },
      {
        id: 'd64-q2', type: 'complete_blank', isReview: false,
        promptEn: 'Deniz ___ to be an engineer!', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'wants', isCorrect: true },
          { id: 'b', textEn: 'boils', isCorrect: false },
          { id: 'c', textEn: 'swims', isCorrect: false },
        ],
      },
      {
        id: 'd64-q3', type: 'situation_pick', isReview: false,
        promptEn: 'Who flies a big airplane in the sky?', promptTr: 'Gökyüzünde büyük bir uçağı kim uçurur?', promptDe: 'Wer fliegt ein großes Flugzeug am Himmel?',
        options: [
          { id: 'a', textEn: 'A pilot!', isCorrect: true },
          { id: 'b', textEn: 'A magnet!', isCorrect: false },
          { id: 'c', textEn: 'A fossil!', isCorrect: false },
        ],
      },
      {
        id: 'd64-q4', type: 'complete_blank', isReview: false,
        promptEn: 'A brave ___ stops the hot fire.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'firefighter', isCorrect: true },
          { id: 'b', textEn: 'eraser', isCorrect: false },
          { id: 'c', textEn: 'sandwich', isCorrect: false },
        ],
      },
      {
        id: 'd64-q5', type: 'complete_blank', isReview: true,
        promptEn: 'A ___ goes across the sea.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'ferry', isCorrect: true },
          { id: 'b', textEn: 'crayon', isCorrect: false },
          { id: 'c', textEn: 'cheese', isCorrect: false },
        ],
      },
      {
        id: 'd64-q6', type: 'complete_blank', isReview: true,
        promptEn: 'We ___ going to repair the robot.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'are', isCorrect: true },
          { id: 'b', textEn: 'is', isCorrect: false },
          { id: 'c', textEn: 'am', isCorrect: false },
        ],
      },
      {
        id: 'd64-q7', type: 'complete_blank', isReview: true,
        promptEn: 'I love my school ___ it is fun.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'because', isCorrect: true },
          { id: 'b', textEn: 'often', isCorrect: false },
          { id: 'c', textEn: 'never', isCorrect: false },
        ],
      },
      {
        id: 'd64-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the fire trucks!', promptTr: 'İtfaiye araçlarını say!', promptDe: 'Zähl die Feuerwehrautos!',
        sceneVisual: { layout: 'count', subjectEmoji: '🚒', anchorEmoji: '', count: 3, colorHex: '#ef4444' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: false },
          { id: 'b', textEn: 'There are three.', isCorrect: true },
          { id: 'c', textEn: 'There are five.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd64-sb1', targetWords: ['A', 'vet', 'helps', 'sick', 'animals.'], distractorWords: ['flies', 'sour'], fullEn: 'A vet helps sick animals.', hintTr: 'Veteriner hasta hayvanlara yardım eder.', hintDe: 'Ein Tierarzt hilft kranken Tieren.' },
      { id: 'd64-sb2', targetWords: ['The', 'pilot', 'flies', 'an', 'airplane.'], distractorWords: ['bakes', 'wet'], fullEn: 'The pilot flies an airplane.', hintTr: 'Pilot bir uçak uçurur.', hintDe: 'Der Pilot fliegt ein Flugzeug.' },
      { id: 'd64-sb3', targetWords: ['An', 'engineer', 'builds', 'machines.'], distractorWords: ['sleeps', 'sad'], fullEn: 'An engineer builds machines.', hintTr: 'Mühendis makineler inşa eder.', hintDe: 'Ein Ingenieur baut Maschinen.' },
    ],
    speakTargets: [
      { en: 'I want to be an engineer!', tr: 'Mühendis olmak istiyorum!', de: 'Ich möchte Ingenieur werden!', emoji: '👷' },
      { en: 'A firefighter keeps us safe.', tr: 'İtfaiyeci bizi güvende tutar.', de: 'Ein Feuerwehrmann hält uns sicher.', emoji: '👩‍🚒' },
      { en: 'My teacher helps us learn!', tr: 'Öğretmenimiz öğrenmemize yardım eder!', de: 'Unser Lehrer hilft uns beim Lernen!', emoji: '👩‍🏫' },
      { en: 'A vet helps sick animals.', tr: 'Veteriner hasta hayvanlara yardım eder.', de: 'Ein Tierarzt hilft kranken Tieren.', emoji: '🩺' },
    ],
  },

  // =========================================================================
  // DAY 65 — Space Station & Gravity
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[64],
    newWords: [
      { id: 'd65-gravity', en: 'gravity', tr: 'yerçekimi', de: 'Schwerkraft', emoji: '🪂', exampleEn: 'In space there is zero gravity!', exampleTr: 'Uzayda sıfır yerçekimi vardır!', exampleDe: 'Im Weltall gibt es keine Schwerkraft!' },
      { id: 'd65-comet', en: 'comet', tr: 'kuyruklu yıldız', de: 'Komet', emoji: '☄️', exampleEn: 'Maybe we might see a bright comet!', exampleTr: 'Belki parlak bir kuyruklu yıldız görebiliriz!', exampleDe: 'Vielleicht sehen wir einen hellen Kometen!' },
      { id: 'd65-telescope', en: 'telescope', tr: 'teleskop', de: 'Teleskop', emoji: '🔭', exampleEn: 'Look through the telescope at night.', exampleTr: 'Gece teleskoptan bak.', exampleDe: 'Schau nachts durch das Teleskop.' },
      { id: 'd65-orbit', en: 'orbit', tr: 'yörünge', de: 'Umlaufbahn', emoji: '🛰️', exampleEn: 'The planets orbit around the sun.', exampleTr: 'Gezegenler güneşin yörüngesinde döner.', exampleDe: 'Die Planeten kreisen um die Sonne.' },
      { id: 'd65-crater', en: 'crater', tr: 'krater', de: 'Krater', emoji: '🌕', exampleEn: 'The moon has got big craters.', exampleTr: 'Ay\'da büyük kraterler var.', exampleDe: 'Der Mond hat große Krater.' },
      { id: 'd65-galaxy', en: 'galaxy', tr: 'galaksi', de: 'Galaxie', emoji: '🌌', exampleEn: 'Our galaxy is full of stars!', exampleTr: 'Galaksimiz yıldızlarla dolu!', exampleDe: 'Unsere Galaxie ist voller Sterne!' },
    ],
    miniChantLines: [
      { en: 'Look through the telescope up at the sky!', tr: 'Teleskopla gökyüzüne yukarı bak!', de: 'Schau durch das Teleskop hoch in den Himmel!', emoji: '🔭' },
      { en: 'Maybe a comet goes flying by!', tr: 'Belki bir kuyruklu yıldız uçarak geçer!', de: 'Vielleicht fliegt ein Komet vorbei!', emoji: '☄️' },
      { en: 'Zero gravity, we float in space!', tr: 'Sıfır yerçekimi, uzayda süzülüyoruz!', de: 'Schwerelosigkeit, wir schweben im All!', emoji: '🪂' },
      { en: 'Our galaxy is an amazing place!', tr: 'Galaksimiz harika bir yer!', de: 'Unsere Galaxie ist ein toller Ort!', emoji: '🌌' },
    ],
    questions: [
      {
        id: 'd65-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'Maybe we might see a bright comet!',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'Maybe we might see a bright comet!', isCorrect: true },
          { id: 'b', textEn: 'Maybe we might eat a big crater!', isCorrect: false },
          { id: 'c', textEn: 'Maybe we might bake a galaxy!', isCorrect: false },
        ],
      },
      {
        id: 'd65-q2', type: 'complete_blank', isReview: false,
        promptEn: 'Look through the ___ at the moon!', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'telescope', isCorrect: true },
          { id: 'b', textEn: 'apron', isCorrect: false },
          { id: 'c', textEn: 'spoon', isCorrect: false },
        ],
      },
      {
        id: 'd65-q3', type: 'situation_pick', isReview: false,
        promptEn: 'Why do astronauts float in the space station?', promptTr: 'Astronotlar uzay istasyonunda neden süzülür?', promptDe: 'Warum schweben Astronauten in der Raumstation?',
        options: [
          { id: 'a', textEn: 'Because there is zero gravity!', isCorrect: true },
          { id: 'b', textEn: 'Because there is a sour lemon!', isCorrect: false },
          { id: 'c', textEn: 'Because there is a red bicycle!', isCorrect: false },
        ],
      },
      {
        id: 'd65-q4', type: 'complete_blank', isReview: false,
        promptEn: 'The planets ___ around the sun.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'orbit', isCorrect: true },
          { id: 'b', textEn: 'chop', isCorrect: false },
          { id: 'c', textEn: 'cheer', isCorrect: false },
        ],
      },
      {
        id: 'd65-q5', type: 'complete_blank', isReview: true,
        promptEn: 'A brave ___ helps people stay safe.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'firefighter', isCorrect: true },
          { id: 'b', textEn: 'carrot', isCorrect: false },
          { id: 'c', textEn: 'glue', isCorrect: false },
        ],
      },
      {
        id: 'd65-q6', type: 'complete_blank', isReview: true,
        promptEn: 'We travel to space by ___.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'rocket', isCorrect: true },
          { id: 'b', textEn: 'basket', isCorrect: false },
          { id: 'c', textEn: 'leaf', isCorrect: false },
        ],
      },
      {
        id: 'd65-q7', type: 'complete_blank', isReview: true,
        promptEn: 'If the wire connects, the ___ works.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'circuit', isCorrect: true },
          { id: 'b', textEn: 'salad', isCorrect: false },
          { id: 'c', textEn: 'menu', isCorrect: false },
        ],
      },
      {
        id: 'd65-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the comets!', promptTr: 'Kuyruklu yıldızları say!', promptDe: 'Zähl die Kometen!',
        sceneVisual: { layout: 'count', subjectEmoji: '☄️', anchorEmoji: '', count: 2, colorHex: '#6366f1' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: true },
          { id: 'b', textEn: 'There are five.', isCorrect: false },
          { id: 'c', textEn: 'There are nine.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd65-sb1', targetWords: ['There', 'is', 'zero', 'gravity', 'in', 'space.'], distractorWords: ['on', 'hot'], fullEn: 'There is zero gravity in space.', hintTr: 'Uzayda sıfır yerçekimi vardır.', hintDe: 'Im All gibt es keine Schwerkraft.' },
      { id: 'd65-sb2', targetWords: ['Maybe', 'we', 'might', 'see', 'a', 'comet.'], distractorWords: ['eat', 'sad'], fullEn: 'Maybe we might see a comet.', hintTr: 'Belki bir kuyruklu yıldız görebiliriz.', hintDe: 'Vielleicht sehen wir einen Kometen.' },
      { id: 'd65-sb3', targetWords: ['Our', 'galaxy', 'is', 'amazing!'], distractorWords: ['sour', 'small'], fullEn: 'Our galaxy is amazing!', hintTr: 'Galaksimiz harika!', hintDe: 'Unsere Galaxie ist erstaunlich!' },
    ],
    speakTargets: [
      { en: 'Look through the telescope!', tr: 'Teleskopla bak!', de: 'Schau durch das Teleskop!', emoji: '🔭' },
      { en: 'There is zero gravity in space.', tr: 'Uzayda sıfır yerçekimi var.', de: 'Im All gibt es keine Schwerkraft.', emoji: '🪂' },
      { en: 'Maybe we might see a comet!', tr: 'Belki bir kuyruklu yıldız görebiliriz!', de: 'Vielleicht sehen wir einen Kometen!', emoji: '☄️' },
      { en: 'The moon has got big craters.', tr: 'Ay\'da büyük kraterler var.', de: 'Der Mond hat große Krater.', emoji: '🌕' },
    ],
  },

  // =========================================================================
  // DAY 66 — Unit 11 Boss Show: Chief Inventor Deniz!
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[65],
    newWords: [
      { id: 'd66-inventor', en: 'inventor', tr: 'mucit', de: 'Erfinder', emoji: '💡', exampleEn: 'Deniz is a brilliant young inventor!', exampleTr: 'Deniz parlak bir genç mucit!', exampleDe: 'Deniz ist ein brillanter junger Erfinder!' },
      { id: 'd66-engine', en: 'engine', tr: 'motor', de: 'Motor', emoji: '⚙️', exampleEn: 'Start the big rocket engine!', exampleTr: 'Büyük roket motorunu çalıştır!', exampleDe: 'Starte den großen Raketenmotor!' },
      { id: 'd66-laser', en: 'laser', tr: 'lazer', de: 'Laser', emoji: '🔦', exampleEn: 'The laser light is super bright.', exampleTr: 'Lazer ışığı çok parlak.', exampleDe: 'Das Laserlicht ist super hell.' },
      { id: 'd66-launch', en: 'launch', tr: 'fırlatmak / kalkış', de: 'starten', emoji: '🚀', exampleEn: 'Three, two, one, launch!', exampleTr: 'Üç, iki, bir, kalkış!', exampleDe: 'Drei, zwei, eins, Start!' },
      { id: 'd66-future', en: 'future', tr: 'gelecek', de: 'Zukunft', emoji: '🔮', exampleEn: 'We are going to build the future!', exampleTr: 'Geleceği biz inşa edeceğiz!', exampleDe: 'Wir werden die Zukunft bauen!' },
      { id: 'd66-brilliant', en: 'brilliant', tr: 'parlak / harika', de: 'brillant / genial', emoji: '✨', exampleEn: 'What a brilliant science idea!', exampleTr: 'Ne harika bir bilim fikri!', exampleDe: 'Was für eine geniale Wissenschaftsidee!' },
    ],
    miniChantLines: [
      { en: 'Chief inventor Deniz is here!', tr: 'Baş mucit Deniz burada!', de: 'Chef-Erfinder Deniz ist da!', emoji: '💡' },
      { en: 'Check the engine, check the gear!', tr: 'Motoru kontrol et, dişliyi kontrol et!', de: 'Prüf den Motor, prüf das Teil!', emoji: '⚙️' },
      { en: 'Three, two, one, launch to space!', tr: 'Üç, iki, bir, uzaya fırlat!', de: 'Drei, zwei, eins, ab ins All!', emoji: '🚀' },
      { en: 'A brilliant future in this place!', tr: 'Burada parlak bir gelecek!', de: 'Eine brillante Zukunft an diesem Ort!', emoji: '✨' },
    ],
    questions: [
      {
        id: 'd66-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'Our brilliant future rocket is ready!',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'Our brilliant future rocket is ready!', isCorrect: true },
          { id: 'b', textEn: 'Our sour salad engine is sleepy!', isCorrect: false },
          { id: 'c', textEn: 'Our wet laser pencil is heavy!', isCorrect: false },
        ],
      },
      {
        id: 'd66-q2', type: 'complete_blank', isReview: false,
        promptEn: 'Three, two, one, ___ the rocket!', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'launch', isCorrect: true },
          { id: 'b', textEn: 'boil', isCorrect: false },
          { id: 'c', textEn: 'sleep', isCorrect: false },
        ],
      },
      {
        id: 'd66-q3', type: 'situation_pick', isReview: false,
        promptEn: 'You have a super smart new idea. What do your friends say?', promptTr: 'Çok akıllıca yeni bir fikrin var. Arkadaşların ne der?', promptDe: 'Du hast eine super kluge neue Idee. Was sagen deine Freunde?',
        options: [
          { id: 'a', textEn: 'What a brilliant idea!', isCorrect: true },
          { id: 'b', textEn: 'What a salty spoon!', isCorrect: false },
          { id: 'c', textEn: 'What a sleepy rock!', isCorrect: false },
        ],
      },
      {
        id: 'd66-q4', type: 'complete_blank', isReview: false,
        promptEn: 'Deniz is a young ___ who builds robots.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'inventor', isCorrect: true },
          { id: 'b', textEn: 'menu', isCorrect: false },
          { id: 'c', textEn: 'forest', isCorrect: false },
        ],
      },
      {
        id: 'd66-q5', type: 'complete_blank', isReview: true,
        promptEn: 'There is zero ___ in space.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'gravity', isCorrect: true },
          { id: 'b', textEn: 'carrot', isCorrect: false },
          { id: 'c', textEn: 'glue', isCorrect: false },
        ],
      },
      {
        id: 'd66-q6', type: 'complete_blank', isReview: true,
        promptEn: 'An ___ builds smart machines.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'engineer', isCorrect: true },
          { id: 'b', textEn: 'eraser', isCorrect: false },
          { id: 'c', textEn: 'tent', isCorrect: false },
        ],
      },
      {
        id: 'd66-q7', type: 'complete_blank', isReview: true,
        promptEn: 'If you press the switch, the light ___.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'glows', isCorrect: true },
          { id: 'b', textEn: 'roars', isCorrect: false },
          { id: 'c', textEn: 'bakes', isCorrect: false },
        ],
      },
      {
        id: 'd66-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the stars!', promptTr: 'Yıldızları say!', promptDe: 'Zähl die Sterne!',
        sceneVisual: { layout: 'count', subjectEmoji: '✨', anchorEmoji: '', count: 5, colorHex: '#06b6d4' },
        options: [
          { id: 'a', textEn: 'There are three.', isCorrect: false },
          { id: 'b', textEn: 'There are five.', isCorrect: true },
          { id: 'c', textEn: 'There are ten.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd66-sb1', targetWords: ['Three,', 'two,', 'one,', 'launch!'], distractorWords: ['sleep', 'sad'], fullEn: 'Three, two, one, launch!', hintTr: 'Üç, iki, bir, kalkış!', hintDe: 'Drei, zwei, eins, Start!' },
      { id: 'd66-sb2', targetWords: ['Deniz', 'is', 'a', 'brilliant', 'inventor!'], distractorWords: ['sour', 'cold'], fullEn: 'Deniz is a brilliant inventor!', hintTr: 'Deniz parlak bir mucit!', hintDe: 'Deniz ist ein brillanter Erfinder!' },
      { id: 'd66-sb3', targetWords: ['We', 'are', 'going', 'to', 'the', 'future.'], distractorWords: ['under', 'wet'], fullEn: 'We are going to the future.', hintTr: 'Geleceğe gidiyoruz.', hintDe: 'Wir gehen in die Zukunft.' },
    ],
    speakTargets: [
      { en: 'Three, two, one, launch!', tr: 'Üç, iki, bir, kalkış!', de: 'Drei, zwei, eins, Start!', emoji: '🚀' },
      { en: 'I am a brilliant inventor!', tr: 'Parlak bir mucidim!', de: 'Ich bin ein brillanter Erfinder!', emoji: '💡' },
      { en: 'Start the rocket engine!', tr: 'Roket motorunu çalıştır!', de: 'Starte den Raketenmotor!', emoji: '⚙️' },
      { en: 'We build the future together!', tr: 'Geleceği birlikte inşa ediyoruz!', de: 'Wir bauen die Zukunft zusammen!', emoji: '✨' },
    ],
  },

  // =========================================================================
  // DAY 67 — Around the World: Countries & Flags
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[66],
    newWords: [
      { id: 'd67-country', en: 'country', tr: 'ülke', de: 'Land', emoji: '🌍', exampleEn: 'Every country is special and bright.', exampleTr: 'Her ülke özel ve parlaktır.', exampleDe: 'Jedes Land ist besonders und schön.' },
      { id: 'd67-flag', en: 'flag', tr: 'bayrak', de: 'Flagge', emoji: '🚩', exampleEn: 'That colorful flag is from my country.', exampleTr: 'Şu renkli bayrak benim ülkemden.', exampleDe: 'Diese bunte Flagge ist aus meinem Land.' },
      { id: 'd67-language', en: 'language', tr: 'dil', de: 'Sprache', emoji: '🗣️', exampleEn: 'English is a fun world language!', exampleTr: 'İngilizce eğlenceli bir dünya dilidir!', exampleDe: 'Englisch ist eine tolle Weltsprache!' },
      { id: 'd67-island', en: 'island', tr: 'ada', de: 'Insel', emoji: '🏝️', exampleEn: 'We visited a sunny island.', exampleTr: 'Güneşli bir adayı ziyaret ettik.', exampleDe: 'Wir besuchten eine sonnige Insel.' },
      { id: 'd67-pyramid', en: 'pyramid', tr: 'piramit', de: 'Pyramide', emoji: '🏜️', exampleEn: 'The giant pyramid is very old.', exampleTr: 'Dev piramit çok eski.', exampleDe: 'Die riesige Pyramide ist sehr alt.' },
      { id: 'd67-culture', en: 'culture', tr: 'kültür', de: 'Kultur', emoji: '🎭', exampleEn: 'We love learning a new culture!', exampleTr: 'Yeni bir kültür öğrenmeyi seviyoruz!', exampleDe: 'Wir lernen gern eine neue Kultur kennen!' },
    ],
    miniChantLines: [
      { en: 'Where are you from? Look at the map!', tr: 'Nerelisin? Haritaya bak!', de: 'Woher kommst du? Schau auf die Karte!', emoji: '🗺️' },
      { en: 'Every country has a colorful flag!', tr: 'Her ülkenin renkli bir bayrağı var!', de: 'Jedes Land hat eine bunte Flagge!', emoji: '🚩' },
      { en: 'We speak English, Turkish, and German too!', tr: 'İngilizce, Türkçe ve Almanca da konuşuruz!', de: 'Wir sprechen Englisch, Türkisch und Deutsch!', emoji: '🗣️' },
      { en: 'Hello to the world from me and you!', tr: 'Benden ve senden dünyaya merhaba!', de: 'Hallo an die Welt von mir und dir!', emoji: '🌍' },
    ],
    questions: [
      {
        id: 'd67-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'Every country has got a colorful flag.',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'Every country has got a colorful flag.', isCorrect: true },
          { id: 'b', textEn: 'Every island has got a spicy spoon.', isCorrect: false },
          { id: 'c', textEn: 'Every pyramid has got a laser desk.', isCorrect: false },
        ],
      },
      {
        id: 'd67-q2', type: 'complete_blank', isReview: false,
        promptEn: 'Where are you ___? I am from Turkey!', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'from', isCorrect: true },
          { id: 'b', textEn: 'by', isCorrect: false },
          { id: 'c', textEn: 'under', isCorrect: false },
        ],
      },
      {
        id: 'd67-q3', type: 'situation_pick', isReview: false,
        promptEn: 'You meet a new friend from another country. What do you say?', promptTr: 'Başka bir ülkeden yeni bir arkadaşla tanıştın. Ne dersin?', promptDe: 'Du triffst einen Freund aus einem anderen Land. Was sagst du?',
        options: [
          { id: 'a', textEn: 'Hello! Where are you from?', isCorrect: true },
          { id: 'b', textEn: 'I am a giant pyramid!', isCorrect: false },
          { id: 'c', textEn: 'Turn off the ocean!', isCorrect: false },
        ],
      },
      {
        id: 'd67-q4', type: 'complete_blank', isReview: false,
        promptEn: 'English is a fun ___ to speak.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'language', isCorrect: true },
          { id: 'b', textEn: 'battery', isCorrect: false },
          { id: 'c', textEn: 'apron', isCorrect: false },
        ],
      },
      {
        id: 'd67-q5', type: 'complete_blank', isReview: true,
        promptEn: 'Three, two, one, ___!', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'launch', isCorrect: true },
          { id: 'b', textEn: 'chop', isCorrect: false },
          { id: 'c', textEn: 'never', isCorrect: false },
        ],
      },
      {
        id: 'd67-q6', type: 'complete_blank', isReview: true,
        promptEn: 'Look through the ___ at the stars.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'telescope', isCorrect: true },
          { id: 'b', textEn: 'carrot', isCorrect: false },
          { id: 'c', textEn: 'eraser', isCorrect: false },
        ],
      },
      {
        id: 'd67-q7', type: 'complete_blank', isReview: true,
        promptEn: 'We should ___ our green Earth.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'protect', isCorrect: true },
          { id: 'b', textEn: 'drop', isCorrect: false },
          { id: 'c', textEn: 'sour', isCorrect: false },
        ],
      },
      {
        id: 'd67-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the islands!', promptTr: 'Adaları say!', promptDe: 'Zähl die Inseln!',
        sceneVisual: { layout: 'count', subjectEmoji: '🏝️', anchorEmoji: '', count: 3, colorHex: '#0ea5e9' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: false },
          { id: 'b', textEn: 'There are three.', isCorrect: true },
          { id: 'c', textEn: 'There are seven.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd67-sb1', targetWords: ['Where', 'are', 'you', 'from?'], distractorWords: ['by', 'loud'], fullEn: 'Where are you from?', hintTr: 'Nerelisin?', hintDe: 'Woher kommst du?' },
      { id: 'd67-sb2', targetWords: ['I', 'speak', 'English', 'and', 'Turkish.'], distractorWords: ['eat', 'cold'], fullEn: 'I speak English and Turkish.', hintTr: 'İngilizce ve Türkçe konuşurum.', hintDe: 'Ich spreche Englisch und Türkisch.' },
      { id: 'd67-sb3', targetWords: ['The', 'island', 'is', 'sunny.'], distractorWords: ['spicy', 'sad'], fullEn: 'The island is sunny.', hintTr: 'Ada güneşli.', hintDe: 'Die Insel ist sonnig.' },
    ],
    speakTargets: [
      { en: 'Where are you from?', tr: 'Nerelisin?', de: 'Woher kommst du?', emoji: '🌍' },
      { en: 'I speak three languages!', tr: 'Üç dil konuşuyorum!', de: 'Ich spreche drei Sprachen!', emoji: '🗣️' },
      { en: 'Look at that colorful flag!', tr: 'Şu renkli bayrağa bak!', de: 'Schau dir diese bunte Flagge an!', emoji: '🚩' },
      { en: 'The pyramid is giant and old.', tr: 'Piramit devasa ve eski.', de: 'Die Pyramide ist riesig und alt.', emoji: '🏜️' },
    ],
  },

  // =========================================================================
  // DAY 68 — Friendship, Empathy & Sharing
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[67],
    newWords: [
      { id: 'd68-excited', en: 'excited', tr: 'heyecanlı', de: 'aufgeregt', emoji: '🤩', exampleEn: 'I am so excited for our trip!', exampleTr: 'Gezimiz için çok heyecanlıyım!', exampleDe: 'Ich bin so aufgeregt auf unseren Ausflug!' },
      { id: 'd68-nervous', en: 'nervous', tr: 'gergin / endişeli', de: 'nervös', emoji: '😬', exampleEn: 'Do not worry if you feel nervous.', exampleTr: 'Gergin hissedersen endişelenme.', exampleDe: 'Mach dir keine Sorgen, wenn du nervös bist.' },
      { id: 'd68-patient', en: 'patient', tr: 'sabırlı', de: 'geduldig', emoji: '🧘', exampleEn: 'Be patient and wait your turn.', exampleTr: 'Sabırlı ol ve sıranı bekle.', exampleDe: 'Sei geduldig und warte, bis du dran bist.' },
      { id: 'd68-share', en: 'share', tr: 'paylaşmak', de: 'teilen', emoji: '🤝', exampleEn: 'Kind friends share their toys.', exampleTr: 'Nazik arkadaşlar oyuncaklarını paylaşır.', exampleDe: 'Nette Freunde teilen ihre Spielsachen.' },
      { id: 'd68-forgive', en: 'forgive', tr: 'affetmek', de: 'verzeihen', emoji: '💛', exampleEn: 'I am sorry! Can you forgive me?', exampleTr: 'Özür dilerim! Beni affedebilir misin?', exampleDe: 'Es tut mir leid! Kannst du mir verzeihen?' },
      { id: 'd68-kind', en: 'kind', tr: 'nazik / iyi kalpli', de: 'nett / freundlich', emoji: '💖', exampleEn: 'Always be kind to everyone!', exampleTr: 'Herkese karşı her zaman nazik ol!', exampleDe: 'Sei immer nett zu allen!' },
    ],
    miniChantLines: [
      { en: 'Share your toys and wait your turn!', tr: 'Oyuncaklarını paylaş ve sıranı bekle!', de: 'Teil deine Spielsachen und warte!', emoji: '🤝' },
      { en: 'Be patient when you try and learn!', tr: 'Denerken ve öğrenirken sabırlı ol!', de: 'Sei geduldig beim Lernen!', emoji: '🧘' },
      { en: 'Say I am sorry and forgive!', tr: 'Özür dilerim de ve affet!', de: 'Sag Es tut mir leid und verzeih!', emoji: '💛' },
      { en: 'A kind friend shines every day!', tr: 'Nazik bir arkadaş her gün parlar!', de: 'Ein netter Freund strahlt jeden Tag!', emoji: '💖' },
    ],
    questions: [
      {
        id: 'd68-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'Kind friends share and forgive.',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'Kind friends share and forgive.', isCorrect: true },
          { id: 'b', textEn: 'Loud drums share and bake.', isCorrect: false },
          { id: 'c', textEn: 'Sour lemons wait and swim.', isCorrect: false },
        ],
      },
      {
        id: 'd68-q2', type: 'complete_blank', isReview: false,
        promptEn: 'Be ___ and wait your turn.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'patient', isCorrect: true },
          { id: 'b', textEn: 'spicy', isCorrect: false },
          { id: 'c', textEn: 'plastic', isCorrect: false },
        ],
      },
      {
        id: 'd68-q3', type: 'situation_pick', isReview: false,
        promptEn: 'Your friend is nervous before the show. What do you say?', promptTr: 'Arkadaşın gösteriden önce gergin. Ne dersin?', promptDe: 'Dein Freund ist vor der Show nervös. Was sagst du?',
        options: [
          { id: 'a', textEn: 'Do not worry! You can do it!', isCorrect: true },
          { id: 'b', textEn: 'Give me your backpack!', isCorrect: false },
          { id: 'c', textEn: 'Go to sleep right now!', isCorrect: false },
        ],
      },
      {
        id: 'd68-q4', type: 'complete_blank', isReview: false,
        promptEn: 'I am so ___ for my birthday party!', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'excited', isCorrect: true },
          { id: 'b', textEn: 'cheap', isCorrect: false },
          { id: 'c', textEn: 'heavy', isCorrect: false },
        ],
      },
      {
        id: 'd68-q5', type: 'complete_blank', isReview: true,
        promptEn: 'Every ___ has got a flag.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'country', isCorrect: true },
          { id: 'b', textEn: 'spoon', isCorrect: false },
          { id: 'c', textEn: 'crater', isCorrect: false },
        ],
      },
      {
        id: 'd68-q6', type: 'complete_blank', isReview: true,
        promptEn: 'I want to be a brave ___!', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'firefighter', isCorrect: true },
          { id: 'b', textEn: 'salad', isCorrect: false },
          { id: 'c', textEn: 'wire', isCorrect: false },
        ],
      },
      {
        id: 'd68-q7', type: 'complete_blank', isReview: true,
        promptEn: 'We ___ the ball and score!', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'throw', isCorrect: true },
          { id: 'b', textEn: 'boil', isCorrect: false },
          { id: 'c', textEn: 'orbit', isCorrect: false },
        ],
      },
      {
        id: 'd68-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the hearts!', promptTr: 'Kalpleri say!', promptDe: 'Zähl die Herzen!',
        sceneVisual: { layout: 'count', subjectEmoji: '💛', anchorEmoji: '', count: 4, colorHex: '#eab308' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: false },
          { id: 'b', textEn: 'There are four.', isCorrect: true },
          { id: 'c', textEn: 'There are six.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd68-sb1', targetWords: ['Kind', 'friends', 'share', 'toys.'], distractorWords: ['drop', 'loud'], fullEn: 'Kind friends share toys.', hintTr: 'Nazik arkadaşlar oyuncaklarını paylaşır.', hintDe: 'Nette Freunde teilen Spielsachen.' },
      { id: 'd68-sb2', targetWords: ['I', 'am', 'sorry!', 'Forgive', 'me.'], distractorWords: ['angry', 'go'], fullEn: 'I am sorry! Forgive me.', hintTr: 'Özür dilerim! Beni affet.', hintDe: 'Es tut mir leid! Verzeih mir.' },
      { id: 'd68-sb3', targetWords: ['I', 'am', 'excited', 'today!'], distractorWords: ['sleepy', 'cold'], fullEn: 'I am excited today!', hintTr: 'Bugün heyecanlıyım!', hintDe: 'Heute bin ich aufgeregt!' },
    ],
    speakTargets: [
      { en: 'Can I help you, friend?', tr: 'Sana yardım edebilir miyim, arkadaşım?', de: 'Kann ich dir helfen, Freund?', emoji: '🤝' },
      { en: 'Thank you for sharing!', tr: 'Paylaştığın için teşekkürler!', de: 'Danke fürs Teilen!', emoji: '💛' },
      { en: 'I am excited today!', tr: 'Bugün heyecanlıyım!', de: 'Ich bin heute aufgeregt!', emoji: '🤩' },
      { en: 'Always be kind and patient.', tr: 'Her zaman nazik ve sabırlı ol.', de: 'Sei immer nett und geduldig.', emoji: '💖' },
    ],
  },

  // =========================================================================
  // DAY 69 — Connecting Ideas: But, Before & Until
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[68],
    newWords: [
      { id: 'd69-but', en: 'but', tr: 'ama / fakat', de: 'aber', emoji: '🔀', exampleEn: 'I was tired, but happy!', exampleTr: 'Yorgundum ama mutluydum!', exampleDe: 'Ich war müde, aber glücklich!' },
      { id: 'd69-before', en: 'before', tr: 'önce', de: 'bevor / vor', emoji: '⏪', exampleEn: 'Wash your hands before dinner.', exampleTr: 'Yemekten önce ellerini yıka.', exampleDe: 'Wasch deine Hände vor dem Essen.' },
      { id: 'd69-until', en: 'until', tr: 'kadar', de: 'bis', emoji: '⏳', exampleEn: 'Wait here until I come back.', exampleTr: 'Ben dönene kadar burada bekle.', exampleDe: 'Warte hier, bis ich zurückkomme.' },
      { id: 'd69-idea', en: 'idea', tr: 'fikir', de: 'Idee', emoji: '💡', exampleEn: 'That is a super cool idea!', exampleTr: 'Bu çok harika bir fikir!', exampleDe: 'Das ist eine super coole Idee!' },
      { id: 'd69-choose', en: 'choose', tr: 'seçmek', de: 'wählen', emoji: '☝️', exampleEn: 'Think first before you choose!', exampleTr: 'Seçmeden önce düşün!', exampleDe: 'Denk nach, bevor du wählst!' },
      { id: 'd69-agree', en: 'agree', tr: 'katılmak / anlaşmak', de: 'zustimmen', emoji: '✅', exampleEn: 'Yes, I agree with your plan!', exampleTr: 'Evet, planına katılıyorum!', exampleDe: 'Ja, ich stimme deinem Plan zu!' },
    ],
    miniChantLines: [
      { en: 'Think and choose, do not stop!', tr: 'Düşün ve seç, durma!', de: 'Denk nach und wähle, hör nicht auf!', emoji: '☝️' },
      { en: 'I was tired, but I had fun!', tr: 'Yorgundum ama eğlendim!', de: 'Ich war müde, aber hatte Spaß!', emoji: '🔀' },
      { en: 'Wait until we all agree!', tr: 'Hepimiz anlaşana kadar bekle!', de: 'Warte, bis wir alle zustimmen!', emoji: '✅' },
      { en: 'A great idea for you and me!', tr: 'Senin ve benim için harika bir fikir!', de: 'Eine tolle Idee für dich und mich!', emoji: '💡' },
    ],
    questions: [
      {
        id: 'd69-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'Think first before you choose!',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'Think first before you choose!', isCorrect: true },
          { id: 'b', textEn: 'Swim fast until the soup!', isCorrect: false },
          { id: 'c', textEn: 'Sleep loud but the mirror!', isCorrect: false },
        ],
      },
      {
        id: 'd69-q2', type: 'complete_blank', isReview: false,
        promptEn: 'It was rainy, ___ we were happy!', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'but', isCorrect: true },
          { id: 'b', textEn: 'until', isCorrect: false },
          { id: 'c', textEn: 'flag', isCorrect: false },
        ],
      },
      {
        id: 'd69-q3', type: 'situation_pick', isReview: false,
        promptEn: 'You like your friend\'s plan very much. What do you say?', promptTr: 'Arkadaşının planını çok beğendin. Ne dersin?', promptDe: 'Dir gefällt der Plan deines Freundes sehr. Was sagst du?',
        options: [
          { id: 'a', textEn: 'Yes, I agree with you!', isCorrect: true },
          { id: 'b', textEn: 'I am a big comet!', isCorrect: false },
          { id: 'c', textEn: 'Wait under the soup!', isCorrect: false },
        ],
      },
      {
        id: 'd69-q4', type: 'complete_blank', isReview: false,
        promptEn: 'Wait ___ I finish my homework.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'until', isCorrect: true },
          { id: 'b', textEn: 'sour', isCorrect: false },
          { id: 'c', textEn: 'rocket', isCorrect: false },
        ],
      },
      {
        id: 'd69-q5', type: 'complete_blank', isReview: true,
        promptEn: 'Kind friends ___ their toys.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'share', isCorrect: true },
          { id: 'b', textEn: 'roar', isCorrect: false },
          { id: 'c', textEn: 'bake', isCorrect: false },
        ],
      },
      {
        id: 'd69-q6', type: 'complete_blank', isReview: true,
        promptEn: 'English is a fun ___!', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'language', isCorrect: true },
          { id: 'b', textEn: 'magnet', isCorrect: false },
          { id: 'c', textEn: 'apron', isCorrect: false },
        ],
      },
      {
        id: 'd69-q7', type: 'complete_blank', isReview: true,
        promptEn: 'I love the forest ___ it is green.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'because', isCorrect: true },
          { id: 'b', textEn: 'but', isCorrect: false },
          { id: 'c', textEn: 'until', isCorrect: false },
        ],
      },
      {
        id: 'd69-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the light bulbs!', promptTr: 'Ampulleri say!', promptDe: 'Zähl die Glühbirnen!',
        sceneVisual: { layout: 'count', subjectEmoji: '💡', anchorEmoji: '', count: 3, colorHex: '#f59e0b' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: false },
          { id: 'b', textEn: 'There are three.', isCorrect: true },
          { id: 'c', textEn: 'There are six.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd69-sb1', targetWords: ['I', 'agree', 'with', 'your', 'idea!'], distractorWords: ['but', 'sad'], fullEn: 'I agree with your idea!', hintTr: 'Fikrine katılıyorum!', hintDe: 'Ich stimme deiner Idee zu!' },
      { id: 'd69-sb2', targetWords: ['Think', 'before', 'you', 'choose.'], distractorWords: ['until', 'run'], fullEn: 'Think before you choose.', hintTr: 'Seçmeden önce düşün.', hintDe: 'Denk nach, bevor du wählst.' },
      { id: 'd69-sb3', targetWords: ['It', 'was', 'cold,', 'but', 'fun!'], distractorWords: ['hot', 'sour'], fullEn: 'It was cold, but fun!', hintTr: 'Soğuktu ama eğlenceliydi!', hintDe: 'Es war kalt, aber lustig!' },
    ],
    speakTargets: [
      { en: 'I agree with your idea!', tr: 'Fikrine katılıyorum!', de: 'Ich stimme deiner Idee zu!', emoji: '✅' },
      { en: 'Wait until I am ready!', tr: 'Hazır olana kadar bekle!', de: 'Warte, bis ich bereit bin!', emoji: '⏳' },
      { en: 'I was tired, but happy.', tr: 'Yorgundum ama mutluydum.', de: 'Ich war müde, aber glücklich.', emoji: '🔀' },
      { en: 'Wash your hands before lunch.', tr: 'Öğle yemeğinden önce ellerini yıka.', de: 'Wasch deine Hände vor dem Mittagessen.', emoji: '🧼' },
    ],
  },

  // =========================================================================
  // DAY 70 — Months, Birthdays & Festivals
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[69],
    newWords: [
      { id: 'd70-january', en: 'January', tr: 'Ocak', de: 'Januar', emoji: '❄️', exampleEn: 'It is cold in January.', exampleTr: 'Ocak ayında hava soğuktur.', exampleDe: 'Im Januar ist es kalt.' },
      { id: 'd70-july', en: 'July', tr: 'Temmuz', de: 'Juli', emoji: '☀️', exampleEn: 'My birthday party is in July!', exampleTr: 'Doğum günü partim Temmuz\'da!', exampleDe: 'Meine Geburtstagsparty ist im Juli!' },
      { id: 'd70-august', en: 'August', tr: 'Ağustos', de: 'August', emoji: '🏖️', exampleEn: 'We swim in the sea in August.', exampleTr: 'Ağustos\'ta denizde yüzeriz.', exampleDe: 'Im August schwimmen wir im Meer.' },
      { id: 'd70-october', en: 'October', tr: 'Ekim', de: 'Oktober', emoji: '🍂', exampleEn: 'Leaves fall down in October.', exampleTr: 'Ekim\'de yapraklar dökülür.', exampleDe: 'Im Oktober fallen die Blätter.' },
      { id: 'd70-festival', en: 'festival', tr: 'festival / bayram', de: 'Fest', emoji: '🎊', exampleEn: 'We celebrate a bright festival in August.', exampleTr: 'Ağustos\'ta parlak bir festival kutlarız.', exampleDe: 'Im August feiern wir ein schönes Fest.' },
      { id: 'd70-present', en: 'present', tr: 'hediye', de: 'Geschenk', emoji: '🎁', exampleEn: 'Thank you for the birthday present!', exampleTr: 'Doğum günü hediyesi için teşekkürler!', exampleDe: 'Danke für das Geburtstagsgeschenk!' },
    ],
    miniChantLines: [
      { en: 'Cold in January, snow is white!', tr: 'Ocak\'ta soğuk, kar beyaz!', de: 'Kalt im Januar, der Schnee ist weiß!', emoji: '❄️' },
      { en: 'Hot in July and August, bright!', tr: 'Temmuz ve Ağustos\'ta sıcak ve parlak!', de: 'Heiß im Juli und August, hell!', emoji: '☀️' },
      { en: 'In October, leaves fall down!', tr: 'Ekim\'de yapraklar dökülür!', de: 'Im Oktober fallen die Blätter!', emoji: '🍂' },
      { en: 'A birthday present and festival cheer!', tr: 'Bir doğum günü hediyesi ve festival neşesi!', de: 'Ein Geburtstagsgeschenk und Festfreude!', emoji: '🎁' },
    ],
    questions: [
      {
        id: 'd70-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'My birthday party is in July!',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'My birthday party is in July!', isCorrect: true },
          { id: 'b', textEn: 'My red magnet is in August!', isCorrect: false },
          { id: 'c', textEn: 'My soup festival is on Monday!', isCorrect: false },
        ],
      },
      {
        id: 'd70-q2', type: 'complete_blank', isReview: false,
        promptEn: 'The bright festival is ___ August.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'in', isCorrect: true },
          { id: 'b', textEn: 'on', isCorrect: false },
          { id: 'c', textEn: 'under', isCorrect: false },
        ],
      },
      {
        id: 'd70-q3', type: 'situation_pick', isReview: false,
        promptEn: 'Your friend gives you a wrapped box on your birthday. What is it?', promptTr: 'Arkadaşın doğum gününde sana paketli bir kutu verdi. Bu nedir?', promptDe: 'Dein Freund gibt dir ein eingepacktes Paket zum Geburtstag. Was ist das?',
        options: [
          { id: 'a', textEn: 'It is a birthday present!', isCorrect: true },
          { id: 'b', textEn: 'It is a loud volcano!', isCorrect: false },
          { id: 'c', textEn: 'It is a dark wire!', isCorrect: false },
        ],
      },
      {
        id: 'd70-q4', type: 'complete_blank', isReview: false,
        promptEn: 'It is snowy and cold in ___.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'January', isCorrect: true },
          { id: 'b', textEn: 'August', isCorrect: false },
          { id: 'c', textEn: 'July', isCorrect: false },
        ],
      },
      {
        id: 'd70-q5', type: 'complete_blank', isReview: true,
        promptEn: 'Wait ___ the party starts!', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'until', isCorrect: true },
          { id: 'b', textEn: 'but', isCorrect: false },
          { id: 'c', textEn: 'sour', isCorrect: false },
        ],
      },
      {
        id: 'd70-q6', type: 'complete_blank', isReview: true,
        promptEn: 'I am so ___ for my birthday!', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'excited', isCorrect: true },
          { id: 'b', textEn: 'salty', isCorrect: false },
          { id: 'c', textEn: 'cheap', isCorrect: false },
        ],
      },
      {
        id: 'd70-q7', type: 'complete_blank', isReview: true,
        promptEn: 'Make a ___ and blow the candles!', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'wish', isCorrect: true },
          { id: 'b', textEn: 'wire', isCorrect: false },
          { id: 'c', textEn: 'rock', isCorrect: false },
        ],
      },
      {
        id: 'd70-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the presents!', promptTr: 'Hediyeleri say!', promptDe: 'Zähl die Geschenke!',
        sceneVisual: { layout: 'count', subjectEmoji: '🎁', anchorEmoji: '', count: 5, colorHex: '#ec4899' },
        options: [
          { id: 'a', textEn: 'There are three.', isCorrect: false },
          { id: 'b', textEn: 'There are five.', isCorrect: true },
          { id: 'c', textEn: 'There are ten.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd70-sb1', targetWords: ['My', 'birthday', 'is', 'in', 'July.'], distractorWords: ['on', 'cold'], fullEn: 'My birthday is in July.', hintTr: 'Doğum günüm Temmuz\'da.', hintDe: 'Mein Geburtstag ist im Juli.' },
      { id: 'd70-sb2', targetWords: ['Thank', 'you', 'for', 'the', 'present!'], distractorWords: ['soup', 'sad'], fullEn: 'Thank you for the present!', hintTr: 'Hediye için teşekkürler!', hintDe: 'Danke für das Geschenk!' },
      { id: 'd70-sb3', targetWords: ['It', 'is', 'cold', 'in', 'January.'], distractorWords: ['hot', 'on'], fullEn: 'It is cold in January.', hintTr: 'Ocak ayında soğuktur.', hintDe: 'Im Januar ist es kalt.' },
    ],
    speakTargets: [
      { en: 'Happy birthday! Make a wish!', tr: 'Doğum günün kutlu olsun! Bir dilek tut!', de: 'Alles Gute zum Geburtstag! Wünsch dir was!', emoji: '🎂' },
      { en: 'Thank you for the present!', tr: 'Hediye için teşekkürler!', de: 'Danke für das Geschenk!', emoji: '🎁' },
      { en: 'We celebrate in August!', tr: 'Ağustos\'ta kutluyoruz!', de: 'Wir feiern im August!', emoji: '🎊' },
      { en: 'It is snowy in January.', tr: 'Ocak ayında karlıdır.', de: 'Im Januar schneit es.', emoji: '❄️' },
    ],
  },

  // =========================================================================
  // DAY 71 — Author Deniz: Dragons & Story Magic
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[70],
    newWords: [
      { id: 'd71-character', en: 'character', tr: 'karakter', de: 'Figur', emoji: '🦸', exampleEn: 'Deniz is the brave character.', exampleTr: 'Deniz cesur karakter.', exampleDe: 'Deniz ist die mutige Figur.' },
      { id: 'd71-dragon', en: 'dragon', tr: 'ejderha', de: 'Drache', emoji: '🐉', exampleEn: 'The friendly dragon can fly!', exampleTr: 'Dost canlısı ejderha uçabilir!', exampleDe: 'Der freundliche Drache kann fliegen!' },
      { id: 'd71-wizard', en: 'wizard', tr: 'büyücü', de: 'Zauberer', emoji: '🧙', exampleEn: 'The wizard wrote a magic book.', exampleTr: 'Büyücü sihirli bir kitap yazdı.', exampleDe: 'Der Zauberer schrieb ein Zauberbuch.' },
      { id: 'd71-magic', en: 'magic', tr: 'sihir / büyü', de: 'Magie / Zauber', emoji: '🪄', exampleEn: 'This story has got magic wings!', exampleTr: 'Bu hikayenin sihirli kanatları var!', exampleDe: 'Diese Geschichte hat Zauberflügel!' },
      { id: 'd71-chapter', en: 'chapter', tr: 'bölüm', de: 'Kapitel', emoji: '📖', exampleEn: 'Let us read chapter one together.', exampleTr: 'Birinci bölümü birlikte okuyalım.', exampleDe: 'Lass uns Kapitel eins zusammen lesen.' },
      { id: 'd71-ending', en: 'ending', tr: 'son / final', de: 'Ende', emoji: '🎬', exampleEn: 'I think the ending is happy!', exampleTr: 'Bence sonu mutlu!', exampleDe: 'Ich denke, das Ende ist glücklich!' },
    ],
    miniChantLines: [
      { en: 'Once upon a time, a dragon flew!', tr: 'Bir zamanlar bir ejderha uçtu!', de: 'Es war einmal ein Drache, der flog!', emoji: '🐉' },
      { en: 'A clever wizard with a magic book!', tr: 'Sihirli kitaplı zeki bir büyücü!', de: 'Ein kluger Zauberer mit einem Zauberbuch!', emoji: '🧙' },
      { en: 'What happened next in chapter two?', tr: 'İkinci bölümde sonra ne oldu?', de: 'Was geschah dann in Kapitel zwei?', emoji: '📖' },
      { en: 'A happy ending made by you!', tr: 'Senin yazdığın mutlu bir son!', de: 'Ein glückliches Ende von dir!', emoji: '🎬' },
    ],
    questions: [
      {
        id: 'd71-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'The wizard wrote a magic ending!',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'The wizard wrote a magic ending!', isCorrect: true },
          { id: 'b', textEn: 'The dragon boiled a salty present!', isCorrect: false },
          { id: 'c', textEn: 'The chapter fixed a red circuit!', isCorrect: false },
        ],
      },
      {
        id: 'd71-q2', type: 'complete_blank', isReview: false,
        promptEn: 'What ___ next in the story?', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'happened', isCorrect: true },
          { id: 'b', textEn: 'sour', isCorrect: false },
          { id: 'c', textEn: 'cheap', isCorrect: false },
        ],
      },
      {
        id: 'd71-q3', type: 'situation_pick', isReview: false,
        promptEn: 'You finish writing your very own book. What do you say?', promptTr: 'Kendi kitabını yazmayı bitirdin. Ne dersin?', promptDe: 'Du hast dein eigenes Buch fertig geschrieben. Was sagst du?',
        options: [
          { id: 'a', textEn: 'I think the ending is happy!', isCorrect: true },
          { id: 'b', textEn: 'I am a salty lemon!', isCorrect: false },
          { id: 'c', textEn: 'Drop the paper in the sea!', isCorrect: false },
        ],
      },
      {
        id: 'd71-q4', type: 'complete_blank', isReview: false,
        promptEn: 'Open your book to ___ one.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'chapter', isCorrect: true },
          { id: 'b', textEn: 'carrot', isCorrect: false },
          { id: 'c', textEn: 'switch', isCorrect: false },
        ],
      },
      {
        id: 'd71-q5', type: 'complete_blank', isReview: true,
        promptEn: 'My birthday party is in ___.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'July', isCorrect: true },
          { id: 'b', textEn: 'spoon', isCorrect: false },
          { id: 'c', textEn: 'magnet', isCorrect: false },
        ],
      },
      {
        id: 'd71-q6', type: 'complete_blank', isReview: true,
        promptEn: 'I ___ with your brave plan!', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'agree', isCorrect: true },
          { id: 'b', textEn: 'chop', isCorrect: false },
          { id: 'c', textEn: 'orbit', isCorrect: false },
        ],
      },
      {
        id: 'd71-q7', type: 'complete_blank', isReview: true,
        promptEn: 'Kind friends ___ and help.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'share', isCorrect: true },
          { id: 'b', textEn: 'drop', isCorrect: false },
          { id: 'c', textEn: 'boil', isCorrect: false },
        ],
      },
      {
        id: 'd71-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the dragons!', promptTr: 'Ejderhaları say!', promptDe: 'Zähl die Drachen!',
        sceneVisual: { layout: 'count', subjectEmoji: '🐉', anchorEmoji: '', count: 2, colorHex: '#9333ea' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: true },
          { id: 'b', textEn: 'There are four.', isCorrect: false },
          { id: 'c', textEn: 'There are eight.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd71-sb1', targetWords: ['The', 'dragon', 'can', 'fly!'], distractorWords: ['sour', 'wet'], fullEn: 'The dragon can fly!', hintTr: 'Ejderha uçabilir!', hintDe: 'Der Drache kann fliegen!' },
      { id: 'd71-sb2', targetWords: ['I', 'think', 'the', 'ending', 'is', 'happy.'], distractorWords: ['sad', 'loud'], fullEn: 'I think the ending is happy.', hintTr: 'Bence sonu mutlu.', hintDe: 'Ich denke, das Ende ist glücklich.' },
      { id: 'd71-sb3', targetWords: ['What', 'happened', 'next?'], distractorWords: ['but', 'cold'], fullEn: 'What happened next?', hintTr: 'Sonra ne oldu?', hintDe: 'Was geschah dann?' },
    ],
    speakTargets: [
      { en: 'I think the ending is happy!', tr: 'Bence sonu mutlu!', de: 'Ich denke, das Ende ist glücklich!', emoji: '🎬' },
      { en: 'The friendly dragon can fly!', tr: 'Dost canlısı ejderha uçabilir!', de: 'Der freundliche Drache kann fliegen!', emoji: '🐉' },
      { en: 'What happened next?', tr: 'Sonra ne oldu?', de: 'Was geschah dann?', emoji: '📖' },
      { en: 'Deniz is the brave author!', tr: 'Deniz cesur yazar!', de: 'Deniz ist der mutige Autor!', emoji: '✍️' },
    ],
  },

  // =========================================================================
  // DAY 72 — Season 2 Grand Finale: Global English Legend!
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[71],
    newWords: [
      { id: 'd72-legend', en: 'legend', tr: 'efsane', de: 'Legende', emoji: '🏆', exampleEn: 'Deniz is an English legend!', exampleTr: 'Deniz bir İngilizce efsanesi!', exampleDe: 'Deniz ist eine Englisch-Legende!' },
      { id: 'd72-journey', en: 'journey', tr: 'yolculuk', de: 'Reise', emoji: '🧭', exampleEn: 'Our bilingual journey shines forever!', exampleTr: 'Çok dilli yolculuğumuz sonsuza dek parlıyor!', exampleDe: 'Unsere zweisprachige Reise strahlt für immer!' },
      { id: 'd72-bilingual', en: 'bilingual', tr: 'iki dilli', de: 'zweisprachig', emoji: '🗣️', exampleEn: 'I am proud to be bilingual!', exampleTr: 'İki dilli olmaktan gurur duyuyorum!', exampleDe: 'Ich bin stolz, zweisprachig zu sein!' },
      { id: 'd72-global', en: 'global', tr: 'küresel / dünya çapında', de: 'global / weltweit', emoji: '🌎', exampleEn: 'We are global English friends!', exampleTr: 'Dünya çapında İngilizce arkadaşlarıyız!', exampleDe: 'Wir sind globale Englisch-Freunde!' },
      { id: 'd72-awesome', en: 'awesome', tr: 'müthiş / harika', de: 'großartig', emoji: '🤩', exampleEn: 'Every day of learning was awesome!', exampleTr: 'Öğrenmenin her günü harikaydı!', exampleDe: 'Jeder Lerntag war großartig!' },
      { id: 'd72-forever', en: 'forever', tr: 'sonsuza dek', de: 'für immer', emoji: '♾️', exampleEn: 'Keep shining bright forever, Deniz!', exampleTr: 'Sonsuza dek parlak kal, Deniz!', exampleDe: 'Strahl für immer hell, Deniz!' },
    ],
    miniChantLines: [
      { en: 'Twelve big units, every day done!', tr: 'On iki büyük ünite, her gün bitti!', de: 'Zwölf große Einheiten, jeder Tag geschafft!', emoji: '🎉' },
      { en: 'Our global journey was awesome and fun!', tr: 'Dünya yolculuğumuz harika ve eğlenceliydi!', de: 'Unsere globale Reise war großartig und lustig!', emoji: '🌎' },
      { en: 'Clap and cheer, put on the crown!', tr: 'Alkışla ve tezahürat yap, tacı tak!', de: 'Klatsch und juble, setz die Krone auf!', emoji: '👑' },
      { en: 'An English legend shines forever!', tr: 'Bir İngilizce efsanesi sonsuza dek parlar!', de: 'Eine Englisch-Legende strahlt für immer!', emoji: '🏆' },
    ],
    questions: [
      {
        id: 'd72-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'Our bilingual journey shines forever!',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'Our bilingual journey shines forever!', isCorrect: true },
          { id: 'b', textEn: 'Our salty oven sleeps forever!', isCorrect: false },
          { id: 'c', textEn: 'Our heavy eraser flies forever!', isCorrect: false },
        ],
      },
      {
        id: 'd72-q2', type: 'complete_blank', isReview: false,
        promptEn: 'Deniz is a global English ___!', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'legend', isCorrect: true },
          { id: 'b', textEn: 'carrot', isCorrect: false },
          { id: 'c', textEn: 'switch', isCorrect: false },
        ],
      },
      {
        id: 'd72-q3', type: 'situation_pick', isReview: false,
        promptEn: 'You finished Season 1 and Season 2! How do you feel?', promptTr: 'Sezon 1 ve Sezon 2\'yi bitirdin! Nasıl hissediyorsun?', promptDe: 'Du hast Staffel 1 und 2 geschafft! Wie fühlst du dich?',
        options: [
          { id: 'a', textEn: 'I feel proud and awesome!', isCorrect: true },
          { id: 'b', textEn: 'I feel sour and salty!', isCorrect: false },
          { id: 'c', textEn: 'I feel heavy and lost!', isCorrect: false },
        ],
      },
      {
        id: 'd72-q4', type: 'complete_blank', isReview: false,
        promptEn: 'We celebrate our awesome ___ together!', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'journey', isCorrect: true },
          { id: 'b', textEn: 'wire', isCorrect: false },
          { id: 'c', textEn: 'apron', isCorrect: false },
        ],
      },
      {
        id: 'd72-q5', type: 'complete_blank', isReview: true,
        promptEn: 'The friendly ___ flies over the castle!', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'dragon', isCorrect: true },
          { id: 'b', textEn: 'spoon', isCorrect: false },
          { id: 'c', textEn: 'salad', isCorrect: false },
        ],
      },
      {
        id: 'd72-q6', type: 'complete_blank', isReview: true,
        promptEn: 'Every ___ has got a colorful flag.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'country', isCorrect: true },
          { id: 'b', textEn: 'crater', isCorrect: false },
          { id: 'c', textEn: 'menu', isCorrect: false },
        ],
      },
      {
        id: 'd72-q7', type: 'complete_blank', isReview: true,
        promptEn: 'I am proud to be a young ___!', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'inventor', isCorrect: true },
          { id: 'b', textEn: 'eraser', isCorrect: false },
          { id: 'c', textEn: 'trash', isCorrect: false },
        ],
      },
      {
        id: 'd72-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the crowns!', promptTr: 'Taçları say!', promptDe: 'Zähl die Kronen!',
        sceneVisual: { layout: 'count', subjectEmoji: '👑', anchorEmoji: '', count: 3, colorHex: '#eab308' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: false },
          { id: 'b', textEn: 'There are three.', isCorrect: true },
          { id: 'c', textEn: 'There are five.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd72-sb1', targetWords: ['Deniz', 'is', 'an', 'English', 'legend!'], distractorWords: ['sour', 'wet'], fullEn: 'Deniz is an English legend!', hintTr: 'Deniz bir İngilizce efsanesi!', hintDe: 'Deniz ist eine Englisch-Legende!' },
      { id: 'd72-sb2', targetWords: ['Our', 'journey', 'was', 'awesome!'], distractorWords: ['sad', 'cold'], fullEn: 'Our journey was awesome!', hintTr: 'Yolculuğumuz harikaydı!', hintDe: 'Unsere Reise war großartig!' },
      { id: 'd72-sb3', targetWords: ['Keep', 'shining', 'forever!'], distractorWords: ['drop', 'bad'], fullEn: 'Keep shining forever!', hintTr: 'Sonsuza dek parlamaya devam et!', hintDe: 'Strahl für immer weiter!' },
    ],
    speakTargets: [
      { en: 'I am an English legend!', tr: 'Ben bir İngilizce efsanesiyim!', de: 'Ich bin eine Englisch-Legende!', emoji: '🏆' },
      { en: 'We finished our awesome journey!', tr: 'Harika yolculuğumuzu tamamladık!', de: 'Wir haben unsere tolle Reise geschafft!', emoji: '🧭' },
      { en: 'I am proud and bilingual!', tr: 'Gururluyum ve iki dilliyim!', de: 'Ich bin stolz und zweisprachig!', emoji: '🗣️' },
      { en: 'Celebrate forever, hooray!', tr: 'Sonsuza dek kutla, yaşasın!', de: 'Feier für immer, hurra!', emoji: '🎉' },
    ],
  },
];
