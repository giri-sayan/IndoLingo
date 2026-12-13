// Interactive Duolingo-style Cultural Dialogue Stories across all 9 Indian Languages

export const CULTURAL_STORIES = [
  // ================= HINDI =================
  {
    id: 'story-hindi-chai',
    langId: 'hindi',
    title: 'The Secret of Cutting Chai',
    lang: 'Hindi • Mumbai & Street Culture',
    langCode: 'hi-IN',
    imageEmoji: '☕',
    description: 'Why do friends always ask for "cutting" chai at street stalls?',
    xpReward: 20,
    characters: [
      { name: 'Ramesh', avatar: '👨' },
      { name: 'Chaiwala', avatar: '🧔' }
    ],
    lines: [
      {
        type: 'dialogue',
        speaker: 'Ramesh',
        avatar: '👨',
        text: 'भैया, दो कटिंग चाय देना!',
        roman: 'Bhaiya, do cutting chai dena!',
        english: 'Brother, please give two cutting chais!'
      },
      {
        type: 'dialogue',
        speaker: 'Chaiwala',
        avatar: '🧔',
        text: 'हाँ बाबूजी, अभी ताज़ा अदरक कूट के बनाता हूँ!',
        roman: 'Haan babuji, abhi taaza adrak koot ke banata hoon!',
        english: 'Yes sir, making it fresh right now with crushed ginger!'
      },
      {
        type: 'question',
        prompt: 'Why is it called "cutting" chai in India?',
        options: [
          { text: 'Half a glass of strong tea to sip while chatting with friends', correct: true },
          { text: 'Tea with cold ice cubes', correct: false },
          { text: 'Tea served with kitchen scissors', correct: false }
        ],
        explanation: '"Cutting" refers to half a glass—strong, spiced, and ideal for quick roadside chats!'
      },
      {
        type: 'dialogue',
        speaker: 'Ramesh',
        avatar: '👨',
        text: 'वाह! गरमा-गरम चाय की खुशबू बहुत बढ़िया है।',
        roman: 'Waah! Garma-garam chai ki khushboo bahut badhiya hai.',
        english: 'Wow! The aroma of hot spiced tea is wonderful.'
      },
      {
        type: 'dialogue',
        speaker: 'Chaiwala',
        avatar: '🧔',
        text: 'लीजिए, कड़क चाय पीजिए और दिन बनाइए!',
        roman: 'Leejiye, kadak chai peejiye aur din banaiye!',
        english: 'Here you go, drink this strong tea and enjoy your day!'
      },
      {
        type: 'question',
        prompt: 'What does "कड़क चाय" (Kadak chai) mean?',
        options: [
          { text: 'Strong and richly brewed tea', correct: true },
          { text: 'Sour tea', correct: false },
          { text: 'Watery tea without milk', correct: false }
        ],
        explanation: 'Kadak means strong, rich, and full-bodied tea!'
      }
    ],
    desiWord: 'अदरक वाली कड़क चाय (Adrak wali kadak chai)'
  },
  {
    id: 'story-hindi-bobble',
    langId: 'hindi',
    title: 'The Art of the Head Nod',
    lang: 'Hindi • Pan-Indian Expression',
    langCode: 'hi-IN',
    imageEmoji: '🙂',
    description: 'What does the famous Indian affirmative head tilt actually mean?',
    xpReward: 15,
    characters: [
      { name: 'Traveler', avatar: '🎒' },
      { name: 'Amit', avatar: '🧑' }
    ],
    lines: [
      {
        type: 'dialogue',
        speaker: 'Traveler',
        avatar: '🎒',
        text: 'माफ़ कीजिए, क्या यह बस स्टेशन जाती है?',
        roman: 'Maaf keejiye, kya yeh bus station jaati hai?',
        english: 'Excuse me, does this bus go to the station?'
      },
      {
        type: 'dialogue',
        speaker: 'Amit',
        avatar: '🧑',
        text: 'हाँ भाई, बिल्कुल यही बस है!',
        roman: 'Haan bhai, bilkul yahi bus hai!',
        english: 'Yes brother, definitely this bus!'
      },
      {
        type: 'question',
        prompt: 'What does a gentle side-to-side Indian head nod mean?',
        options: [
          { text: '"Yes", "I understand", or "All good!"', correct: true },
          { text: '"No, go away"', correct: false },
          { text: '"I am confused"', correct: false }
        ],
        explanation: 'A gentle side-to-side tilt is a warm, friendly affirmation shared across India!'
      },
      {
        type: 'dialogue',
        speaker: 'Amit',
        avatar: '🧑',
        text: 'अरे कोई बात नहीं, यात्रा शुभ हो!',
        roman: 'Arre koi baat nahi, yaatra shubh ho!',
        english: 'No problem at all, have a pleasant journey!'
      }
    ],
    desiWord: 'कोई बात नहीं (Koi baat nahi - No worries)'
  },

  // ================= TAMIL =================
  {
    id: 'story-tamil-coffee',
    langId: 'tamil',
    title: 'South Indian Filter Kaapi',
    lang: 'Tamil • Chennai Heritage',
    langCode: 'ta-IN',
    imageEmoji: '☕',
    description: 'The science of the brass dabara and frothy "meter coffee" pour.',
    xpReward: 20,
    characters: [
      { name: 'Priya', avatar: '👩' },
      { name: 'Coffee Master', avatar: '👨‍🍳' }
    ],
    lines: [
      {
        type: 'dialogue',
        speaker: 'Priya',
        avatar: '👩',
        text: 'அண்ணா, ஒரு ஸ்ட்ராங் பில்டர் காபி கொடுங்க!',
        roman: 'Anna, oru strong filter kaapi kodunga!',
        english: 'Brother, please give one strong filter coffee!'
      },
      {
        type: 'dialogue',
        speaker: 'Coffee Master',
        avatar: '👨‍🍳',
        text: 'டபரா செட்டில் சூடா, நுரை ததும்ப தரேன் அம்மா!',
        roman: 'Dabara set-la soodaa, nurai thadhumba tharen amma!',
        english: 'Serving it piping hot with thick foam in a dabara set!'
      },
      {
        type: 'question',
        prompt: 'Why is South Indian filter coffee called "Meter Coffee"?',
        options: [
          { text: 'It is aerated by pouring between cup and dabara from an arm\'s length', correct: true },
          { text: 'It is sold by the meter', correct: false },
          { text: 'It takes a meter of rope to brew', correct: false }
        ],
        explanation: 'Masters stretch their pour across a meter to cool and aerate rich frothy crema naturally!'
      },
      {
        type: 'dialogue',
        speaker: 'Priya',
        avatar: '👩',
        text: 'காபி வாசனை அருமையா இருக்கு! நன்றி அண்ணா.',
        roman: 'Kaapi vaasanai arumaiyaa irukku! Nandri anna.',
        english: 'The coffee aroma is amazing! Thank you brother.'
      }
    ],
    desiWord: 'பில்டர் காபி (Filter Kaapi)'
  },
  {
    id: 'story-tamil-goodbye',
    langId: 'tamil',
    title: 'Why Tamilians Never Say Goodbye',
    lang: 'Tamil • Etiquette & Family',
    langCode: 'ta-IN',
    imageEmoji: '🙏',
    description: 'The heartfelt cultural reason behind "Poi Varugiren".',
    xpReward: 15,
    characters: [
      { name: 'Kavitha', avatar: '👧' },
      { name: 'Paati', avatar: '👵' }
    ],
    lines: [
      {
        type: 'dialogue',
        speaker: 'Kavitha',
        avatar: '👧',
        text: 'பாட்டி, நான் கிளம்புறேன்... போய் வருகிறேன்!',
        roman: 'Paati, naan kelamburen... Poi varugiren!',
        english: 'Grandma, I am heading out... I will go and return!'
      },
      {
        type: 'dialogue',
        speaker: 'Paati',
        avatar: '👵',
        text: 'நல்லபடியா போய் வா கண்ணா, பத்திரமா போ!',
        roman: 'Nallabadiya poi vaa kanna, pathiramaa po!',
        english: 'Go and return safely dear, take care!'
      },
      {
        type: 'question',
        prompt: 'Why do Tamilians say "போய் வருகிறேன்" (Poi varugiren)?',
        options: [
          { text: 'Saying a final "goodbye" feels unlucky; it promises an affectionate return', correct: true },
          { text: 'It means they forgot their keys', correct: false },
          { text: 'It means good morning', correct: false }
        ],
        explanation: '"Poi Varugiren" literally means "I go, only to return", turning departures into promises of reunion!'
      }
    ],
    desiWord: 'போய் வருகிறேன் (Poi varugiren - I will return)'
  },

  // ================= TELUGU =================
  {
    id: 'story-telugu-charminar',
    langId: 'telugu',
    title: 'Irani Chai Near Charminar',
    lang: 'Telugu • Hyderabad Old City',
    langCode: 'te-IN',
    imageEmoji: '🕌',
    description: 'Order silky Irani chai and crispy Osmania biscuits with locals.',
    xpReward: 20,
    characters: [
      { name: 'Karthik', avatar: '🧑' },
      { name: 'Cafe Uncle', avatar: '🧔' }
    ],
    lines: [
      {
        type: 'dialogue',
        speaker: 'Karthik',
        avatar: '🧑',
        text: 'అన్నా, రెండు కప్పుల ఇరానీ చాయ్ ఇవ్వండి!',
        roman: 'Anna, rendu kappula Irani chai ivvandi!',
        english: 'Brother, please give two cups of Irani chai!'
      },
      {
        type: 'dialogue',
        speaker: 'Cafe Uncle',
        avatar: '🧔',
        text: 'తప్పకుండా! వేడి వేడి ఉస్మానియా బిస్కెట్లు కూడా వేయమంటారా?',
        roman: 'Thappakunda! Vedi vedi Osmania biscuitlu kooda veyamantara?',
        english: 'Of course! Would you like piping hot Osmania biscuits with it too?'
      },
      {
        type: 'question',
        prompt: 'What does "వేడి వేడి" (Vedi vedi) mean in Telugu?',
        options: [
          { text: 'Piping hot / freshly warmed', correct: true },
          { text: 'Ice cold', correct: false },
          { text: 'Very spicy', correct: false }
        ],
        explanation: 'Repeating "వేడి" (Vedi = hot) emphasizes something served fresh and steaming hot!'
      },
      {
        type: 'dialogue',
        speaker: 'Karthik',
        avatar: '🧑',
        text: 'అవును అన్నా! చాయ్ చాలా రుచిగా ఉంది, ధన్యవాదాలు.',
        roman: 'Avunu anna! Chai chaala ruchiga undi, dhanyavaadaalu.',
        english: 'Yes brother! The chai is very tasty, thank you.'
      }
    ],
    desiWord: 'చాలా రుచిగా ఉంది! (Chaala ruchiga undi - Very delicious!)'
  },
  {
    id: 'story-telugu-ugadi',
    langId: 'telugu',
    title: 'Ugadi: Six Tastes of Life',
    lang: 'Telugu • Festival Tradition',
    langCode: 'te-IN',
    imageEmoji: '🥭',
    description: 'Discover why Ugadi Pachadi blends sweet, sour, bitter, and spicy flavors.',
    xpReward: 15,
    characters: [
      { name: 'Amma', avatar: '👩' },
      { name: 'Ravi', avatar: '👦' }
    ],
    lines: [
      {
        type: 'dialogue',
        speaker: 'Amma',
        avatar: '👩',
        text: 'రవి, ఉగాది శుభాకాంక్షలు! ముందు ఉగాది పచ్చడి తీసుకో.',
        roman: 'Ravi, Ugadi shubhakankshalu! Mundu Ugadi pachadi teesuko.',
        english: 'Ravi, Happy Ugadi! Take some Ugadi pachadi first.'
      },
      {
        type: 'dialogue',
        speaker: 'Ravi',
        avatar: '👦',
        text: 'అమ్మా, ఇందులో తీపి, పులుపు, కారం అన్నీ ఉన్నాయా?',
        roman: 'Amma, indulo theepi, pulupu, kaaram annee unnaya?',
        english: 'Mom, does this have sweet, sour, and spice all together?'
      },
      {
        type: 'question',
        prompt: 'What do the 6 tastes (షడ్రుచులు) in Ugadi Pachadi symbolize?',
        options: [
          { text: 'Life brings joy, sorrow, surprise, and calm—embrace them all', correct: true },
          { text: 'Only sweet foods may be eaten on New Year', correct: false },
          { text: 'It is a soup recipe from winter', correct: false }
        ],
        explanation: 'Shadruchulu mixes jaggery, raw mango, neem flower, and chili to remind us life mixes all emotions!'
      }
    ],
    desiWord: 'ఉగాది శుభాకాంక్షలు (Ugadi Shubhakankshalu - Happy New Year)'
  },

  // ================= BENGALI =================
  {
    id: 'story-bengali-mishti',
    langId: 'bengali',
    title: 'Adda & Hot Rosogolla in Kolkata',
    lang: 'Bengali • City of Joy',
    langCode: 'bn-IN',
    imageEmoji: '🍯',
    description: 'Join an evening adda on College Street with steaming earthen-cup cha.',
    xpReward: 20,
    characters: [
      { name: 'Ananya', avatar: '👩' },
      { name: 'Dada', avatar: '🧔' }
    ],
    lines: [
      {
        type: 'dialogue',
        speaker: 'Ananya',
        avatar: '👩',
        text: 'দাদা, গরম রসগোল্লা হবে? আর দুটো মাটির ভাঁড়ে চা দিন!',
        roman: 'Dada, gorom rosogolla hobe? Aar duto maatir bhaare cha din!',
        english: 'Brother, do you have warm rosogolla? And give two earthen cups of tea!'
      },
      {
        type: 'dialogue',
        speaker: 'Dada',
        avatar: '🧔',
        text: 'একদম টাটকা দিদি! বসুন, বন্ধুদের সাথে আড্ডা জমে যাক!',
        roman: 'Ekdom taatka didi! Boshun, bondhuder shathe adda jome jaak!',
        english: 'Completely fresh sister! Sit down, let the conversation with friends sparkle!'
      },
      {
        type: 'question',
        prompt: 'What is a quintessential Bengali "আড্ডা" (Adda)?',
        options: [
          { text: 'Lively, unhurried intellectual & friendly conversation over tea', correct: true },
          { text: 'A quiet library where nobody speaks', correct: false },
          { text: 'A train ticket counter', correct: false }
        ],
        explanation: 'Adda is the cherished Bengali culture of spirited, friendly conversations about books, cinema, food, and life!'
      },
      {
        type: 'dialogue',
        speaker: 'Ananya',
        avatar: '👩',
        text: 'দারুণ! কলকাতার সন্ধ্যা সত্যিই অসাধারণ।',
        roman: 'Darun! Kolkatar shondhya shotyi oshadharon.',
        english: 'Awesome! Kolkata evenings are truly extraordinary.'
      }
    ],
    desiWord: 'দারুণ! (Darun - Awesome / Superb)'
  },
  {
    id: 'story-bengali-pujo',
    langId: 'bengali',
    title: 'Subho Bijoya & Pandal Hopping',
    lang: 'Bengali • Cultural Greeting',
    langCode: 'bn-IN',
    imageEmoji: '🪔',
    description: 'Greet neighbors warmly during Bengal’s grandest autumn festival.',
    xpReward: 15,
    characters: [
      { name: 'Sourav', avatar: '🧑' },
      { name: 'Mashima', avatar: '👵' }
    ],
    lines: [
      {
        type: 'dialogue',
        speaker: 'Sourav',
        avatar: '🧑',
        text: 'নমস্কার মাসিমা, শুভ বিজয়া! প্রণাম নেবেন।',
        roman: 'Nomoshkar mashima, shubho bijoya! Pronam neben.',
        english: 'Greetings auntie, Happy Bijoya! Please accept my respects.'
      },
      {
        type: 'dialogue',
        speaker: 'Mashima',
        avatar: '👵',
        text: 'শুভ বিজয়া বাবা! এসো, মিষ্টি মুখ করো!',
        roman: 'Shubho bijoya baba! Esho, mishti mukh koro!',
        english: 'Happy Bijoya dear! Come, have some sweets!'
      },
      {
        type: 'question',
        prompt: 'What does "মিষ্টি মুখ করো" (Mishti mukh koro) mean?',
        options: [
          { text: 'Sweeten your mouth / have sweets to celebrate good news', correct: true },
          { text: 'Wash your hands after dinner', correct: false },
          { text: 'Go outside quickly', correct: false }
        ],
        explanation: 'In Bengal, any happy festival or milestone begins by offering sweets to guests ("mishti mukh")!'
      }
    ],
    desiWord: 'মিষ্টি মুখ (Mishti mukh - Celebratory sweets)'
  },

  // ================= KANNADA =================
  {
    id: 'story-kannada-darshini',
    langId: 'kannada',
    title: 'Morning Dose at a Bengaluru Darshini',
    lang: 'Kannada • Garden City',
    langCode: 'kn-IN',
    imageEmoji: '🥞',
    description: 'Master fast breakfast ordering at a classic standing coffee corner.',
    xpReward: 20,
    characters: [
      { name: 'Deepa', avatar: '👩' },
      { name: 'Master', avatar: '👨‍🍳' }
    ],
    lines: [
      {
        type: 'dialogue',
        speaker: 'Deepa',
        avatar: '👩',
        text: 'ನಮಸ್ಕಾರ ಅಣ್ಣ! ಒಂದು ಮಸಾಲೆ ದೋಸೆ ಮತ್ತೆ ಬಿಸಿ ಬಿಸಿ ಬೇಳೆ ಬಾತ್ ಕೊಡಿ.',
        roman: 'Namaskara anna! Ondu masala dose matthe bisi bisi bele bath kodi.',
        english: 'Hello brother! Please give one masala dosa and piping hot bisibele bath.'
      },
      {
        type: 'dialogue',
        speaker: 'Master',
        avatar: '👨‍🍳',
        text: 'ಆಯ್ತು ಮೇಡಂ! ಜೊತೆಗೆ ಒಂದು ಸ್ಟ್ರಾಂಗ್ ಕಾಫಿ ಕೊಡಲಾ?',
        roman: 'Aaythu madam! Jothege ondu strong coffee kodalaa?',
        english: 'Done madam! Shall I give one strong coffee along with it?'
      },
      {
        type: 'question',
        prompt: 'What does the handy Kannada phrase "ಆಯ್ತು" (Aaythu) mean here?',
        options: [
          { text: '"Okay / Done / It\'s ready!"', correct: true },
          { text: '"No thank you"', correct: false },
          { text: '"Where is the exit?"', correct: false }
        ],
        explanation: '"Aaythu" (ಆಯ್ತು) is the everyday Bengaluru phrase meaning "Done, okay, got it!"'
      },
      {
        type: 'dialogue',
        speaker: 'Deepa',
        avatar: '👩',
        text: 'ಹೌದು ಅಣ್ಣ, ಬೆಂಗಳೂರು ಬೆಳಗ್ಗೆ ಕಾಫಿ ಇಲ್ಲದೆ ಶುರು ಆಗಲ್ಲ!',
        roman: 'Haudu anna, Bengaluru belagge coffee illade shuru aagalla!',
        english: 'Yes brother, Bengaluru mornings don\'t start without coffee!'
      }
    ],
    desiWord: 'ಆಯ್ತು / ಬಿಸಿ ಬಿಸಿ (Aaythu - Okay! / Bisi bisi - Pipingly hot)'
  },
  {
    id: 'story-kannada-lalbagh',
    langId: 'kannada',
    title: 'Evening Walk at Lalbagh',
    lang: 'Kannada • Everyday Polite Talk',
    langCode: 'kn-IN',
    imageEmoji: '🌺',
    description: 'Practice warm greetings with locals in Bengaluru.',
    xpReward: 15,
    characters: [
      { name: 'Rohan', avatar: '🧑' },
      { name: 'Kiran', avatar: '🧔' }
    ],
    lines: [
      {
        type: 'dialogue',
        speaker: 'Rohan',
        avatar: '🧑',
        text: 'ನೀವು ಹೇಗಿದ್ದೀರಿ ಕಿರಣ್? ತುಂಬಾ ದಿನ ಆದ್ಮೇಲೆ ಸಿಕ್ಕಿದ್ರಿ!',
        roman: 'Neevu hegiddiri Kiran? Tumba dina aadmele sikkidri!',
        english: 'How are you Kiran? Met you after so many days!'
      },
      {
        type: 'dialogue',
        speaker: 'Kiran',
        avatar: '🧔',
        text: 'ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ, ಧನ್ಯವಾದಗಳು! ಕನ್ನಡ ಚೆನ್ನಾಗಿ ಮಾತಾಡ್ತಿದ್ದೀರಾ!',
        roman: 'Naanu chennagiddene, dhanyavadagalu! Kannada chennagi maataadtiddira!',
        english: 'I am doing well, thank you! You are speaking Kannada nicely!'
      },
      {
        type: 'question',
        prompt: 'What does "ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ" (Naanu chennagiddene) mean?',
        options: [
          { text: 'I am doing well / I am fine', correct: true },
          { text: 'I lost my umbrella', correct: false },
          { text: 'Good night everyone', correct: false }
        ],
        explanation: '"Chennagiddene" comes from "chennagi" (well/good) + "iddene" (I am).'
      }
    ],
    desiWord: 'ಚೆನ್ನಾಗಿದ್ದೇನೆ (Chennagiddene - I am good)'
  },

  // ================= MALAYALAM =================
  {
    id: 'story-malayalam-backwaters',
    langId: 'malayalam',
    title: 'Houseboat Tea in Alleppey',
    lang: 'Malayalam • Kerala Backwaters',
    langCode: 'ml-IN',
    imageEmoji: '🛶',
    description: 'Chat with a boat captain over pazham pori and hot tea.',
    xpReward: 20,
    characters: [
      { name: 'Meera', avatar: '👩' },
      { name: 'Chettan', avatar: '🧔' }
    ],
    lines: [
      {
        type: 'dialogue',
        speaker: 'Chettan',
        avatar: '🧔',
        text: 'നമസ്കാരം! എനിക്ക് ഇത്തിരി ചൂട് ചായയും പഴംപൊരിയും തരട്ടേ?',
        roman: 'Namaskaram! Enikku itthiri choodu chaayayum pazhamporiyum tharatte?',
        english: 'Greetings! Shall I serve you hot tea and crispy banana fritters?'
      },
      {
        type: 'dialogue',
        speaker: 'Meera',
        avatar: '👩',
        text: 'അതെ ചേട്ടാ! ആലപ്പുഴയിലെ കാറ്റ് വളരെ സുഖകരമാണ്.',
        roman: 'Athe chettaa! Alappuzhayile kaattu valare sukhakaramaanu.',
        english: 'Yes brother! The breeze in Alleppey is so peaceful and lovely.'
      },
      {
        type: 'question',
        prompt: 'What is the respectful, affectionate Malayalam word for an older brother?',
        options: [
          { text: 'ചേട്ടാ (Chettaa)', correct: true },
          { text: 'വെള്ളം (Vellam)', correct: false },
          { text: 'മഴ (Mazha)', correct: false }
        ],
        explanation: '"Chettan / Chettaa" (elder brother) is used warmly across Kerala with drivers, boatmen, and shopkeepers!'
      },
      {
        type: 'dialogue',
        speaker: 'Chettan',
        avatar: '🧔',
        text: 'സന്തോഷം! യാത്ര ആസ്വദിക്കൂ!',
        roman: 'Santhosham! Yaatra aaswadikkoo!',
        english: 'Happy to hear! Enjoy the boat ride!'
      }
    ],
    desiWord: 'വളരെ നന്ദി ചേട്ടാ (Valare nandi chettaa - Thanks a lot brother)'
  },
  {
    id: 'story-malayalam-sadya',
    langId: 'malayalam',
    title: 'Onam Sadya & Payasam',
    lang: 'Malayalam • Festival Dining',
    langCode: 'ml-IN',
    imageEmoji: '🌴',
    description: 'Enjoy a grand Kerala feast of aviyal, sambar, and sweet payasam.',
    xpReward: 15,
    characters: [
      { name: 'Amma', avatar: '👩' },
      { name: 'Arjun', avatar: '🧑' }
    ],
    lines: [
      {
        type: 'dialogue',
        speaker: 'Amma',
        avatar: '👩',
        text: 'അർജുൻ, വാഴയിലയിൽ സദ്യ വിളമ്പിയിട്ടുണ്ട്! വേഗം വരൂ.',
        roman: 'Arjun, vaazhayilayil sadya vilambiyittundu! Vegam varoo.',
        english: 'Arjun, the Sadya feast is served on the banana leaf! Come quickly.'
      },
      {
        type: 'dialogue',
        speaker: 'Arjun',
        avatar: '🧑',
        text: 'അമ്മേ, അടപ്രഥമൻ പായസം ഗംഭീരമായിട്ടുണ്ട്!',
        roman: 'Amme, adapradhaman payasam gambheeramaayittundu!',
        english: 'Mom, the adapradhaman payasam is magnificent!'
      },
      {
        type: 'question',
        prompt: 'What does "ഗംഭീരം" (Gambheeram) express after tasting food?',
        options: [
          { text: '"Grand / Super / Amazing!"', correct: true },
          { text: '"Too salty"', correct: false },
          { text: '"Bring cold water"', correct: false }
        ],
        explanation: '"Gambheeram" is an enthusiastic Malayalam compliment for anything awesome or memorable!'
      }
    ],
    desiWord: 'സദ്യ ഗംഭീരം! (Sadya gambheeram - Magnificent feast!)'
  },

  // ================= MARATHI =================
  {
    id: 'story-marathi-vadapav',
    langId: 'marathi',
    title: 'Mumbai Rush & Vada Pav',
    lang: 'Marathi • Mumbai Street Pride',
    langCode: 'mr-IN',
    imageEmoji: '🥙',
    description: 'Grab hot vada pav and spicy red chutney before catching the local.',
    xpReward: 20,
    characters: [
      { name: 'Sneha', avatar: '👩' },
      { name: 'Kaka', avatar: '🧔' }
    ],
    lines: [
      {
        type: 'dialogue',
        speaker: 'Sneha',
        avatar: '👩',
        text: 'काका, दोन गरमागरम वडापाव द्या, आणि हिरवी मिरची पण ठेवा!',
        roman: 'Kaka, don garmagaram vada pav dya, aani hirvi mirchi pan theva!',
        english: 'Uncle, give two piping hot vada pavs, and keep green chilies too!'
      },
      {
        type: 'dialogue',
        speaker: 'Kaka',
        avatar: '🧔',
        text: 'हो बाई, लसूण चटणी लावून झणझणीत देतो!',
        roman: 'Ho baai, lasun chutney laavun jhanjhanit deto!',
        english: 'Sure ma\'am, giving it spicy and fiery with garlic chutney!'
      },
      {
        type: 'question',
        prompt: 'What does "झणझणीत" (Jhanjhanit) mean for Marathi food?',
        options: [
          { text: 'Boldly spicy and zesty', correct: true },
          { text: 'Bland without spices', correct: false },
          { text: 'Sweet dessert', correct: false }
        ],
        explanation: '"Jhanjhanit" describes irresistibly zesty, spicy Maharashtrian flavors like Kolhapuri misal or garlic chutney!'
      },
      {
        type: 'dialogue',
        speaker: 'Sneha',
        avatar: '👩',
        text: 'खूप चवदार! आता माझी लोकल पकडते, धन्यवाद काका!',
        roman: 'Khoop chavdaar! Aata maajhi local pakadte, dhanyavaad kaka!',
        english: 'So delicious! Now catching my local train, thank you uncle!'
      }
    ],
    desiWord: 'झणझणीत वडापाव (Jhanjhanit Vada Pav - Zesty & Spicy!)'
  },
  {
    id: 'story-marathi-pune',
    langId: 'marathi',
    title: 'Polite Puneri Conversations',
    lang: 'Marathi • Pune Hospitality',
    langCode: 'mr-IN',
    imageEmoji: '🚲',
    description: 'Greet neighbors warmly and learn polite Marathi respect.',
    xpReward: 15,
    characters: [
      { name: 'Aarti', avatar: '👧' },
      { name: 'Vikram', avatar: '🧑' }
    ],
    lines: [
      {
        type: 'dialogue',
        speaker: 'Vikram',
        avatar: '🧑',
        text: 'नमस्कार आरती ताई! तुम्ही कशा आहात?',
        roman: 'Namaskar Aarti tai! Tumhi kashaa aahat?',
        english: 'Hello Aarti sister! How are you?'
      },
      {
        type: 'dialogue',
        speaker: 'Aarti',
        avatar: '👧',
        text: 'मी मजेत आहे! तुम्हाला भेटून खूप आनंद झाला.',
        roman: 'Mee majet aahe! Tumhala bhetun khoop aanand jhaala.',
        english: 'I am doing great! Very happy to meet you.'
      },
      {
        type: 'question',
        prompt: 'What does "मी मजेत आहे" (Mee majet aahe) mean?',
        options: [
          { text: 'I am doing great / I am happy and well', correct: true },
          { text: 'I am late for work', correct: false },
          { text: 'Please open the window', correct: false }
        ],
        explanation: '"Majet aahe" means "doing great / cheerful" — very common across Maharashtra!'
      }
    ],
    desiWord: 'तुम्हाला भेटून आनंद झाला (Pleased to meet you)'
  },

  // ================= PUNJABI =================
  {
    id: 'story-punjabi-amritsar',
    langId: 'punjabi',
    title: 'Amritsari Kulcha & Sweet Lassi',
    lang: 'Punjabi • Hearty Hospitality',
    langCode: 'pa-IN',
    imageEmoji: '🧈',
    description: 'Experience Punjab’s generous dhaba culture with overflowing lassi.',
    xpReward: 20,
    characters: [
      { name: 'Gurpreet', avatar: '🧑' },
      { name: 'Veer Ji', avatar: '🧔' }
    ],
    lines: [
      {
        type: 'dialogue',
        speaker: 'Gurpreet',
        avatar: '🧑',
        text: 'ਸਤਿ ਸ਼੍ਰੀ ਅਕਾਲ ਵੀਰ ਜੀ! ਦੋ ਅੰਮ੍ਰਿਤਸਰੀ ਕੁਲਚੇ ਅਤੇ ਮਿੱਠੀ ਲੱਸੀ ਦਿਓ ਜੀ।',
        roman: 'Sat Sri Akal veer ji! Do Amritsari kulche ate mitthi lassi dio ji.',
        english: 'Sat Sri Akal brother! Please give two Amritsari kulchas and sweet lassi.'
      },
      {
        type: 'dialogue',
        speaker: 'Veer Ji',
        avatar: '🧔',
        text: 'ਜੀ ਆਇਆਂ ਨੂੰ! ਉੱਪਰ ਦੇਸੀ ਮੱਖਣ ਪਾ ਕੇ ਲਿਆਉਂਦਾ ਹਾਂ!',
        roman: 'Ji aayan nu! Uppar desi makkhan paa ke liaunda haan!',
        english: 'Welcome warmly! Bringing it right out topped with fresh butter!'
      },
      {
        type: 'question',
        prompt: 'What does the Punjabi phrase "ਜੀ ਆਇਆਂ ਨੂੰ" (Ji aayan nu) mean?',
        options: [
          { text: 'A heartfelt "You are most welcome!"', correct: true },
          { text: 'The shop is closed', correct: false },
          { text: 'No butter please', correct: false }
        ],
        explanation: '"Ji aayan nu" is one of Punjab\'s warmest greetings to honor guests arriving at a home or eatery!'
      },
      {
        type: 'dialogue',
        speaker: 'Gurpreet',
        avatar: '🧑',
        text: 'ਬਹੁਤ ਸਵਾਦ ਹੈ ਵੀਰ ਜੀ, ਮਜ਼ਾ ਆ ਗਿਆ!',
        roman: 'Bahut swaad hai veer ji, mazaa aa gaya!',
        english: 'It is so delicious brother, loved every bite!'
      }
    ],
    desiWord: 'ਜੀ ਆਇਆਂ ਨੂੰ (Ji aayan nu - Warmest welcome)'
  },
  {
    id: 'story-punjabi-chakde',
    langId: 'punjabi',
    title: 'Lohri Bonfire & Bhangra Spirit',
    lang: 'Punjabi • Joy & Celebration',
    langCode: 'pa-IN',
    imageEmoji: '🔥',
    description: 'Celebrate winter harvest night with peanuts, revdi, and cheer.',
    xpReward: 15,
    characters: [
      { name: 'Simran', avatar: '👩' },
      { name: 'Harpreet', avatar: '👨' }
    ],
    lines: [
      {
        type: 'dialogue',
        speaker: 'Simran',
        avatar: '👩',
        text: 'ਲੋਹੜੀ ਦੀਆਂ ਲੱਖ-ਲੱਖ ਵਧਾਈਆਂ! ਅੱਜ ਭੰਗੜਾ ਪਾਉਣਾ ਹੈ!',
        roman: 'Lohri diyan lakh-lakh vadhaaiyan! Aaj bhangra paauna hai!',
        english: 'A hundred thousand Lohri congratulations! Today we dance Bhangra!'
      },
      {
        type: 'dialogue',
        speaker: 'Harpreet',
        avatar: '👨',
        text: 'ਬਿਲਕੁਲ! ਚੱਕ ਦੇ ਫੱਟੇ! ਮੂੰਗਫਲੀ ਤੇ ਰੇਵੜੀ ਵੰਡੋ!',
        roman: 'Bilkul! Chak de phatte! Moongfali te revdi vando!',
        english: 'Absolutely! Let\'s rock it! Share the roasted peanuts and sesame sweets!'
      },
      {
        type: 'question',
        prompt: 'What does "ਲੱਖ-ਲੱਖ ਵਧਾਈਆਂ" mean when congratulating someone?',
        options: [
          { text: 'A hundred thousand / heartfelt congratulations!', correct: true },
          { text: 'Time to go to sleep', correct: false },
          { text: 'Pass me the salt', correct: false }
        ],
        explanation: 'Saying "Lakh-lakh vadhaaiyan" shares overflowing joy for festivals, weddings, or big wins!'
      }
    ],
    desiWord: 'ਵਧਾਈਆਂ! (Vadhaaiyan - Heartfelt Congratulations!)'
  },

  // ================= GUJARATI =================
  {
    id: 'story-gujarati-fafda',
    langId: 'gujarati',
    title: 'Sunday Morning Fafda-Jalebi',
    lang: 'Gujarati • Ahmedabad Tradition',
    langCode: 'gu-IN',
    imageEmoji: '🥨',
    description: 'Join Ahmedabad’s beloved sweet-and-savory Sunday breakfast ritual.',
    xpReward: 20,
    characters: [
      { name: 'Jignesh', avatar: '👨' },
      { name: 'Kaka', avatar: '👨‍🍳' }
    ],
    lines: [
      {
        type: 'dialogue',
        speaker: 'Jignesh',
        avatar: '👨',
        text: 'જય શ્રી કૃષ્ણ કાકા! ગરમાગરમ ફાફડા અને જલેબી આપો ને.',
        roman: 'Jai Shri Krishna kaka! Garmagaram fafda ane jalebi aapo ne.',
        english: 'Jai Shri Krishna uncle! Please give hot fafda and crispy jalebi.'
      },
      {
        type: 'dialogue',
        speaker: 'Kaka',
        avatar: '👨‍🍳',
        text: 'આવી ગયું ભાઈ! પપૈયાનો સંભારો અને લીલા મરચાં પણ મૂક્યા છે.',
        roman: 'Aavi gayu bhai! Papaiya no sambharo ane leela marcha pan mukya chhe.',
        english: 'Coming right up brother! Added tangy papaya sambharo and green chilies too.'
      },
      {
        type: 'question',
        prompt: 'Why is Gujarati "સંભારો" served with fafda on Sundays?',
        options: [
          { text: 'Warm spiced shredded papaya balances crispy gram-flour fafda & sweet jalebi', correct: true },
          { text: 'It is a cup of black coffee', correct: false },
          { text: 'It is eaten only at midnight', correct: false }
        ],
        explanation: 'Across Gujarat, crispy fafda, tangy papaya sambharo, and hot sweet jalebi make the ultimate Sunday feast!'
      },
      {
        type: 'dialogue',
        speaker: 'Jignesh',
        avatar: '👨',
        text: 'વાહ! જલસો પડી ગયો કાકા! ખૂબ ખૂબ આભાર.',
        roman: 'Waah! Jalso padi gayo kaka! Khoob khoob aabhar.',
        english: 'Wow! Total bliss uncle! Thank you very much.'
      }
    ],
    desiWord: 'જલસો પડી ગયો! (Jalso padi gayo - Pure fun & bliss!)'
  },
  {
    id: 'story-gujarati-majama',
    langId: 'gujarati',
    title: 'Kem Chho & Navratri Spirit',
    lang: 'Gujarati • Cheerful Greetings',
    langCode: 'gu-IN',
    imageEmoji: '🪘',
    description: 'Use Gujarat’s iconic cheerful phrase in festival season.',
    xpReward: 15,
    characters: [
      { name: 'Hetvi', avatar: '👩' },
      { name: 'Meet', avatar: '🧑' }
    ],
    lines: [
      {
        type: 'dialogue',
        speaker: 'Hetvi',
        avatar: '👩',
        text: 'કેમ છો મીતભાઈ? આજે ગરબા રમવા આવવાના છો ને?',
        roman: 'Kem chho Meetbhai? Aaje garba ramva aavvana chho ne?',
        english: 'How are you Meet brother? You are coming to dance Garba today, right?'
      },
      {
        type: 'dialogue',
        speaker: 'Meet',
        avatar: '🧑',
        text: 'હું એકદમ મજામાં છું! આખો પરિવાર સાથે આવીશું!',
        roman: 'Hoon ekdam majama chhoon! Aakho parivaar saathhe aavishu!',
        english: 'I am completely fine! The whole family will come together!'
      },
      {
        type: 'question',
        prompt: 'How do you happily reply when asked "કેમ છો?" (Kem chho)?',
        options: [
          { text: 'મજામાં છું! (Majama chhoon - I\'m doing great!)', correct: true },
          { text: 'ચાલશે નહીં (Won\'t work)', correct: false },
          { text: 'દૂધ આપો (Give milk)', correct: false }
        ],
        explanation: '"Majama!" ("Doing joyfully well!") is one of the warmest, happiest greetings in Gujarati.'
      }
    ],
    desiWord: 'કેમ છો? — મજામાં! (Kem chho? Majama!)'
  }
];
