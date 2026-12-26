import { V2_DAY_SCHEDULE, findUnknownTokensForDay } from '../v2WordSchedule.js';

export const V2_DAYS_13_TO_24 = [
  // =========================================================================
  // DAY 13: What Are You Doing Right Now? (-ing)
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[12],
    newWords: [
      {
        id: 'd13-jumping',
        en: 'jumping',
        tr: 'zıplamak / zıplıyor',
        de: 'springen / springt',
        emoji: '🦘',
        exampleEn: 'I am jumping up and up!',
        exampleTr: 'Yukarı aşağı zıplıyorum!',
        exampleDe: 'Ich springe hoch und runter!'
      },
      {
        id: 'd13-running',
        en: 'running',
        tr: 'koşmak / koşuyor',
        de: 'laufen / läuft',
        emoji: '🏃',
        exampleEn: 'You are running fast!',
        exampleTr: 'Hızlı koşuyorsun!',
        exampleDe: 'Du läufst schnell!'
      },
      {
        id: 'd13-swimming',
        en: 'swimming',
        tr: 'yüzmek / yüzüyor',
        de: 'schwimmen / schwimmt',
        emoji: '🏊',
        exampleEn: 'The fish is swimming in the water.',
        exampleTr: 'Balık suda yüzüyor.',
        exampleDe: 'Der Fisch schwimmt im Wasser.'
      },
      {
        id: 'd13-dancing',
        en: 'dancing',
        tr: 'dans etmek / ediyor',
        de: 'tanzen / tanzt',
        emoji: '💃',
        exampleEn: 'We are dancing now!',
        exampleTr: 'Şimdi dans ediyoruz!',
        exampleDe: 'Wir tanzen jetzt!'
      },
      {
        id: 'd13-reading',
        en: 'reading',
        tr: 'okumak / okuyor',
        de: 'lesen / liest',
        emoji: '📖',
        exampleEn: 'I am reading my book.',
        exampleTr: 'Kitabımı okuyorum.',
        exampleDe: 'Ich lese mein Buch.'
      },
      {
        id: 'd13-sleeping',
        en: 'sleeping',
        tr: 'uyumak / uyuyor',
        de: 'schlafen / schläft',
        emoji: '😴',
        exampleEn: 'The cat is sleeping now.',
        exampleTr: 'Kedi şimdi uyuyor.',
        exampleDe: 'Die Katze schläft jetzt.'
      }
    ],
    miniChantLines: [
      {
        en: 'What are you doing now?',
        tr: 'Şu an ne yapıyorsun?',
        de: 'Was machst du gerade?',
        emoji: '❓'
      },
      {
        en: 'I am jumping and running!',
        tr: 'Zıplıyorum ve koşuyorum!',
        de: 'Ich springe und laufe!',
        emoji: '🏃'
      },
      {
        en: 'I am swimming and dancing!',
        tr: 'Yüzüyorum ve dans ediyorum!',
        de: 'Ich schwimme und tanze!',
        emoji: '💃'
      },
      {
        en: 'We are singing and clapping!',
        tr: 'Şarkı söylüyoruz ve alkışlıyoruz!',
        de: 'Wir singen und klatschen!',
        emoji: '👏'
      }
    ],
    questions: [
      {
        id: 'd13-q1',
        type: 'listen_pick',
        isReview: false,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'I am jumping up and up!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'I am jumping up and up!', isCorrect: true },
          { id: 'b', textEn: 'I am sleeping here.', isCorrect: false },
          { id: 'c', textEn: 'I am reading a big book.', isCorrect: false }
        ]
      },
      {
        id: 'd13-q2',
        type: 'complete_blank',
        isReview: false,
        promptEn: 'What are you ___?',
        promptTr: 'Ne ___?',
        promptDe: 'Was ___ du?',
        options: [
          { id: 'a', textEn: 'eating', isCorrect: false },
          { id: 'b', textEn: 'doing', isCorrect: true },
          { id: 'c', textEn: 'sleeping', isCorrect: false }
        ]
      },
      {
        id: 'd13-q3',
        type: 'situation_pick',
        isReview: false,
        promptEn: 'You have a book in your hands. What are you doing?',
        promptTr: 'Elinde bir kitap var. Ne yapıyorsun?',
        promptDe: 'Du hast ein Buch in der Hand. Was machst du?',
        options: [
          { id: 'a', textEn: 'I am swimming.', isCorrect: false },
          { id: 'b', textEn: 'I am jumping.', isCorrect: false },
          { id: 'c', textEn: 'I am reading.', isCorrect: true }
        ]
      },
      {
        id: 'd13-q4',
        type: 'complete_blank',
        isReview: false,
        promptEn: 'The fish is ___ in the water.',
        promptTr: 'Balık suda ___.',
        promptDe: 'Der Fisch ___ im Wasser.',
        options: [
          { id: 'a', textEn: 'swimming', isCorrect: true },
          { id: 'b', textEn: 'walking', isCorrect: false },
          { id: 'c', textEn: 'clapping', isCorrect: false }
        ]
      },
      {
        id: 'd13-q5',
        type: 'situation_pick',
        isReview: false,
        promptEn: 'It is night. What are you doing?',
        promptTr: 'Gece gözlerin kapalı. Ne yapıyorsun?',
        promptDe: 'Nachts sind deine Augen zu. Was machst du?',
        options: [
          { id: 'a', textEn: 'I am running fast.', isCorrect: false },
          { id: 'b', textEn: 'I am sleeping.', isCorrect: true },
          { id: 'c', textEn: 'I am dancing.', isCorrect: false }
        ]
      },
      {
        id: 'd13-q6',
        type: 'complete_blank',
        isReview: true,
        promptEn: 'I ___ a red apple.',
        promptTr: 'Benim kırmızı bir elmam ___.',
        promptDe: 'Ich ___ einen roten Apfel.',
        options: [
          { id: 'a', textEn: 'am', isCorrect: false },
          { id: 'b', textEn: 'is', isCorrect: false },
          { id: 'c', textEn: 'have', isCorrect: true }
        ]
      },
      {
        id: 'd13-q7',
        type: 'listen_pick',
        isReview: true,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'Can you jump like a frog?',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'Can you jump like a frog?', isCorrect: true },
          { id: 'b', textEn: 'Can you fly like a bird?', isCorrect: false },
          { id: 'c', textEn: 'I like my red car.', isCorrect: false }
        ]
      },
      {
        id: 'd13-q8',
        type: 'situation_pick',
        isReview: true,
        promptEn: 'Say hello in the morning!',
        promptTr: 'Sabah merhaba demek istiyorsun. Ne dersin?',
        promptDe: 'Du möchtest am Morgen Hallo sagen. Was sagst du?',
        options: [
          { id: 'a', textEn: 'Good night!', isCorrect: false },
          { id: 'b', textEn: 'Good morning!', isCorrect: true },
          { id: 'c', textEn: 'See you!', isCorrect: false }
        ]
      }
    ],
    sentenceBuilder: [
      {
        id: 'd13-sb1',
        targetWords: ['What', 'are', 'you', 'doing?'],
        distractorWords: ['is', 'me'],
        fullEn: 'What are you doing?',
        hintTr: 'Ne yapıyorsun?',
        hintDe: 'Was machst du?'
      },
      {
        id: 'd13-sb2',
        targetWords: ['I', 'am', 'jumping', 'now.'],
        distractorWords: ['is', 'cat'],
        fullEn: 'I am jumping now.',
        hintTr: 'Şimdi zıplıyorum.',
        hintDe: 'Ich springe jetzt.'
      },
      {
        id: 'd13-sb3',
        targetWords: ['We', 'are', 'singing', 'and', 'dancing.'],
        distractorWords: ['am', 'apple'],
        fullEn: 'We are singing and dancing.',
        hintTr: 'Şarkı söylüyoruz ve dans ediyoruz.',
        hintDe: 'Wir singen und tanzen.'
      }
    ],
    speakTargets: [
      {
        en: 'What are you doing?',
        tr: 'Ne yapıyorsun?',
        de: 'Was machst du?',
        emoji: '❓'
      },
      {
        en: 'I am jumping!',
        tr: 'Zıplıyorum!',
        de: 'Ich springe!',
        emoji: '🦘'
      },
      {
        en: 'I am running fast!',
        tr: 'Hızlı koşuyorum!',
        de: 'Ich laufe schnell!',
        emoji: '🏃'
      },
      {
        en: 'We are dancing!',
        tr: 'Dans ediyoruz!',
        de: 'Wir tanzen!',
        emoji: '💃'
      }
    ]
  },

  // =========================================================================
  // DAY 14: Counting 11 to 20
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[13],
    newWords: [
      {
        id: 'd14-eleven',
        en: 'eleven',
        tr: 'on bir',
        de: 'elf',
        emoji: '1️⃣1️⃣',
        exampleEn: 'I have eleven cards.',
        exampleTr: 'On bir kartım var.',
        exampleDe: 'Ich habe elf Karten.'
      },
      {
        id: 'd14-twelve',
        en: 'twelve',
        tr: 'on iki',
        de: 'zwölf',
        emoji: '1️⃣2️⃣',
        exampleEn: 'Count twelve stars with me.',
        exampleTr: 'Benimle on iki yıldız say.',
        exampleDe: 'Zähle zwölf Sterne mit mir.'
      },
      {
        id: 'd14-fifteen',
        en: 'fifteen',
        tr: 'on beş',
        de: 'fünfzehn',
        emoji: '1️⃣5️⃣',
        exampleEn: 'Fifteen birds are here!',
        exampleTr: 'On beş kuş burada!',
        exampleDe: 'Fünfzehn Vögel sind hier!'
      },
      {
        id: 'd14-eighteen',
        en: 'eighteen',
        tr: 'on sekiz',
        de: 'achtzehn',
        emoji: '1️⃣8️⃣',
        exampleEn: 'I see eighteen red balls.',
        exampleTr: 'On sekiz kırmızı top görüyorum.',
        exampleDe: 'Ich sehe achtzehn rote Bälle.'
      },
      {
        id: 'd14-twenty',
        en: 'twenty',
        tr: 'yirmi',
        de: 'zwanzig',
        emoji: '2️⃣0️⃣',
        exampleEn: 'We can count to twenty!',
        exampleTr: 'Yirmiye kadar sayabiliriz!',
        exampleDe: 'Wir können bis zwanzig zählen!'
      },
      {
        id: 'd14-cards',
        en: 'cards',
        tr: 'kartlar',
        de: 'Karten',
        emoji: '🃏',
        exampleEn: 'How many cards do you have?',
        exampleTr: 'Kaç kartın var?',
        exampleDe: 'Wie viele Karten hast du?'
      }
    ],
    miniChantLines: [
      {
        en: 'Eleven, twelve, thirteen, fourteen!',
        tr: 'On bir, on iki, on üç, on dört!',
        de: 'Elf, zwölf, dreizehn, vierzehn!',
        emoji: '🔢'
      },
      {
        en: 'Fifteen, sixteen, seventeen, eighteen!',
        tr: 'On beş, on altı, on yedi, on sekiz!',
        de: 'Fünfzehn, sechzehn, siebzehn, achtzehn!',
        emoji: '🃏'
      },
      {
        en: 'Nineteen, twenty, count all!',
        tr: 'On dokuz, yirmi, hepsini say!',
        de: 'Neunzehn, zwanzig, zähl sie alle!',
        emoji: '⭐'
      },
      {
        en: 'I can count one to twenty!',
        tr: 'Birden yirmiye kadar sayabilirim!',
        de: 'Ich kann von eins bis zwanzig zählen!',
        emoji: '🎉'
      }
    ],
    questions: [
      {
        id: 'd14-q1',
        type: 'scene_check',
        isReview: false,
        promptEn: 'Count the stars! How many stars?',
        promptTr: 'Yıldızları say! Kaç yıldız var?',
        promptDe: 'Zähle die Sterne! Wie viele Sterne?',
        sceneVisual: {
          layout: 'count',
          subjectEmoji: '⭐',
          anchorEmoji: '🌌',
          count: 12,
          colorHex: '#FACC15'
        },
        options: [
          { id: 'a', textEn: 'Twelve stars', isCorrect: true },
          { id: 'b', textEn: 'Eleven stars', isCorrect: false },
          { id: 'c', textEn: 'Twenty stars', isCorrect: false }
        ]
      },
      {
        id: 'd14-q2',
        type: 'complete_blank',
        isReview: false,
        promptEn: 'Ten, eleven, ___, thirteen!',
        promptTr: 'On, on bir, ___, on üç!',
        promptDe: 'Zehn, elf, ___, dreizehn!',
        options: [
          { id: 'a', textEn: 'fifteen', isCorrect: false },
          { id: 'b', textEn: 'twelve', isCorrect: true },
          { id: 'c', textEn: 'twenty', isCorrect: false }
        ]
      },
      {
        id: 'd14-q3',
        type: 'listen_pick',
        isReview: false,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'How many cards do you have?',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'I have eleven red balls.', isCorrect: false },
          { id: 'b', textEn: 'Count to twenty with me.', isCorrect: false },
          { id: 'c', textEn: 'How many cards do you have?', isCorrect: true }
        ]
      },
      {
        id: 'd14-q4',
        type: 'complete_blank',
        isReview: false,
        promptEn: 'Eighteen, nineteen, ___!',
        promptTr: 'On sekiz, on dokuz, ___!',
        promptDe: 'Achtzehn, neunzehn, ___!',
        options: [
          { id: 'a', textEn: 'twenty', isCorrect: true },
          { id: 'b', textEn: 'fourteen', isCorrect: false },
          { id: 'c', textEn: 'sixteen', isCorrect: false }
        ]
      },
      {
        id: 'd14-q5',
        type: 'situation_pick',
        isReview: false,
        promptEn: 'Ten plus five is...',
        promptTr: 'On artı beş...',
        promptDe: 'Zehn plus fünf ist...',
        options: [
          { id: 'a', textEn: 'twelve', isCorrect: false },
          { id: 'b', textEn: 'fifteen', isCorrect: true },
          { id: 'c', textEn: 'seventeen', isCorrect: false }
        ]
      },
      {
        id: 'd14-q6',
        type: 'situation_pick',
        isReview: true,
        promptEn: 'Look! Your friend is up high! What is your friend doing?',
        promptTr: 'Arkadaşın zıplıyor. Arkadaşın ne yapıyor?',
        promptDe: 'Dein Freund springt. Was macht dein Freund?',
        options: [
          { id: 'a', textEn: 'Sleeping', isCorrect: false },
          { id: 'b', textEn: 'Reading', isCorrect: false },
          { id: 'c', textEn: 'Jumping', isCorrect: true }
        ]
      },
      {
        id: 'd14-q7',
        type: 'complete_blank',
        isReview: true,
        promptEn: 'The water is ___!',
        promptTr: 'Gökyüzü ___!',
        promptDe: 'Der Himmel ist ___!',
        options: [
          { id: 'a', textEn: 'blue', isCorrect: true },
          { id: 'b', textEn: 'banana', isCorrect: false },
          { id: 'c', textEn: 'dog', isCorrect: false }
        ]
      },
      {
        id: 'd14-q8',
        type: 'listen_pick',
        isReview: true,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'I like bananas and apples.',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'I have two hands.', isCorrect: false },
          { id: 'b', textEn: 'I like bananas and apples.', isCorrect: true },
          { id: 'c', textEn: 'Look at the big lion.', isCorrect: false }
        ]
      }
    ],
    sentenceBuilder: [
      {
        id: 'd14-sb1',
        targetWords: ['How', 'many', 'cards', 'do', 'you', 'have?'],
        distractorWords: ['is', 'cat'],
        fullEn: 'How many cards do you have?',
        hintTr: 'Kaç kartın var?',
        hintDe: 'Wie viele Karten hast du?'
      },
      {
        id: 'd14-sb2',
        targetWords: ['I', 'have', 'twenty', 'cards.'],
        distractorWords: ['am', 'blue'],
        fullEn: 'I have twenty cards.',
        hintTr: 'Yirmi kartım var.',
        hintDe: 'Ich habe zwanzig Karten.'
      },
      {
        id: 'd14-sb3',
        targetWords: ['Count', 'one', 'to', 'twenty!'],
        distractorWords: ['dog', 'eat'],
        fullEn: 'Count one to twenty!',
        hintTr: 'Birden yirmiye kadar say!',
        hintDe: 'Zähle von eins bis zwanzig!'
      }
    ],
    speakTargets: [
      {
        en: 'Eleven, twelve, thirteen!',
        tr: 'On bir, on iki, on üç!',
        de: 'Elf, zwölf, dreizehn!',
        emoji: '🔢'
      },
      {
        en: 'How many cards?',
        tr: 'Kaç kart?',
        de: 'Wie viele Karten?',
        emoji: '🃏'
      },
      {
        en: 'I have fifteen cards.',
        tr: 'On beş kartım var.',
        de: 'Ich habe fünfzehn Karten.',
        emoji: '🃏'
      },
      {
        en: 'Count to twenty!',
        tr: 'Yirmiye kadar say!',
        de: 'Zähle bis zwanzig!',
        emoji: '🎉'
      }
    ]
  },

  // =========================================================================
  // DAY 15: There Is & There Are
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[14],
    newWords: [
      {
        id: 'd15-room',
        en: 'room',
        tr: 'oda',
        de: 'Zimmer',
        emoji: '🛋️',
        exampleEn: 'There is a bed in my room.',
        exampleTr: 'Odamda bir yatak var.',
        exampleDe: 'In meinem Zimmer gibt es ein Bett.'
      },
      {
        id: 'd15-table',
        en: 'table',
        tr: 'masa',
        de: 'Tisch',
        emoji: '🪑',
        exampleEn: 'There is a book on the table.',
        exampleTr: 'Masanın üstünde bir kitap var.',
        exampleDe: 'Auf dem Tisch liegt ein Buch.'
      },
      {
        id: 'd15-chairs',
        en: 'chairs',
        tr: 'sandalyeler',
        de: 'Stühle',
        emoji: '🪑',
        exampleEn: 'There are four chairs.',
        exampleTr: 'Dört sandalye var.',
        exampleDe: 'Es gibt vier Stühle.'
      },
      {
        id: 'd15-bed',
        en: 'bed',
        tr: 'yatak',
        de: 'Bett',
        emoji: '🛏️',
        exampleEn: 'My bed is big and blue.',
        exampleTr: 'Yatağım büyük ve mavi.',
        exampleDe: 'Mein Bett ist groß und blau.'
      },
      {
        id: 'd15-desk',
        en: 'desk',
        tr: 'çalışma masası',
        de: 'Schreibtisch',
        emoji: '🖥️',
        exampleEn: 'There is a desk in my room.',
        exampleTr: 'Odamda bir çalışma masası var.',
        exampleDe: 'In meinem Zimmer gibt es einen Schreibtisch.'
      },
      {
        id: 'd15-floor',
        en: 'floor',
        tr: 'zemin / yer',
        de: 'Boden',
        emoji: '🟫',
        exampleEn: 'There are chairs on the floor.',
        exampleTr: 'Yerde sandalyeler var.',
        exampleDe: 'Auf dem Boden stehen Stühle.'
      }
    ],
    miniChantLines: [
      {
        en: 'Look in my room, what do you see?',
        tr: 'Odama bak, ne görüyorsun?',
        de: 'Schau in mein Zimmer, was siehst du?',
        emoji: '🔍'
      },
      {
        en: 'There is a bed and a table!',
        tr: 'Bir yatak ve bir masa var!',
        de: 'Es gibt ein Bett und einen Tisch!',
        emoji: '🛏️'
      },
      {
        en: 'There are four chairs on the floor!',
        tr: 'Yerde dört sandalye var!',
        de: 'Auf dem Boden stehen vier Stühle!',
        emoji: '🪑'
      },
      {
        en: 'There are three rockets on the wall!',
        tr: 'Duvarda üç roket var!',
        de: 'An der Wand sind drei Raketen!',
        emoji: '🚀'
      }
    ],
    questions: [
      {
        id: 'd15-q1',
        type: 'scene_check',
        isReview: false,
        promptEn: 'Look! Pick the sentence.',
        promptTr: 'Bak! Doğru cümleyi seç.',
        promptDe: 'Schau! Wähle den richtigen Satz.',
        sceneVisual: {
          layout: 'count',
          subjectEmoji: '🚀',
          anchorEmoji: '🌌',
          count: 1,
          colorHex: '#EF4444'
        },
        options: [
          { id: 'a', textEn: 'There is one rocket.', isCorrect: true },
          { id: 'b', textEn: 'There are two rockets.', isCorrect: false },
          { id: 'c', textEn: 'There are five rockets.', isCorrect: false }
        ]
      },
      {
        id: 'd15-q2',
        type: 'complete_blank',
        isReview: false,
        promptEn: 'There ___ three chairs in the room.',
        promptTr: 'Odada üç sandalye ___.',
        promptDe: 'Im Zimmer ___ drei Stühle.',
        options: [
          { id: 'a', textEn: 'is', isCorrect: false },
          { id: 'b', textEn: 'are', isCorrect: true },
          { id: 'c', textEn: 'am', isCorrect: false }
        ]
      },
      {
        id: 'd15-q3',
        type: 'listen_pick',
        isReview: false,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'There is a fox on the floor.',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'There are two trees.', isCorrect: false },
          { id: 'b', textEn: 'There is a bed in my room.', isCorrect: false },
          { id: 'c', textEn: 'There is a fox on the floor.', isCorrect: true }
        ]
      },
      {
        id: 'd15-q4',
        type: 'complete_blank',
        isReview: false,
        promptEn: 'There ___ a big desk in my room.',
        promptTr: 'Odamda büyük bir çalışma masası ___.',
        promptDe: 'In meinem Zimmer ___ ein großer Schreibtisch.',
        options: [
          { id: 'a', textEn: 'is', isCorrect: true },
          { id: 'b', textEn: 'are', isCorrect: false },
          { id: 'c', textEn: 'am', isCorrect: false }
        ]
      },
      {
        id: 'd15-q5',
        type: 'scene_check',
        isReview: false,
        promptEn: 'Count the trees! Pick the sentence.',
        promptTr: 'Ağaçları say! Doğru cümleyi seç.',
        promptDe: 'Zähle die Bäume! Wähle den richtigen Satz.',
        sceneVisual: {
          layout: 'count',
          subjectEmoji: '🌳',
          anchorEmoji: '🌿',
          count: 3,
          colorHex: '#22C55E'
        },
        options: [
          { id: 'a', textEn: 'There is one tree.', isCorrect: false },
          { id: 'b', textEn: 'There are three trees.', isCorrect: true },
          { id: 'c', textEn: 'There are ten trees.', isCorrect: false }
        ]
      },
      {
        id: 'd15-q6',
        type: 'complete_blank',
        isReview: true,
        promptEn: 'Ten, eleven, twelve, ___!',
        promptTr: 'On, on bir, on iki, ___!',
        promptDe: 'Zehn, elf, zwölf, ___!',
        options: [
          { id: 'a', textEn: 'twenty', isCorrect: false },
          { id: 'b', textEn: 'fifteen', isCorrect: false },
          { id: 'c', textEn: 'thirteen', isCorrect: true }
        ]
      },
      {
        id: 'd15-q7',
        type: 'listen_pick',
        isReview: true,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'I am reading a book.',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'I am reading a book.', isCorrect: true },
          { id: 'b', textEn: 'I am running fast.', isCorrect: false },
          { id: 'c', textEn: 'I am swimming now.', isCorrect: false }
        ]
      },
      {
        id: 'd15-q8',
        type: 'situation_pick',
        isReview: true,
        promptEn: 'You are happy today. What do you say?',
        promptTr: 'Bugün mutlu hissediyorsun. Ne dersin?',
        promptDe: 'Du fühlst dich heute glücklich. Was sagst du?',
        options: [
          { id: 'a', textEn: 'I am sad.', isCorrect: false },
          { id: 'b', textEn: 'I am happy!', isCorrect: true },
          { id: 'c', textEn: 'I am tired.', isCorrect: false }
        ]
      }
    ],
    sentenceBuilder: [
      {
        id: 'd15-sb1',
        targetWords: ['There', 'is', 'a', 'bed.'],
        distractorWords: ['are', 'two'],
        fullEn: 'There is a bed.',
        hintTr: 'Bir yatak var.',
        hintDe: 'Es gibt ein Bett.'
      },
      {
        id: 'd15-sb2',
        targetWords: ['There', 'are', 'four', 'chairs.'],
        distractorWords: ['is', 'one'],
        fullEn: 'There are four chairs.',
        hintTr: 'Dört sandalye var.',
        hintDe: 'Es gibt vier Stühle.'
      },
      {
        id: 'd15-sb3',
        targetWords: ['There', 'is', 'a', 'desk', 'in', 'the', 'room.'],
        distractorWords: ['are', 'trees'],
        fullEn: 'There is a desk in the room.',
        hintTr: 'Odada bir çalışma masası var.',
        hintDe: 'Im Zimmer gibt es einen Schreibtisch.'
      }
    ],
    speakTargets: [
      {
        en: 'There is a table.',
        tr: 'Bir masa var.',
        de: 'Es gibt einen Tisch.',
        emoji: '🪑'
      },
      {
        en: 'There are four chairs.',
        tr: 'Dört sandalye var.',
        de: 'Es gibt vier Stühle.',
        emoji: '🪑'
      },
      {
        en: 'There is a desk in the room.',
        tr: 'Odada bir çalışma masası var.',
        de: 'Im Zimmer gibt es einen Schreibtisch.',
        emoji: '🖥️'
      },
      {
        en: 'There are chairs on the floor.',
        tr: 'Yerde sandalyeler var.',
        de: 'Auf dem Boden stehen Stühle.',
        emoji: '🟫'
      }
    ]
  },

  // =========================================================================
  // DAY 16: Hide & Seek: In, On, Under, Next To
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[15],
    newWords: [
      {
        id: 'd16-in',
        en: 'in',
        tr: 'içinde',
        de: 'in',
        emoji: '📦',
        exampleEn: 'The cat is in the box.',
        exampleTr: 'Kedi kutunun içinde.',
        exampleDe: 'Die Katze ist in der Kiste.'
      },
      {
        id: 'd16-on',
        en: 'on',
        tr: 'üstünde',
        de: 'auf',
        emoji: '🪑',
        exampleEn: 'The ball is on the chair.',
        exampleTr: 'Top sandalyenin üstünde.',
        exampleDe: 'Der Ball ist auf dem Stuhl.'
      },
      {
        id: 'd16-under',
        en: 'under',
        tr: 'altında',
        de: 'unter',
        emoji: '⬇️',
        exampleEn: 'The dog is under the table.',
        exampleTr: 'Köpek masanın altında.',
        exampleDe: 'Der Hund ist unter dem Tisch.'
      },
      {
        id: 'd16-next-to',
        en: 'next to',
        tr: 'yanında',
        de: 'neben',
        emoji: '➡️',
        exampleEn: 'The fox is next to the tree.',
        exampleTr: 'Tilki ağacın yanında.',
        exampleDe: 'Der Fuchs ist neben dem Baum.'
      },
      {
        id: 'd16-where',
        en: 'where',
        tr: 'nerede',
        de: 'wo',
        emoji: '❓',
        exampleEn: 'Where is my small cat?',
        exampleTr: 'Küçük kedim nerede?',
        exampleDe: 'Wo ist meine kleine Katze?'
      },
      {
        id: 'd16-hiding',
        en: 'hiding',
        tr: 'saklanıyor',
        de: 'versteckt sich',
        emoji: '🫣',
        exampleEn: 'The frog is hiding under the bed!',
        exampleTr: 'Kurbağa yatağın altında saklanıyor!',
        exampleDe: 'Der Frosch versteckt sich unter dem Bett!'
      }
    ],
    miniChantLines: [
      {
        en: 'Where is the cat? Let us find it!',
        tr: 'Kedi nerede? Hadi bulalım!',
        de: 'Wo ist die Katze? Lass sie uns finden!',
        emoji: '🔍'
      },
      {
        en: 'On the table, in the box!',
        tr: 'Masanın üstünde, kutunun içinde!',
        de: 'Auf dem Tisch, in der Kiste!',
        emoji: '📦'
      },
      {
        en: 'Under the bed, next to the fox!',
        tr: 'Yatağın altında, tilkinin yanında!',
        de: 'Unter dem Bett, neben dem Fuchs!',
        emoji: '🦊'
      },
      {
        en: 'I found you! Good job!',
        tr: 'Seni buldum! Aferin!',
        de: 'Ich habe dich gefunden! Gut gemacht!',
        emoji: '🎉'
      }
    ],
    questions: [
      {
        id: 'd16-q1',
        type: 'scene_check',
        isReview: false,
        promptEn: 'Where is the cat?',
        promptTr: 'Kedi nerede?',
        promptDe: 'Wo ist die Katze?',
        sceneVisual: {
          layout: 'under',
          subjectEmoji: '🐱',
          anchorEmoji: '🪑',
          count: 1,
          colorHex: '#F97316'
        },
        options: [
          { id: 'a', textEn: 'Under the chair', isCorrect: true },
          { id: 'b', textEn: 'On the chair', isCorrect: false },
          { id: 'c', textEn: 'In the chair', isCorrect: false }
        ]
      },
      {
        id: 'd16-q2',
        type: 'scene_check',
        isReview: false,
        promptEn: 'Where is the ball?',
        promptTr: 'Top nerede?',
        promptDe: 'Wo ist der Ball?',
        sceneVisual: {
          layout: 'on',
          subjectEmoji: '⚽',
          anchorEmoji: '📦',
          count: 1,
          colorHex: '#3B82F6'
        },
        options: [
          { id: 'a', textEn: 'Under the box', isCorrect: false },
          { id: 'b', textEn: 'On the box', isCorrect: true },
          { id: 'c', textEn: 'Behind the box', isCorrect: false }
        ]
      },
      {
        id: 'd16-q3',
        type: 'scene_check',
        isReview: false,
        promptEn: 'Where is the frog?',
        promptTr: 'Kurbağa nerede?',
        promptDe: 'Wo ist der Frosch?',
        sceneVisual: {
          layout: 'next_to',
          subjectEmoji: '🐸',
          anchorEmoji: '🌳',
          count: 1,
          colorHex: '#22C55E'
        },
        options: [
          { id: 'a', textEn: 'In the tree', isCorrect: false },
          { id: 'b', textEn: 'Under the tree', isCorrect: false },
          { id: 'c', textEn: 'Next to the tree', isCorrect: true }
        ]
      },
      {
        id: 'd16-q4',
        type: 'listen_pick',
        isReview: false,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'The dog is hiding under the bed.',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'The dog is hiding under the bed.', isCorrect: true },
          { id: 'b', textEn: 'The cat is on the table.', isCorrect: false },
          { id: 'c', textEn: 'Where is my red ball?', isCorrect: false }
        ]
      },
      {
        id: 'd16-q5',
        type: 'complete_blank',
        isReview: false,
        promptEn: '___ is my book?',
        promptTr: 'Kitabım ___?',
        promptDe: '___ ist mein Buch?',
        options: [
          { id: 'a', textEn: 'What', isCorrect: false },
          { id: 'b', textEn: 'Where', isCorrect: true },
          { id: 'c', textEn: 'How', isCorrect: false }
        ]
      },
      {
        id: 'd16-q6',
        type: 'complete_blank',
        isReview: true,
        promptEn: 'There ___ two chairs in my room.',
        promptTr: 'Odamda iki sandalye ___.',
        promptDe: 'In meinem Zimmer ___ zwei Stühle.',
        options: [
          { id: 'a', textEn: 'is', isCorrect: false },
          { id: 'b', textEn: 'am', isCorrect: false },
          { id: 'c', textEn: 'are', isCorrect: true }
        ]
      },
      {
        id: 'd16-q7',
        type: 'listen_pick',
        isReview: true,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'I have twelve cards.',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'I have twelve cards.', isCorrect: true },
          { id: 'b', textEn: 'I have twenty stars.', isCorrect: false },
          { id: 'c', textEn: 'I am jumping now.', isCorrect: false }
        ]
      },
      {
        id: 'd16-q8',
        type: 'situation_pick',
        isReview: true,
        promptEn: 'Look at the small bird! What can it do?',
        promptTr: 'Kuşun kanatları var. Ne yapabilir?',
        promptDe: 'Ein Vogel hat Flügel. Was kann er machen?',
        options: [
          { id: 'a', textEn: 'It can swim.', isCorrect: false },
          { id: 'b', textEn: 'It can fly.', isCorrect: true },
          { id: 'c', textEn: 'It can jumping.', isCorrect: false }
        ]
      }
    ],
    sentenceBuilder: [
      {
        id: 'd16-sb1',
        targetWords: ['Where', 'is', 'the', 'cat?'],
        distractorWords: ['are', 'on'],
        fullEn: 'Where is the cat?',
        hintTr: 'Kedi nerede?',
        hintDe: 'Wo ist die Katze?'
      },
      {
        id: 'd16-sb2',
        targetWords: ['It', 'is', 'under', 'the', 'bed.'],
        distractorWords: ['in', 'are'],
        fullEn: 'It is under the bed.',
        hintTr: 'Yatağın altında.',
        hintDe: 'Es ist unter dem Bett.'
      },
      {
        id: 'd16-sb3',
        targetWords: ['The', 'fox', 'is', 'next', 'to', 'the', 'tree.'],
        distractorWords: ['on', 'frog'],
        fullEn: 'The fox is next to the tree.',
        hintTr: 'Tilki ağacın yanında.',
        hintDe: 'Der Fuchs ist neben dem Baum.'
      }
    ],
    speakTargets: [
      {
        en: 'Where is the cat?',
        tr: 'Kedi nerede?',
        de: 'Wo ist die Katze?',
        emoji: '🐱'
      },
      {
        en: 'It is in the box.',
        tr: 'Kutunun içinde.',
        de: 'Es ist in der Kiste.',
        emoji: '📦'
      },
      {
        en: 'It is under the table.',
        tr: 'Masanın altında.',
        de: 'Es ist unter dem Tisch.',
        emoji: '⬇️'
      },
      {
        en: 'It is next to the tree.',
        tr: 'Ağacın yanında.',
        de: 'Es ist neben dem Baum.',
        emoji: '🌳'
      }
    ]
  },

  // =========================================================================
  // DAY 17: Checker Deniz Lab: Float or Sink!
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[16],
    newWords: [
      {
        id: 'd17-float',
        en: 'float',
        tr: 'yüzmek (su üstünde kalmak)',
        de: 'schwimmen (oben bleiben)',
        emoji: '⛵',
        exampleEn: 'The boat can float on water.',
        exampleTr: 'Tekne suyun üstünde yüzebilir.',
        exampleDe: 'Das Boot kann auf dem Wasser schwimmen.'
      },
      {
        id: 'd17-sink',
        en: 'sink',
        tr: 'batmak',
        de: 'sinken',
        emoji: '🪨',
        exampleEn: 'The heavy stone sinks in water.',
        exampleTr: 'Ağır taş suda batar.',
        exampleDe: 'Der schwere Stein sinkt im Wasser.'
      },
      {
        id: 'd17-heavy',
        en: 'heavy',
        tr: 'ağır',
        de: 'schwer',
        emoji: '🏋️',
        exampleEn: 'This rock is very heavy.',
        exampleTr: 'Bu kaya çok ağır.',
        exampleDe: 'Dieser Stein ist sehr schwer.'
      },
      {
        id: 'd17-light',
        en: 'light',
        tr: 'hafif',
        de: 'leicht',
        emoji: '🪶',
        exampleEn: 'A leaf is very light.',
        exampleTr: 'Bir yaprak çok hafif.',
        exampleDe: 'Ein Blatt ist sehr leicht.'
      },
      {
        id: 'd17-boat',
        en: 'boat',
        tr: 'tekne',
        de: 'Boot',
        emoji: '⛵',
        exampleEn: 'My small boat floats!',
        exampleTr: 'Küçük teknem yüzüyor!',
        exampleDe: 'Mein kleines Boot schwimmt!'
      },
      {
        id: 'd17-stone',
        en: 'stone',
        tr: 'taş',
        de: 'Stein',
        emoji: '🪨',
        exampleEn: 'The stone sinks in water.',
        exampleTr: 'Taş suda batar.',
        exampleDe: 'Der Stein sinkt im Wasser.'
      }
    ],
    miniChantLines: [
      {
        en: 'Float or sink? Let us test!',
        tr: 'Yüzer mi batar mı? Hadi test edelim!',
        de: 'Schwimmen oder sinken? Lass es uns testen!',
        emoji: '🔬'
      },
      {
        en: 'A light leaf floats on water!',
        tr: 'Hafif bir yaprak suyun üstünde yüzer!',
        de: 'Ein leichtes Blatt schwimmt auf dem Wasser!',
        emoji: '🍃'
      },
      {
        en: 'A heavy stone sinks in water!',
        tr: 'Ağır bir taş suda batar!',
        de: 'Ein schwerer Stein sinkt im Wasser!',
        emoji: '🪨'
      },
      {
        en: 'Science is great for you and me!',
        tr: 'Bilim senin ve benim için harika!',
        de: 'Wissenschaft ist super für dich und mich!',
        emoji: '⛵'
      }
    ],
    questions: [
      {
        id: 'd17-q1',
        type: 'situation_pick',
        isReview: false,
        promptEn: 'A heavy stone is in water. What does it do?',
        promptTr: 'Suda ağır bir taş var. Ne yapar?',
        promptDe: 'Ein schwerer Stein ist im Wasser. Was macht er?',
        options: [
          { id: 'a', textEn: 'It sinks.', isCorrect: true },
          { id: 'b', textEn: 'It floats.', isCorrect: false },
          { id: 'c', textEn: 'It is jumping.', isCorrect: false }
        ]
      },
      {
        id: 'd17-q2',
        type: 'situation_pick',
        isReview: false,
        promptEn: 'A light leaf is in water. What does it do?',
        promptTr: 'Suda hafif bir yaprak var. Ne yapar?',
        promptDe: 'Ein leichtes Blatt ist im Wasser. Was macht es?',
        options: [
          { id: 'a', textEn: 'It sinks.', isCorrect: false },
          { id: 'b', textEn: 'It floats.', isCorrect: true },
          { id: 'c', textEn: 'It is running.', isCorrect: false }
        ]
      },
      {
        id: 'd17-q3',
        type: 'listen_pick',
        isReview: false,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'Why does the boat float?',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'The stone is heavy.', isCorrect: false },
          { id: 'b', textEn: 'I like science!', isCorrect: false },
          { id: 'c', textEn: 'Why does the boat float?', isCorrect: true }
        ]
      },
      {
        id: 'd17-q4',
        type: 'complete_blank',
        isReview: false,
        promptEn: 'The wood floats ___ it is light.',
        promptTr: 'Tahta yüzer ___ hafiftir.',
        promptDe: 'Das Holz schwimmt, ___ es leicht ist.',
        options: [
          { id: 'a', textEn: 'because', isCorrect: true },
          { id: 'b', textEn: 'under', isCorrect: false },
          { id: 'c', textEn: 'twenty', isCorrect: false }
        ]
      },
      {
        id: 'd17-q5',
        type: 'complete_blank',
        isReview: false,
        promptEn: 'A coin is small, and it can ___ in water.',
        promptTr: 'Madeni para küçüktür ve suda ___.',
        promptDe: 'Eine Münze ist klein, und sie kann im Wasser ___.',
        options: [
          { id: 'a', textEn: 'float', isCorrect: false },
          { id: 'b', textEn: 'sink', isCorrect: true },
          { id: 'c', textEn: 'jump', isCorrect: false }
        ]
      },
      {
        id: 'd17-q6',
        type: 'scene_check',
        isReview: true,
        promptEn: 'Where is the boat?',
        promptTr: 'Tekne nerede?',
        promptDe: 'Wo ist das Boot?',
        sceneVisual: {
          layout: 'on',
          subjectEmoji: '⛵',
          anchorEmoji: '🌊',
          count: 1,
          colorHex: '#0EA5E9'
        },
        options: [
          { id: 'a', textEn: 'Under the water', isCorrect: false },
          { id: 'b', textEn: 'In the box', isCorrect: false },
          { id: 'c', textEn: 'On the water', isCorrect: true }
        ]
      },
      {
        id: 'd17-q7',
        type: 'complete_blank',
        isReview: true,
        promptEn: 'I am ___ a book now.',
        promptTr: 'Şimdi bir kitap ___.',
        promptDe: 'Ich ___ gerade ein Buch.',
        options: [
          { id: 'a', textEn: 'reading', isCorrect: true },
          { id: 'b', textEn: 'swimming', isCorrect: false },
          { id: 'c', textEn: 'jumping', isCorrect: false }
        ]
      },
      {
        id: 'd17-q8',
        type: 'listen_pick',
        isReview: true,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'There is a cat in the room.',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'There are three dogs.', isCorrect: false },
          { id: 'b', textEn: 'There is a cat in the room.', isCorrect: true },
          { id: 'c', textEn: 'I have eleven cards.', isCorrect: false }
        ]
      }
    ],
    sentenceBuilder: [
      {
        id: 'd17-sb1',
        targetWords: ['The', 'boat', 'floats', 'on', 'water.'],
        distractorWords: ['sinks', 'in'],
        fullEn: 'The boat floats on water.',
        hintTr: 'Tekne suyun üstünde yüzer.',
        hintDe: 'Das Boot schwimmt auf dem Wasser.'
      },
      {
        id: 'd17-sb2',
        targetWords: ['The', 'heavy', 'stone', 'sinks.'],
        distractorWords: ['light', 'floats'],
        fullEn: 'The heavy stone sinks.',
        hintTr: 'Ağır taş batar.',
        hintDe: 'Der schwere Stein sinkt.'
      },
      {
        id: 'd17-sb3',
        targetWords: ['Why', 'does', 'it', 'float?'],
        distractorWords: ['where', 'are'],
        fullEn: 'Why does it float?',
        hintTr: 'Neden yüzüyor?',
        hintDe: 'Warum schwimmt es?'
      }
    ],
    speakTargets: [
      {
        en: 'Float or sink?',
        tr: 'Yüzer mi batar mı?',
        de: 'Schwimmen oder sinken?',
        emoji: '🔬'
      },
      {
        en: 'The boat floats!',
        tr: 'Tekne yüzüyor!',
        de: 'Das Boot schwimmt!',
        emoji: '⛵'
      },
      {
        en: 'The stone sinks!',
        tr: 'Taş batıyor!',
        de: 'Der Stein sinkt!',
        emoji: '🪨'
      },
      {
        en: 'Science is great!',
        tr: 'Bilim harika!',
        de: 'Wissenschaft ist super!',
        emoji: '🎉'
      }
    ]
  },

  // =========================================================================
  // DAY 18: Unit 3 Boss Show: Science Detective! (CHECKPOINT)
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[17],
    newWords: [
      {
        id: 'd18-machine',
        en: 'machine',
        tr: 'makine',
        de: 'Maschine',
        emoji: '⚙️',
        exampleEn: 'A machine is in the lab!',
        exampleTr: 'Bir makine laboratuvarda yardım eder!',
        exampleDe: 'Eine Maschine hilft im Labor!'
      },
      {
        id: 'd18-wheel',
        en: 'wheel',
        tr: 'tekerlek',
        de: 'Rad',
        emoji: '🛞',
        exampleEn: 'A car got big wheels!',
        exampleTr: 'Arabanın büyük tekerlekleri var!',
        exampleDe: 'Ein Auto hat große Räder!'
      },
      {
        id: 'd18-push',
        en: 'push',
        tr: 'itmek',
        de: 'drücken',
        emoji: '👉',
        exampleEn: 'Push the box on the floor!',
        exampleTr: 'Kutuyu yerde it!',
        exampleDe: 'Drück die Kiste auf dem Boden!'
      },
      {
        id: 'd18-pull',
        en: 'pull',
        tr: 'çekmek',
        de: 'ziehen',
        emoji: '👈',
        exampleEn: 'Pull the toy car to me!',
        exampleTr: 'Oyuncak arabayı bana çek!',
        exampleDe: 'Zieh das Spielzeugauto zu mir!'
      },
      {
        id: 'd18-lab',
        en: 'lab',
        tr: 'laboratuvar',
        de: 'Labor',
        emoji: '🔬',
        exampleEn: 'Welcome to my science lab!',
        exampleTr: 'Bilim laboratuvarıma hoş geldin!',
        exampleDe: 'Willkommen in meinem Wissenschaftslabor!'
      },
      {
        id: 'd18-science',
        en: 'science',
        tr: 'bilim',
        de: 'Wissenschaft',
        emoji: '🧪',
        exampleEn: 'We like science in the lab!',
        exampleTr: 'Laboratuvarda bilimi severiz!',
        exampleDe: 'Wir mögen Wissenschaft im Labor!'
      }
    ],
    miniChantLines: [
      {
        en: 'I am a science detective!',
        tr: 'Ben bir bilim dedektifiyim!',
        de: 'Ich bin ein Wissenschafts-Detektiv!',
        emoji: '🕵️'
      },
      {
        en: 'I look in, on, and under!',
        tr: 'İçine, üstüne ve altına bakarım!',
        de: 'Ich schaue hinein, darauf und darunter!',
        emoji: '🔍'
      },
      {
        en: 'I can count to twenty!',
        tr: 'Yirmiye kadar sayabilirim!',
        de: 'Ich kann bis zwanzig zählen!',
        emoji: '🔢'
      },
      {
        en: 'Great job in the lab today!',
        tr: 'Bugün laboratuvarda harika iş!',
        de: 'Großartige Arbeit heute im Labor!',
        emoji: '🔬'
      }
    ],
    questions: [
      {
        id: 'd18-q1',
        type: 'listen_pick',
        isReview: true,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'What are you doing in the lab?',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'What are you doing in the lab?', isCorrect: true },
          { id: 'b', textEn: 'Where is my red boat?', isCorrect: false },
          { id: 'c', textEn: 'I have fifteen cards.', isCorrect: false }
        ]
      },
      {
        id: 'd18-q2',
        type: 'complete_blank',
        isReview: true,
        promptEn: 'I ___ running and jumping now.',
        promptTr: 'Şimdi koşuyorum ve zıplıyorum.',
        promptDe: 'Ich ___ jetzt laufen und springen.',
        options: [
          { id: 'a', textEn: 'is', isCorrect: false },
          { id: 'b', textEn: 'am', isCorrect: true },
          { id: 'c', textEn: 'are', isCorrect: false }
        ]
      },
      {
        id: 'd18-q3',
        type: 'scene_check',
        isReview: true,
        promptEn: 'Count the rockets! How many?',
        promptTr: 'Roketleri say! Kaç tane?',
        promptDe: 'Zähle die Raketen! Wie viele?',
        sceneVisual: {
          layout: 'count',
          subjectEmoji: '🚀',
          anchorEmoji: '🌌',
          count: 11,
          colorHex: '#6366F1'
        },
        options: [
          { id: 'a', textEn: 'Ten rockets', isCorrect: false },
          { id: 'b', textEn: 'Twenty rockets', isCorrect: false },
          { id: 'c', textEn: 'Eleven rockets', isCorrect: true }
        ]
      },
      {
        id: 'd18-q4',
        type: 'complete_blank',
        isReview: true,
        promptEn: 'There ___ five chairs in the lab.',
        promptTr: 'Laboratuvarda beş sandalye ___.',
        promptDe: 'Im Labor ___ fünf Stühle.',
        options: [
          { id: 'a', textEn: 'are', isCorrect: true },
          { id: 'b', textEn: 'is', isCorrect: false },
          { id: 'c', textEn: 'am', isCorrect: false }
        ]
      },
      {
        id: 'd18-q5',
        type: 'scene_check',
        isReview: true,
        promptEn: 'Where is the mystery box?',
        promptTr: 'Gizem kutusu nerede?',
        promptDe: 'Wo ist die Geheimniskiste?',
        sceneVisual: {
          layout: 'under',
          subjectEmoji: '📦',
          anchorEmoji: '🪑',
          count: 1,
          colorHex: '#F59E0B'
        },
        options: [
          { id: 'a', textEn: 'On the chair', isCorrect: false },
          { id: 'b', textEn: 'Under the chair', isCorrect: true },
          { id: 'c', textEn: 'Next to the chair', isCorrect: false }
        ]
      },
      {
        id: 'd18-q6',
        type: 'situation_pick',
        isReview: true,
        promptEn: 'Wood is light. What does it do in water?',
        promptTr: 'Tahta hafiftir. Suda ne yapar?',
        promptDe: 'Holz ist leicht. Was macht es im Wasser?',
        options: [
          { id: 'a', textEn: 'It sinks.', isCorrect: false },
          { id: 'b', textEn: 'It is running.', isCorrect: false },
          { id: 'c', textEn: 'It floats.', isCorrect: true }
        ]
      },
      {
        id: 'd18-q7',
        type: 'listen_pick',
        isReview: true,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'Great job, smart detective!',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'Great job, smart detective!', isCorrect: true },
          { id: 'b', textEn: 'The stone is very heavy.', isCorrect: false },
          { id: 'c', textEn: 'There is a fox on the bed.', isCorrect: false }
        ]
      },
      {
        id: 'd18-q8',
        type: 'situation_pick',
        isReview: true,
        promptEn: 'A rock is heavy. What does it do in water?',
        promptTr: 'Kaya ağırdır. Suda ne yapar?',
        promptDe: 'Ein Stein ist schwer. Was macht er im Wasser?',
        options: [
          { id: 'a', textEn: 'It floats.', isCorrect: false },
          { id: 'b', textEn: 'It sinks.', isCorrect: true },
          { id: 'c', textEn: 'It is jumping.', isCorrect: false }
        ]
      }
    ],
    sentenceBuilder: [
      {
        id: 'd18-sb1',
        targetWords: ['I', 'am', 'a', 'science', 'detective.'],
        distractorWords: ['is', 'are'],
        fullEn: 'I am a science detective.',
        hintTr: 'Ben bir bilim dedektifiyim.',
        hintDe: 'Ich bin ein Wissenschafts-Detektiv.'
      },
      {
        id: 'd18-sb2',
        targetWords: ['Push', 'and', 'pull', 'the', 'machine.'],
        distractorWords: ['are', 'cat'],
        fullEn: 'Push and pull the machine.',
        hintTr: 'Makineyi it ve çek.',
        hintDe: 'Drück und zieh die Maschine.'
      },
      {
        id: 'd18-sb3',
        targetWords: ['Great', 'job', 'in', 'the', 'lab!'],
        distractorWords: ['under', 'sad'],
        fullEn: 'Great job in the lab!',
        hintTr: 'Laboratuvarda harika iş!',
        hintDe: 'Großartige Arbeit im Labor!'
      }
    ],
    speakTargets: [
      {
        en: 'Push and pull the machine!',
        tr: 'Makineyi it ve çek!',
        de: 'Drück und zieh die Maschine!',
        emoji: '⚙️'
      },
      {
        en: 'Find the mystery!',
        tr: 'Gizemi bul!',
        de: 'Finde das Geheimnis!',
        emoji: '🔎'
      },
      {
        en: 'You are so smart!',
        tr: 'Çok akıllısın!',
        de: 'Du bist so klug!',
        emoji: '🧠'
      },
      {
        en: 'Great job!',
        tr: 'Harika iş!',
        de: 'Großartige Arbeit!',
        emoji: '🌟'
      }
    ]
  },

  // =========================================================================
  // DAY 19: My Family: He, She & They
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[18],
    newWords: [
      {
        id: 'd19-family',
        en: 'family',
        tr: 'aile',
        de: 'Familie',
        emoji: '👨‍👩‍👧‍👦',
        exampleEn: 'I love my happy family!',
        exampleTr: 'Mutlu ailemi seviyorum!',
        exampleDe: 'Ich liebe meine glückliche Familie!'
      },
      {
        id: 'd19-mom',
        en: 'mom',
        tr: 'anne',
        de: 'Mama',
        emoji: '👩',
        exampleEn: 'She is my kind mom.',
        exampleTr: 'O benim nazik annem.',
        exampleDe: 'Sie ist meine liebe Mama.'
      },
      {
        id: 'd19-dad',
        en: 'dad',
        tr: 'baba',
        de: 'Papa',
        emoji: '👨',
        exampleEn: 'He is my funny dad.',
        exampleTr: 'O benim komik babam.',
        exampleDe: 'Er ist mein lustiger Papa.'
      },
      {
        id: 'd19-brother',
        en: 'brother',
        tr: 'erkek kardeş',
        de: 'Bruder',
        emoji: '👦',
        exampleEn: 'He is my small brother.',
        exampleTr: 'O benim küçük erkek kardeşim.',
        exampleDe: 'Er ist mein kleiner Bruder.'
      },
      {
        id: 'd19-sister',
        en: 'sister',
        tr: 'kız kardeş',
        de: 'Schwester',
        emoji: '👧',
        exampleEn: 'She is my helpful sister.',
        exampleTr: 'O benim yardımsever kız kardeşim.',
        exampleDe: 'Sie ist meine hilfsbereite Schwester.'
      },
      {
        id: 'd19-they',
        en: 'they',
        tr: 'onlar',
        de: 'sie (Plural)',
        emoji: '👫',
        exampleEn: 'They are my grandma and grandpa.',
        exampleTr: 'Onlar benim büyükannem ve büyükbabam.',
        exampleDe: 'Sie sind meine Oma und mein Opa.'
      }
    ],
    miniChantLines: [
      {
        en: 'This is my family! I love my family!',
        tr: 'Bu benim ailem! Ailemi seviyorum!',
        de: 'Das ist meine Familie! Ich liebe meine Familie!',
        emoji: '👨‍👩‍👧‍👦'
      },
      {
        en: 'She is my mom, she is kind!',
        tr: 'O benim annem, o nazik!',
        de: 'Sie ist meine Mama, sie ist lieb!',
        emoji: '👩'
      },
      {
        en: 'He is my dad, he is funny!',
        tr: 'O benim babam, o komik!',
        de: 'Er ist mein Papa, er ist lustig!',
        emoji: '👨'
      },
      {
        en: 'They are my sister and brother!',
        tr: 'Onlar benim kız ve erkek kardeşim!',
        de: 'Sie sind meine Schwester und mein Bruder!',
        emoji: '👧'
      }
    ],
    questions: [
      {
        id: 'd19-q1',
        type: 'complete_blank',
        isReview: false,
        promptEn: '___ is my dad. He is funny!',
        promptTr: '___ benim babam. O komik!',
        promptDe: '___ ist mein Papa. Er ist lustig!',
        options: [
          { id: 'a', textEn: 'He', isCorrect: true },
          { id: 'b', textEn: 'She', isCorrect: false },
          { id: 'c', textEn: 'They', isCorrect: false }
        ]
      },
      {
        id: 'd19-q2',
        type: 'complete_blank',
        isReview: false,
        promptEn: '___ is my mom. She is kind!',
        promptTr: '___ benim annem. O nazik!',
        promptDe: '___ ist meine Mama. Sie ist lieb!',
        options: [
          { id: 'a', textEn: 'He', isCorrect: false },
          { id: 'b', textEn: 'She', isCorrect: true },
          { id: 'c', textEn: 'It', isCorrect: false }
        ]
      },
      {
        id: 'd19-q3',
        type: 'listen_pick',
        isReview: false,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'They are my grandma and grandpa.',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'He is my small brother.', isCorrect: false },
          { id: 'b', textEn: 'She is my helpful sister.', isCorrect: false },
          { id: 'c', textEn: 'They are my grandma and grandpa.', isCorrect: true }
        ]
      },
      {
        id: 'd19-q4',
        type: 'situation_pick',
        isReview: false,
        promptEn: 'Your sister and brother are here. What do you say?',
        promptTr: 'Kız ve erkek kardeşin burada. Ne dersin?',
        promptDe: 'Deine Schwester und dein Bruder sind hier. Was sagst du?',
        options: [
          { id: 'a', textEn: 'They', isCorrect: true },
          { id: 'b', textEn: 'He', isCorrect: false },
          { id: 'c', textEn: 'She', isCorrect: false }
        ]
      },
      {
        id: 'd19-q5',
        type: 'complete_blank',
        isReview: false,
        promptEn: 'I ___ my family!',
        promptTr: 'Ailemi ___!',
        promptDe: 'Ich ___ meine Familie!',
        options: [
          { id: 'a', textEn: 'swim', isCorrect: false },
          { id: 'b', textEn: 'love', isCorrect: true },
          { id: 'c', textEn: 'sink', isCorrect: false }
        ]
      },
      {
        id: 'd19-q6',
        type: 'situation_pick',
        isReview: true,
        promptEn: 'A boat is light on water. What does it do?',
        promptTr: 'Tekne suyun üstünde hafiftir. Ne yapar?',
        promptDe: 'Ein Boot ist leicht auf dem Wasser. Was macht es?',
        options: [
          { id: 'a', textEn: 'It sinks.', isCorrect: false },
          { id: 'b', textEn: 'It is jumping.', isCorrect: false },
          { id: 'c', textEn: 'It floats.', isCorrect: true }
        ]
      },
      {
        id: 'd19-q7',
        type: 'listen_pick',
        isReview: true,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'The cat is under the table.',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'The cat is under the table.', isCorrect: true },
          { id: 'b', textEn: 'The dog is in the box.', isCorrect: false },
          { id: 'c', textEn: 'I have eleven cards.', isCorrect: false }
        ]
      },
      {
        id: 'd19-q8',
        type: 'complete_blank',
        isReview: true,
        promptEn: 'What are you ___ now?',
        promptTr: 'Şu an ne ___?',
        promptDe: 'Was ___ du gerade?',
        options: [
          { id: 'a', textEn: 'float', isCorrect: false },
          { id: 'b', textEn: 'doing', isCorrect: true },
          { id: 'c', textEn: 'twenty', isCorrect: false }
        ]
      }
    ],
    sentenceBuilder: [
      {
        id: 'd19-sb1',
        targetWords: ['She', 'is', 'my', 'mom.'],
        distractorWords: ['He', 'are'],
        fullEn: 'She is my mom.',
        hintTr: 'O benim annem.',
        hintDe: 'Sie ist meine Mama.'
      },
      {
        id: 'd19-sb2',
        targetWords: ['He', 'is', 'my', 'funny', 'dad.'],
        distractorWords: ['She', 'they'],
        fullEn: 'He is my funny dad.',
        hintTr: 'O benim komik babam.',
        hintDe: 'Er ist mein lustiger Papa.'
      },
      {
        id: 'd19-sb3',
        targetWords: ['I', 'love', 'my', 'family.'],
        distractorWords: ['sink', 'rock'],
        fullEn: 'I love my family.',
        hintTr: 'Ailemi seviyorum.',
        hintDe: 'Ich liebe meine Familie.'
      }
    ],
    speakTargets: [
      {
        en: 'I love my family!',
        tr: 'Ailemi seviyorum!',
        de: 'Ich liebe meine Familie!',
        emoji: '👨‍👩‍👧‍👦'
      },
      {
        en: 'She is my mom.',
        tr: 'O benim annem.',
        de: 'Sie ist meine Mama.',
        emoji: '👩'
      },
      {
        en: 'He is my dad.',
        tr: 'O benim babam.',
        de: 'Er ist mein Papa.',
        emoji: '👨'
      },
      {
        en: 'They are kind!',
        tr: 'Onlar nazik!',
        de: 'Sie sind lieb!',
        emoji: '💖'
      }
    ]
  },

  // =========================================================================
  // DAY 20: Rooms Around My House
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[19],
    newWords: [
      {
        id: 'd20-house',
        en: 'house',
        tr: 'ev',
        de: 'Haus',
        emoji: '🏠',
        exampleEn: 'I have a big house.',
        exampleTr: 'Büyük bir evim var.',
        exampleDe: 'Ich habe ein großes Haus.'
      },
      {
        id: 'd20-kitchen',
        en: 'kitchen',
        tr: 'mutfak',
        de: 'Küche',
        emoji: '🍳',
        exampleEn: 'Mom cooks in the kitchen.',
        exampleTr: 'Annem mutfakta yemek pişirir.',
        exampleDe: 'Mama kocht in der Küche.'
      },
      {
        id: 'd20-bedroom',
        en: 'bedroom',
        tr: 'yatak odası',
        de: 'Schlafzimmer',
        emoji: '🛏️',
        exampleEn: 'I am sleeping in my bedroom.',
        exampleTr: 'Yatak odamda uyuyorum.',
        exampleDe: 'Ich schlafe in meinem Schlafzimmer.'
      },
      {
        id: 'd20-bathroom',
        en: 'bathroom',
        tr: 'banyo',
        de: 'Badezimmer',
        emoji: '🛁',
        exampleEn: 'I wash my hands in the bathroom.',
        exampleTr: 'Ellerimi banyoda yıkarım.',
        exampleDe: 'Ich wasche meine Hände im Badezimmer.'
      },
      {
        id: 'd20-garden',
        en: 'garden',
        tr: 'bahçe',
        de: 'Garten',
        emoji: '🌷',
        exampleEn: 'We play in the green garden.',
        exampleTr: 'Yeşil bahçede oynarız.',
        exampleDe: 'Wir spielen im grünen Garten.'
      },
      {
        id: 'd20-door',
        en: 'door',
        tr: 'kapı',
        de: 'Tür',
        emoji: '🚪',
        exampleEn: 'Open the big red door!',
        exampleTr: 'Büyük kırmızı kapıyı aç!',
        exampleDe: 'Öffne die große rote Tür!'
      }
    ],
    miniChantLines: [
      {
        en: 'Welcome to my happy house!',
        tr: 'Mutlu evime hoş geldin!',
        de: 'Willkommen in meinem glücklichen Haus!',
        emoji: '🏠'
      },
      {
        en: 'In the kitchen, we cook food!',
        tr: 'Mutfakta yemek pişiririz!',
        de: 'In der Küche kochen wir Essen!',
        emoji: '🍳'
      },
      {
        en: 'In the bedroom, my bed is big!',
        tr: 'Yatak odasında yatağım büyük!',
        de: 'Im Schlafzimmer ist mein Bett groß!',
        emoji: '🛏️'
      },
      {
        en: 'In the garden, we run and play!',
        tr: 'Bahçede koşar ve oynarız!',
        de: 'Im Garten laufen und spielen wir!',
        emoji: '🌷'
      }
    ],
    questions: [
      {
        id: 'd20-q1',
        type: 'situation_pick',
        isReview: false,
        promptEn: 'Where is your bed?',
        promptTr: 'Yatağın nerede?',
        promptDe: 'Wo ist dein Bett?',
        options: [
          { id: 'a', textEn: 'In the bedroom', isCorrect: true },
          { id: 'b', textEn: 'In the kitchen', isCorrect: false },
          { id: 'c', textEn: 'In the garden', isCorrect: false }
        ]
      },
      {
        id: 'd20-q2',
        type: 'situation_pick',
        isReview: false,
        promptEn: 'Where does Dad cook food?',
        promptTr: 'Babam nerede yemek pişirir?',
        promptDe: 'Wo kocht Papa das Essen?',
        options: [
          { id: 'a', textEn: 'In the bathroom', isCorrect: false },
          { id: 'b', textEn: 'In the kitchen', isCorrect: true },
          { id: 'c', textEn: 'On the balcony', isCorrect: false }
        ]
      },
      {
        id: 'd20-q3',
        type: 'listen_pick',
        isReview: false,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'I wash my hands in the bathroom.',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'We play in the garden.', isCorrect: false },
          { id: 'b', textEn: 'Open the big door.', isCorrect: false },
          { id: 'c', textEn: 'I wash my hands in the bathroom.', isCorrect: true }
        ]
      },
      {
        id: 'd20-q4',
        type: 'complete_blank',
        isReview: false,
        promptEn: 'There are green trees in the ___.',
        promptTr: '___ içinde yeşil ağaçlar var.',
        promptDe: 'Im ___ gibt es grüne Bäume.',
        options: [
          { id: 'a', textEn: 'garden', isCorrect: true },
          { id: 'b', textEn: 'bed', isCorrect: false },
          { id: 'c', textEn: 'window', isCorrect: false }
        ]
      },
      {
        id: 'd20-q5',
        type: 'complete_blank',
        isReview: false,
        promptEn: 'Look out the ___ at the green trees!',
        promptTr: '___ dışarı, yeşil ağaçlara bak!',
        promptDe: 'Schau aus dem ___ auf die grünen Bäume!',
        options: [
          { id: 'a', textEn: 'floor', isCorrect: false },
          { id: 'b', textEn: 'window', isCorrect: true },
          { id: 'c', textEn: 'table', isCorrect: false }
        ]
      },
      {
        id: 'd20-q6',
        type: 'complete_blank',
        isReview: true,
        promptEn: '___ is my sister. She is helpful.',
        promptTr: '___ benim kız kardeşim. O yardımsever.',
        promptDe: '___ ist meine Schwester. Sie ist hilfsbereit.',
        options: [
          { id: 'a', textEn: 'He', isCorrect: false },
          { id: 'b', textEn: 'They', isCorrect: false },
          { id: 'c', textEn: 'She', isCorrect: true }
        ]
      },
      {
        id: 'd20-q7',
        type: 'listen_pick',
        isReview: true,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'There are four chairs.',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'There are four chairs.', isCorrect: true },
          { id: 'b', textEn: 'There is one rocket.', isCorrect: false },
          { id: 'c', textEn: 'I have fifteen cards.', isCorrect: false }
        ]
      },
      {
        id: 'd20-q8',
        type: 'scene_check',
        isReview: true,
        promptEn: 'Look in the box! Where is the orange cat?',
        promptTr: 'İçine bak! Turuncu kedi nerede?',
        promptDe: 'Schau hinein! Wo ist die orange Katze?',
        sceneVisual: {
          layout: 'in',
          subjectEmoji: '🐱',
          anchorEmoji: '📦',
          count: 1,
          colorHex: '#F97316'
        },
        options: [
          { id: 'a', textEn: 'Under the box', isCorrect: false },
          { id: 'b', textEn: 'In the box', isCorrect: true },
          { id: 'c', textEn: 'On the box', isCorrect: false }
        ]
      }
    ],
    sentenceBuilder: [
      {
        id: 'd20-sb1',
        targetWords: ['Mom', 'cooks', 'in', 'the', 'kitchen.'],
        distractorWords: ['under', 'bed'],
        fullEn: 'Mom cooks in the kitchen.',
        hintTr: 'Annem mutfakta yemek pişirir.',
        hintDe: 'Mama kocht in der Küche.'
      },
      {
        id: 'd20-sb2',
        targetWords: ['I', 'am', 'sleeping', 'in', 'my', 'bedroom.'],
        distractorWords: ['swim', 'on'],
        fullEn: 'I am sleeping in my bedroom.',
        hintTr: 'Yatak odamda uyuyorum.',
        hintDe: 'Ich schlafe in meinem Schlafzimmer.'
      },
      {
        id: 'd20-sb3',
        targetWords: ['Welcome', 'to', 'my', 'house!'],
        distractorWords: ['you', 'are'],
        fullEn: 'Welcome to my house!',
        hintTr: 'Evime hoş geldin!',
        hintDe: 'Willkommen in meinem Haus!'
      }
    ],
    speakTargets: [
      {
        en: 'Welcome to my house!',
        tr: 'Evime hoş geldin!',
        de: 'Willkommen in meinem Haus!',
        emoji: '🏠'
      },
      {
        en: 'In the kitchen!',
        tr: 'Mutfakta!',
        de: 'In der Küche!',
        emoji: '🍳'
      },
      {
        en: 'In my bedroom!',
        tr: 'Yatak odamda!',
        de: 'In meinem Schlafzimmer!',
        emoji: '🛏️'
      },
      {
        en: 'In the garden!',
        tr: 'Bahçede!',
        de: 'Im Garten!',
        emoji: '🌷'
      }
    ]
  },

  // =========================================================================
  // DAY 21: Weather & Four Seasons
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[20],
    newWords: [
      {
        id: 'd21-sunny',
        en: 'sunny',
        tr: 'güneşli',
        de: 'sonnig',
        emoji: '☀️',
        exampleEn: 'It is sunny and warm today!',
        exampleTr: 'Bugün hava güneşli ve ılık!',
        exampleDe: 'Heute ist es sonnig und warm!'
      },
      {
        id: 'd21-rainy',
        en: 'rainy',
        tr: 'yağmurlu',
        de: 'regnerisch',
        emoji: '🌧️',
        exampleEn: 'It is rainy outside.',
        exampleTr: 'Dışarısı yağmurlu.',
        exampleDe: 'Draußen ist es regnerisch.'
      },
      {
        id: 'd21-windy',
        en: 'windy',
        tr: 'rüzgarlı',
        de: 'windig',
        emoji: '💨',
        exampleEn: 'It is windy in autumn.',
        exampleTr: 'Sonbaharda hava rüzgarlıdır.',
        exampleDe: 'Im Herbst ist es windig.'
      },
      {
        id: 'd21-snowy',
        en: 'snowy',
        tr: 'karlı',
        de: 'verschneit',
        emoji: '❄️',
        exampleEn: 'It is snowy and cold in winter!',
        exampleTr: 'Kışın hava karlı ve soğuktur!',
        exampleDe: 'Im Winter ist es verschneit und kalt!'
      },
      {
        id: 'd21-summer',
        en: 'summer',
        tr: 'yaz',
        de: 'Sommer',
        emoji: '🏖️',
        exampleEn: 'Summer is hot and sunny.',
        exampleTr: 'Yaz sıcak ve güneşlidir.',
        exampleDe: 'Der Sommer ist heiß und sonnig.'
      },
      {
        id: 'd21-winter',
        en: 'winter',
        tr: 'kış',
        de: 'Winter',
        emoji: '⛄',
        exampleEn: 'Winter is cold and snowy.',
        exampleTr: 'Kış soğuk ve karlıdır.',
        exampleDe: 'Der Winter ist kalt und verschneit.'
      }
    ],
    miniChantLines: [
      {
        en: 'Sun, rain, wind, and snow!',
        tr: 'Güneş, yağmur, rüzgar ve kar!',
        de: 'Sonne, Regen, Wind und Schnee!',
        emoji: '🌦️'
      },
      {
        en: 'It is sunny and hot in summer!',
        tr: 'Yazın hava güneşli ve sıcak!',
        de: 'Im Sommer ist es sonnig und heiß!',
        emoji: '☀️'
      },
      {
        en: 'It is snowy and cold in winter!',
        tr: 'Kışın hava karlı ve soğuk!',
        de: 'Im Winter ist es verschneit und kalt!',
        emoji: '❄️'
      },
      {
        en: 'Spring, summer, autumn, winter!',
        tr: 'İlkbahar, yaz, sonbahar, kış!',
        de: 'Frühling, Sommer, Herbst, Winter!',
        emoji: '🍂'
      }
    ],
    questions: [
      {
        id: 'd21-q1',
        type: 'situation_pick',
        isReview: false,
        promptEn: 'The sun is bright and it is hot. What is the weather?',
        promptTr: 'Güneş parlak ve hava sıcak. Hava nasıl?',
        promptDe: 'Die Sonne ist hell und es ist heiß. Wie ist das Wetter?',
        options: [
          { id: 'a', textEn: 'It is sunny.', isCorrect: true },
          { id: 'b', textEn: 'It is snowy.', isCorrect: false },
          { id: 'c', textEn: 'It is rainy.', isCorrect: false }
        ]
      },
      {
        id: 'd21-q2',
        type: 'situation_pick',
        isReview: false,
        promptEn: 'White snow is outside and it is cold! Summer, winter, or spring?',
        promptTr: 'Dışarıda beyaz kar var ve hava soğuk! Yaz, kış mı, ilkbahar mı?',
        promptDe: 'Draußen liegt weißer Schnee und es ist kalt! Sommer, Winter oder Frühling?',
        options: [
          { id: 'a', textEn: 'Summer', isCorrect: false },
          { id: 'b', textEn: 'Winter', isCorrect: true },
          { id: 'c', textEn: 'Spring', isCorrect: false }
        ]
      },
      {
        id: 'd21-q3',
        type: 'listen_pick',
        isReview: false,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'It is rainy and windy outside.',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'It is sunny and warm.', isCorrect: false },
          { id: 'b', textEn: 'It is cold in winter.', isCorrect: false },
          { id: 'c', textEn: 'It is rainy and windy outside.', isCorrect: true }
        ]
      },
      {
        id: 'd21-q4',
        type: 'complete_blank',
        isReview: false,
        promptEn: 'Spring, ___, autumn, winter!',
        promptTr: 'İlkbahar, ___, sonbahar, kış!',
        promptDe: 'Frühling, ___, Herbst, Winter!',
        options: [
          { id: 'a', textEn: 'summer', isCorrect: true },
          { id: 'b', textEn: 'cloudy', isCorrect: false },
          { id: 'c', textEn: 'sky', isCorrect: false }
        ]
      },
      {
        id: 'd21-q5',
        type: 'complete_blank',
        isReview: false,
        promptEn: 'In winter, the weather is ___!',
        promptTr: 'Kışın hava ___!',
        promptDe: 'Im Winter ist das Wetter ___!',
        options: [
          { id: 'a', textEn: 'hot', isCorrect: false },
          { id: 'b', textEn: 'cold', isCorrect: true },
          { id: 'c', textEn: 'sunny', isCorrect: false }
        ]
      },
      {
        id: 'd21-q6',
        type: 'situation_pick',
        isReview: true,
        promptEn: 'Where do you wash your hands?',
        promptTr: 'Ellerini nerede yıkarsın?',
        promptDe: 'Wo wäschst du deine Hände?',
        options: [
          { id: 'a', textEn: 'In the bedroom', isCorrect: false },
          { id: 'b', textEn: 'In the garden', isCorrect: false },
          { id: 'c', textEn: 'In the bathroom', isCorrect: true }
        ]
      },
      {
        id: 'd21-q7',
        type: 'listen_pick',
        isReview: true,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'He is my small brother.',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'He is my small brother.', isCorrect: true },
          { id: 'b', textEn: 'She is my kind mom.', isCorrect: false },
          { id: 'c', textEn: 'They are my family.', isCorrect: false }
        ]
      },
      {
        id: 'd21-q8',
        type: 'complete_blank',
        isReview: true,
        promptEn: 'The stone ___ in the water.',
        promptTr: 'Taş suda ___.',
        promptDe: 'Der Stein ___ im Wasser.',
        options: [
          { id: 'a', textEn: 'floats', isCorrect: false },
          { id: 'b', textEn: 'sinks', isCorrect: true },
          { id: 'c', textEn: 'cooks', isCorrect: false }
        ]
      }
    ],
    sentenceBuilder: [
      {
        id: 'd21-sb1',
        targetWords: ['It', 'is', 'sunny', 'today!'],
        distractorWords: ['are', 'snowy'],
        fullEn: 'It is sunny today!',
        hintTr: 'Bugün hava güneşli!',
        hintDe: 'Heute ist es sonnig!'
      },
      {
        id: 'd21-sb2',
        targetWords: ['It', 'is', 'cold', 'in', 'winter.'],
        distractorWords: ['hot', 'summer'],
        fullEn: 'It is cold in winter.',
        hintTr: 'Kışın hava soğuktur.',
        hintDe: 'Im Winter ist es kalt.'
      },
      {
        id: 'd21-sb3',
        targetWords: ['I', 'love', 'the', 'summer', 'sun!'],
        distractorWords: ['snow', 'rain'],
        fullEn: 'I love the summer sun!',
        hintTr: 'Yaz güneşini seviyorum!',
        hintDe: 'Ich liebe die Sommersonne!'
      }
    ],
    speakTargets: [
      {
        en: 'It is sunny!',
        tr: 'Hava güneşli!',
        de: 'Es ist sonnig!',
        emoji: '☀️'
      },
      {
        en: 'It is rainy!',
        tr: 'Hava yağmurlu!',
        de: 'Es ist regnerisch!',
        emoji: '🌧️'
      },
      {
        en: 'It is snowy and cold!',
        tr: 'Hava karlı ve soğuk!',
        de: 'Es ist verschneit und kalt!',
        emoji: '❄️'
      },
      {
        en: 'I love summer!',
        tr: 'Yazı seviyorum!',
        de: 'Ich liebe den Sommer!',
        emoji: '🏖️'
      }
    ]
  },

  // =========================================================================
  // DAY 22: Put On Your Clothes!
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[21],
    newWords: [
      {
        id: 'd22-shoes',
        en: 'shoes',
        tr: 'ayakkabılar',
        de: 'Schuhe',
        emoji: '👟',
        exampleEn: 'Put on your shoes!',
        exampleTr: 'Ayakkabılarını giy!',
        exampleDe: 'Zieh deine Schuhe an!'
      },
      {
        id: 'd22-jacket',
        en: 'jacket',
        tr: 'ceket / mont',
        de: 'Jacke',
        emoji: '🧥',
        exampleEn: 'Put on your warm jacket.',
        exampleTr: 'Sıcak tutan ceketini giy.',
        exampleDe: 'Zieh deine warme Jacke an.'
      },
      {
        id: 'd22-hat',
        en: 'hat',
        tr: 'şapka',
        de: 'Hut / Mütze',
        emoji: '👒',
        exampleEn: 'I am wearing a yellow hat.',
        exampleTr: 'Sarı bir şapka takıyorum.',
        exampleDe: 'Ich trage einen gelben Hut.'
      },
      {
        id: 'd22-scarf',
        en: 'scarf',
        tr: 'atkı',
        de: 'Schal',
        emoji: '🧣',
        exampleEn: 'Put on your scarf, it is cold!',
        exampleTr: 'Atkını tak, hava soğuk!',
        exampleDe: 'Zieh deinen Schal an, es ist kalt!'
      },
      {
        id: 'd22-raincoat',
        en: 'raincoat',
        tr: 'yağmurluk',
        de: 'Regenmantel',
        emoji: '🧥',
        exampleEn: 'Wear your raincoat in the rain.',
        exampleTr: 'Yağmurda yağmurluğunu giy.',
        exampleDe: 'Trage deinen Regenmantel im Regen.'
      },
      {
        id: 'd22-umbrella',
        en: 'umbrella',
        tr: 'şemsiye',
        de: 'Regenschirm',
        emoji: '☂️',
        exampleEn: 'Open your umbrella, it is rainy!',
        exampleTr: 'Şemsiyeni aç, hava yağmurlu!',
        exampleDe: 'Öffne deinen Regenschirm, es ist regnerisch!'
      }
    ],
    miniChantLines: [
      {
        en: 'Put on your shoes, your shoes!',
        tr: 'Ayakkabılarını giy, ayakkabılarını!',
        de: 'Zieh deine Schuhe an, deine Schuhe!',
        emoji: '👟'
      },
      {
        en: 'Put on your jacket, your jacket!',
        tr: 'Ceketini giy, ceketini!',
        de: 'Zieh deine Jacke an, deine Jacke!',
        emoji: '🧥'
      },
      {
        en: 'Put on your scarf and your hat!',
        tr: 'Atkını ve şapkanı tak!',
        de: 'Zieh deinen Schal und deine Mütze an!',
        emoji: '🧣'
      },
      {
        en: 'Now we are ready to go outside!',
        tr: 'Şimdi dışarı çıkmaya hazırız!',
        de: 'Jetzt sind wir bereit rauszugehen!',
        emoji: '🎉'
      }
    ],
    questions: [
      {
        id: 'd22-q1',
        type: 'situation_pick',
        isReview: false,
        promptEn: 'It is rainy outside. What do you wear?',
        promptTr: 'Dışarısı yağmurlu. Ne giyersin?',
        promptDe: 'Draußen ist es regnerisch. Was ziehst du an?',
        options: [
          { id: 'a', textEn: 'A raincoat', isCorrect: true },
          { id: 'b', textEn: 'Pajamas', isCorrect: false },
          { id: 'c', textEn: 'A bed', isCorrect: false }
        ]
      },
      {
        id: 'd22-q2',
        type: 'complete_blank',
        isReview: false,
        promptEn: '___ on your shoes!',
        promptTr: 'Ayakkabılarını ___!',
        promptDe: '___ deine Schuhe an!',
        options: [
          { id: 'a', textEn: 'Eat', isCorrect: false },
          { id: 'b', textEn: 'Put', isCorrect: true },
          { id: 'c', textEn: 'Jump', isCorrect: false }
        ]
      },
      {
        id: 'd22-q3',
        type: 'listen_pick',
        isReview: false,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'I am wearing a red jacket.',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'Put on your yellow hat.', isCorrect: false },
          { id: 'b', textEn: 'Where are my shoes?', isCorrect: false },
          { id: 'c', textEn: 'I am wearing a red jacket.', isCorrect: true }
        ]
      },
      {
        id: 'd22-q4',
        type: 'situation_pick',
        isReview: false,
        promptEn: 'It is snowy and cold! What do you put on?',
        promptTr: 'Hava karlı ve soğuk! Ne takarsın?',
        promptDe: 'Es ist verschneit und kalt! Was ziehst du an?',
        options: [
          { id: 'a', textEn: 'A scarf and coat', isCorrect: true },
          { id: 'b', textEn: 'A light shirt', isCorrect: false },
          { id: 'c', textEn: 'An apple', isCorrect: false }
        ]
      },
      {
        id: 'd22-q5',
        type: 'complete_blank',
        isReview: false,
        promptEn: 'I am wearing ___ on my toes.',
        promptTr: 'Ayak parmaklarımda ___ giyiyorum.',
        promptDe: 'Ich trage ___ an meinen Zehen.',
        options: [
          { id: 'a', textEn: 'a hat', isCorrect: false },
          { id: 'b', textEn: 'boots', isCorrect: true },
          { id: 'c', textEn: 'an umbrella', isCorrect: false }
        ]
      },
      {
        id: 'd22-q6',
        type: 'complete_blank',
        isReview: true,
        promptEn: 'In summer, the weather is ___.',
        promptTr: 'Yazın hava ___.',
        promptDe: 'Im Sommer ist das Wetter ___.',
        options: [
          { id: 'a', textEn: 'snowy', isCorrect: false },
          { id: 'b', textEn: 'cold', isCorrect: false },
          { id: 'c', textEn: 'sunny', isCorrect: true }
        ]
      },
      {
        id: 'd22-q7',
        type: 'listen_pick',
        isReview: true,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'Mom cooks in the kitchen.',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'Mom cooks in the kitchen.', isCorrect: true },
          { id: 'b', textEn: 'Dad is in the garden.', isCorrect: false },
          { id: 'c', textEn: 'I am sleeping in my bedroom.', isCorrect: false }
        ]
      },
      {
        id: 'd22-q8',
        type: 'complete_blank',
        isReview: true,
        promptEn: '___ are my grandma and grandpa.',
        promptTr: '___ benim büyükannem ve büyükbabam.',
        promptDe: '___ sind meine Oma und mein Opa.',
        options: [
          { id: 'a', textEn: 'He', isCorrect: false },
          { id: 'b', textEn: 'They', isCorrect: true },
          { id: 'c', textEn: 'She', isCorrect: false }
        ]
      }
    ],
    sentenceBuilder: [
      {
        id: 'd22-sb1',
        targetWords: ['Put', 'on', 'your', 'shoes!'],
        distractorWords: ['in', 'under'],
        fullEn: 'Put on your shoes!',
        hintTr: 'Ayakkabılarını giy!',
        hintDe: 'Zieh deine Schuhe an!'
      },
      {
        id: 'd22-sb2',
        targetWords: ['I', 'am', 'wearing', 'a', 'hat.'],
        distractorWords: ['is', 'are'],
        fullEn: 'I am wearing a hat.',
        hintTr: 'Bir şapka takıyorum.',
        hintDe: 'Ich trage einen Hut.'
      },
      {
        id: 'd22-sb3',
        targetWords: ['Wear', 'your', 'jacket', 'outside.'],
        distractorWords: ['eat', 'bed'],
        fullEn: 'Wear your jacket outside.',
        hintTr: 'Dışarıda ceketini giy.',
        hintDe: 'Trage deine Jacke draußen.'
      }
    ],
    speakTargets: [
      {
        en: 'Put on your shoes!',
        tr: 'Ayakkabılarını giy!',
        de: 'Zieh deine Schuhe an!',
        emoji: '👟'
      },
      {
        en: 'Put on your jacket!',
        tr: 'Ceketini giy!',
        de: 'Zieh deine Jacke an!',
        emoji: '🧥'
      },
      {
        en: 'I am wearing a hat.',
        tr: 'Şapka takıyorum.',
        de: 'Ich trage einen Hut.',
        emoji: '👒'
      },
      {
        en: 'Open your umbrella!',
        tr: 'Şemsiyeni aç!',
        de: 'Öffne deinen Regenschirm!',
        emoji: '☂️'
      }
    ]
  },

  // =========================================================================
  // DAY 23: Morning Routine & What Time Is It?
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[22],
    newWords: [
      {
        id: 'd23-time',
        en: 'time',
        tr: 'saat / zaman',
        de: 'Zeit / Uhrzeit',
        emoji: '⏰',
        exampleEn: 'What time is it now?',
        exampleTr: 'Şimdi saat kaç?',
        exampleDe: 'Wie spät ist es jetzt?'
      },
      {
        id: 'd23-wake',
        en: 'wake',
        tr: 'uyanmak',
        de: 'aufwachen',
        emoji: '🌅',
        exampleEn: 'I wake up at seven!',
        exampleTr: 'Saat yedide uyanırım!',
        exampleDe: 'Ich wache um sieben auf!'
      },
      {
        id: 'd23-brush',
        en: 'brush',
        tr: 'fırçalamak',
        de: 'putzen',
        emoji: '🪥',
        exampleEn: 'I brush my teeth every day.',
        exampleTr: 'Her gün dişlerimi fırçalarım.',
        exampleDe: 'Ich putze jeden Tag meine Zähne.'
      },
      {
        id: 'd23-breakfast',
        en: 'breakfast',
        tr: 'kahvaltı',
        de: 'Frühstück',
        emoji: '🥞',
        exampleEn: 'I eat breakfast in the morning.',
        exampleTr: 'Sabah kahvaltı yaparım.',
        exampleDe: 'Ich frühstücke am Morgen.'
      },
      {
        id: 'd23-school',
        en: 'school',
        tr: 'okul',
        de: 'Schule',
        emoji: '🏫',
        exampleEn: 'I go to school at eight.',
        exampleTr: 'Saat sekizde okula giderim.',
        exampleDe: 'Ich gehe um acht zur Schule.'
      },
      {
        id: 'd23-clock',
        en: 'clock',
        tr: 'saat (duvar/masa)',
        de: 'Uhr',
        emoji: '🕰️',
        exampleEn: 'Look at the clock on the wall!',
        exampleTr: 'Duvardaki saate bak!',
        exampleDe: 'Schau auf die Uhr an der Wand!'
      }
    ],
    miniChantLines: [
      {
        en: 'Look at the clock, what time is it?',
        tr: 'Saate bak, saat kaç?',
        de: 'Schau auf die Uhr, wie spät ist es?',
        emoji: '⏰'
      },
      {
        en: 'I wake up and brush my teeth!',
        tr: 'Uyanırım ve dişlerimi fırçalarım!',
        de: 'Ich wache auf und putze meine Zähne!',
        emoji: '🪥'
      },
      {
        en: 'I eat my breakfast every day!',
        tr: 'Her gün kahvaltımı yaparım!',
        de: 'Ich esse jeden Tag mein Frühstück!',
        emoji: '🥞'
      },
      {
        en: 'Next, I pack my bag for school!',
        tr: 'Sonra okul için çantamı hazırlarım!',
        de: 'Als Nächstes packe ich meine Tasche für die Schule!',
        emoji: '🏫'
      }
    ],
    questions: [
      {
        id: 'd23-q1',
        type: 'listen_pick',
        isReview: false,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'What time is it now?',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'What time is it now?', isCorrect: true },
          { id: 'b', textEn: 'I eat lunch at school.', isCorrect: false },
          { id: 'c', textEn: 'Look at the big clock.', isCorrect: false }
        ]
      },
      {
        id: 'd23-q2',
        type: 'complete_blank',
        isReview: false,
        promptEn: 'I ___ my teeth in the morning.',
        promptTr: 'Sabah dişlerimi ___.',
        promptDe: 'Am Morgen ___ ich meine Zähne.',
        options: [
          { id: 'a', textEn: 'jump', isCorrect: false },
          { id: 'b', textEn: 'brush', isCorrect: true },
          { id: 'c', textEn: 'float', isCorrect: false }
        ]
      },
      {
        id: 'd23-q3',
        type: 'situation_pick',
        isReview: false,
        promptEn: 'You eat food in the morning. What is it?',
        promptTr: 'Sabah yemek yersin. Bu nedir?',
        promptDe: 'Du isst am Morgen Essen. Was ist das?',
        options: [
          { id: 'a', textEn: 'Dinner', isCorrect: false },
          { id: 'b', textEn: 'Lunch', isCorrect: false },
          { id: 'c', textEn: 'Breakfast', isCorrect: true }
        ]
      },
      {
        id: 'd23-q4',
        type: 'complete_blank',
        isReview: false,
        promptEn: 'I ___ my bag for school.',
        promptTr: 'Okul için çantamı ___.',
        promptDe: 'Ich ___ meine Tasche für die Schule.',
        options: [
          { id: 'a', textEn: 'pack', isCorrect: true },
          { id: 'b', textEn: 'sink', isCorrect: false },
          { id: 'c', textEn: 'swim', isCorrect: false }
        ]
      },
      {
        id: 'd23-q5',
        type: 'situation_pick',
        isReview: false,
        promptEn: 'It is 8:00 in the morning. Where do you go?',
        promptTr: 'Sabah saat 8:00. Nereye gidersin?',
        promptDe: 'Es ist 8:00 Uhr morgens. Wohin gehst du?',
        options: [
          { id: 'a', textEn: 'To the kitchen', isCorrect: false },
          { id: 'b', textEn: 'To school', isCorrect: true },
          { id: 'c', textEn: 'To bed', isCorrect: false }
        ]
      },
      {
        id: 'd23-q6',
        type: 'complete_blank',
        isReview: true,
        promptEn: 'Put ___ your jacket!',
        promptTr: 'Ceketini ___!',
        promptDe: 'Zieh deine Jacke ___!',
        options: [
          { id: 'a', textEn: 'under', isCorrect: false },
          { id: 'b', textEn: 'in', isCorrect: false },
          { id: 'c', textEn: 'on', isCorrect: true }
        ]
      },
      {
        id: 'd23-q7',
        type: 'listen_pick',
        isReview: true,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'It is sunny and warm.',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'It is sunny and warm.', isCorrect: true },
          { id: 'b', textEn: 'It is snowy and cold.', isCorrect: false },
          { id: 'c', textEn: 'I love my family.', isCorrect: false }
        ]
      },
      {
        id: 'd23-q8',
        type: 'situation_pick',
        isReview: true,
        promptEn: 'Where do you cook food in the house?',
        promptTr: 'Evde nerede yemek pişirirsin?',
        promptDe: 'Wo kochst du Essen im Haus?',
        options: [
          { id: 'a', textEn: 'In the bathroom', isCorrect: false },
          { id: 'b', textEn: 'In the kitchen', isCorrect: true },
          { id: 'c', textEn: 'In the bedroom', isCorrect: false }
        ]
      }
    ],
    sentenceBuilder: [
      {
        id: 'd23-sb1',
        targetWords: ['What', 'time', 'is', 'it?'],
        distractorWords: ['are', 'where'],
        fullEn: 'What time is it?',
        hintTr: 'Saat kaç?',
        hintDe: 'Wie spät ist es?'
      },
      {
        id: 'd23-sb2',
        targetWords: ['I', 'brush', 'my', 'teeth.'],
        distractorWords: ['eat', 'clock'],
        fullEn: 'I brush my teeth.',
        hintTr: 'Dişlerimi fırçalarım.',
        hintDe: 'Ich putze meine Zähne.'
      },
      {
        id: 'd23-sb3',
        targetWords: ['I', 'go', 'to', 'school', 'every', 'day.'],
        distractorWords: ['on', 'sink'],
        fullEn: 'I go to school every day.',
        hintTr: 'Her gün okula giderim.',
        hintDe: 'Ich gehe jeden Tag zur Schule.'
      }
    ],
    speakTargets: [
      {
        en: 'What time is it?',
        tr: 'Saat kaç?',
        de: 'Wie spät ist es?',
        emoji: '⏰'
      },
      {
        en: 'I wake up!',
        tr: 'Uyanırım!',
        de: 'Ich wache auf!',
        emoji: '🌅'
      },
      {
        en: 'I brush my teeth.',
        tr: 'Dişlerimi fırçalarım.',
        de: 'Ich putze meine Zähne.',
        emoji: '🪥'
      },
      {
        en: 'I eat breakfast.',
        tr: 'Kahvaltı yaparım.',
        de: 'Ich frühstücke.',
        emoji: '🥞'
      }
    ]
  },

  // =========================================================================
  // DAY 24: Unit 4 Boss Show: Home & Time Master! (CHECKPOINT)
  // =========================================================================
  {
    ...V2_DAY_SCHEDULE[23],
    newWords: [
      {
        id: 'd24-clean',
        en: 'clean',
        tr: 'temiz / temizlemek',
        de: 'sauber / putzen',
        emoji: '✨',
        exampleEn: 'My bedroom is clean!',
        exampleTr: 'Yatak odam temiz!',
        exampleDe: 'Mein Schlafzimmer ist sauber!'
      },
      {
        id: 'd24-face',
        en: 'face',
        tr: 'yüz',
        de: 'Gesicht',
        emoji: '😊',
        exampleEn: 'I wash my face in the morning.',
        exampleTr: 'Sabah yüzümü yıkarım.',
        exampleDe: 'Ich wasche am Morgen mein Gesicht.'
      },
      {
        id: 'd24-early',
        en: 'early',
        tr: 'erken',
        de: 'früh',
        emoji: '🌅',
        exampleEn: 'I wake up early every day!',
        exampleTr: 'Her gün erken uyanırım!',
        exampleDe: 'Ich wache jeden Tag früh auf!'
      },
      {
        id: 'd24-wash',
        en: 'wash',
        tr: 'yıkamak',
        de: 'waschen',
        emoji: '🧼',
        exampleEn: 'I wash my hands and face.',
        exampleTr: 'Ellerimi ve yüzümü yıkarım.',
        exampleDe: 'Ich wasche meine Hände und mein Gesicht.'
      },
      {
        id: 'd24-home',
        en: 'home',
        tr: 'ev / yuva',
        de: 'Zuhause',
        emoji: '🏡',
        exampleEn: 'I love my happy home!',
        exampleTr: 'Mutlu evimi seviyorum!',
        exampleDe: 'Ich liebe mein glückliches Zuhause!'
      },
      {
        id: 'd24-teeth',
        en: 'teeth',
        tr: 'dişler',
        de: 'Zähne',
        emoji: '🪥',
        exampleEn: 'I brush my teeth every morning.',
        exampleTr: 'Her sabah dişlerimi fırçalarım.',
        exampleDe: 'Ich putze jeden Morgen meine Zähne.'
      }
    ],
    miniChantLines: [
      {
        en: 'Every morning I wash my face!',
        tr: 'Her sabah yüzümü yıkarım!',
        de: 'Jeden Morgen wasche ich mein Gesicht!',
        emoji: '😊'
      },
      {
        en: 'Every morning I brush my teeth!',
        tr: 'Her sabah dişlerimi fırçalarım!',
        de: 'Jeden Morgen putze ich meine Zähne!',
        emoji: '🪥'
      },
      {
        en: 'Put on my clothes, I am ready!',
        tr: 'Kıyafetlerimi giyerim, hazırım!',
        de: 'Ziehe meine Kleidung an, ich bin bereit!',
        emoji: '🧥'
      },
      {
        en: 'Early in the morning, I go to school!',
        tr: 'Sabah erken okula giderim!',
        de: 'Früh am Morgen gehe ich zur Schule!',
        emoji: '🏫'
      }
    ],
    questions: [
      {
        id: 'd24-q1',
        type: 'listen_pick',
        isReview: true,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'I wake up early and wash my face.',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'I wake up early and wash my face.', isCorrect: true },
          { id: 'b', textEn: 'Put on your shoes and hat.', isCorrect: false },
          { id: 'c', textEn: 'It is rainy in autumn.', isCorrect: false }
        ]
      },
      {
        id: 'd24-q2',
        type: 'complete_blank',
        isReview: true,
        promptEn: '___ is my dad. He is at home.',
        promptTr: '___ benim babam. O evde.',
        promptDe: '___ ist mein Papa. Er ist zu Hause.',
        options: [
          { id: 'a', textEn: 'She', isCorrect: false },
          { id: 'b', textEn: 'He', isCorrect: true },
          { id: 'c', textEn: 'They', isCorrect: false }
        ]
      },
      {
        id: 'd24-q3',
        type: 'situation_pick',
        isReview: true,
        promptEn: 'You are in the kitchen. What do you do there?',
        promptTr: 'Mutfaktasın. Orada ne yaparsın?',
        promptDe: 'Du bist in der Küche. Was machst du dort?',
        options: [
          { id: 'a', textEn: 'Jump', isCorrect: false },
          { id: 'b', textEn: 'Swim', isCorrect: false },
          { id: 'c', textEn: 'Cook', isCorrect: true }
        ]
      },
      {
        id: 'd24-q4',
        type: 'complete_blank',
        isReview: true,
        promptEn: 'It is ___ and cold in winter.',
        promptTr: 'Kışın hava ___ ve soğuktur.',
        promptDe: 'Im Winter ist es ___ und kalt.',
        options: [
          { id: 'a', textEn: 'snowy', isCorrect: true },
          { id: 'b', textEn: 'hot', isCorrect: false },
          { id: 'c', textEn: 'summer', isCorrect: false }
        ]
      },
      {
        id: 'd24-q5',
        type: 'situation_pick',
        isReview: true,
        promptEn: 'It is rainy! What do you open?',
        promptTr: 'Hava yağmurlu! Ne açarsın?',
        promptDe: 'Es ist regnerisch! Was öffnest du?',
        options: [
          { id: 'a', textEn: 'A bed', isCorrect: false },
          { id: 'b', textEn: 'An umbrella', isCorrect: true },
          { id: 'c', textEn: 'A stone', isCorrect: false }
        ]
      },
      {
        id: 'd24-q6',
        type: 'complete_blank',
        isReview: true,
        promptEn: 'I am ___ for school!',
        promptTr: 'Okul için ___!',
        promptDe: 'Ich bin ___ für die Schule!',
        options: [
          { id: 'a', textEn: 'sink', isCorrect: false },
          { id: 'b', textEn: 'clock', isCorrect: false },
          { id: 'c', textEn: 'ready', isCorrect: true }
        ]
      },
      {
        id: 'd24-q7',
        type: 'listen_pick',
        isReview: true,
        promptEn: 'Listen and pick!',
        promptTr: 'Dinle ve Leo’nun ne dediğini seç!',
        promptDe: 'Hör zu und wähle, was Leo gesagt hat!',
        audioPromptEn: 'My bedroom is clean and bright.',
        hideOptionAudio: true,
        options: [
          { id: 'a', textEn: 'My bedroom is clean and bright.', isCorrect: true },
          { id: 'b', textEn: 'I eat breakfast at eight.', isCorrect: false },
          { id: 'c', textEn: 'They are my sister and brother.', isCorrect: false }
        ]
      },
      {
        id: 'd24-q8',
        type: 'situation_pick',
        isReview: true,
        promptEn: 'Look at the clock! What do you say?',
        promptTr: 'Saate bak! Ne dersin?',
        promptDe: 'Schau auf die Uhr! Was sagst du?',
        options: [
          { id: 'a', textEn: 'Where is it?', isCorrect: false },
          { id: 'b', textEn: 'What time is it?', isCorrect: true },
          { id: 'c', textEn: 'What are they?', isCorrect: false }
        ]
      }
    ],
    sentenceBuilder: [
      {
        id: 'd24-sb1',
        targetWords: ['I', 'wash', 'my', 'face.'],
        distractorWords: ['eat', 'clock'],
        fullEn: 'I wash my face.',
        hintTr: 'Yüzümü yıkarım.',
        hintDe: 'Ich wasche mein Gesicht.'
      },
      {
        id: 'd24-sb2',
        targetWords: ['My', 'bedroom', 'is', 'clean.'],
        distractorWords: ['are', 'rainy'],
        fullEn: 'My bedroom is clean.',
        hintTr: 'Yatak odam temiz.',
        hintDe: 'Mein Schlafzimmer ist sauber.'
      },
      {
        id: 'd24-sb3',
        targetWords: ['I', 'am', 'ready', 'for', 'school!'],
        distractorWords: ['is', 'under'],
        fullEn: 'I am ready for school!',
        hintTr: 'Okul için hazırım!',
        hintDe: 'Ich bin bereit für die Schule!'
      }
    ],
    speakTargets: [
      {
        en: 'I wash my face.',
        tr: 'Yüzümü yıkarım.',
        de: 'Ich wasche mein Gesicht.',
        emoji: '😊'
      },
      {
        en: 'My room is clean!',
        tr: 'Odam temiz!',
        de: 'Mein Zimmer ist sauber!',
        emoji: '✨'
      },
      {
        en: 'I wake up early!',
        tr: 'Erken uyanırım!',
        de: 'Ich wache früh auf!',
        emoji: '🌅'
      },
      {
        en: 'I am ready for school!',
        tr: 'Okul için hazırım!',
        de: 'Ich bin bereit für die Schule!',
        emoji: '🚀'
      }
    ]
  }
];
