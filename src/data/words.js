/**
 * Curated vocabulary dataset for Word Detective.
 * Every word is verified, clean, uppercase, and paired with a theme, clue, and explanation.
 */
export const WORD_DATASET = {
  Easy: [
    { word: 'ORBIT', theme: 'Space', clue: 'The curved path a planet or satellite follows around a star.', explanation: 'An orbit balances forward velocity against gravitational pull.' },
    { word: 'BRISK', theme: 'Motion', clue: 'Energetic, quick, and refreshingly cool.', explanation: 'Often describes a lively walk or a crisp autumn breeze.' },
    { word: 'CLOUD', theme: 'Nature', clue: 'A visible floating mass of condensed water vapor.', explanation: 'Clouds form when moist air rises, cools, and condenses around particles.' },
    { word: 'SPARK', theme: 'Energy', clue: 'A tiny glowing flash that can ignite a flame.', explanation: 'In metaphor, a spark describes the sudden start of a creative idea.' },
    { word: 'PRISM', theme: 'Science', clue: 'A transparent glass shape that splits white light into colors.', explanation: 'Refraction bends shorter violet wavelengths more than longer red ones.' },
    { word: 'FLUTE', theme: 'Music', clue: 'A slender woodwind instrument played by blowing across a hole.', explanation: 'Unlike clarinets, flutes use air splitting rather than a reed.' },
    { word: 'CRANE', theme: 'Wildlife', clue: 'A tall long-legged bird — or a heavy lifting machine.', explanation: 'The machine shares its name with the graceful bird’s long neck.' },
    { word: 'DELTA', theme: 'Geography', clue: 'Triangular landform formed where a river meets the sea.', explanation: 'Named after the Greek letter Δ due to its classic triangular profile.' },
    { word: 'CHESS', theme: 'Games', clue: 'A timeless strategy board game played on 64 alternating squares.', explanation: 'Originated from the ancient Indian game Chaturanga.' },
    { word: 'MAPLE', theme: 'Nature', clue: 'A tree celebrated for autumn colors and sweet syrup.', explanation: 'Its winged seeds spin like tiny helicopters as they fall.' },
    { word: 'FORGE', theme: 'Craft', clue: 'A workshop hearth where metal is heated and shaped.', explanation: 'Also means to steadily build a strong partnership or skill.' },
    { word: 'PIXEL', theme: 'Tech', clue: 'The smallest addressable dot of color on a digital screen.', explanation: 'Short for "picture element", forming every modern display.' },
  ],
  Medium: [
    { word: 'QUARTZ', theme: 'Geology', clue: 'A hard crystalline mineral used inside precise wristwatches.', explanation: 'Quartz exhibits piezoelectricity, vibrating at 32,768 Hz under voltage.' },
    { word: 'VOYAGE', theme: 'Travel', clue: 'A long journey, especially across open ocean or space.', explanation: 'Comes from Old French for travel, echoing the Latin word for road.' },
    { word: 'ZENITH', theme: 'Astronomy', clue: 'The point in the sky directly overhead of an observer.', explanation: 'Its exact opposite beneath your feet is called the nadir.' },
    { word: 'CIPHER', theme: 'Logic', clue: 'A structured code used to conceal a readable message.', explanation: 'Derived from Arabic "sifr", meaning zero or empty.' },
    { word: 'CANVAS', theme: 'Art', clue: 'Woven heavy cloth stretched tight for oil or acrylic painting.', explanation: 'Also names the HTML5 drawing surface powering arcade games.' },
    { word: 'SONNET', theme: 'Literature', clue: 'A classic fourteen-line poem with a structured rhyme scheme.', explanation: 'Shakespearean sonnets follow a 4-4-4-2 rhythm in iambic pentameter.' },
    { word: 'VECTOR', theme: 'Math', clue: 'A quantity defined by both magnitude and direction.', explanation: 'Velocity is a vector, whereas speed alone is a scalar.' },
    { word: 'BEACON', theme: 'Navigation', clue: 'A bright guiding signal erected on a hill or coastline.', explanation: 'Lighthouses and radio towers act as modern beacons.' },
    { word: 'MOSAIC', theme: 'Design', clue: 'Artwork composed by assembling tiny colored tiles or stones.', explanation: 'Ancient Roman and Byzantine artists perfected durable floor mosaics.' },
    { word: 'TUNDRA', theme: 'Geography', clue: 'A vast treeless Arctic biome with permanently frozen subsoil.', explanation: 'Permafrost prevents deep tree roots from establishing.' },
  ],
  Hard: [
    { word: 'PARADOX', theme: 'Logic', clue: 'A seemingly contradictory statement that reveals a deeper truth.', explanation: 'Examples include the Grandfather Paradox and Zeno’s Arrow.' },
    { word: 'ENTROPY', theme: 'Physics', clue: 'A measure of disorder or energy dispersal in a closed system.', explanation: 'The second law of thermodynamics states total entropy never decreases.' },
    { word: 'COMPACT', theme: 'Design', clue: 'Closely and efficiently packed with zero wasted space.', explanation: 'In topology, a compact space generalizes closed and bounded sets.' },
    { word: 'ALCHEMY', theme: 'History', clue: 'Ancient forerunner of modern chemistry seeking elemental transformation.', explanation: 'Despite mystical aims, alchemists invented distillation and lab tools.' },
    { word: 'ECLIPSE', theme: 'Space', clue: 'When one celestial body temporarily blocks light from another.', explanation: 'Total solar eclipses occur because the Moon and Sun share near-equal angular size.' },
    { word: 'OBSIDIAN', theme: 'Geology', clue: 'Jet-black volcanic glass formed by rapidly cooled lava.', explanation: 'Because it cools too quickly for crystals, its edge can be razor sharp.' },
    { word: 'CATALYST', theme: 'Science', clue: 'A substance that accelerates a reaction without being consumed.', explanation: 'Enzymes serve as biological catalysts inside living cells.' },
    { word: 'LABYRINTH', theme: 'Architecture', clue: 'An intricate winding maze designed to challenge navigation.', explanation: 'Classical labyrinths have a single twisting path to the center.' },
  ],
  Expert: [
    { word: 'SERENDIPITY', theme: 'Language', clue: 'Discovering something valuable or fortunate entirely by happy chance.', explanation: 'Coined in 1754 from the Persian fairy tale "The Three Princes of Serendip".' },
    { word: 'EQUILIBRIUM', theme: 'Physics', clue: 'A balanced state where all opposing forces cancel to zero.', explanation: 'Applies across mechanics, chemical reactions, and game theory (Nash).' },
    { word: 'SYNERGY', theme: 'Strategy', clue: 'Combined output exceeding the simple sum of separate parts.', explanation: 'Rooted in the Greek "synergos", meaning working together.' },
    { word: 'EPHEMERAL', theme: 'Vocabulary', clue: 'Lasting for only a remarkably brief, fleeting moment.', explanation: 'Cherry blossoms and desert rain blooms are celebrated for being ephemeral.' },
    { word: 'ALGORITHM', theme: 'Computing', clue: 'A finite, unambiguous sequence of steps solving a problem.', explanation: 'Named after 9th-century mathematician Muhammad ibn Musa al-Khwarizmi.' },
    { word: 'QUINTESSENCE', theme: 'Philosophy', clue: 'The purest, most concentrated embodiment of an idea or quality.', explanation: 'Historically referred to the mythical fifth element beyond earth, air, fire, and water.' },
  ],
};

export const WORD_LENGTH_HINT_NOTE = (len) => `${len} letters`;
