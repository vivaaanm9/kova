/**
 * Curated, fact-checked trivia dataset spanning all 8 required categories.
 * Every answer index matches its exact verified option.
 */
export const TRIVIA_CATEGORIES = [
  'Mixed Arena',
  'Science',
  'Technology',
  'Geography',
  'History',
  'Mathematics',
  'General Knowledge',
  'Sports',
  'Computers',
];

export const TRIVIA_QUESTIONS = [
  // Science
  { id: 'sci-1', category: 'Science', difficulty: 'Easy', question: 'Which gas makes up approximately 78% of Earth’s atmosphere?', options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Argon'], answer: 1, explanation: 'Earth’s dry air is ~78% nitrogen, ~21% oxygen, and ~1% other trace gases.' },
  { id: 'sci-2', category: 'Science', difficulty: 'Easy', question: 'What is the chemical symbol for the element Gold?', options: ['Go', 'Gd', 'Au', 'Ag'], answer: 2, explanation: 'Au comes from the Latin word "aurum", meaning shining dawn.' },
  { id: 'sci-3', category: 'Science', difficulty: 'Medium', question: 'Which planet in our solar system has the highest surface temperature?', options: ['Mercury', 'Venus', 'Mars', 'Jupiter'], answer: 1, explanation: 'Venus averages ~465°C due to a runaway carbon dioxide greenhouse effect.' },
  { id: 'sci-4', category: 'Science', difficulty: 'Hard', question: 'Which part of the human brain primarily regulates balance and fine motor coordination?', options: ['Hippocampus', 'Amygdala', 'Cerebellum', 'Thalamus'], answer: 2, explanation: 'The cerebellum ("little brain") fine-tunes posture, balance, and precision movements.' },
  { id: 'sci-5', category: 'Science', difficulty: 'Expert', question: 'What phenomenon causes light waves to bend around the sharp edge of an obstacle?', options: ['Dispersion', 'Diffraction', 'Polarization', 'Refraction'], answer: 1, explanation: 'Diffraction occurs whenever waves encounter an opening or edge comparable to their wavelength.' },

  // Technology
  { id: 'tech-1', category: 'Technology', difficulty: 'Easy', question: 'What does "HTTP" stand for in web addresses?', options: ['HyperText Transfer Protocol', 'High Tech Transmission Port', 'Host Terminal Type Process', 'Hyperlink Transport Tool Program'], answer: 0, explanation: 'HTTP defines how clients and servers format and transmit web resources.' },
  { id: 'tech-2', category: 'Technology', difficulty: 'Medium', question: 'Which wireless standard is designed specifically for short-range contactless tap payments?', options: ['Zigbee', 'NFC', 'LoRaWAN', 'LTE'], answer: 1, explanation: 'Near Field Communication (NFC) operates over just a few centimeters for secure tap transactions.' },
  { id: 'tech-3', category: 'Technology', difficulty: 'Hard', question: 'In optics and displays, OLED stands for Organic Light-Emitting ____.', options: ['Detector', 'Display', 'Diode', 'Device'], answer: 2, explanation: 'Each pixel in an OLED panel emits its own light without requiring a backlight.' },
  { id: 'tech-4', category: 'Technology', difficulty: 'Expert', question: 'Which inventor pioneered the concept of alternating current (AC) power distribution alongside George Westinghouse?', options: ['Nikola Tesla', 'Thomas Edison', 'Michael Faraday', 'James Clerk Maxwell'], answer: 0, explanation: 'Tesla’s polyphase AC induction motor enabled efficient long-distance electricity transmission.' },

  // Geography
  { id: 'geo-1', category: 'Geography', difficulty: 'Easy', question: 'Which is the largest ocean on Earth by surface area?', options: ['Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'Pacific Ocean'], answer: 3, explanation: 'The Pacific spans over 165 million square kilometers — larger than all landmasses combined.' },
  { id: 'geo-2', category: 'Geography', difficulty: 'Easy', question: 'What is the capital city of Japan?', options: ['Kyoto', 'Osaka', 'Tokyo', 'Sapporo'], answer: 2, explanation: 'Tokyo became the imperial capital in 1868 and is the world’s most populous metro area.' },
  { id: 'geo-3', category: 'Geography', difficulty: 'Medium', question: 'Which mountain range forms the natural border between France and Spain?', options: ['Alps', 'Pyrenees', 'Carpathians', 'Apennines'], answer: 1, explanation: 'The Pyrenees stretch roughly 490 km from the Bay of Biscay to the Mediterranean.' },
  { id: 'geo-4', category: 'Geography', difficulty: 'Hard', question: 'Which river flows through the most countries in the world?', options: ['Nile', 'Amazon', 'Danube', 'Mekong'], answer: 2, explanation: 'The Danube passes through or borders 10 European nations from Germany to the Black Sea.' },
  { id: 'geo-5', category: 'Geography', difficulty: 'Expert', question: 'Which desert is the coldest non-polar desert on Earth during winter?', options: ['Sahara', 'Gobi', 'Kalahari', 'Sonoran'], answer: 1, explanation: 'High altitude and continental climate push Gobi winter lows past -40°C.' },

  // History
  { id: 'his-1', category: 'History', difficulty: 'Easy', question: 'In which country were the ancient pyramids of Giza constructed?', options: ['Mexico', 'Sudan', 'Egypt', 'Peru'], answer: 2, explanation: 'Built during Egypt’s Old Kingdom over 4,500 years ago as royal tombs.' },
  { id: 'his-2', category: 'History', difficulty: 'Medium', question: 'Who invented the movable-type printing press in Europe around 1440?', options: ['Leonardo da Vinci', 'Johannes Gutenberg', 'Galileo Galilei', 'Francis Bacon'], answer: 1, explanation: 'Gutenberg’s press dramatically accelerated literacy and the spread of scientific knowledge.' },
  { id: 'his-3', category: 'History', difficulty: 'Hard', question: 'Which trade network connected East Asia with the Mediterranean for over a millennium?', options: ['Amber Trail', 'Silk Road', 'Spice Canal', 'Emerald Route'], answer: 1, explanation: 'The Silk Road carried silk, paper, spices, astronomy, and philosophy across Eurasia.' },
  { id: 'his-4', category: 'History', difficulty: 'Expert', question: 'Which ancient library in Egypt became the most celebrated center of scholarship in the classical world?', options: ['Library of Pergamum', 'Library of Alexandria', 'Library of Nineveh', 'Library of Celsus'], answer: 1, explanation: 'Founded under the Ptolemaic dynasty, Alexandria attracted scholars like Euclid and Archimedes.' },

  // Mathematics
  { id: 'math-1', category: 'Mathematics', difficulty: 'Easy', question: 'What is the sum of the interior angles of any Euclidean triangle?', options: ['90°', '180°', '270°', '360°'], answer: 1, explanation: 'In flat Euclidean geometry, a triangle’s three interior angles always add to 180°.' },
  { id: 'math-2', category: 'Mathematics', difficulty: 'Easy', question: 'Which is the only even prime number?', options: ['0', '2', '4', '6'], answer: 1, explanation: 'Every even integer larger than 2 is divisible by 2, leaving 2 as the lone even prime.' },
  { id: 'math-3', category: 'Mathematics', difficulty: 'Medium', question: 'What is 15% of 240?', options: ['24', '32', '36', '42'], answer: 2, explanation: '10% of 240 is 24, and 5% is 12; adding them gives 36.' },
  { id: 'math-4', category: 'Mathematics', difficulty: 'Hard', question: 'In the Fibonacci sequence (1, 1, 2, 3, 5, 8, 13…), what number comes next?', options: ['18', '20', '21', '23'], answer: 2, explanation: 'Each term equals the sum of the previous two: 8 + 13 = 21.' },
  { id: 'math-5', category: 'Mathematics', difficulty: 'Expert', question: 'What is the value of 0! (zero factorial)?', options: ['0', '1', 'Undefined', '-1'], answer: 1, explanation: 'By convention and combinatorics, there is exactly 1 way to arrange zero objects.' },

  // General Knowledge
  { id: 'gk-1', category: 'General Knowledge', difficulty: 'Easy', question: 'How many colors appear in the traditional visible rainbow mnemonic (ROYGBIV)?', options: ['5', '6', '7', '8'], answer: 2, explanation: 'Red, Orange, Yellow, Green, Blue, Indigo, and Violet.' },
  { id: 'gk-2', category: 'General Knowledge', difficulty: 'Medium', question: 'Which artist painted the famous ceiling of the Sistine Chapel?', options: ['Raphael', 'Michelangelo', 'Donatello', 'Caravaggio'], answer: 1, explanation: 'Michelangelo completed the ceiling frescoes between 1508 and 1512.' },
  { id: 'gk-3', category: 'General Knowledge', difficulty: 'Hard', question: 'Which musical clef is also known as the "F clef"?', options: ['Treble clef', 'Bass clef', 'Alto clef', 'Tenor clef'], answer: 1, explanation: 'The two dots of the bass clef straddle the line representing the F below middle C.' },
  { id: 'gk-4', category: 'General Knowledge', difficulty: 'Expert', question: 'Which board game has more possible legal board positions than estimated atoms in the observable universe?', options: ['Chess', 'Shogi', 'Go', 'Checkers'], answer: 2, explanation: 'Go’s 19×19 grid yields roughly 2.1 × 10^170 legal positions.' },

  // Sports
  { id: 'spt-1', category: 'Sports', difficulty: 'Easy', question: 'How many players from one team are on the field during a standard soccer (football) match?', options: ['9', '10', '11', '12'], answer: 2, explanation: 'Each team fields 10 outfield players plus 1 goalkeeper.' },
  { id: 'spt-2', category: 'Sports', difficulty: 'Medium', question: 'In tennis, what term describes a score of zero?', options: ['Blank', 'Null', 'Love', 'Deuce'], answer: 2, explanation: 'Widely traced to the French "l’œuf" (the egg), symbolizing the shape of a zero.' },
  { id: 'spt-3', category: 'Sports', difficulty: 'Hard', question: 'What is the official distance of a modern Olympic marathon?', options: ['40.0 km', '41.2 km', '42.195 km', '45.0 km'], answer: 2, explanation: 'Fixed at 26 miles 385 yards (42.195 km) following the 1908 London Olympics.' },
  { id: 'spt-4', category: 'Sports', difficulty: 'Expert', question: 'In badminton, what is the standard term for a birdie struck sharply downward inside the opponent’s court?', options: ['Lob', 'Smash', 'Volley', 'Slice'], answer: 1, explanation: 'A badminton smash is among the fastest projectile shots in all racquet sports.' },

  // Computers
  { id: 'cmp-1', category: 'Computers', difficulty: 'Easy', question: 'How many bits make up one standard byte?', options: ['4', '8', '16', '32'], answer: 1, explanation: 'One byte consists of 8 bits, representing 256 possible values (0–255).' },
  { id: 'cmp-2', category: 'Computers', difficulty: 'Medium', question: 'Which data structure operates strictly on a Last-In, First-Out (LIFO) principle?', options: ['Queue', 'Stack', 'Graph', 'Heap'], answer: 1, explanation: 'Think of a stack of plates: the most recently added item is removed first.' },
  { id: 'cmp-3', category: 'Computers', difficulty: 'Hard', question: 'What is the worst-case time complexity of binary search on a sorted array of n items?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: 1, explanation: 'Binary search halves the remaining search space on every single comparison.' },
  { id: 'cmp-4', category: 'Computers', difficulty: 'Expert', question: 'Who wrote what is widely recognized as the first computer algorithm in 1843?', options: ['Alan Turing', 'Grace Hopper', 'Ada Lovelace', 'Charles Babbage'], answer: 2, explanation: 'Ada Lovelace published an algorithm for computing Bernoulli numbers on Babbage’s Analytical Engine.' },
];
