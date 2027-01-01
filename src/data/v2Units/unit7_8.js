import { V2_DAY_SCHEDULE } from '../v2WordSchedule.js';

export const V2_DAYS_37_TO_48 = [
  // =========================================================================
  // DAY 37 — School Backpack & Classroom
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[36],
    newWords: [
      { id: 'd37-backpack', en: 'backpack', tr: 'okul çantası', de: 'Schulranzen', emoji: '🎒', exampleEn: 'I have got a blue backpack.', exampleTr: 'Mavi bir okul çantam var.', exampleDe: 'Ich habe einen blauen Schulranzen.' },
      { id: 'd37-pencil', en: 'pencil', tr: 'kalem', de: 'Bleistift', emoji: '✏️', exampleEn: 'She has got a yellow pencil.', exampleTr: 'Onun sarı bir kalemi var.', exampleDe: 'Sie hat einen gelben Bleistift.' },
      { id: 'd37-notebook', en: 'notebook', tr: 'defter', de: 'Heft', emoji: '📓', exampleEn: 'My notebook is on the desk.', exampleTr: 'Defterim sıranın üzerinde.', exampleDe: 'Mein Heft ist auf dem Tisch.' },
      { id: 'd37-scissors', en: 'scissors', tr: 'makas', de: 'Schere', emoji: '✂️', exampleEn: 'The scissors are in my bag.', exampleTr: 'Makas çantamın içinde.', exampleDe: 'Die Schere ist in meiner Tasche.' },
      { id: 'd37-glue', en: 'glue', tr: 'yapıştırıcı', de: 'Kleber', emoji: '🧴', exampleEn: 'Pass the glue, please!', exampleTr: 'Yapıştırıcıyı uzat, lütfen!', exampleDe: 'Gib mir bitte den Kleber!' },
      { id: 'd37-eraser', en: 'eraser', tr: 'silgi', de: 'Radiergummi', emoji: '🧽', exampleEn: 'I have got a small eraser.', exampleTr: 'Küçük bir silgim var.', exampleDe: 'Ich habe einen kleinen Radiergummi.' },
    ],
    miniChantLines: [
      { en: 'Open my backpack, look inside!', tr: 'Çantamı aç, içine bak!', de: 'Mach meinen Ranzen auf, schau hinein!', emoji: '🎒' },
      { en: 'I have got a pencil to write!', tr: 'Yazmak için bir kalemim var!', de: 'Ich habe einen Bleistift zum Schreiben!', emoji: '✏️' },
      { en: 'Notebook, eraser, scissors, and glue!', tr: 'Defter, silgi, makas ve yapıştırıcı!', de: 'Heft, Radiergummi, Schere und Kleber!', emoji: '📓' },
      { en: 'We are ready for school with you!', tr: 'Seninle okula hazırız!', de: 'Wir sind mit dir bereit für die Schule!', emoji: '🏫' },
    ],
    questions: [
      {
        id: 'd37-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'I have got a blue backpack.',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'I have got a blue backpack.', isCorrect: true },
          { id: 'b', textEn: 'I have got a red notebook.', isCorrect: false },
          { id: 'c', textEn: 'I have got a small eraser.', isCorrect: false },
        ],
      },
      {
        id: 'd37-q2', type: 'complete_blank', isReview: false,
        promptEn: 'She ___ got a yellow pencil.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'have', isCorrect: false },
          { id: 'b', textEn: 'has', isCorrect: true },
          { id: 'c', textEn: 'are', isCorrect: false },
        ],
      },
      {
        id: 'd37-q3', type: 'situation_pick', isReview: false,
        promptEn: 'Your friend needs to stick things. What do you give?', promptTr: 'Arkadaşın bir şeyler yapıştıracak. Ne verirsin?', promptDe: 'Dein Freund will etwas kleben. Was gibst du?',
        options: [
          { id: 'a', textEn: 'Here is the glue.', isCorrect: true },
          { id: 'b', textEn: 'Here is the eraser.', isCorrect: false },
          { id: 'c', textEn: 'Here is the ball.', isCorrect: false },
        ],
      },
      {
        id: 'd37-q4', type: 'complete_blank', isReview: false,
        promptEn: 'My ___ is on the desk.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'notebook', isCorrect: true },
          { id: 'b', textEn: 'bathroom', isCorrect: false },
          { id: 'c', textEn: 'ocean', isCorrect: false },
        ],
      },
      {
        id: 'd37-q5', type: 'situation_pick', isReview: false,
        promptEn: 'You have got a pencil in your classroom. What do you say?', promptTr: 'Sınıfta bir kalemin var. Ne dersin?', promptDe: 'Du hast einen Bleistift im Klassenzimmer. Was sagst du?',
        options: [
          { id: 'a', textEn: 'I have got a pencil.', isCorrect: true },
          { id: 'b', textEn: 'I am a pencil.', isCorrect: false },
          { id: 'c', textEn: 'Yesterday is a pencil.', isCorrect: false },
        ],
      },
      {
        id: 'd37-q6', type: 'complete_blank', isReview: true,
        promptEn: '___, we wake up and eat breakfast.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'First', isCorrect: true },
          { id: 'b', textEn: 'Heavy', isCorrect: false },
          { id: 'c', textEn: 'Snowy', isCorrect: false },
        ],
      },
      {
        id: 'd37-q7', type: 'complete_blank', isReview: true,
        promptEn: 'Yesterday I ___ to school with my friend.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'went', isCorrect: true },
          { id: 'b', textEn: 'tomorrow', isCorrect: false },
          { id: 'c', textEn: 'moon', isCorrect: false },
        ],
      },
      {
        id: 'd37-q8', type: 'scene_check', isReview: true,
        promptEn: 'Where is the pencil?', promptTr: 'Kalem nerede?', promptDe: 'Wo ist der Bleistift?',
        sceneVisual: { layout: 'on', subjectEmoji: '✏️', anchorEmoji: '📓', count: 1, colorHex: '#0284c7' },
        options: [
          { id: 'a', textEn: 'It is under the book.', isCorrect: false },
          { id: 'b', textEn: 'It is on the book.', isCorrect: true },
          { id: 'c', textEn: 'It is in the box.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd37-sb1', targetWords: ['I', 'have', 'got', 'a', 'blue', 'backpack.'], distractorWords: ['yellow', 'go'], fullEn: 'I have got a blue backpack.', hintTr: 'Mavi bir okul çantam var.', hintDe: 'Ich habe einen blauen Schulranzen.' },
      { id: 'd37-sb2', targetWords: ['She', 'has', 'got', 'a', 'notebook.'], distractorWords: ['we', 'big'], fullEn: 'She has got a notebook.', hintTr: 'Onun bir defteri var.', hintDe: 'Sie hat ein Heft.' },
      { id: 'd37-sb3', targetWords: ['The', 'eraser', 'is', 'in', 'my', 'bag.'], distractorWords: ['on', 'hot'], fullEn: 'The eraser is in my bag.', hintTr: 'Silgi çantamın içinde.', hintDe: 'Der Radiergummi ist in meiner Tasche.' },
    ],
    speakTargets: [
      { en: 'I have got a backpack.', tr: 'Bir okul çantam var.', de: 'Ich habe einen Schulranzen.', emoji: '🎒' },
      { en: 'Here is the pencil.', tr: 'İşte kalem.', de: 'Hier ist der Bleistift.', emoji: '✏️' },
      { en: 'My notebook is on the desk.', tr: 'Defterim sıranın üzerinde.', de: 'Mein Heft ist auf dem Tisch.', emoji: '📓' },
      { en: 'Pass the glue, please!', tr: 'Yapıştırıcıyı uzat, lütfen!', de: 'Gib mir bitte den Kleber!', emoji: '🧴' },
    ],
  },

  // =========================================================================
  // DAY 38 — Music, Rhythm & Instruments
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[37],
    newWords: [
      { id: 'd38-guitar', en: 'guitar', tr: 'gitar', de: 'Gitarre', emoji: '🎸', exampleEn: 'I am good at playing the guitar.', exampleTr: 'Gitar çalmada iyiyim.', exampleDe: 'Ich bin gut im Gitarrespielen.' },
      { id: 'd38-drums', en: 'drums', tr: 'bateri / davul', de: 'Schlagzeug', emoji: '🥁', exampleEn: 'He plays the drums loud!', exampleTr: 'O davulu yüksek sesle çalar!', exampleDe: 'Er spielt laut Schlagzeug!' },
      { id: 'd38-violin', en: 'violin', tr: 'keman', de: 'Geige', emoji: '🎻', exampleEn: 'The violin sounds so good.', exampleTr: 'Kemanın sesi çok hoş.', exampleDe: 'Die Geige klingt so schön.' },
      { id: 'd38-flute', en: 'flute', tr: 'flüt', de: 'Flöte', emoji: '🪈', exampleEn: 'She has got a silver flute.', exampleTr: 'Onun gümüş bir flütü var.', exampleDe: 'Sie hat eine silberne Flöte.' },
      { id: 'd38-concert', en: 'concert', tr: 'konser', de: 'Konzert', emoji: '🎤', exampleEn: 'Our school concert is on Friday.', exampleTr: 'Okul konserimiz Cuma günü.', exampleDe: 'Unser Schulkonzert ist am Freitag.' },
      { id: 'd38-rhythm', en: 'rhythm', tr: 'ritim', de: 'Rhythmus', emoji: '🎵', exampleEn: 'Clap to the fast rhythm!', exampleTr: 'Hızlı ritme alkış tut!', exampleDe: 'Klatsch im schnellen Rhythmus!' },
    ],
    miniChantLines: [
      { en: 'Play the guitar and play the drum!', tr: 'Gitarı çal ve davulu çal!', de: 'Spiel die Gitarre und spiel die Trommel!', emoji: '🎸' },
      { en: 'Here is the band, so come, come, come!', tr: 'İşte müzik grubu, hadi gel!', de: 'Hier ist die Band, komm her!', emoji: '🥁' },
      { en: 'Listen to the violin and the flute!', tr: 'Kemanı ve flütü dinle!', de: 'Hör der Geige und der Flöte zu!', emoji: '🎻' },
      { en: 'We clap the rhythm on the stage!', tr: 'Sahnede ritme alkış tutuyoruz!', de: 'Wir klatschen den Rhythmus auf der Bühne!', emoji: '🎤' },
    ],
    questions: [
      {
        id: 'd38-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'I am good at playing the guitar.',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'I am good at playing the guitar.', isCorrect: true },
          { id: 'b', textEn: 'I am playing the flute.', isCorrect: false },
          { id: 'c', textEn: 'I am at the concert.', isCorrect: false },
        ],
      },
      {
        id: 'd38-q2', type: 'complete_blank', isReview: false,
        promptEn: 'Clap to the fast ___!', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'rhythm', isCorrect: true },
          { id: 'b', textEn: 'eraser', isCorrect: false },
          { id: 'c', textEn: 'kitchen', isCorrect: false },
        ],
      },
      {
        id: 'd38-q3', type: 'situation_pick', isReview: false,
        promptEn: 'You see a big music show on Friday. What is it?', promptTr: 'Cuma günü büyük bir müzik gösterisi görüyorsun. Bu nedir?', promptDe: 'Du siehst am Freitag eine große Musikshow. Was ist das?',
        options: [
          { id: 'a', textEn: 'It is a concert.', isCorrect: true },
          { id: 'b', textEn: 'It is a backpack.', isCorrect: false },
          { id: 'c', textEn: 'It is a stone.', isCorrect: false },
        ],
      },
      {
        id: 'd38-q4', type: 'complete_blank', isReview: false,
        promptEn: 'My sister is good ___ the violin.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'in', isCorrect: false },
          { id: 'b', textEn: 'at', isCorrect: true },
          { id: 'c', textEn: 'under', isCorrect: false },
        ],
      },
      {
        id: 'd38-q5', type: 'situation_pick', isReview: false,
        promptEn: 'The band plays loud! Which one is loud?', promptTr: 'Grup yüksek sesle çalıyor! Hangisi gürültülü?', promptDe: 'Die Band spielt laut! Was ist laut?',
        options: [
          { id: 'a', textEn: 'The drums are loud.', isCorrect: true },
          { id: 'b', textEn: 'The pencil is loud.', isCorrect: false },
          { id: 'c', textEn: 'The glue is loud.', isCorrect: false },
        ],
      },
      {
        id: 'd38-q6', type: 'complete_blank', isReview: true,
        promptEn: 'I have ___ a yellow pencil.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'got', isCorrect: true },
          { id: 'b', textEn: 'went', isCorrect: false },
          { id: 'c', textEn: 'ate', isCorrect: false },
        ],
      },
      {
        id: 'd38-q7', type: 'complete_blank', isReview: true,
        promptEn: 'The lion is ___ than the frog.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'bigger', isCorrect: true },
          { id: 'b', textEn: 'smaller', isCorrect: false },
          { id: 'c', textEn: 'slower', isCorrect: false },
        ],
      },
      {
        id: 'd38-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the guitars!', promptTr: 'Gitarları say!', promptDe: 'Zähl die Gitarren!',
        sceneVisual: { layout: 'count', subjectEmoji: '🎸', anchorEmoji: '', count: 3, colorHex: '#9333ea' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: false },
          { id: 'b', textEn: 'There are three.', isCorrect: true },
          { id: 'c', textEn: 'There are five.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd38-sb1', targetWords: ['I', 'am', 'good', 'at', 'the', 'guitar.'], distractorWords: ['in', 'loud'], fullEn: 'I am good at the guitar.', hintTr: 'Gitarda iyiyim.', hintDe: 'Ich bin gut an der Gitarre.' },
      { id: 'd38-sb2', targetWords: ['She', 'has', 'got', 'a', 'silver', 'flute.'], distractorWords: ['red', 'play'], fullEn: 'She has got a silver flute.', hintTr: 'Onun gümüş bir flütü var.', hintDe: 'Sie hat eine silberne Flöte.' },
      { id: 'd38-sb3', targetWords: ['Our', 'concert', 'is', 'on', 'the', 'stage.'], distractorWords: ['under', 'bag'], fullEn: 'Our concert is on the stage.', hintTr: 'Konserimiz sahnede.', hintDe: 'Unser Konzert ist auf der Bühne.' },
    ],
    speakTargets: [
      { en: 'I am good at the piano!', tr: 'Piyanoda iyiyim!', de: 'Ich bin gut am Klavier!', emoji: '🎹' },
      { en: 'The drums are loud!', tr: 'Davullar yüksek sesli!', de: 'Das Schlagzeug ist laut!', emoji: '🥁' },
      { en: 'Clap to the rhythm!', tr: 'Ritme alkış tut!', de: 'Klatsch im Rhythmus!', emoji: '🎵' },
      { en: 'Let us go to the concert!', tr: 'Konsere gidelim!', de: 'Lass uns zum Konzert gehen!', emoji: '🎤' },
    ],
  },

  // =========================================================================
  // DAY 39 — Sports & Team Spirit
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[38],
    newWords: [
      { id: 'd39-soccer', en: 'soccer', tr: 'futbol', de: 'Fußball', emoji: '⚽', exampleEn: 'We play soccer with our friends.', exampleTr: 'Arkadaşlarımızla futbol oynarız.', exampleDe: 'Wir spielen mit unseren Freunden Fußball.' },
      { id: 'd39-tennis', en: 'tennis', tr: 'tenis', de: 'Tennis', emoji: '🎾', exampleEn: 'Tennis is a fast sport.', exampleTr: 'Tenis hızlı bir spordur.', exampleDe: 'Tennis ist ein schneller Sport.' },
      { id: 'd39-score', en: 'score', tr: 'skor / sayı yapmak', de: 'Punktestand / treffen', emoji: '🥅', exampleEn: 'Jump up and score a goal!', exampleTr: 'Zıpla ve gol at!', exampleDe: 'Spring hoch und schieß ein Tor!' },
      { id: 'd39-team', en: 'team', tr: 'takım', de: 'Mannschaft', emoji: '🤝', exampleEn: 'Our team is strong and happy.', exampleTr: 'Takımımız güçlü ve mutlu.', exampleDe: 'Unsere Mannschaft ist stark und glücklich.' },
      { id: 'd39-throw', en: 'throw', tr: 'fırlatmak / atmak', de: 'werfen', emoji: '🤾', exampleEn: 'Throw the ball to me!', exampleTr: 'Topu bana at!', exampleDe: 'Wirf den Ball zu mir!' },
      { id: 'd39-catch', en: 'catch', tr: 'yakalamak', de: 'fangen', emoji: '🧤', exampleEn: 'Watch out and catch the ball!', exampleTr: 'Dikkat et ve topu yakala!', exampleDe: 'Pass auf und fang den Ball!' },
    ],
    miniChantLines: [
      { en: 'Pass the ball and run so fast!', tr: 'Topu pasla ve çok hızlı koş!', de: 'Pass den Ball und lauf so schnell!', emoji: '⚽' },
      { en: 'Throw it high and catch it too!', tr: 'Yukarı at ve yakala da!', de: 'Wirf ihn hoch und fang ihn auch!', emoji: '🧤' },
      { en: 'Our team is brave, we play to win!', tr: 'Takımımız cesur, kazanmak için oynuyoruz!', de: 'Unser Team ist mutig, wir spielen zum Sieg!', emoji: '🤝' },
      { en: 'Hooray! We score a big goal!', tr: 'Yaşasın! Büyük bir gol attık!', de: 'Hurra! Wir schießen ein tolles Tor!', emoji: '🥅' },
    ],
    questions: [
      {
        id: 'd39-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'Throw the ball to our team!',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'Throw the ball to our team!', isCorrect: true },
          { id: 'b', textEn: 'Play the drums on stage!', isCorrect: false },
          { id: 'c', textEn: 'Kick the pencil under the desk!', isCorrect: false },
        ],
      },
      {
        id: 'd39-q2', type: 'complete_blank', isReview: false,
        promptEn: 'Jump up and ___ a goal!', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'sleep', isCorrect: false },
          { id: 'b', textEn: 'score', isCorrect: true },
          { id: 'c', textEn: 'read', isCorrect: false },
        ],
      },
      {
        id: 'd39-q3', type: 'situation_pick', isReview: false,
        promptEn: 'Your friend throws a ball to you. What do you do?', promptTr: 'Arkadaşın sana top atıyor. Ne yaparsın?', promptDe: 'Dein Freund wirft dir einen Ball zu. Was machst du?',
        options: [
          { id: 'a', textEn: 'I catch the ball!', isCorrect: true },
          { id: 'b', textEn: 'I eat the ball!', isCorrect: false },
          { id: 'c', textEn: 'I glue the ball!', isCorrect: false },
        ],
      },
      {
        id: 'd39-q4', type: 'complete_blank', isReview: false,
        promptEn: '___ is a fast sport on a court.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'Tennis', isCorrect: true },
          { id: 'b', textEn: 'Eraser', isCorrect: false },
          { id: 'c', textEn: 'Scissors', isCorrect: false },
        ],
      },
      {
        id: 'd39-q5', type: 'situation_pick', isReview: false,
        promptEn: 'You play soccer with your friends. Who wins?', promptTr: 'Arkadaşlarınla futbol oynuyorsun. Kim kazanır?', promptDe: 'Du spielst mit deinen Freunden Fußball. Wer gewinnt?',
        options: [
          { id: 'a', textEn: 'Our team wins!', isCorrect: true },
          { id: 'b', textEn: 'Our eraser wins!', isCorrect: false },
          { id: 'c', textEn: 'Our bed wins!', isCorrect: false },
        ],
      },
      {
        id: 'd39-q6', type: 'complete_blank', isReview: true,
        promptEn: 'I am good at playing the ___.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'guitar', isCorrect: true },
          { id: 'b', textEn: 'school', isCorrect: false },
          { id: 'c', textEn: 'winter', isCorrect: false },
        ],
      },
      {
        id: 'd39-q7', type: 'complete_blank', isReview: true,
        promptEn: 'The cheetah is the ___ animal.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'fastest', isCorrect: true },
          { id: 'b', textEn: 'slow', isCorrect: false },
          { id: 'c', textEn: 'heavy', isCorrect: false },
        ],
      },
      {
        id: 'd39-q8', type: 'scene_check', isReview: true,
        promptEn: 'Where is the soccer ball?', promptTr: 'Futbol topu nerede?', promptDe: 'Wo ist der Fußball?',
        sceneVisual: { layout: 'under', subjectEmoji: '⚽', anchorEmoji: '🪑', count: 1, colorHex: '#16a34a' },
        options: [
          { id: 'a', textEn: 'It is on the chair.', isCorrect: false },
          { id: 'b', textEn: 'It is under the chair.', isCorrect: true },
          { id: 'c', textEn: 'It is in the chair.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd39-sb1', targetWords: ['Throw', 'the', 'ball', 'to', 'me!'], distractorWords: ['catch', 'desk'], fullEn: 'Throw the ball to me!', hintTr: 'Topu bana at!', hintDe: 'Wirf den Ball zu mir!' },
      { id: 'd39-sb2', targetWords: ['Our', 'team', 'can', 'score', 'a', 'goal.'], distractorWords: ['fly', 'sad'], fullEn: 'Our team can score a goal.', hintTr: 'Takımımız gol atabilir.', hintDe: 'Unser Team kann ein Tor schießen.' },
      { id: 'd39-sb3', targetWords: ['We', 'play', 'soccer', 'after', 'school.'], distractorWords: ['sleep', 'cold'], fullEn: 'We play soccer after school.', hintTr: 'Okuldan sonra futbol oynarız.', hintDe: 'Wir spielen nach der Schule Fußball.' },
    ],
    speakTargets: [
      { en: 'Pass the ball to me!', tr: 'Topu bana pasla!', de: 'Pass den Ball zu mir!', emoji: '⚽' },
      { en: 'Catch it! Great job!', tr: 'Yakala! Harika iş!', de: 'Fang ihn! Tolle Arbeit!', emoji: '🧤' },
      { en: 'Our team is the best!', tr: 'Takımımız en iyisi!', de: 'Unser Team ist das beste!', emoji: '🤝' },
      { en: 'I like tennis and soccer.', tr: 'Tenisi ve futbolu severim.', de: 'Ich mag Tennis und Fußball.', emoji: '🎾' },
    ],
  },

  // =========================================================================
  // DAY 40 — Crafts, Art & Building
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[39],
    newWords: [
      { id: 'd40-paint', en: 'paint', tr: 'boya / boyamak', de: 'Farbe / malen', emoji: '🎨', exampleEn: 'We paint a rainbow picture.', exampleTr: 'Gökkuşağı resmi boyuyoruz.', exampleDe: 'Wir malen ein Regenbogenbild.' },
      { id: 'd40-crayon', en: 'crayon', tr: 'pastel boya', de: 'Wachsmalstift', emoji: '🖍️', exampleEn: 'I draw with a green crayon.', exampleTr: 'Yeşil pastel boyayla çiziyorum.', exampleDe: 'Ich male mit einem grünen Wachsmalstift.' },
      { id: 'd40-paper', en: 'paper', tr: 'kağıt', de: 'Papier', emoji: '📄', exampleEn: 'This boat is made of paper.', exampleTr: 'Bu gemi kağıttan yapılmış.', exampleDe: 'Dieses Boot ist aus Papier gemacht.' },
      { id: 'd40-cardboard', en: 'cardboard', tr: 'karton', de: 'Pappe', emoji: '📦', exampleEn: 'The castle is made of cardboard.', exampleTr: 'Kale kartondan yapılmış.', exampleDe: 'Die Burg ist aus Pappe gemacht.' },
      { id: 'd40-build', en: 'build', tr: 'inşa etmek', de: 'bauen', emoji: '🧱', exampleEn: 'Let us build a big robot!', exampleTr: 'Büyük bir robot inşa edelim!', exampleDe: 'Lass uns einen großen Roboter bauen!' },
      { id: 'd40-draw', en: 'draw', tr: 'çizmek', de: 'zeichnen', emoji: '✍️', exampleEn: 'I love to draw happy animals.', exampleTr: 'Mutlu hayvanlar çizmeyi seviyorum.', exampleDe: 'Ich zeichne gern glückliche Tiere.' },
    ],
    miniChantLines: [
      { en: 'Cut the paper, stick the glue!', tr: 'Kağıdı kes, yapıştırıcıyı sür!', de: 'Schneid das Papier, kleb mit Kleber!', emoji: '📄' },
      { en: 'Draw with a crayon, red and blue!', tr: 'Kırmızı ve mavi pastel boyayla çiz!', de: 'Zeichne mit Wachsmalstiften, rot und blau!', emoji: '🖍️' },
      { en: 'Build a castle, tall and strong!', tr: 'Yüksek ve sağlam bir kale inşa et!', de: 'Bau eine Burg, hoch und stark!', emoji: '🧱' },
      { en: 'Paint a picture all day long!', tr: 'Bütün gün resim boya!', de: 'Mal den ganzen Tag ein Bild!', emoji: '🎨' },
    ],
    questions: [
      {
        id: 'd40-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'This castle is made of cardboard.',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'This castle is made of cardboard.', isCorrect: true },
          { id: 'b', textEn: 'This boat is made of stone.', isCorrect: false },
          { id: 'c', textEn: 'This desk is made of milk.', isCorrect: false },
        ],
      },
      {
        id: 'd40-q2', type: 'complete_blank', isReview: false,
        promptEn: 'The paper boat is made ___ paper.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'of', isCorrect: true },
          { id: 'b', textEn: 'in', isCorrect: false },
          { id: 'c', textEn: 'at', isCorrect: false },
        ],
      },
      {
        id: 'd40-q3', type: 'situation_pick', isReview: false,
        promptEn: 'You have got bricks and cardboard. What do you do?', promptTr: 'Yapı taşların ve kartonun var. Ne yaparsın?', promptDe: 'Du hast Bausteine und Pappe. Was machst du?',
        options: [
          { id: 'a', textEn: 'Let us build a castle!', isCorrect: true },
          { id: 'b', textEn: 'Let us swim in glue!', isCorrect: false },
          { id: 'c', textEn: 'Let us sleep on scissors!', isCorrect: false },
        ],
      },
      {
        id: 'd40-q4', type: 'complete_blank', isReview: false,
        promptEn: 'I ___ a robot with my green crayon.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'draw', isCorrect: true },
          { id: 'b', textEn: 'kick', isCorrect: false },
          { id: 'c', textEn: 'fly', isCorrect: false },
        ],
      },
      {
        id: 'd40-q5', type: 'situation_pick', isReview: false,
        promptEn: 'It is art class! What do you use to add color?', promptTr: 'Resim dersi! Renk eklemek için ne kullanırsın?', promptDe: 'Es ist Kunstunterricht! Was nutzt du für Farbe?',
        options: [
          { id: 'a', textEn: 'I use paint and crayons.', isCorrect: true },
          { id: 'b', textEn: 'I use a soccer ball.', isCorrect: false },
          { id: 'c', textEn: 'I use a cold hat.', isCorrect: false },
        ],
      },
      {
        id: 'd40-q6', type: 'complete_blank', isReview: true,
        promptEn: 'Our ___ can win the soccer match!', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'team', isCorrect: true },
          { id: 'b', textEn: 'pencil', isCorrect: false },
          { id: 'c', textEn: 'flute', isCorrect: false },
        ],
      },
      {
        id: 'd40-q7', type: 'complete_blank', isReview: true,
        promptEn: 'The ___ are in my school backpack.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'scissors', isCorrect: true },
          { id: 'b', textEn: 'whale', isCorrect: false },
          { id: 'c', textEn: 'desert', isCorrect: false },
        ],
      },
      {
        id: 'd40-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the crayons!', promptTr: 'Pastel boyaları say!', promptDe: 'Zähl die Wachsmalstifte!',
        sceneVisual: { layout: 'count', subjectEmoji: '🖍️', anchorEmoji: '', count: 4, colorHex: '#ec4899' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: false },
          { id: 'b', textEn: 'There are four.', isCorrect: true },
          { id: 'c', textEn: 'There are six.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd40-sb1', targetWords: ['It', 'is', 'made', 'of', 'paper.'], distractorWords: ['in', 'loud'], fullEn: 'It is made of paper.', hintTr: 'O kağıttan yapılmış.', hintDe: 'Es ist aus Papier gemacht.' },
      { id: 'd40-sb2', targetWords: ['Let', 'us', 'build', 'a', 'robot.'], distractorWords: ['swim', 'cold'], fullEn: 'Let us build a robot.', hintTr: 'Bir robot inşa edelim.', hintDe: 'Lass uns einen Roboter bauen.' },
      { id: 'd40-sb3', targetWords: ['I', 'paint', 'with', 'blue', 'and', 'red.'], distractorWords: ['under', 'fast'], fullEn: 'I paint with blue and red.', hintTr: 'Mavi ve kırmızıyla boyarım.', hintDe: 'Ich male mit Blau und Rot.' },
    ],
    speakTargets: [
      { en: 'It is made of cardboard.', tr: 'Kartondan yapılmış.', de: 'Es ist aus Pappe.', emoji: '📦' },
      { en: 'I love to draw and paint.', tr: 'Çizmeyi ve boyamayı seviyorum.', de: 'Ich zeichne und male gern.', emoji: '🎨' },
      { en: 'Pass me the red crayon!', tr: 'Kırmızı pastel boyayı uzat!', de: 'Gib mir den roten Wachsmalstift!', emoji: '🖍️' },
      { en: 'We can build a castle!', tr: 'Bir kale inşa edebiliriz!', de: 'Wir können eine Burg bauen!', emoji: '🧱' },
    ],
  },

  // =========================================================================
  // DAY 41 — After-School Club: Often & Never
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[40],
    newWords: [
      { id: 'd41-practice', en: 'practice', tr: 'pratik yapmak', de: 'üben', emoji: '🎯', exampleEn: 'I often practice the piano.', exampleTr: 'Sık sık piyano pratiği yaparım.', exampleDe: 'Ich übe oft Klavier.' },
      { id: 'd41-homework', en: 'homework', tr: 'ev ödevi', de: 'Hausaufgaben', emoji: '📝', exampleEn: 'I finish my homework after school.', exampleTr: 'Okuldan sonra ödevimi bitiririm.', exampleDe: 'Nach der Schule mache ich meine Hausaufgaben.' },
      { id: 'd41-chess', en: 'chess', tr: 'satranç', de: 'Schach', emoji: '♟️', exampleEn: 'We play chess at the club.', exampleTr: 'Kulüpte satranç oynarız.', exampleDe: 'Wir spielen Schach im Klub.' },
      { id: 'd41-puzzle', en: 'puzzle', tr: 'yapboz', de: 'Puzzle', emoji: '🧩', exampleEn: 'This puzzle is fun and clever.', exampleTr: 'Bu yapboz eğlenceli ve zekice.', exampleDe: 'Dieses Puzzle macht Spaß und ist klug.' },
      { id: 'd41-often', en: 'often', tr: 'sık sık', de: 'oft', emoji: '🔁', exampleEn: 'I often read books in the evening.', exampleTr: 'Akşamları sık sık kitap okurum.', exampleDe: 'Abends lese ich oft Bücher.' },
      { id: 'd41-never', en: 'never', tr: 'asla', de: 'nie', emoji: '🚫', exampleEn: 'I never eat broccoli ice cream!', exampleTr: 'Asla brokolili dondurma yemem!', exampleDe: 'Ich esse nie Brokkoli-Eis!' },
    ],
    miniChantLines: [
      { en: 'Always, often, sometimes, never!', tr: 'Her zaman, sık sık, bazen, asla!', de: 'Immer, oft, manchmal, nie!', emoji: '🔁' },
      { en: 'I often practice chess with friends!', tr: 'Arkadaşlarımla sık sık satranç çalışırım!', de: 'Ich übe oft Schach mit Freunden!', emoji: '♟️' },
      { en: 'Finish my homework, then do a puzzle!', tr: 'Ödevimi bitir, sonra yapboz yap!', de: 'Hausaufgaben fertig, dann ein Puzzle!', emoji: '🧩' },
      { en: 'I never stop trying every day!', tr: 'Her gün denemeyi asla bırakmam!', de: 'Ich höre nie auf, es jeden Tag zu versuchen!', emoji: '🎯' },
    ],
    questions: [
      {
        id: 'd41-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'I often play chess after school.',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'I often play chess after school.', isCorrect: true },
          { id: 'b', textEn: 'I never play tennis at home.', isCorrect: false },
          { id: 'c', textEn: 'I always paint in bed.', isCorrect: false },
        ],
      },
      {
        id: 'd41-q2', type: 'complete_blank', isReview: false,
        promptEn: 'I ___ eat broccoli ice cream!', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'never', isCorrect: true },
          { id: 'b', textEn: 'cardboard', isCorrect: false },
          { id: 'c', textEn: 'flute', isCorrect: false },
        ],
      },
      {
        id: 'd41-q3', type: 'situation_pick', isReview: false,
        promptEn: 'You come home after school. What do you do first?', promptTr: 'Okuldan eve geldin. Önce ne yaparsın?', promptDe: 'Du kommst nach der Schule heim. Was machst du zuerst?',
        options: [
          { id: 'a', textEn: 'I finish my homework.', isCorrect: true },
          { id: 'b', textEn: 'I swim in the desk.', isCorrect: false },
          { id: 'c', textEn: 'I throw my bed.', isCorrect: false },
        ],
      },
      {
        id: 'd41-q4', type: 'complete_blank', isReview: false,
        promptEn: 'I ___ practice the guitar in the evening.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'often', isCorrect: true },
          { id: 'b', textEn: 'purple', isCorrect: false },
          { id: 'c', textEn: 'pencil', isCorrect: false },
        ],
      },
      {
        id: 'd41-q5', type: 'situation_pick', isReview: false,
        promptEn: 'You love putting small pieces together. What game is it?', promptTr: 'Küçük parçaları birleştirmeyi seviyorsun. Bu hangi oyun?', promptDe: 'Du fügst gern kleine Teile zusammen. Welches Spiel ist das?',
        options: [
          { id: 'a', textEn: 'It is a puzzle!', isCorrect: true },
          { id: 'b', textEn: 'It is a concert!', isCorrect: false },
          { id: 'c', textEn: 'It is an eraser!', isCorrect: false },
        ],
      },
      {
        id: 'd41-q6', type: 'complete_blank', isReview: true,
        promptEn: 'This castle is made ___ cardboard.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'of', isCorrect: true },
          { id: 'b', textEn: 'on', isCorrect: false },
          { id: 'c', textEn: 'to', isCorrect: false },
        ],
      },
      {
        id: 'd41-q7', type: 'complete_blank', isReview: true,
        promptEn: 'Yesterday I ___ a great book.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'saw', isCorrect: true },
          { id: 'b', textEn: 'swim', isCorrect: false },
          { id: 'c', textEn: 'sleep', isCorrect: false },
        ],
      },
      {
        id: 'd41-q8', type: 'scene_check', isReview: true,
        promptEn: 'Where is the puzzle?', promptTr: 'Yapboz nerede?', promptDe: 'Wo ist das Puzzle?',
        sceneVisual: { layout: 'in', subjectEmoji: '🧩', anchorEmoji: '📦', count: 1, colorHex: '#6366f1' },
        options: [
          { id: 'a', textEn: 'It is on the box.', isCorrect: false },
          { id: 'b', textEn: 'It is in the box.', isCorrect: true },
          { id: 'c', textEn: 'It is under the box.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd41-sb1', targetWords: ['I', 'often', 'play', 'chess', 'at', 'school.'], distractorWords: ['never', 'hot'], fullEn: 'I often play chess at school.', hintTr: 'Okulda sık sık satranç oynarım.', hintDe: 'Ich spiele oft Schach in der Schule.' },
      { id: 'd41-sb2', targetWords: ['I', 'finish', 'my', 'homework', 'first.'], distractorWords: ['glue', 'sad'], fullEn: 'I finish my homework first.', hintTr: 'Önce ödevimi bitiririm.', hintDe: 'Ich mache zuerst meine Hausaufgaben.' },
      { id: 'd41-sb3', targetWords: ['We', 'never', 'stop', 'trying.'], distractorWords: ['swim', 'cold'], fullEn: 'We never stop trying.', hintTr: 'Denemeyi asla bırakmayız.', hintDe: 'Wir hören nie auf, es zu versuchen.' },
    ],
    speakTargets: [
      { en: 'I often do puzzles.', tr: 'Sık sık yapboz yaparım.', de: 'Ich mache oft Puzzles.', emoji: '🧩' },
      { en: 'I practice every day!', tr: 'Her gün pratik yaparım!', de: 'Ich übe jeden Tag!', emoji: '🎯' },
      { en: 'I never give up!', tr: 'Asla pes etmem!', de: 'Ich gebe niemals auf!', emoji: '💪' },
      { en: 'Let us play chess at the club.', tr: 'Kulüpte satranç oynayalım.', de: 'Lass uns im Klub Schach spielen.', emoji: '♟️' },
    ],
  },

  // =========================================================================
  // DAY 42 — Unit 7 Boss Show: School & Talent Star!
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[41],
    newWords: [
      { id: 'd42-talent', en: 'talent', tr: 'yetenek', de: 'Talent', emoji: '🌟', exampleEn: 'Deniz has got a big talent!', exampleTr: 'Deniz\'in büyük bir yeteneği var!', exampleDe: 'Deniz hat ein großes Talent!' },
      { id: 'd42-stage', en: 'stage', tr: 'sahne', de: 'Bühne', emoji: '🎭', exampleEn: 'Walk on the stage and smile!', exampleTr: 'Sahneye çık ve gülümse!', exampleDe: 'Geh auf die Bühne und lächle!' },
      { id: 'd42-trophy', en: 'trophy', tr: 'kupa', de: 'Pokal', emoji: '🏆', exampleEn: 'Our team wins the golden trophy!', exampleTr: 'Takımımız altın kupayı kazanır!', exampleDe: 'Unser Team gewinnt den goldenen Pokal!' },
      { id: 'd42-club', en: 'club', tr: 'kulüp', de: 'Klub', emoji: '🎪', exampleEn: 'Welcome to our music and art club.', exampleTr: 'Müzik ve sanat kulübümüze hoş geldiniz.', exampleDe: 'Willkommen in unserem Musik- und Kunstklub.' },
      { id: 'd42-melody', en: 'melody', tr: 'melodi', de: 'Melodie', emoji: '🎶', exampleEn: 'That piano melody is so happy!', exampleTr: 'O piyano melodisi çok neşeli!', exampleDe: 'Diese Klaviermelodie ist so fröhlich!' },
      { id: 'd42-cheer', en: 'cheer', tr: 'tezahürat yapmak', de: 'jubeln', emoji: '📣', exampleEn: 'Friends clap and cheer for you!', exampleTr: 'Arkadaşlar alkışlıyor ve sana tezahürat yapıyor!', exampleDe: 'Freunde klatschen und jubeln dir zu!' },
    ],
    miniChantLines: [
      { en: 'Step on the stage, ready to shine!', tr: 'Sahneye çık, parlamaya hazır!', de: 'Tritt auf die Bühne, bereit zu strahlen!', emoji: '🎭' },
      { en: 'Play a happy melody, loud and fine!', tr: 'Mutlu bir melodi çal, güçlü ve güzel!', de: 'Spiel eine fröhliche Melodie, laut und fein!', emoji: '🎶' },
      { en: 'Clap your hands and cheer together!', tr: 'Ellerini çırp ve hep birlikte tezahürat yap!', de: 'Klatsch in die Hände und jubelt zusammen!', emoji: '📣' },
      { en: 'A talent trophy for our club star!', tr: 'Kulüp yıldızımıza bir yetenek kupası!', de: 'Ein Talent-Pokal für unseren Klubstar!', emoji: '🏆' },
    ],
    questions: [
      {
        id: 'd42-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'We cheer for our talent team!',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'We cheer for our talent team!', isCorrect: true },
          { id: 'b', textEn: 'We sleep on the green stage!', isCorrect: false },
          { id: 'c', textEn: 'We draw a loud eraser!', isCorrect: false },
        ],
      },
      {
        id: 'd42-q2', type: 'complete_blank', isReview: false,
        promptEn: 'The winner gets a golden ___!', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'trophy', isCorrect: true },
          { id: 'b', textEn: 'homework', isCorrect: false },
          { id: 'c', textEn: 'glue', isCorrect: false },
        ],
      },
      {
        id: 'd42-q3', type: 'situation_pick', isReview: false,
        promptEn: 'Your friend finishes a great song on stage. What do you do?', promptTr: 'Arkadaşın sahnede harika bir şarkıyı bitirdi. Ne yaparsın?', promptDe: 'Dein Freund beendet ein tolles Lied auf der Bühne. Was machst du?',
        options: [
          { id: 'a', textEn: 'I clap and cheer!', isCorrect: true },
          { id: 'b', textEn: 'I am sad and sleepy.', isCorrect: false },
          { id: 'c', textEn: 'I throw my backpack.', isCorrect: false },
        ],
      },
      {
        id: 'd42-q4', type: 'complete_blank', isReview: false,
        promptEn: 'The piano plays a happy ___.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'melody', isCorrect: true },
          { id: 'b', textEn: 'cardboard', isCorrect: false },
          { id: 'c', textEn: 'scissors', isCorrect: false },
        ],
      },
      {
        id: 'd42-q5', type: 'complete_blank', isReview: true,
        promptEn: 'I ___ got a blue backpack.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'have', isCorrect: true },
          { id: 'b', textEn: 'has', isCorrect: false },
          { id: 'c', textEn: 'are', isCorrect: false },
        ],
      },
      {
        id: 'd42-q6', type: 'complete_blank', isReview: true,
        promptEn: 'This robot is made ___ cardboard.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'of', isCorrect: true },
          { id: 'b', textEn: 'under', isCorrect: false },
          { id: 'c', textEn: 'to', isCorrect: false },
        ],
      },
      {
        id: 'd42-q7', type: 'complete_blank', isReview: true,
        promptEn: 'I ___ practice chess with my dad.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'often', isCorrect: true },
          { id: 'b', textEn: 'flute', isCorrect: false },
          { id: 'c', textEn: 'table', isCorrect: false },
        ],
      },
      {
        id: 'd42-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the trophies!', promptTr: 'Kupaları say!', promptDe: 'Zähl die Pokale!',
        sceneVisual: { layout: 'count', subjectEmoji: '🏆', anchorEmoji: '', count: 2, colorHex: '#eab308' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: true },
          { id: 'b', textEn: 'There are four.', isCorrect: false },
          { id: 'c', textEn: 'There are ten.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd42-sb1', targetWords: ['We', 'cheer', 'for', 'our', 'team!'], distractorWords: ['sleep', 'sad'], fullEn: 'We cheer for our team!', hintTr: 'Takımımıza tezahürat yapıyoruz!', hintDe: 'Wir jubeln für unser Team!' },
      { id: 'd42-sb2', targetWords: ['I', 'am', 'proud', 'on', 'the', 'stage.'], distractorWords: ['under', 'cold'], fullEn: 'I am proud on the stage.', hintTr: 'Sahnede gururluyum.', hintDe: 'Ich bin stolz auf der Bühne.' },
      { id: 'd42-sb3', targetWords: ['Deniz', 'has', 'got', 'a', 'trophy.'], distractorWords: ['have', 'blue'], fullEn: 'Deniz has got a trophy.', hintTr: 'Deniz\'in bir kupası var.', hintDe: 'Deniz hat einen Pokal.' },
    ],
    speakTargets: [
      { en: 'I am ready for the talent show!', tr: 'Yetenek şovu için hazırım!', de: 'Ich bin bereit für die Talentshow!', emoji: '🌟' },
      { en: 'Play a happy melody!', tr: 'Mutlu bir melodi çal!', de: 'Spiel eine fröhliche Melodie!', emoji: '🎶' },
      { en: 'We win the trophy together!', tr: 'Kupayı birlikte kazanıyoruz!', de: 'Wir gewinnen den Pokal zusammen!', emoji: '🏆' },
      { en: 'Everyone cheer and clap!', tr: 'Herkes tezahürat yapsın ve alkışlasın!', de: 'Alle jubeln und klatschen!', emoji: '📣' },
    ],
  },

  // =========================================================================
  // DAY 43 — Counting by Tens: 30 to 100
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[42],
    newWords: [
      { id: 'd43-thirty', en: 'thirty', tr: 'otuz', de: 'dreißig', emoji: '3️⃣', exampleEn: 'There are thirty stars here.', exampleTr: 'Burada otuz yıldız var.', exampleDe: 'Hier sind dreißig Sterne.' },
      { id: 'd43-forty', en: 'forty', tr: 'kırk', de: 'vierzig', emoji: '4️⃣', exampleEn: 'I have got forty bricks.', exampleTr: 'Kırk yapı taşım var.', exampleDe: 'Ich habe vierzig Bausteine.' },
      { id: 'd43-fifty', en: 'fifty', tr: 'elli', de: 'fünfzig', emoji: '5️⃣', exampleEn: 'Fifty cards are on the desk.', exampleTr: 'Masada elli kart var.', exampleDe: 'Fünfzig Karten liegen auf dem Tisch.' },
      { id: 'd43-sixty', en: 'sixty', tr: 'altmış', de: 'sechzig', emoji: '6️⃣', exampleEn: 'Thirty plus thirty equals sixty.', exampleTr: 'Otuz artı otuz altmış eder.', exampleDe: 'Dreißig plus dreißig ist sechzig.' },
      { id: 'd43-eighty', en: 'eighty', tr: 'seksen', de: 'achtzig', emoji: '8️⃣', exampleEn: 'I can count to eighty fast!', exampleTr: 'Seksen\'e kadar hızlı sayabilirim!', exampleDe: 'Ich kann schnell bis achtzig zählen!' },
      { id: 'd43-hundred', en: 'hundred', tr: 'yüz', de: 'hundert', emoji: '💯', exampleEn: 'One hundred is a big number!', exampleTr: 'Yüz büyük bir sayıdır!', exampleDe: 'Einhundert ist eine große Zahl!' },
    ],
    miniChantLines: [
      { en: 'Ten, twenty, thirty, forty, fifty!', tr: 'On, yirmi, otuz, kırk, elli!', de: 'Zehn, zwanzig, dreißig, vierzig, fünfzig!', emoji: '🔢' },
      { en: 'Sixty, seventy, eighty, ninety!', tr: 'Altmış, yetmiş, seksen, doksan!', de: 'Sechzig, siebzig, achtzig, neunzig!', emoji: '🚀' },
      { en: 'One hundred stars up in the sky!', tr: 'Gökyüzünde yüz yıldız!', de: 'Hundert Sterne hoch am Himmel!', emoji: '💯' },
      { en: 'We can count by tens so high!', tr: 'Onar onar yükseğe sayabiliriz!', de: 'Wir können in Zehnerschritten so hoch zählen!', emoji: '🌟' },
    ],
    questions: [
      {
        id: 'd43-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'How many cards are there? Fifty!',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'How many cards are there? Fifty!', isCorrect: true },
          { id: 'b', textEn: 'How many desks are there? Ten!', isCorrect: false },
          { id: 'c', textEn: 'How many beds are there? Two!', isCorrect: false },
        ],
      },
      {
        id: 'd43-q2', type: 'complete_blank', isReview: false,
        promptEn: 'Thirty plus thirty equals ___.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'sixty', isCorrect: true },
          { id: 'b', textEn: 'forty', isCorrect: false },
          { id: 'c', textEn: 'twenty', isCorrect: false },
        ],
      },
      {
        id: 'd43-q3', type: 'situation_pick', isReview: false,
        promptEn: 'Ninety plus ten! What number is it?', promptTr: 'Doksan artı on! Hangi sayı?', promptDe: 'Neunzig plus zehn! Welche Zahl ist das?',
        options: [
          { id: 'a', textEn: 'It is one hundred!', isCorrect: true },
          { id: 'b', textEn: 'It is fifty!', isCorrect: false },
          { id: 'c', textEn: 'It is thirty!', isCorrect: false },
        ],
      },
      {
        id: 'd43-q4', type: 'complete_blank', isReview: false,
        promptEn: 'How ___ bricks are in the box?', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'many', isCorrect: true },
          { id: 'b', textEn: 'loud', isCorrect: false },
          { id: 'c', textEn: 'sleepy', isCorrect: false },
        ],
      },
      {
        id: 'd43-q5', type: 'situation_pick', isReview: false,
        promptEn: 'You count by tens: seventy, ___, ninety!', promptTr: 'Onar sayıyorsun: yetmiş, ___, doksan!', promptDe: 'Du zählst in Zehnerschritten: siebzig, ___, neunzig!',
        options: [
          { id: 'a', textEn: 'Eighty!', isCorrect: true },
          { id: 'b', textEn: 'Forty!', isCorrect: false },
          { id: 'c', textEn: 'Ten!', isCorrect: false },
        ],
      },
      {
        id: 'd43-q6', type: 'complete_blank', isReview: true,
        promptEn: 'We ___ for our club team!', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'cheer', isCorrect: true },
          { id: 'b', textEn: 'eraser', isCorrect: false },
          { id: 'c', textEn: 'glue', isCorrect: false },
        ],
      },
      {
        id: 'd43-q7', type: 'complete_blank', isReview: true,
        promptEn: 'I ___ do my homework after school.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'often', isCorrect: true },
          { id: 'b', textEn: 'paper', isCorrect: false },
          { id: 'c', textEn: 'soccer', isCorrect: false },
        ],
      },
      {
        id: 'd43-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the stars!', promptTr: 'Yıldızları say!', promptDe: 'Zähl die Sterne!',
        sceneVisual: { layout: 'count', subjectEmoji: '⭐', anchorEmoji: '', count: 5, colorHex: '#f59e0b' },
        options: [
          { id: 'a', textEn: 'There are three.', isCorrect: false },
          { id: 'b', textEn: 'There are five.', isCorrect: true },
          { id: 'c', textEn: 'There are eight.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd43-sb1', targetWords: ['How', 'many', 'stars', 'are', 'there?'], distractorWords: ['is', 'old'], fullEn: 'How many stars are there?', hintTr: 'Kaç tane yıldız var?', hintDe: 'Wie viele Sterne gibt es?' },
      { id: 'd43-sb2', targetWords: ['I', 'can', 'count', 'to', 'one', 'hundred.'], distractorWords: ['swim', 'cold'], fullEn: 'I can count to one hundred.', hintTr: 'Yüze kadar sayabilirim.', hintDe: 'Ich kann bis hundert zählen.' },
      { id: 'd43-sb3', targetWords: ['Fifty', 'plus', 'fifty', 'equals', 'one', 'hundred.'], distractorWords: ['ten', 'sad'], fullEn: 'Fifty plus fifty equals one hundred.', hintTr: 'Elli artı elli yüz eder.', hintDe: 'Fünfzig plus fünfzig ist hundert.' },
    ],
    speakTargets: [
      { en: 'Count by tens to one hundred!', tr: 'Onar onar yüze kadar say!', de: 'Zähle in Zehnerschritten bis hundert!', emoji: '💯' },
      { en: 'There are forty bricks.', tr: 'Kırk yapı taşı var.', de: 'Es gibt vierzig Bausteine.', emoji: '🧱' },
      { en: 'Thirty plus thirty equals sixty.', tr: 'Otuz artı otuz altmış eder.', de: 'Dreißig plus dreißig ist sechzig.', emoji: '6️⃣' },
      { en: 'How many cards have you got?', tr: 'Kaç kartın var?', de: 'Wie viele Karten hast du?', emoji: '🃏' },
    ],
  },

  // =========================================================================
  // DAY 44 — Super Market & Prices
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[43],
    newWords: [
      { id: 'd44-market', en: 'market', tr: 'market / pazar', de: 'Markt', emoji: '🏪', exampleEn: 'We buy apples at the market.', exampleTr: 'Marketten elma alırız.', exampleDe: 'Wir kaufen Äpfel auf dem Markt.' },
      { id: 'd44-basket', en: 'basket', tr: 'sepet', de: 'Korb', emoji: '🧺', exampleEn: 'Put the bananas in the basket.', exampleTr: 'Muzları sepete koy.', exampleDe: 'Leg die Bananen in den Korb.' },
      { id: 'd44-price', en: 'price', tr: 'fiyat', de: 'Preis', emoji: '🏷️', exampleEn: 'Look at the price of the ball.', exampleTr: 'Topun fiyatına bak.', exampleDe: 'Schau dir den Preis des Balls an.' },
      { id: 'd44-coin', en: 'coin', tr: 'madeni para', de: 'Münze', emoji: '🪙', exampleEn: 'I have got one euro coin.', exampleTr: 'Bir euro madeni param var.', exampleDe: 'Ich habe eine Ein-Euro-Münze.' },
      { id: 'd44-cheap', en: 'cheap', tr: 'ucuz', de: 'günstig', emoji: '💚', exampleEn: 'This small apple is cheap.', exampleTr: 'Bu küçük elma ucuz.', exampleDe: 'Dieser kleine Apfel ist günstig.' },
      { id: 'd44-expensive', en: 'expensive', tr: 'pahalı', de: 'teuer', emoji: '💎', exampleEn: 'That big robot is expensive!', exampleTr: 'Şu büyük robot pahalı!', exampleDe: 'Dieser große Roboter ist teuer!' },
    ],
    miniChantLines: [
      { en: 'Let us go shopping with a list!', tr: 'Listeyle alışverişe gidelim!', de: 'Lass uns mit einer Liste einkaufen gehen!', emoji: '📝' },
      { en: 'Fill the basket at the market!', tr: 'Markette sepeti doldur!', de: 'Füll den Korb auf dem Markt!', emoji: '🧺' },
      { en: 'How much is it? Check the price!', tr: 'Ne kadar? Fiyatı kontrol et!', de: 'Wie viel kostet es? Prüf den Preis!', emoji: '🏷️' },
      { en: 'Pay with a coin, cheap and nice!', tr: 'Madeni parayla öde, ucuz ve güzel!', de: 'Zahl mit einer Münze, günstig und gut!', emoji: '🪙' },
    ],
    questions: [
      {
        id: 'd44-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'How much is this basket?',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'How much is this basket?', isCorrect: true },
          { id: 'b', textEn: 'How many stars are there?', isCorrect: false },
          { id: 'c', textEn: 'Where is the yellow glue?', isCorrect: false },
        ],
      },
      {
        id: 'd44-q2', type: 'complete_blank', isReview: false,
        promptEn: 'How ___ is the red apple?', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'much', isCorrect: true },
          { id: 'b', textEn: 'tall', isCorrect: false },
          { id: 'c', textEn: 'fast', isCorrect: false },
        ],
      },
      {
        id: 'd44-q3', type: 'situation_pick', isReview: false,
        promptEn: 'The robot costs one hundred euros! What do you say?', promptTr: 'Robot yüz euro! Ne dersin?', promptDe: 'Der Roboter kostet hundert Euro! Was sagst du?',
        options: [
          { id: 'a', textEn: 'That is expensive!', isCorrect: true },
          { id: 'b', textEn: 'That is sleepy!', isCorrect: false },
          { id: 'c', textEn: 'That is rainy!', isCorrect: false },
        ],
      },
      {
        id: 'd44-q4', type: 'complete_blank', isReview: false,
        promptEn: 'One apple costs one euro. It is ___.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'cheap', isCorrect: true },
          { id: 'b', textEn: 'heavy', isCorrect: false },
          { id: 'c', textEn: 'loud', isCorrect: false },
        ],
      },
      {
        id: 'd44-q5', type: 'situation_pick', isReview: false,
        promptEn: 'You want to pay at the market. What do you use?', promptTr: 'Markette ödeme yapmak istiyorsun. Ne kullanırsın?', promptDe: 'Du willst auf dem Markt bezahlen. Was nutzt du?',
        options: [
          { id: 'a', textEn: 'I pay with coins.', isCorrect: true },
          { id: 'b', textEn: 'I pay with drums.', isCorrect: false },
          { id: 'c', textEn: 'I pay with snow.', isCorrect: false },
        ],
      },
      {
        id: 'd44-q6', type: 'complete_blank', isReview: true,
        promptEn: 'Forty plus ten equals ___.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'fifty', isCorrect: true },
          { id: 'b', textEn: 'eighty', isCorrect: false },
          { id: 'c', textEn: 'thirty', isCorrect: false },
        ],
      },
      {
        id: 'd44-q7', type: 'complete_blank', isReview: true,
        promptEn: 'She has got a ___ in her bag.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'notebook', isCorrect: true },
          { id: 'b', textEn: 'hospital', isCorrect: false },
          { id: 'c', textEn: 'whale', isCorrect: false },
        ],
      },
      {
        id: 'd44-q8', type: 'scene_check', isReview: true,
        promptEn: 'Where is the apple?', promptTr: 'Elma nerede?', promptDe: 'Wo ist der Apfel?',
        sceneVisual: { layout: 'in', subjectEmoji: '🍎', anchorEmoji: '🧺', count: 1, colorHex: '#ef4444' },
        options: [
          { id: 'a', textEn: 'It is in the basket.', isCorrect: true },
          { id: 'b', textEn: 'It is under the basket.', isCorrect: false },
          { id: 'c', textEn: 'It is on the bed.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd44-sb1', targetWords: ['How', 'much', 'is', 'this', 'basket?'], distractorWords: ['many', 'go'], fullEn: 'How much is this basket?', hintTr: 'Bu sepet ne kadar?', hintDe: 'Wie viel kostet dieser Korb?' },
      { id: 'd44-sb2', targetWords: ['The', 'apple', 'is', 'cheap.'], distractorWords: ['loud', 'fast'], fullEn: 'The apple is cheap.', hintTr: 'Elma ucuz.', hintDe: 'Der Apfel ist günstig.' },
      { id: 'd44-sb3', targetWords: ['We', 'buy', 'milk', 'at', 'the', 'market.'], distractorWords: ['swim', 'hot'], fullEn: 'We buy milk at the market.', hintTr: 'Marketten süt alırız.', hintDe: 'Wir kaufen Milch auf dem Markt.' },
    ],
    speakTargets: [
      { en: 'How much is it, please?', tr: 'Ne kadar, lütfen?', de: 'Wie viel kostet es, bitte?', emoji: '🏷️' },
      { en: 'It is ten euros.', tr: 'On euro.', de: 'Es kostet zehn Euro.', emoji: '🪙' },
      { en: 'That robot is expensive!', tr: 'Şu robot pahalı!', de: 'Dieser Roboter ist teuer!', emoji: '💎' },
      { en: 'Put the fruit in the basket.', tr: 'Meyveyi sepete koy.', de: 'Leg das Obst in den Korb.', emoji: '🧺' },
    ],
  },

  // =========================================================================
  // DAY 45 — Cooking & Kitchen Verbs
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[44],
    newWords: [
      { id: 'd45-mix', en: 'mix', tr: 'karıştırmak', de: 'mischen', emoji: '🥣', exampleEn: 'Mix the eggs and some milk.', exampleTr: 'Yumurtaları ve biraz sütü karıştır.', exampleDe: 'Misch die Eier und etwas Milch.' },
      { id: 'd45-chop', en: 'chop', tr: 'doğramak', de: 'schneiden', emoji: '🔪', exampleEn: 'Dad can chop the apples.', exampleTr: 'Babam elmaları doğrayabilir.', exampleDe: 'Papa kann die Äpfel schneiden.' },
      { id: 'd45-bake', en: 'bake', tr: 'fırında pişirmek', de: 'backen', emoji: '🧁', exampleEn: 'Let us bake a cake today!', exampleTr: 'Bugün bir kek pişirelim!', exampleDe: 'Lass uns heute einen Kuchen backen!' },
      { id: 'd45-boil', en: 'boil', tr: 'kaynatmak', de: 'kochen', emoji: '♨️', exampleEn: 'Boil some water in the pot.', exampleTr: 'Tencerede biraz su kaynat.', exampleDe: 'Koch etwas Wasser im Topf.' },
      { id: 'd45-spoon', en: 'spoon', tr: 'kaşık', de: 'Löffel', emoji: '🥄', exampleEn: 'Stir with a big spoon.', exampleTr: 'Büyük bir kaşıkla karıştır.', exampleDe: 'Rühr mit einem großen Löffel um.' },
      { id: 'd45-bowl', en: 'bowl', tr: 'kase', de: 'Schüssel', emoji: '🥣', exampleEn: 'Pour the flour into the bowl.', exampleTr: 'Unu kaseye dök.', exampleDe: 'Gieß das Mehl in die Schüssel.' },
    ],
    miniChantLines: [
      { en: 'Put some flour in the bowl!', tr: 'Kaseye biraz un koy!', de: 'Tu etwas Mehl in die Schüssel!', emoji: '🥣' },
      { en: 'Stir and mix it with a spoon!', tr: 'Bir kaşıkla karıştır!', de: 'Rühr und misch es mit einem Löffel!', emoji: '🥄' },
      { en: 'Boil the water, chop the fruit!', tr: 'Suyu kaynat, meyveyi doğra!', de: 'Koch das Wasser, schneid das Obst!', emoji: '♨️' },
      { en: 'Bake a yummy cake very soon!', tr: 'Çok yakında nefis bir kek pişir!', de: 'Back bald einen leckeren Kuchen!', emoji: '🧁' },
    ],
    questions: [
      {
        id: 'd45-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'Put some milk in the bowl.',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'Put some milk in the bowl.', isCorrect: true },
          { id: 'b', textEn: 'Put some glue on the chair.', isCorrect: false },
          { id: 'c', textEn: 'Put some coins in the sky.', isCorrect: false },
        ],
      },
      {
        id: 'd45-q2', type: 'complete_blank', isReview: false,
        promptEn: 'Do we have ___ sugar at home?', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'any', isCorrect: true },
          { id: 'b', textEn: 'loud', isCorrect: false },
          { id: 'c', textEn: 'tall', isCorrect: false },
        ],
      },
      {
        id: 'd45-q3', type: 'situation_pick', isReview: false,
        promptEn: 'You want to make a birthday cake. What do you do?', promptTr: 'Doğum günü pastası yapmak istiyorsun. Ne yaparsın?', promptDe: 'Du willst einen Geburtstagskuchen machen. Was machst du?',
        options: [
          { id: 'a', textEn: 'Let us bake a cake!', isCorrect: true },
          { id: 'b', textEn: 'Let us kick a cake!', isCorrect: false },
          { id: 'c', textEn: 'Let us read a cake!', isCorrect: false },
        ],
      },
      {
        id: 'd45-q4', type: 'complete_blank', isReview: false,
        promptEn: 'Stir the pot with a big ___.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'spoon', isCorrect: true },
          { id: 'b', textEn: 'crayon', isCorrect: false },
          { id: 'c', textEn: 'violin', isCorrect: false },
        ],
      },
      {
        id: 'd45-q5', type: 'situation_pick', isReview: false,
        promptEn: 'We need pasta! What do we do with the water?', promptTr: 'Makarna yapacağız! Suyu ne yaparız?', promptDe: 'Wir brauchen Nudeln! Was machen wir mit dem Wasser?',
        options: [
          { id: 'a', textEn: 'We boil the water.', isCorrect: true },
          { id: 'b', textEn: 'We throw the water.', isCorrect: false },
          { id: 'c', textEn: 'We draw the water.', isCorrect: false },
        ],
      },
      {
        id: 'd45-q6', type: 'complete_blank', isReview: true,
        promptEn: 'How ___ is this bag of apples?', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'much', isCorrect: true },
          { id: 'b', textEn: 'never', isCorrect: false },
          { id: 'c', textEn: 'fast', isCorrect: false },
        ],
      },
      {
        id: 'd45-q7', type: 'complete_blank', isReview: true,
        promptEn: 'I can count to one ___.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'hundred', isCorrect: true },
          { id: 'b', textEn: 'stage', isCorrect: false },
          { id: 'c', textEn: 'eraser', isCorrect: false },
        ],
      },
      {
        id: 'd45-q8', type: 'scene_check', isReview: true,
        promptEn: 'Where is the spoon?', promptTr: 'Kaşık nerede?', promptDe: 'Wo ist der Löffel?',
        sceneVisual: { layout: 'next_to', subjectEmoji: '🥄', anchorEmoji: '🥣', count: 1, colorHex: '#f97316' },
        options: [
          { id: 'a', textEn: 'It is under the bowl.', isCorrect: false },
          { id: 'b', textEn: 'It is next to the bowl.', isCorrect: true },
          { id: 'c', textEn: 'It is in the bowl.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd45-sb1', targetWords: ['Put', 'some', 'milk', 'in', 'the', 'bowl.'], distractorWords: ['any', 'on'], fullEn: 'Put some milk in the bowl.', hintTr: 'Kaseye biraz süt koy.', hintDe: 'Gieß etwas Milch in die Schüssel.' },
      { id: 'd45-sb2', targetWords: ['Do', 'we', 'have', 'any', 'eggs?'], distractorWords: ['some', 'is'], fullEn: 'Do we have any eggs?', hintTr: 'Hiç yumurtamız var mı?', hintDe: 'Haben wir Eier?' },
      { id: 'd45-sb3', targetWords: ['Let', 'us', 'bake', 'a', 'cake.'], distractorWords: ['boil', 'cold'], fullEn: 'Let us bake a cake.', hintTr: 'Bir kek pişirelim.', hintDe: 'Lass uns einen Kuchen backen.' },
    ],
    speakTargets: [
      { en: 'Mix it with a big spoon!', tr: 'Büyük bir kaşıkla karıştır!', de: 'Misch es mit einem großen Löffel!', emoji: '🥄' },
      { en: 'We have some eggs and milk.', tr: 'Biraz yumurta ve sütümüz var.', de: 'Wir haben einige Eier und Milch.', emoji: '🥚' },
      { en: 'Do we have any sugar?', tr: 'Hiç şekerimiz var mı?', de: 'Haben wir Zucker?', emoji: '🥣' },
      { en: 'Let us bake a yummy cake!', tr: 'Lezzetli bir kek pişirelim!', de: 'Lass uns einen leckeren Kuchen backen!', emoji: '🧁' },
    ],
  },

  // =========================================================================
  // DAY 46 — Tastes & Restaurant Ordering
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[45],
    newWords: [
      { id: 'd46-sweet', en: 'sweet', tr: 'tatlı', de: 'süß', emoji: '🍭', exampleEn: 'This candy is very sweet!', exampleTr: 'Bu şeker çok tatlı!', exampleDe: 'Dieses Bonbon ist sehr süß!' },
      { id: 'd46-sour', en: 'sour', tr: 'ekşi', de: 'sauer', emoji: '🍋', exampleEn: 'A yellow lemon tastes sour.', exampleTr: 'Sarı limon ekşi gelir.', exampleDe: 'Eine gelbe Zitrone schmeckt sauer.' },
      { id: 'd46-salty', en: 'salty', tr: 'tuzlu', de: 'salzig', emoji: '🥨', exampleEn: 'These chips are salty.', exampleTr: 'Bu cipsler tuzlu.', exampleDe: 'Diese Chips sind salzig.' },
      { id: 'd46-spicy', en: 'spicy', tr: 'baharatlı / acı', de: 'scharf', emoji: '🌶️', exampleEn: 'That red pepper is spicy!', exampleTr: 'Şu kırmızı biber acı!', exampleDe: 'Diese rote Paprika ist scharf!' },
      { id: 'd46-menu', en: 'menu', tr: 'menü', de: 'Speisekarte', emoji: '📋', exampleEn: 'Can I see the menu, please?', exampleTr: 'Menüyü görebilir miyim, lütfen?', exampleDe: 'Kann ich bitte die Speisekarte sehen?' },
      { id: 'd46-waiter', en: 'waiter', tr: 'garson', de: 'Kellner', emoji: '🧑‍🍳', exampleEn: 'The waiter brings our plates.', exampleTr: 'Garson tabaklarımızı getiriyor.', exampleDe: 'Der Kellner bringt unsere Teller.' },
    ],
    miniChantLines: [
      { en: 'Sweet candy, sour lemon, yum!', tr: 'Tatlı şeker, ekşi limon, nefis!', de: 'Süßes Bonbon, saure Zitrone, lecker!', emoji: '🍋' },
      { en: 'Salty chips and spicy pepper!', tr: 'Tuzlu cips ve acı biber!', de: 'Salzige Chips und scharfe Paprika!', emoji: '🌶️' },
      { en: 'Look at the menu, waiter please!', tr: 'Menüye bak, garson lütfen!', de: 'Schau in die Speisekarte, Kellner bitte!', emoji: '📋' },
      { en: 'I would like some orange juice!', tr: 'Biraz portakal suyu istiyorum!', de: 'Ich hätte gern etwas Orangensaft!', emoji: '🧃' },
    ],
    questions: [
      {
        id: 'd46-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'Would you like some orange juice?',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'Would you like some orange juice?', isCorrect: true },
          { id: 'b', textEn: 'Are you playing the loud flute?', isCorrect: false },
          { id: 'c', textEn: 'Where is the big backpack?', isCorrect: false },
        ],
      },
      {
        id: 'd46-q2', type: 'complete_blank', isReview: false,
        promptEn: 'A yellow lemon tastes ___.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'sour', isCorrect: true },
          { id: 'b', textEn: 'loud', isCorrect: false },
          { id: 'c', textEn: 'heavy', isCorrect: false },
        ],
      },
      {
        id: 'd46-q3', type: 'situation_pick', isReview: false,
        promptEn: 'You are at a restaurant and want to order food. What do you say?', promptTr: 'Restorandasın ve yemek sipariş etmek istiyorsun. Ne dersin?', promptDe: 'Du bist im Restaurant und willst bestellen. Was sagst du?',
        options: [
          { id: 'a', textEn: 'Can I see the menu, please?', isCorrect: true },
          { id: 'b', textEn: 'Throw the plate to me!', isCorrect: false },
          { id: 'c', textEn: 'I am sleeping on the desk.', isCorrect: false },
        ],
      },
      {
        id: 'd46-q4', type: 'complete_blank', isReview: false,
        promptEn: 'I ___ like sweet cake, please.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'would', isCorrect: true },
          { id: 'b', textEn: 'boil', isCorrect: false },
          { id: 'c', textEn: 'score', isCorrect: false },
        ],
      },
      {
        id: 'd46-q5', type: 'situation_pick', isReview: false,
        promptEn: 'You eat a red pepper and drink water fast! How does it taste?', promptTr: 'Kırmızı biber yedin ve hemen su içtin! Tadı nasıl?', promptDe: 'Du isst eine rote Paprika und trinkst schnell Wasser! Wie schmeckt sie?',
        options: [
          { id: 'a', textEn: 'It is spicy!', isCorrect: true },
          { id: 'b', textEn: 'It is sleepy!', isCorrect: false },
          { id: 'c', textEn: 'It is cheap!', isCorrect: false },
        ],
      },
      {
        id: 'd46-q6', type: 'complete_blank', isReview: true,
        promptEn: '___ the flour and eggs in a bowl.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'Mix', isCorrect: true },
          { id: 'b', textEn: 'Kick', isCorrect: false },
          { id: 'c', textEn: 'Sing', isCorrect: false },
        ],
      },
      {
        id: 'd46-q7', type: 'complete_blank', isReview: true,
        promptEn: 'We buy apples at the ___.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'market', isCorrect: true },
          { id: 'b', textEn: 'drums', isCorrect: false },
          { id: 'c', textEn: 'puzzle', isCorrect: false },
        ],
      },
      {
        id: 'd46-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the lemons!', promptTr: 'Limonları say!', promptDe: 'Zähl die Zitronen!',
        sceneVisual: { layout: 'count', subjectEmoji: '🍋', anchorEmoji: '', count: 3, colorHex: '#eab308' },
        options: [
          { id: 'a', textEn: 'There are two.', isCorrect: false },
          { id: 'b', textEn: 'There are three.', isCorrect: true },
          { id: 'c', textEn: 'There are six.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd46-sb1', targetWords: ['Would', 'you', 'like', 'some', 'juice?'], distractorWords: ['any', 'run'], fullEn: 'Would you like some juice?', hintTr: 'Biraz meyve suyu ister misin?', hintDe: 'Möchtest du etwas Saft?' },
      { id: 'd46-sb2', targetWords: ['I', 'would', 'like', 'sweet', 'cake.'], distractorWords: ['sour', 'cold'], fullEn: 'I would like sweet cake.', hintTr: 'Tatlı pasta istiyorum.', hintDe: 'Ich hätte gern süßen Kuchen.' },
      { id: 'd46-sb3', targetWords: ['The', 'chips', 'are', 'very', 'salty.'], distractorWords: ['sleepy', 'big'], fullEn: 'The chips are very salty.', hintTr: 'Cipsler çok tuzlu.', hintDe: 'Die Chips sind sehr salzig.' },
    ],
    speakTargets: [
      { en: 'Can I see the menu, please?', tr: 'Menüyü görebilir miyim, lütfen?', de: 'Kann ich bitte die Speisekarte sehen?', emoji: '📋' },
      { en: 'I would like pizza, please!', tr: 'Pizza istiyorum, lütfen!', de: 'Ich hätte gern Pizza, bitte!', emoji: '🍕' },
      { en: 'This lemon is so sour!', tr: 'Bu limon çok ekşi!', de: 'Diese Zitrone ist so sauer!', emoji: '🍋' },
      { en: 'Thank you, waiter!', tr: 'Teşekkürler, garson!', de: 'Danke, Kellner!', emoji: '🙏' },
    ],
  },

  // =========================================================================
  // DAY 47 — Healthy Lunchbox & Snacks
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[46],
    newWords: [
      { id: 'd47-sandwich', en: 'sandwich', tr: 'sandviç', de: 'Sandwich', emoji: '🥪', exampleEn: 'I have a cheese sandwich today.', exampleTr: 'Bugün peynirli sandviçim var.', exampleDe: 'Heute habe ich ein Käsesandwich.' },
      { id: 'd47-salad', en: 'salad', tr: 'salata', de: 'Salat', emoji: '🥗', exampleEn: 'Eat a lot of fresh salad!', exampleTr: 'Bol bol taze salata ye!', exampleDe: 'Iss viel frischen Salat!' },
      { id: 'd47-soup', en: 'soup', tr: 'çorba', de: 'Suppe', emoji: '🍲', exampleEn: 'The tomato soup is warm.', exampleTr: 'Domates çorbası ılık.', exampleDe: 'Die Tomatensuppe ist warm.' },
      { id: 'd47-cheese', en: 'cheese', tr: 'peynir', de: 'Käse', emoji: '🧀', exampleEn: 'Put a little cheese on top.', exampleTr: 'Üstüne biraz peynir koy.', exampleDe: 'Leg ein wenig Käse darauf.' },
      { id: 'd47-strawberry', en: 'strawberry', tr: 'çilek', de: 'Erdbeere', emoji: '🍓', exampleEn: 'This red strawberry is sweet.', exampleTr: 'Bu kırmızı çilek tatlı.', exampleDe: 'Diese rote Erdbeere ist süß.' },
      { id: 'd47-carrot', en: 'carrot', tr: 'havuç', de: 'Karotte', emoji: '🥕', exampleEn: 'Rabbits eat crunchy orange carrots.', exampleTr: 'Tavşanlar turuncu havuç yer.', exampleDe: 'Hasen essen orangefarbene Karotten.' },
    ],
    miniChantLines: [
      { en: 'Open my lunchbox, look and eat!', tr: 'Beslenme çantamı aç, bak ve ye!', de: 'Mach meine Brotdose auf, schau und iss!', emoji: '🍱' },
      { en: 'A cheese sandwich is a healthy treat!', tr: 'Peynirli sandviç sağlıklı bir öğün!', de: 'Ein Käsesandwich ist ein gesunder Snack!', emoji: '🥪' },
      { en: 'A lot of salad, carrots, and soup!', tr: 'Bol salata, havuç ve çorba!', de: 'Viel Salat, Karotten und Suppe!', emoji: '🥗' },
      { en: 'And sweet strawberries in a cup!', tr: 'Ve bir kapta tatlı çilekler!', de: 'Und süße Erdbeeren in einem Becher!', emoji: '🍓' },
    ],
    questions: [
      {
        id: 'd47-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'Eat a lot of fresh salad.',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'Eat a lot of fresh salad.', isCorrect: true },
          { id: 'b', textEn: 'Eat a little red paper.', isCorrect: false },
          { id: 'c', textEn: 'Eat a big yellow coin.', isCorrect: false },
        ],
      },
      {
        id: 'd47-q2', type: 'complete_blank', isReview: false,
        promptEn: 'I have a ___ of fruit in my lunchbox.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'lot', isCorrect: true },
          { id: 'b', textEn: 'stage', isCorrect: false },
          { id: 'c', textEn: 'menu', isCorrect: false },
        ],
      },
      {
        id: 'd47-q3', type: 'situation_pick', isReview: false,
        promptEn: 'You want a healthy orange snack. What do you pick?', promptTr: 'Sağlıklı turuncu bir atıştırmalık istiyorsun. Hangisini seçersin?', promptDe: 'Du willst einen gesunden orangenen Snack. Was nimmst du?',
        options: [
          { id: 'a', textEn: 'I pick a fresh carrot!', isCorrect: true },
          { id: 'b', textEn: 'I pick a salty candy!', isCorrect: false },
          { id: 'c', textEn: 'I pick a paper coin!', isCorrect: false },
        ],
      },
      {
        id: 'd47-q4', type: 'complete_blank', isReview: false,
        promptEn: 'Put a ___ sugar in the tea.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'little', isCorrect: true },
          { id: 'b', textEn: 'loud', isCorrect: false },
          { id: 'c', textEn: 'fast', isCorrect: false },
        ],
      },
      {
        id: 'd47-q5', type: 'situation_pick', isReview: false,
        promptEn: 'You are hungry for bread and cheese. What do you eat?', promptTr: 'Ekmek ve peynir yemek istiyorsun. Ne yersin?', promptDe: 'Du hast Hunger auf Brot und Käse. Was isst du?',
        options: [
          { id: 'a', textEn: 'I eat a cheese sandwich!', isCorrect: true },
          { id: 'b', textEn: 'I eat a big flute!', isCorrect: false },
          { id: 'c', textEn: 'I eat a red crayon!', isCorrect: false },
        ],
      },
      {
        id: 'd47-q6', type: 'complete_blank', isReview: true,
        promptEn: 'A red pepper tastes ___.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'spicy', isCorrect: true },
          { id: 'b', textEn: 'quiet', isCorrect: false },
          { id: 'c', textEn: 'cheap', isCorrect: false },
        ],
      },
      {
        id: 'd47-q7', type: 'complete_blank', isReview: true,
        promptEn: 'Do we have ___ milk in the kitchen?', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'any', isCorrect: true },
          { id: 'b', textEn: 'often', isCorrect: false },
          { id: 'c', textEn: 'many', isCorrect: false },
        ],
      },
      {
        id: 'd47-q8', type: 'scene_check', isReview: true,
        promptEn: 'Count the strawberries!', promptTr: 'Çilekleri say!', promptDe: 'Zähl die Erdbeeren!',
        sceneVisual: { layout: 'count', subjectEmoji: '🍓', anchorEmoji: '', count: 4, colorHex: '#e11d48' },
        options: [
          { id: 'a', textEn: 'There are three.', isCorrect: false },
          { id: 'b', textEn: 'There are four.', isCorrect: true },
          { id: 'c', textEn: 'There are five.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd47-sb1', targetWords: ['I', 'have', 'a', 'cheese', 'sandwich.'], distractorWords: ['sour', 'loud'], fullEn: 'I have a cheese sandwich.', hintTr: 'Peynirli bir sandviçim var.', hintDe: 'Ich habe ein Käsesandwich.' },
      { id: 'd47-sb2', targetWords: ['Eat', 'a', 'lot', 'of', 'salad.'], distractorWords: ['little', 'in'], fullEn: 'Eat a lot of salad.', hintTr: 'Bol salata ye.', hintDe: 'Iss viel Salat.' },
      { id: 'd47-sb3', targetWords: ['The', 'tomato', 'soup', 'is', 'yummy.'], distractorWords: ['cold', 'big'], fullEn: 'The tomato soup is yummy.', hintTr: 'Domates çorbası lezzetli.', hintDe: 'Die Tomatensuppe ist lecker.' },
    ],
    speakTargets: [
      { en: 'I like sweet strawberries!', tr: 'Tatlı çilekleri severim!', de: 'Ich mag süße Erdbeeren!', emoji: '🍓' },
      { en: 'My lunchbox is healthy.', tr: 'Beslenme çantam sağlıklı.', de: 'Meine Brotdose ist gesund.', emoji: '🥗' },
      { en: 'Put a little cheese on my bread.', tr: 'Ekmeğime biraz peynir koy.', de: 'Leg ein wenig Käse auf mein Brot.', emoji: '🧀' },
      { en: 'Carrots are crunchy and fresh!', tr: 'Havuçlar taze ve güzel!', de: 'Karotten sind frisch und gut!', emoji: '🥕' },
    ],
  },

  // =========================================================================
  // DAY 48 — Unit 8 Boss Show: Junior Master Chef!
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[47],
    newWords: [
      { id: 'd48-chef', en: 'chef', tr: 'şef / aşçı', de: 'Koch', emoji: '👨‍🍳', exampleEn: 'I am a junior chef today!', exampleTr: 'Bugün genç bir şefim!', exampleDe: 'Heute bin ich ein junger Koch!' },
      { id: 'd48-recipe', en: 'recipe', tr: 'tarif', de: 'Rezept', emoji: '📖', exampleEn: 'Read the recipe in the kitchen.', exampleTr: 'Mutfaktaki tarifi oku.', exampleDe: 'Lies das Rezept in der Küche.' },
      { id: 'd48-oven', en: 'oven', tr: 'fırın', de: 'Ofen', emoji: '🔥', exampleEn: 'The cake is in the hot oven.', exampleTr: 'Kek sıcak fırında.', exampleDe: 'Der Kuchen ist im heißen Ofen.' },
      { id: 'd48-flavor', en: 'flavor', tr: 'lezzet / aroma', de: 'Geschmack', emoji: '✨', exampleEn: 'This soup has a great flavor.', exampleTr: 'Bu çorbanın harika bir aroması var.', exampleDe: 'Diese Suppe hat einen tollen Geschmack.' },
      { id: 'd48-apron', en: 'apron', tr: 'önlük', de: 'Schürze', emoji: '🥼', exampleEn: 'Put on your clean apron!', exampleTr: 'Temiz önlüğünü giy!', exampleDe: 'Zieh deine saubere Schürze an!' },
      { id: 'd48-delicious', en: 'delicious', tr: 'çok lezzetli', de: 'köstlich', emoji: '😋', exampleEn: 'Our dinner is delicious!', exampleTr: 'Akşam yemeğimiz çok lezzetli!', exampleDe: 'Unser Abendessen ist köstlich!' },
    ],
    miniChantLines: [
      { en: 'Put on your apron, read the recipe!', tr: 'Önlüğünü giy, tarifi oku!', de: 'Zieh deine Schürze an, lies das Rezept!', emoji: '📖' },
      { en: 'Bake in the oven, one, two, three!', tr: 'Fırında pişir, bir, iki, üç!', de: 'Back im Ofen, eins, zwei, drei!', emoji: '🔥' },
      { en: 'Sweet or salty, taste the flavor!', tr: 'Tatlı ya da tuzlu, aromayı tat!', de: 'Süß oder salzig, probier den Geschmack!', emoji: '✨' },
      { en: 'Delicious food from a master chef!', tr: 'Usta bir şeften çok lezzetli yemek!', de: 'Köstliches Essen von einem Meisterkoch!', emoji: '👨‍🍳' },
    ],
    questions: [
      {
        id: 'd48-q1', type: 'listen_pick', isReview: false,
        audioPromptEn: 'This recipe is delicious!',
        promptEn: 'Listen and pick!', promptTr: 'Dinle ve seç!', promptDe: 'Hör zu und wähle!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'This recipe is delicious!', isCorrect: true },
          { id: 'b', textEn: 'This backpack is spicy!', isCorrect: false },
          { id: 'c', textEn: 'This flute is cheap!', isCorrect: false },
        ],
      },
      {
        id: 'd48-q2', type: 'complete_blank', isReview: false,
        promptEn: 'The warm cake is in the ___.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'oven', isCorrect: true },
          { id: 'b', textEn: 'desk', isCorrect: false },
          { id: 'c', textEn: 'stage', isCorrect: false },
        ],
      },
      {
        id: 'd48-q3', type: 'situation_pick', isReview: false,
        promptEn: 'Before cooking, what do you put on your clothes?', promptTr: 'Yemek yapmadan önce kıyafetinin üzerine ne giyersin?', promptDe: 'Was ziehst du vor dem Kochen über deine Kleidung?',
        options: [
          { id: 'a', textEn: 'I put on my apron!', isCorrect: true },
          { id: 'b', textEn: 'I put on a spoon!', isCorrect: false },
          { id: 'c', textEn: 'I put on a bowl!', isCorrect: false },
        ],
      },
      {
        id: 'd48-q4', type: 'complete_blank', isReview: false,
        promptEn: 'This strawberry soup has a sweet ___.', promptTr: 'Boşluğu doldur!', promptDe: 'Ergänze die Lücke!',
        options: [
          { id: 'a', textEn: 'flavor', isCorrect: true },
          { id: 'b', textEn: 'soccer', isCorrect: false },
          { id: 'c', textEn: 'coin', isCorrect: false },
        ],
      },
      {
        id: 'd48-q5', type: 'complete_blank', isReview: true,
        promptEn: 'Would you ___ some hot soup?', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'like', isCorrect: true },
          { id: 'b', textEn: 'boil', isCorrect: false },
          { id: 'c', textEn: 'chop', isCorrect: false },
        ],
      },
      {
        id: 'd48-q6', type: 'complete_blank', isReview: true,
        promptEn: 'How ___ is the cheese sandwich?', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'much', isCorrect: true },
          { id: 'b', textEn: 'many', isCorrect: false },
          { id: 'c', textEn: 'tall', isCorrect: false },
        ],
      },
      {
        id: 'd48-q7', type: 'complete_blank', isReview: true,
        promptEn: 'Put a ___ of fresh carrots on the plate.', promptTr: 'Boşluğu doldur (Tekrar)!', promptDe: 'Ergänze die Lücke (Wiederholung)!',
        options: [
          { id: 'a', textEn: 'lot', isCorrect: true },
          { id: 'b', textEn: 'glue', isCorrect: false },
          { id: 'c', textEn: 'team', isCorrect: false },
        ],
      },
      {
        id: 'd48-q8', type: 'scene_check', isReview: true,
        promptEn: 'Where is the fork?', promptTr: 'Çatal nerede?', promptDe: 'Wo ist die Gabel?',
        sceneVisual: { layout: 'next_to', subjectEmoji: '🍴', anchorEmoji: '🍽️', count: 1, colorHex: '#d97706' },
        options: [
          { id: 'a', textEn: 'It is under the plate.', isCorrect: false },
          { id: 'b', textEn: 'It is next to the plate.', isCorrect: true },
          { id: 'c', textEn: 'It is in the plate.', isCorrect: false },
        ],
      },
    ],
    sentenceBuilder: [
      { id: 'd48-sb1', targetWords: ['This', 'recipe', 'is', 'delicious!'], distractorWords: ['sour', 'cold'], fullEn: 'This recipe is delicious!', hintTr: 'Bu tarif çok lezzetli!', hintDe: 'Dieses Rezept ist köstlich!' },
      { id: 'd48-sb2', targetWords: ['Put', 'on', 'your', 'clean', 'apron.'], distractorWords: ['in', 'loud'], fullEn: 'Put on your clean apron.', hintTr: 'Temiz önlüğünü giy.', hintDe: 'Zieh deine saubere Schürze an.' },
      { id: 'd48-sb3', targetWords: ['The', 'chef', 'can', 'bake', 'dinner.'], distractorWords: ['sleep', 'sad'], fullEn: 'The chef can bake dinner.', hintTr: 'Şef akşam yemeği pişirebilir.', hintDe: 'Der Koch kann Abendessen backen.' },
    ],
    speakTargets: [
      { en: 'I am a junior master chef!', tr: 'Genç bir usta şefim!', de: 'Ich bin ein junger Meisterkoch!', emoji: '👨‍🍳' },
      { en: 'The dinner is delicious!', tr: 'Akşam yemeği çok lezzetli!', de: 'Das Abendessen ist köstlich!', emoji: '😋' },
      { en: 'Read the recipe first.', tr: 'Önce tarifi oku.', de: 'Lies zuerst das Rezept.', emoji: '📖' },
      { en: 'The oven is hot!', tr: 'Fırın sıcak!', de: 'Der Ofen ist heiß!', emoji: '🔥' },
    ],
  },
];
