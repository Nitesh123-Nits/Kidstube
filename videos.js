/*
 * Nanhi Seekh — curated video catalog (the ONLY videos the app can ever play).
 *
 * Every entry is a hand-picked YouTube video ID from a children's learning channel.
 * There is no YouTube search anywhere in the app: if an ID is not in this file
 * (or added by a parent from the PIN-locked Parent Zone), it cannot be played.
 *
 * Fields
 *   id    YouTube video id
 *   t     title shown to the child
 *   c     category id (see CATEGORIES)
 *   l     language: 'en' | 'hi' | 'both'
 *   lv    level: 'little' (Nursery–KG) | 'big' (Class 1–5) | 'all'
 *   by    channel (optional)
 */

const CATEGORIES = [
  { id: 'abc',      en: 'ABC & Phonics',     hi: 'एबीसी',          emoji: '🔤', color: '#E4572E' },
  { id: 'varna',    en: 'Hindi Varnamala',   hi: 'वर्णमाला',        emoji: 'अ',  color: '#F3A712' },
  { id: 'rhymes',   en: 'English Rhymes',    hi: 'इंग्लिश राइम्स',   emoji: '🎵', color: '#29A19C' },
  { id: 'balgeet',  en: 'Hindi Balgeet',     hi: 'बालगीत',          emoji: '🪕', color: '#A23B72' },
  { id: 'numbers',  en: 'Numbers & Ginti',   hi: 'गिनती',           emoji: '🔢', color: '#2E86AB' },
  { id: 'maths',    en: 'Tables & Pahada',   hi: 'पहाड़ा',           emoji: '✖️', color: '#3B8EA5' },
  { id: 'world',    en: 'Shapes, Animals & More', hi: 'आकार, जानवर', emoji: '🦁', color: '#6A994E' },
  { id: 'science',  en: 'Science & GK',      hi: 'विज्ञान',          emoji: '🔭', color: '#5E548E' },
  { id: 'stories',  en: 'Moral Stories',     hi: 'कहानियाँ',         emoji: '📖', color: '#BC4B51' },
  { id: 'habits',   en: 'Good Habits & Positive Words', hi: 'अच्छी आदतें', emoji: '🌟', color: '#D68C45' },
];

const VIDEOS = [
  // ── ABC & Phonics ─────────────────────────────────────────
  { id: 'HEAtOPmEzXs', t: 'ABC Animal Train Phonics Song', c: 'abc', l: 'en', lv: 'little', by: 'ChuChu TV' },
  { id: 'dkvvkaPzm7w', t: 'Phonics Song with Two Words', c: 'abc', l: 'en', lv: 'little', by: 'ChuChu TV' },
  { id: 'zAax3z5uQ2k', t: 'Phonics Song 2 – A for Airplane', c: 'abc', l: 'en', lv: 'little', by: 'ChuChu TV' },
  { id: 'PpfaWGXMWqo', t: 'A for Apple, B for Ball', c: 'abc', l: 'en', lv: 'little', by: 'ChuChu TV' },
  { id: 's6Vx3LOamdo', t: 'ABC Alphabet Phonics Song', c: 'abc', l: 'en', lv: 'little', by: 'ChuChu TV' },
  { id: 'be_fi7fTV3U', t: 'Fun ABC Phonics with Friends', c: 'abc', l: 'en', lv: 'little', by: 'ChuChu TV' },

  // ── Hindi Varnamala (swar + vyanjan) ──────────────────────
  { id: 'TNySwlTjNAM', t: 'अ आ इ ई – Swar Song', c: 'varna', l: 'hi', lv: 'little' },
  { id: 'HUoj5s5AnZg', t: 'अ से अनार – Hindi Vowels', c: 'varna', l: 'hi', lv: 'little' },
  { id: 'mTcQKKhwMoY', t: 'A Aa E Ee – Bachcha Party Song', c: 'varna', l: 'hi', lv: 'little' },
  { id: 'TqYgWdd0P8A', t: 'अ से अनार, आ से आम', c: 'varna', l: 'hi', lv: 'little' },
  { id: 'oS19zXfsSbg', t: 'हिंदी स्वरमाला 3D', c: 'varna', l: 'hi', lv: 'little', by: 'Chhunumunu TV' },
  { id: '4xZgGM2Ipbc', t: 'हिंदी स्वरमाला – अ से अः', c: 'varna', l: 'hi', lv: 'little' },
  { id: 'trKD5KFnuMs', t: 'क ख ग घ – Varnamala Song', c: 'varna', l: 'hi', lv: 'little' },
  { id: 'hn1oNdAmXDs', t: 'क ख ग Song for Kids', c: 'varna', l: 'hi', lv: 'little' },
  { id: 'RCBQZJCKq2Q', t: 'क से कबूतर – Vyanjan with Pictures', c: 'varna', l: 'hi', lv: 'little' },
  { id: '3EQ3Dxmvqa4', t: 'क से कबूतर, ख से खरगोश', c: 'varna', l: 'hi', lv: 'little' },
  { id: '02uE36_U5Uk', t: 'क से ज्ञ तक – Full Varnamala', c: 'varna', l: 'hi', lv: 'all' },
  { id: 'PVat1gSAQ4Y', t: 'क ख ग घ हिंदी वर्णमाला', c: 'varna', l: 'hi', lv: 'little' },

  // ── English Rhymes ────────────────────────────────────────
  { id: 'yCjJyiqpAuU', t: 'Twinkle Twinkle Little Star', c: 'rhymes', l: 'en', lv: 'little', by: 'Super Simple Songs' },
  { id: 'wk4KHNJjpjQ', t: 'Twinkle Twinkle & More Rhymes', c: 'rhymes', l: 'en', lv: 'little', by: 'Super Simple Songs' },
  { id: 'LrAtBtQnvCE', t: 'Five Little Ducks + More', c: 'rhymes', l: 'en', lv: 'little', by: 'Super Simple Songs' },
  { id: 'A5gwWI8MnC4', t: 'Three Little Kittens', c: 'rhymes', l: 'en', lv: 'little', by: 'Super Simple Songs' },
  { id: '1n9Hdk-UvRM', t: 'Kids’ Song Collection', c: 'rhymes', l: 'en', lv: 'little', by: 'Super Simple Songs' },
  { id: 'GZp_TrtyFH8', t: 'The Train Song + More', c: 'rhymes', l: 'en', lv: 'little', by: 'Super Simple Songs' },
  { id: 'e_04ZrNroTo', t: 'Wheels on the Bus', c: 'rhymes', l: 'en', lv: 'little', by: 'CoComelon' },
  { id: 'lnGRRG_P15A', t: 'Johny Johny Yes Papa', c: 'rhymes', l: 'en', lv: 'little', by: 'CoComelon' },
  { id: 'uzPdeoQ3YAY', t: 'Johny Johny – Sing Along', c: 'rhymes', l: 'en', lv: 'little', by: 'CoComelon' },
  { id: 'IJzGLt5UvQc', t: 'Johny Johny + Learn Colours & Fruits', c: 'rhymes', l: 'en', lv: 'little', by: 'LooLoo Kids' },

  // ── Hindi Balgeet ─────────────────────────────────────────
  { id: 'Yn_W7G3upCM', t: 'म्याऊँ म्याऊँ बिल्ली करती', c: 'balgeet', l: 'hi', lv: 'little', by: 'Jugnu Kids' },
  { id: 'J-a8cSUvfzI', t: 'दो चूहे थे + बिल्ली मौसी', c: 'balgeet', l: 'hi', lv: 'little', by: 'Jugnu Kids' },
  { id: 'VZnDKOCI1gY', t: 'School Chale Hum', c: 'balgeet', l: 'hi', lv: 'little', by: 'Jugnu Kids' },
  { id: 'Iscimm0xr_s', t: 'चुन्नू मुन्नू थे दो भाई', c: 'balgeet', l: 'hi', lv: 'little', by: 'Jugnu Kids' },
  { id: 'FlJdbKXNtzg', t: 'चुन्नी मुन्नी', c: 'balgeet', l: 'hi', lv: 'little', by: 'Jugnu Kids' },
  { id: 'P1PjHm-JQCw', t: 'Chunnu Munnu – Infobells', c: 'balgeet', l: 'hi', lv: 'little', by: 'Infobells' },
  { id: 'y56V9QMZ8Oc', t: 'गैया मेरी गैया + गुब्बारे वाला', c: 'balgeet', l: 'hi', lv: 'little', by: 'Jugnu Kids' },
  { id: 'apJt8t7d9XQ', t: 'मछली जल की रानी है', c: 'balgeet', l: 'hi', lv: 'little', by: 'Infobells' },
  { id: 'JrD1hdv5kc8', t: 'सुन्दर मछलियाँ तैर रहीं', c: 'balgeet', l: 'hi', lv: 'little', by: 'Infobells' },
  { id: 'CUciBrtqFGM', t: 'Machli Jal Ki Rani – Jugnu', c: 'balgeet', l: 'hi', lv: 'little', by: 'Jugnu Kids' },
  { id: 'RCRw8QgweQc', t: 'मछली जल की रानी + तितली उड़ी', c: 'balgeet', l: 'hi', lv: 'little' },
  { id: '4nvBAAl3RvY', t: 'Machli Jal Ki Rani + More', c: 'balgeet', l: 'hi', lv: 'little', by: 'Fun For Kids TV' },

  // ── Numbers & Ginti ───────────────────────────────────────
  { id: '0m9jI1ZzE1o', t: 'Counting to 100 Song', c: 'numbers', l: 'en', lv: 'all' },
  { id: '0TgLtF3PMOc', t: 'Let’s Get Fit – Count to 100', c: 'numbers', l: 'en', lv: 'all', by: 'Jack Hartmann' },
  { id: 'CI-xWIJ7Yoo', t: 'Count to 100 Song', c: 'numbers', l: 'en', lv: 'all' },
  { id: 'YOqoedJEzfw', t: 'All I Want to Do is Count', c: 'numbers', l: 'en', lv: 'all', by: 'Mister B' },
  { id: 'v_jIucIEhSo', t: 'Number Song 1 to 100', c: 'numbers', l: 'en', lv: 'little' },
  { id: 'L7y-Rq-ZrlA', t: 'Count 1 to 100 – Dance Along', c: 'numbers', l: 'en', lv: 'all' },
  { id: 'e0dJWfQHF8Y', t: 'The Big Numbers Song', c: 'numbers', l: 'en', lv: 'big' },
  { id: 'HYdCR6mbtdo', t: 'हिंदी गिनती 1 से 100', c: 'numbers', l: 'hi', lv: 'all' },
  { id: 'TFO-84Rtsa0', t: '1 से 100 तक गिनती', c: 'numbers', l: 'hi', lv: 'all' },
  { id: 'okXi9-cYNlE', t: 'Hindi Ginti 1 se 100 tak', c: 'numbers', l: 'hi', lv: 'all' },
  { id: 'sO1yTIufHm4', t: 'गिनती – संगीत के साथ', c: 'numbers', l: 'hi', lv: 'all' },
  { id: 'XKp8ylfxDIs', t: '1 से 100 तक नंबर', c: 'numbers', l: 'hi', lv: 'little' },

  // ── Tables & Pahada ───────────────────────────────────────
  { id: 'GieU1xPR4gQ', t: '2 Times Table Song', c: 'maths', l: 'en', lv: 'big' },
  { id: '4UPgmBROoS4', t: 'Times Tables Songs 2 to 10', c: 'maths', l: 'en', lv: 'big' },
  { id: '93B5ara0a34', t: 'Tables 2 to 10 for Kids', c: 'maths', l: 'en', lv: 'big' },
  { id: 'XrAhcTSVfhI', t: 'Table of 2 to 10', c: 'maths', l: 'en', lv: 'big' },
  { id: 'G-J-CALa33Q', t: 'Multiplication Songs Compilation', c: 'maths', l: 'en', lv: 'big', by: 'Twinkle Little Songs' },
  { id: 'D6ajLh0isG8', t: 'Multiplication Song 1 to 10', c: 'maths', l: 'en', lv: 'big', by: 'Kids Learning Tube' },
  { id: 'B_92xNo4OwQ', t: 'Skip Counting Songs', c: 'maths', l: 'en', lv: 'big', by: 'Hopscotch' },
  { id: 'BJJNrGxK0cA', t: '2 का पहाड़ा – Animation', c: 'maths', l: 'hi', lv: 'big' },
  { id: 'yBVva-2YT5U', t: '2 Ka Pahada', c: 'maths', l: 'hi', lv: 'big' },
  { id: 'kHHvH8OM24g', t: '2 का पहाड़ा – आसान तरीका', c: 'maths', l: 'hi', lv: 'big' },
  { id: 'xpBHWqfdz8Y', t: 'पहाड़ा 2 से 10 तक', c: 'maths', l: 'hi', lv: 'big' },
  { id: 'CX_A0R8z-wg', t: 'Pahada 2 se 10 tak – Song', c: 'maths', l: 'hi', lv: 'big' },

  // ── Shapes, Colours, Animals, Fruits, Calendar ────────────
  { id: 'AM-Kj6mILC0', t: 'Shapes & Colors Song', c: 'world', l: 'en', lv: 'little', by: 'Fun Kids English' },
  { id: 'buzvs1giJwU', t: 'Shapes Color Puzzle Song', c: 'world', l: 'en', lv: 'little' },
  { id: 'xe3oXiQZyHU', t: 'Shapes and Colors Song', c: 'world', l: 'en', lv: 'little' },
  { id: 'vGqT7YW45r0', t: 'Color & Shape Learning Song', c: 'world', l: 'en', lv: 'little' },
  { id: 'Uy6EaK03H1s', t: 'Colors, Shapes & Counting', c: 'world', l: 'en', lv: 'little', by: 'Rock ’N Learn' },
  { id: '-v6xhHSz_TE', t: '40 Animal Names & Sounds', c: 'world', l: 'en', lv: 'little' },
  { id: 'u5H28TkvQMM', t: '50 Animal Names & Sounds', c: 'world', l: 'en', lv: 'all' },
  { id: 'VP2uTq8CVfU', t: '100 Animal Names & Sounds', c: 'world', l: 'en', lv: 'big' },
  { id: 'l0CMd3ZYX7U', t: '50 Fruits & Vegetables – English + Hindi', c: 'world', l: 'both', lv: 'all' },
  { id: '39pFlSt7BuQ', t: '100 Fruits & Vegetables – English + Hindi', c: 'world', l: 'both', lv: 'big' },
  { id: 'ZbQ9Mw3AA8I', t: 'फल और सब्ज़ियों के नाम', c: 'world', l: 'both', lv: 'all' },
  { id: 'iQCqmzVGHH4', t: 'फलों के 20 नाम हिंदी और इंग्लिश में', c: 'world', l: 'both', lv: 'little' },
  { id: 'UJ4DWtkGRHE', t: 'Months of the Year + Days of the Week', c: 'world', l: 'en', lv: 'all' },
  { id: '5zqJa60FTSc', t: 'Days of the Week Song', c: 'world', l: 'en', lv: 'little' },
  { id: 'Pq4VC0Uul6w', t: 'The Months of the Year Song', c: 'world', l: 'en', lv: 'big', by: 'Hopscotch' },
  { id: 'vi5yn6dk3jo', t: 'Months of the Year – Play Along', c: 'world', l: 'en', lv: 'all' },

  // ── Science & GK ──────────────────────────────────────────
  { id: 'w36yxLgwUOc', t: 'Solar System', c: 'science', l: 'en', lv: 'big', by: 'Dr. Binocs' },
  { id: 'OEU94_2dHoo', t: 'Fun Space Science', c: 'science', l: 'en', lv: 'big', by: 'Dr. Binocs' },
  { id: 'ndDpjT0_IM0', t: 'How Your Brain Works', c: 'science', l: 'en', lv: 'big', by: 'Dr. Binocs' },
  { id: '4w0P-yn9ODA', t: 'Look Inside the Human Body', c: 'science', l: 'en', lv: 'big', by: 'Dr. Binocs' },
  { id: '1r3ictYe2kY', t: 'Amazing Facts About Our Body', c: 'science', l: 'en', lv: 'big', by: 'Dr. Binocs' },
  { id: 'JZjzQhFG6Ec', t: 'Microorganisms', c: 'science', l: 'en', lv: 'big', by: 'Dr. Binocs' },

  // ── Moral Stories ─────────────────────────────────────────
  { id: 'X9QjdPkGfRw', t: '25 Short Moral Stories', c: 'stories', l: 'en', lv: 'all' },
  { id: '0f-j28ovz_Q', t: '10 Gentle Classic Moral Stories', c: 'stories', l: 'en', lv: 'all' },
  { id: 'yDGdpWkGmFU', t: 'Moral Values & Lessons', c: 'stories', l: 'en', lv: 'all' },
  { id: '8MnIsj1W_hg', t: '4 Motivational Stories', c: 'stories', l: 'en', lv: 'big' },
  { id: '0YbGcOfI10c', t: 'Think Before You Speak', c: 'stories', l: 'en', lv: 'big' },
  { id: 'esbUJEKaD7w', t: 'Tia & Tofu Moral Stories', c: 'stories', l: 'en', lv: 'all', by: 'Kids Hut' },
  { id: 'A6l764aNQKQ', t: 'Moral Stories – Kids Hut', c: 'stories', l: 'en', lv: 'all', by: 'Kids Hut' },
  { id: 'krBxNvLUxU4', t: '13 Short Moral Stories', c: 'stories', l: 'en', lv: 'all', by: 'Kids Hut' },
  { id: 'A1nNHdt1mic', t: 'तीन नैतिक कहानियाँ', c: 'stories', l: 'hi', lv: 'all', by: 'KidsOne Hindi' },
  { id: 'u-w5BZatHLM', t: 'हाथी की बीमारी', c: 'stories', l: 'hi', lv: 'all', by: 'KidsOne Hindi' },
  { id: 'm_uM4_zUSVU', t: 'हाथी की मित्रता', c: 'stories', l: 'hi', lv: 'all' },
  { id: 'H0nmb-R8OtQ', t: 'Top 10 Moral Stories in Hindi', c: 'stories', l: 'hi', lv: 'all' },
  { id: 'IqBS_mNqKkY', t: 'Best of Panchatantra', c: 'stories', l: 'hi', lv: 'all', by: 'Magicbox' },
  { id: 'USIbmBBxsdU', t: 'पंचतंत्र की कहानियाँ', c: 'stories', l: 'hi', lv: 'all', by: 'Pebbles' },
  { id: '9iVOfLcyioY', t: 'पंचतंत्र – Bedtime Stories', c: 'stories', l: 'hi', lv: 'all' },
  { id: 'EfAiS0VX-Es', t: '18 Hindi Moral Stories', c: 'stories', l: 'hi', lv: 'all' },
  { id: 'mbwkR7cChfk', t: 'Never Tell a Lie – Aayu', c: 'stories', l: 'hi', lv: 'all' },
  { id: 'bCYFODENPFg', t: 'सच्चाई की अहमियत', c: 'stories', l: 'hi', lv: 'all' },
  { id: 'n731mD2WayM', t: 'Panchatantra Puppet Stories', c: 'stories', l: 'hi', lv: 'all' },

  // ── Good Habits & Positive Words ──────────────────────────
  { id: 'NmlrMzO5dBE', t: 'Manners Song – Please & Thank You', c: 'habits', l: 'en', lv: 'little' },
  { id: 'qk1l1JxvHvs', t: 'Say Please, Sorry and Thank You', c: 'habits', l: 'en', lv: 'little' },
  { id: 'dAi7gH-QktY', t: 'Be Polite Song', c: 'habits', l: 'en', lv: 'little' },
  { id: '74n-YWvbrOY', t: 'Do It Right – Good Habits', c: 'habits', l: 'en', lv: 'all' },
  { id: 'JGUBz4ivsYc', t: 'Tidy Up & Sorry Songs', c: 'habits', l: 'en', lv: 'little' },
  { id: '9-LPaVNrG4g', t: 'Good Habits Rhyme', c: 'habits', l: 'en', lv: 'little' },
  { id: 'xHbz0nU99Xo', t: 'Good Manners with Milo & Poppy', c: 'habits', l: 'en', lv: 'little' },
  { id: '4Ir3-jdyu6M', t: 'Table Manners Song', c: 'habits', l: 'en', lv: 'little' },
  { id: 'pOaHHkWH3GA', t: 'Respect Our Elders Song', c: 'habits', l: 'en', lv: 'all' },
  { id: 'Li2Dgp3UMfM', t: 'I Am Brave! I Am Kind!', c: 'habits', l: 'en', lv: 'all' },
  { id: 'fYJ4KTC6Ack', t: 'I Am Awesome!', c: 'habits', l: 'en', lv: 'all' },
  { id: 'Vp2DZmAjS04', t: 'The Magic of “I Am”', c: 'habits', l: 'en', lv: 'all' },
  { id: 'pVVBgk2KstA', t: 'I Choose to Be Kind', c: 'habits', l: 'en', lv: 'all' },
  { id: 'RR55eQ5qK_E', t: 'The Affirmation Song', c: 'habits', l: 'en', lv: 'all' },
  { id: 'qjAWvfCteH8', t: 'I Am Loved', c: 'habits', l: 'en', lv: 'little' },
  { id: 'PD-R9xTj1pI', t: 'I’m a Helper, I Am Kind', c: 'habits', l: 'en', lv: 'little' },
];

/* Reels: short vertical learning clips only. Same whitelist rule applies. */
const REELS = [
  { id: 'hf0Pi14Qrdc', t: 'ABC Phonics Song', c: 'abc', l: 'en' },
  { id: 'cEpNziW4cb4', t: 'ABC Phonics A to M', c: 'abc', l: 'en' },
  { id: 'wd9WwBhyrnk', t: 'Letter Sounds with Two Words', c: 'abc', l: 'en' },
  { id: 'jmENvHj-9h0', t: 'ABC with Actions', c: 'abc', l: 'en' },
  { id: 'I0J-uY0khnM', t: 'J, K, L Phonics', c: 'abc', l: 'en' },
  { id: '2zHGseUvJFg', t: 'Meet the Letter S', c: 'abc', l: 'en' },
  { id: 'J_xFJdIvHJY', t: 'S for Sun, S for Snake', c: 'abc', l: 'en' },
  { id: 'Vt10fBcMtnk', t: 'Mr. Alphabet Song', c: 'abc', l: 'en' },
  { id: '_V-4V5y62AU', t: 'मछली जल की रानी है', c: 'balgeet', l: 'hi' },
  { id: 'WoBxzWxtriM', t: 'आलू कचालू', c: 'balgeet', l: 'hi' },
  { id: 'r5OSGTwDvlE', t: 'रे मामा रे मामा', c: 'balgeet', l: 'hi' },
  { id: 'kFBpNlAJywM', t: 'हा हा गीत', c: 'balgeet', l: 'hi' },
  { id: 'nMTP8MdBIac', t: 'एक कौआ प्यासा था', c: 'balgeet', l: 'hi' },
  { id: 'JOejjgpCvTQ', t: 'शेर की कहानी', c: 'stories', l: 'hi' },
  { id: 'Ikmlh35ATVk', t: 'Raaju the Helper – Hindi Story', c: 'stories', l: 'hi' },
  { id: 'm0qoCwHHdi0', t: 'जंगल में बर्फ़ – Story', c: 'stories', l: 'hi' },
  { id: 'sF_2S37irV8', t: 'Savanna Animals Count to Ten', c: 'numbers', l: 'en' },
  { id: '5ZQnKd0ZAvw', t: 'Name the Animal Colours', c: 'world', l: 'en' },
  { id: '7wRRiRc5kC0', t: 'Hedgehog’s Colourful Quills', c: 'world', l: 'en' },
  { id: 'hxGlPb9ceps', t: 'Momo Fox – Colours & 1-2-3', c: 'world', l: 'en' },
  { id: 'm3eXe6EHTko', t: 'Colours & Animal Names', c: 'world', l: 'en' },
  { id: 'uaUrWe1CtKo', t: 'Colours with Baby & Animals', c: 'world', l: 'en' },
  { id: 'AXsixbLD79Y', t: 'Animal Names & Sounds', c: 'world', l: 'en' },
  { id: 'DP36dfNAsiQ', t: 'I Am Strong', c: 'habits', l: 'en' },
];
