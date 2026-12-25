// Every question built from Wikidata: id | category | minimum Wikipedia languages | English | Spanish | rule
// Rules:  is Q1,Q2 = instance of (or of a subclass) · sub Q1 = also subclasses · taxon Q1 = descends from · job Q1 [from Q2,Q3] = occupation, citizenship
//         award Q1 · post Q1 = position held · by Q1 = author · heritage Q1 · genre Q1.   "-Q9" removes that class or taxon.
export const TOPICS = `
mammal|Nature|12|Name a mammal|Nombra un mamífero|taxon Q7377
bird|Nature|14|Name a bird|Nombra un ave|taxon Q5113
reptile|Nature|10|Name a reptile|Nombra un reptil|taxon Q10811 -Q5113 -Q430
amphibian|Nature|8|Name an amphibian|Nombra un anfibio|taxon Q10908
fish|Nature|12|Name a fish|Nombra un pez|taxon Q127282,Q25371
insect|Nature|12|Name an insect|Nombra un insecto|taxon Q1390
shark|Nature|6|Name a shark|Nombra un tiburón|taxon Q7372
snake|Nature|6|Name a snake|Nombra una serpiente|taxon Q16986904
dinosaur|Nature|8|Name a dinosaur|Nombra un dinosaurio|taxon Q430 -Q5113
primate|Nature|6|Name a primate|Nombra un primate|taxon Q7380
dogbreed|Nature|5|Name a dog breed|Nombra una raza de perro|is Q39367
catbreed|Nature|4|Name a cat breed|Nombra una raza de gato|is Q43577
cheese|Food|4|Name a cheese|Nombra un queso|sub Q10943
fruit|Food|8|Name a fruit|Nombra una fruta|sub Q3314483
vegetable|Food|8|Name a vegetable|Nombra una verdura u hortaliza|sub Q11004
spice|Food|6|Name a spice or herb|Nombra una especia o hierba aromática|sub Q42527,Q207123
pasta|Food|3|Name a type of pasta|Nombra un tipo de pasta|sub Q178
cocktail|Food|4|Name a cocktail|Nombra un cóctel|sub Q134768
sauce|Food|5|Name a sauce|Nombra una salsa|sub Q178359
bread|Food|5|Name a type of bread|Nombra un tipo de pan|sub Q7802
dessert|Food|7|Name a dessert|Nombra un postre|sub Q182940
bone|Science|8|Name a bone|Nombra un hueso|sub Q265868
disease|Science|15|Name an infectious disease|Nombra una enfermedad infecciosa|sub Q18123741
mineral|Science|12|Name a mineral|Nombra un mineral|is Q12089225
rock|Science|10|Name a type of rock|Nombra un tipo de roca|sub Q8063
moon|Science|15|Name a moon in the Solar System|Nombra una luna del sistema solar|is Q2537
constellation|Science|20|Name a constellation|Nombra una constelación|is Q8928
language_code|Science|10|Name a programming language|Nombra un lenguaje de programación|is Q9143
unit|Science|12|Name a unit of measurement|Nombra una unidad de medida|is Q47574 -Q8142
probe|Science|10|Name a space probe|Nombra una sonda espacial|is Q26529
theorem|Science|10|Name a theorem|Nombra un teorema|is Q65943
river|Geography|35|Name a river|Nombra un río|is Q4022
lake|Geography|25|Name a lake|Nombra un lago|is Q23397
mountain|Geography|30|Name a mountain|Nombra una montaña|is Q8502
volcano|Geography|15|Name a volcano|Nombra un volcán|is Q8072
desert|Geography|10|Name a desert|Nombra un desierto|is Q8514
island|Geography|35|Name an island|Nombra una isla|is Q23442
sea|Geography|12|Name a sea|Nombra un mar|is Q165
city|Geography|80|Name a city|Nombra una ciudad|is Q515
spanish_town|Geography|30|Name a town or city in Spain|Nombra una ciudad o un pueblo de España|is Q2074737
language|Geography|30|Name a language|Nombra un idioma|is Q34770 -Q9143 -Q629206
currency|Geography|12|Name a currency, past or present|Nombra una moneda, actual o antigua|is Q8142
natpark|Geography|10|Name a national park|Nombra un parque nacional|is Q46169
castle|Geography|12|Name a castle|Nombra un castillo|is Q23413
museum|Geography|18|Name a museum|Nombra un museo|is Q33506
bridge|Geography|12|Name a bridge|Nombra un puente|is Q12280
heritage|Geography|40|Name a World Heritage Site|Nombra un lugar Patrimonio de la Humanidad|heritage Q9259
skyscraper|Geography|12|Name a skyscraper|Nombra un rascacielos|is Q11303
painter|People|35|Name a painter|Nombra a un pintor o pintora|job Q1028181
painter_es|People|8|Name a painter from Spain|Nombra a un pintor o pintora de España|job Q1028181 from Q29,Q80702,Q179293,Q217196
writer_es|People|12|Name a writer from Spain|Nombra a un escritor o escritora de España|job Q36180,Q49757,Q6625963,Q214917 from Q29,Q80702,Q179293,Q217196
actor_es|People|12|Name an actor from Spain|Nombra a un actor o actriz de España|job Q33999,Q10800557,Q10798782 from Q29
singer_es|People|10|Name a singer from Spain|Nombra a un o una cantante de España|job Q177220 from Q29
novelist|People|45|Name a novelist|Nombra a un o una novelista|job Q6625963
poet|People|50|Name a poet|Nombra a un o una poeta|job Q49757
composer|People|50|Name a composer|Nombra a un compositor o compositora|job Q36834
physicist|People|35|Name a physicist|Nombra a un físico o física|job Q169470
mathematician|People|35|Name a mathematician|Nombra a un matemático o matemática|job Q170790
philosopher|People|45|Name a philosopher|Nombra a un filósofo o filósofa|job Q4964182
astronaut|People|18|Name an astronaut or cosmonaut|Nombra a un o una astronauta|job Q11631
director|People|35|Name a film director|Nombra a un director o directora de cine|job Q2526255
f1|People|10|Name a Formula One driver|Nombra a un piloto de Fórmula 1|job Q10841764
tennis|People|25|Name a tennis player|Nombra a un o una tenista|job Q10833314
chessplayer|People|15|Name a chess player|Nombra a un o una ajedrecista|job Q10873124
footballer|People|50|Name a footballer|Nombra a un o una futbolista|job Q937857
rapper|People|25|Name a rapper|Nombra a un rapero o rapera|job Q2252262
architect|People|25|Name an architect|Nombra a un arquitecto o arquitecta|job Q42973
explorer|People|20|Name an explorer|Nombra a un explorador o exploradora|job Q11900058
pope|People|20|Name a pope|Nombra a un papa|post Q19546
emperor|People|20|Name a Roman emperor|Nombra a un emperador romano|post Q842606
peace|People|15|Name a Nobel Peace Prize winner|Nombra a alguien con el Nobel de la Paz|award Q35637
nobel_lit|People|15|Name a winner of the Nobel Prize in Literature|Nombra a alguien con el Nobel de Literatura|award Q37922
film|Works|35|Name a film|Nombra una película|is Q11424
animated|Works|25|Name an animated film|Nombra una película de animación|is Q202866
novel|Works|25|Name a novel|Nombra una novela|genre Q8261
opera|Works|10|Name an opera|Nombra una ópera|genre Q1344
musical|Works|8|Name a stage musical|Nombra un musical|genre Q2743
videogame|Works|18|Name a video game|Nombra un videojuego|is Q7889
tvseries|Works|35|Name a TV series|Nombra una serie de televisión|is Q5398426
painting|Works|12|Name a famous painting|Nombra un cuadro famoso|is Q3305213
manga|Works|15|Name a manga|Nombra un manga|is Q21198342,Q8274
instrument|Culture|12|Name a musical instrument|Nombra un instrumento musical|sub Q34379
band|Culture|12|Name a band|Nombra un grupo de música|is Q215380
genre|Culture|20|Name a music genre|Nombra un género musical|is Q188451
dance|Culture|8|Name a dance|Nombra un baile|sub Q11639
sport|Culture|18|Name a sport|Nombra un deporte|is Q31629
martial|Culture|8|Name a martial art|Nombra un arte marcial|sub Q11417
greek|Culture|15|Name a Greek god or goddess|Nombra un dios o diosa de Grecia|is Q22989102
egyptian|Culture|10|Name an Egyptian god or goddess|Nombra un dios o diosa de Egipto|is Q146083
norse|Culture|8|Name a Norse god or goddess|Nombra un dios o diosa de la mitología nórdica|is Q16513881
creature|Culture|15|Name a mythical creature|Nombra una criatura mitológica|sub Q2239243
character|Culture|18|Name a fictional character|Nombra un personaje de ficción|is Q95074
pokemon|Culture|10|Name a Pokémon|Nombra un Pokémon|is Q3966183
carbrand|Culture|12|Name a car maker|Nombra un fabricante de coches|is Q786820
boardgame|Culture|5|Name a board or card game|Nombra un juego de mesa o de cartas|sub Q131436,Q142714
colour|Culture|10|Name a colour|Nombra un color|is Q1075
clothing|Culture|10|Name an item of clothing|Nombra una prenda de ropa|sub Q11460
typeface|Culture|5|Name a font|Nombra una tipografía|is Q17451
battle|History|25|Name a battle|Nombra una batalla|is Q178561
war|History|30|Name a war|Nombra una guerra|is Q198
ship|History|12|Name a ship|Nombra un barco|is Q11446
airline|Culture|20|Name an airline|Nombra una aerolínea|is Q46970
`.trim().split("\n").map(l => { const [id, cat, min, en, es, rule] = l.split("|"); return { id, cat, min: +min, en, es, rule }; });
// "Dog", "cow" or "eagle" are everyday names, outside Wikidata's scientific tree. Each animal question gets a second list with them.
const COMMON = { mammal: "Q7377,Q110551885,Q57814795,Q57812611", bird: "Q5113", reptile: "Q10811,Q2102", amphibian: "Q10908", fish: "Q152,Q127282", insect: "Q1390", snake: "Q2102,Q16986904", primate: "Q7380" };
export const LISTS = [...TOPICS, ...Object.entries(COMMON).map(([id, g]) => ({ id: id + ".common", min: 5, rule: "common " + g }))];
