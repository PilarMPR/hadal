// Hand corrections on top of Wikidata. Names are English Wikipedia titles without the part in brackets.
export const FIX = {
  // Never accept these for the question
  drop: {
    sport: ["Escape from Tarkov", "Halo 5: Guardians", "Art", "Running"], heritage: ["Auschwitz concentration camp"], museum: ["Auschwitz concentration camp"], reptile: ["Bird"],
    band: ["Fuckland", "Fuck Off", "NO FUCKS", "Holocaust in Your Head", "El Altar del Holocausto"], clothing: ["Hamsa", "Aegis", "Pink ribbon", "Strap-on dildo", "Fabergé egg", "Microsoft HoloLens", "Umbraculum", "Umbrella", "Cosplay", "Tattoo", "Hookah", "Shroud of Turin", "Glasses"], colour: ["Mimicry", "Aposematism", "Bioluminescence", "Red hair", "White movement", "Blond", "Human skin color"], instrument: ["Big Ben", "Contralto", "Dreidel", "Microphone", "Phonograph"], character: ["Happy Merchant", "Rama", "Hanuman", "Schrödinger's cat"],
    island: ["United Kingdom", "Republic of Ireland", "Japan", "Philippines", "Indonesia", "Maldives", "Seychelles", "The Bahamas", "Papua New Guinea", "Fiji", "Cape Verde", "Haiti", "Dominican Republic", "Timor-Leste"],
    disease: ["Common green bottle fly", "Plasmodium relictum"], bone: ["Manot 1", "Mauer 1"],
    lake: ["Pearl Harbor", "Salar de Uyuni"], moon: ["Black Knight satellite conspiracy theory"], rock: ["Concrete", "Mr. He's jade"],
    spice: ["Tomato", "Jackfruit", "Grapefruit", "Common sunflower", "Camellia sinensis", "Theobroma cacao", "Cannabis sativa", "Populus nigra", "Yerba mate", "Chicory"],
    vegetable: ["Kimchi", "Camellia sinensis"], bread: ["Okonomiyaki", "Kutia"], dessert: ["Haggis", "Aspic", "Congee", "Yorkshire pudding", "Black pudding"], sauce: ["Chateaubriand"],
    currency: ["Binance", "FTX", "Bitfinex"], writer_es: ["Dav Pilkey", "Eduardo Galeano"],
  },
  // Extra spellings. They win over any other answer that claims the same word
  alias: {
    videogame: [["The Legend of Zelda: Ocarina of Time", "Zelda", "The Legend of Zelda"]],
    peace: [["International Committee of the Red Cross", "Red Cross", "Cruz Roja", "ICRC", "CICR"], ["Médecins Sans Frontières", "Doctors Without Borders", "Médicos Sin Fronteras", "MSF"], ["European Union", "EU", "UE"], ["United Nations", "UN", "ONU"], ["Amnesty International", "Amnesty", "Amnistía"], ["Mother Teresa", "Teresa of Calcutta", "Madre Teresa"], ["14th Dalai Lama", "Dalai Lama", "Tenzin Gyatso"], ["Malala Yousafzai", "Malala"], ["Martin Luther King, Jr.", "Martin Luther King", "MLK"], ["UNICEF", "United Nations Children's Fund"]],
    bird: [["Common blackbird", "mirlo", "blackbird"], ["European robin", "petirrojo", "robin"], ["House sparrow", "gorrión", "sparrow"], ["Columbidae", "pigeon", "dove", "paloma"]],
    mammal: [["Cat", "cats", "gatos"], ["Cattle", "cow", "cows", "bull", "vaca", "toro"], ["Human", "person", "ser humano", "humano"], ["Hedgehog", "erizo"]],
    insect: [["Mantis", "praying mantis", "mantis religiosa"]],
  },
  // Spanish name to show
  es: { peace: [["International Committee of the Red Cross", "Comité Internacional de la Cruz Roja"], ["Médecins Sans Frontières", "Médicos Sin Fronteras"], ["European Union", "Unión Europea"], ["United Nations", "Naciones Unidas"], ["Amnesty International", "Amnistía Internacional"], ["Mother Teresa", "Teresa de Calcuta"], ["14th Dalai Lama", "Dalái Lama"], ["World Food Programme", "Programa Mundial de Alimentos"], ["International Labour Organization", "Organización Internacional del Trabajo"]], mammal: [["Human", "Ser humano"], ["Cattle", "Vaca"], ["Hedgehog", "Erizo"]], bird: [["European robin", "Petirrojo europeo"], ["Common blackbird", "Mirlo común"], ["Columbidae", "Paloma"], ["House sparrow", "Gorrión común"]] },
  // Everyday answers Wikidata files somewhere else: [Wikipedia title, Spanish name, Wikidata number, languages (roughly), other spellings...]
  add: {
    mammal: [["Horse", "Caballo", 726, 240, "mare", "stallion", "pony", "yegua"]],
    bird: [["Eagle", "Águila", 2092297, 150], ["Falcon", "Halcón", 43489, 100], ["Vulture", "Buitre", 123120, 90], ["Duck", "Pato", 3736439, 150], ["Parrot", "Loro", 31431, 130, "papagayo"]],
    fish: [["Tuna", "Atún", 6146274, 100], ["Salmon", "Salmón", 2796766, 100], ["Trout", "Trucha", 2258881, 70], ["Sardine", "Sardina", 5141254, 70], ["Cod", "Bacalao", 13194939, 70]],
    insect: [["Coccinellidae", "Mariquita", 25327, 100, "ladybird", "ladybug", "ladybird beetle", "mariquitas"], ["Weevil", "Gorgojo", 383963, 60, "weevils", "picudo"], ["Butterfly", "Mariposa", 11946202, 150], ["Fly", "Mosca", 25312, 120, "diptera"], ["Wasp", "Avispa", 9458574, 90], ["Cockroach", "Cucaracha", 1661828, 110], ["Grasshopper", "Saltamontes", 18398431, 90], ["Cricket", "Grillo", 3776776, 80]],
    snake: [["Cobra", "Cobra", 2303322, 80], ["Rattlesnake", "Serpiente de cascabel", 10282840, 60, "cascabel"]],
    bone: [["Skull", "Cráneo", 13147, 90, "cranium", "calavera"]],
    spice: [["Cumin", "Comino", 132624, 90], ["Black pepper", "Pimienta negra", 43084, 120, "pepper", "pimienta"], ["Sumac", "Zumaque", 157649, 60], ["Turmeric", "Cúrcuma", 42562, 110], ["Vanilla", "Vainilla", 13241, 100], ["Clove", "Clavo", 26736, 100, "clavo de olor", "cloves"], ["Coriander", "Cilantro", 41611, 100], ["Rosemary", "Romero", 102240169, 90], ["Thyme", "Tomillo", 3215980, 80], ["Ginger", "Jengibre", 35625, 120]],
    vegetable: [["Potato", "Patata", 10998, 190, "papa"], ["Onion", "Cebolla", 23485, 170]],
    film: [["Titanic (1997 film)", "Titanic", 0, 100]],
    videogame: [["Tetris", "Tetris", 0, 80]],
    heritage: [["Alhambra", "Alhambra", 0, 90, "la alhambra"]],
    fruit: [["Pear", "Pera", 434, 120], ["Strawberry", "Fresa", 13158, 110], ["Watermelon", "Sandía", 17507129, 130], ["Pineapple", "Piña", 1493, 140], ["Cherry", "Cereza", 196, 100], ["Lemon", "Limón", 500, 130], ["Peach", "Melocotón", 13189, 130, "durazno"]],
  },
};
// The one-line description must match, or the answer is left out completely
export const MUST = { unit: /unit|measure/, pasta: /pasta|noodle|spaghetti|macaroni|gnocc|lasagn/, language: /language|dialect|idiom/, "fish.common": /fish|shark|\beels?\b|\brays?\b/,
  creature: /creature|monster|dragon|beast|spirit|demon|giant|being|hybrid|animal|serpent|snake|bird|horse|cryptid|ghost|undead|vampire|folklore|legendary|mytholog/ };
// ...and must not match this
export const NOT = { sport: /video game|olympic|esport|championship|tournament|puzzle|\bart\b|season/, clothing: /\border\b|award|medal|decoration|honou?r|military|knight|relic|tobacco|smok|body art/,
  creature: /\bgods?\b|goddess|deity|deities|\btitan\b|angel|prophet|\bking\b|\bhero\b|novel|film|comic|video game|christian|islam|hindu|bibl|religio/, character: /hindu|bibl|saint|religio|prophet|antisemit|racis|buddh|islam|quran|propaganda/,
  instrument: /clock|voice|toy|recording|transducer|software|virtual|\bbell of\b/ };
// Lists where the full name carries a word nobody types: [English, Spanish]
export const TRIM = { language: [/ language$/, /^(idioma|lengua) /i], city: [/, .*$/, /, .*$/], spanish_town: [/, .*$/, /, .*$/] };
