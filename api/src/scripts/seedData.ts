// Sample content for the demo listings. The places are real, the hosts and experiences are not.

type Spot = "food" | "area" | "art" | "old" | "water" | "hill";

export type City = {
  name: string;
  timeZone: string;
  host: string;
  dish: string;
  ride: string;
  place: Record<Spot, string>;
  meet: Record<Spot, string>;
};

const berlin = "Europe/Berlin";

export const CITIES: City[] = [
  {
    name: "Berlin", timeZone: berlin, host: "Lena Hoffmann", dish: "Dumpling", ride: "Tempelhofer Feld",
    place: { food: "Kreuzberg", area: "Prenzlauer Berg", art: "Friedrichshain", old: "Mitte", water: "Spree", hill: "Teufelsberg" },
    meet: { food: "Markthalle Neun, Eisenbahnstraße", area: "U-Bahn Eberswalder Straße", art: "Warschauer Straße station", old: "Neptune Fountain, Alexanderplatz", water: "Monbijou Park, by the river", hill: "S-Bahn Grunewald" },
  },
  {
    name: "Munich", timeZone: berlin, host: "Max Bauer", dish: "Bavarian", ride: "Isar",
    place: { food: "Viktualienmarkt", area: "Glockenbach", art: "Werksviertel", old: "Altstadt", water: "Starnberg Lake", hill: "Olympiaberg" },
    meet: { food: "The maypole at Viktualienmarkt", area: "Gärtnerplatz", art: "Ostbahnhof, Friedenstraße exit", old: "Fischbrunnen, Marienplatz", water: "Starnberg station, lake side", hill: "U-Bahn Olympiazentrum" },
  },
  {
    name: "Hamburg", timeZone: berlin, host: "Jonas Petersen", dish: "Fresh Fish", ride: "Elbe",
    place: { food: "Schanzenviertel", area: "Ottensen", art: "St. Pauli", old: "Speicherstadt", water: "Alster", hill: "Harburg Hills" },
    meet: { food: "S-Bahn Sternschanze", area: "Altona station, Ottensen side", art: "U-Bahn St. Pauli", old: "U-Bahn Baumwall", water: "Jungfernstieg, by the piers", hill: "S-Bahn Neuwiedenthal" },
  },
  {
    name: "Cologne", timeZone: berlin, host: "Miriam Schmitz", dish: "Rhineland", ride: "Rhine",
    place: { food: "Belgian Quarter", area: "Agnesviertel", art: "Ehrenfeld", old: "Old Town", water: "Rhine", hill: "Drachenfels" },
    meet: { food: "Brüsseler Platz", area: "Ebertplatz", art: "Köln-Ehrenfeld station", old: "Cathedral square, main entrance", water: "Hohenzollern Bridge, old town side", hill: "Königswinter station" },
  },
  {
    name: "Frankfurt", timeZone: berlin, host: "Elif Yilmaz", dish: "Green Sauce", ride: "Main",
    place: { food: "Kleinmarkthalle", area: "Sachsenhausen", art: "Ostend", old: "Römerberg", water: "Main", hill: "Feldberg" },
    meet: { food: "Kleinmarkthalle, main entrance", area: "Eiserner Steg, south side", art: "Ostbahnhof", old: "Fountain of Justice, Römerberg", water: "Eiserner Steg, north side", hill: "Oberursel-Hohemark station" },
  },
  {
    name: "Dublin", timeZone: "Europe/Dublin", host: "Aoife Byrne", dish: "Soda Bread", ride: "Dublin Bay",
    place: { food: "Liberties", area: "Portobello", art: "Smithfield", old: "Medieval Dublin", water: "Liffey", hill: "Howth" },
    meet: { food: "St. Patrick's Cathedral, main gate", area: "Portobello Harbour", art: "Smithfield Square", old: "Christ Church Cathedral", water: "Grand Canal Dock", hill: "Howth DART station" },
  },
  {
    name: "Amsterdam", timeZone: "Europe/Amsterdam", host: "Sanne de Vries", dish: "Dutch Pancake", ride: "Amstel",
    place: { food: "De Pijp", area: "Oud-West", art: "NDSM", old: "Jordaan", water: "Canal Belt", hill: "Zandvoort Dunes" },
    meet: { food: "Albert Cuyp Market, Ferdinand Bolstraat side", area: "De Hallen, main entrance", art: "NDSM ferry landing", old: "Westerkerk, main door", water: "Skinny Bridge, on the Amstel", hill: "Zandvoort aan Zee station" },
  },
  {
    name: "Paris", timeZone: "Europe/Paris", host: "Camille Laurent", dish: "French Pastry", ride: "Seine",
    place: { food: "Marais", area: "Canal Saint-Martin", art: "Belleville", old: "Latin Quarter", water: "Seine", hill: "Montmartre" },
    meet: { food: "Saint-Paul metro", area: "Jacques Bonsergent metro", art: "Belleville metro", old: "Saint-Michel fountain", water: "Pont Neuf, lower quay", hill: "Abbesses metro" },
  },
  {
    name: "Barcelona", timeZone: "Europe/Madrid", host: "Marta Puig", dish: "Paella", ride: "Barceloneta",
    place: { food: "El Born", area: "Gràcia", art: "Poblenou", old: "Gothic Quarter", water: "Port Vell", hill: "Tibidabo" },
    meet: { food: "Santa Caterina Market", area: "Plaça de la Vila de Gràcia", art: "Poblenou metro", old: "Plaça Sant Jaume", water: "Columbus Monument", hill: "Peu del Funicular station" },
  },
  {
    name: "Lisbon", timeZone: "Europe/Lisbon", host: "Tiago Almeida", dish: "Pastel de Nata", ride: "Belém",
    place: { food: "Mouraria", area: "Príncipe Real", art: "Marvila", old: "Alfama", water: "Tagus", hill: "Sintra" },
    meet: { food: "Martim Moniz square", area: "Jardim do Príncipe Real", art: "Braço de Prata station", old: "Santa Apolónia station", water: "Cais do Sodré river terminal", hill: "Sintra station" },
  },
];

type Activity = {
  meet: Spot;
  titles: (c: City) => [string, string];
  about: (c: City) => string;
  steps: (c: City) => string[];
  included: string[];
  minutes: number[];
  hours: number[]; // start times that make sense, in the city's own time
  price: [number, number]; // euros
  maxGroup: number;
};

// Titles keep words like "Food Walk", because the web app picks the photo from them.
export const ACTIVITIES: Activity[] = [
  {
    meet: "food",
    titles: (c) => [`${c.place.food} Food Walk`, `Evening Food Walk in ${c.place.food}`],
    about: (c) => `Eat your way through ${c.place.food} with someone who shops there every week. We stop at five small places, most of them family run, and you taste something at each one. Come hungry: by the end you will have had a full meal.\n\nTell me about allergies when we meet and I will plan around them. The route is flat and we walk about two kilometres.`,
    steps: (c) => ["Meet the group and talk about what everyone eats", `Two market stalls in ${c.place.food}`, "A hot dish at a family kitchen", "Something sweet, and a list of my favourite places to take home"],
    included: ["Five tastings", "One soft drink or coffee", "A map with more places to try"],
    minutes: [150, 180], hours: [11, 12, 17], price: [35, 65], maxGroup: 10,
  },
  {
    meet: "area",
    titles: (c) => [`${c.dish} Cooking Class`, `Cooking Class at Home in ${c.place.area}`],
    about: (c) => `We cook together at one long table in my kitchen in ${c.place.area}. Everyone gets a job, nobody just watches, and you learn the small tricks that cookbooks leave out.\n\nYou do not need any experience. When the food is ready we sit down and eat everything we made.`,
    steps: () => ["Coffee and a look at the ingredients", "Prepare the dough and the filling together", "Cook in pairs, with help when you want it", "Eat at the long table"],
    included: ["All ingredients", "Apron for the day", "Lunch or dinner", "The recipes by email"],
    minutes: [180, 210], hours: [10, 16, 17], price: [55, 95], maxGroup: 8,
  },
  {
    meet: "area",
    titles: (c) => [`Beginner Pottery Workshop`, `Pottery Workshop in ${c.place.area}`],
    about: (c) => `Make your first bowl on the wheel in a small studio in ${c.place.area}. I show you every step slowly, then you get your own wheel and as many tries as you need. The first one always collapses, and that is part of the fun.\n\nWear something that can get dirty. Your best piece is fired and glazed, and you can pick it up about three weeks later.`,
    steps: () => ["See how a bowl is made, from clay to rim", "Practise centring the clay", "Make two or three pieces of your own", "Choose the one to fire and its colour"],
    included: ["Clay and tools", "Your own wheel", "Firing and glazing of one piece", "Tea"],
    minutes: [120, 150], hours: [10, 14, 18], price: [45, 80], maxGroup: 7,
  },
  {
    meet: "old",
    titles: (c) => [`${c.ride} Bike Tour`, `Slow Bike Tour through ${c.name}`],
    about: (c) => `See ${c.name} the way people who live here do, on a bike and without a rush. We ride on quiet streets and cycle paths, stop often, and finish with a drink.\n\nThe route is about 15 kilometres and mostly flat. If you can ride a bike, you can do this tour.`,
    steps: (c) => ["Choose a bike and a helmet that fit", `Ride out towards ${c.ride}`, "A break with time for photos", "Back through the quiet streets, then a drink together"],
    included: ["Bike and helmet", "One drink", "Rain poncho if we need it"],
    minutes: [150, 180], hours: [10, 14], price: [25, 45], maxGroup: 10,
  },
  {
    meet: "art",
    titles: (c) => [`${c.place.art} Street Art Tour`, `Street Art Tour with a Local Painter`],
    about: (c) => `${c.place.art} changes every month, because new walls get painted all the time. I paint here myself, so I can tell you who made what, how they did it and what the symbols mean.\n\nAt the end you get a can and a legal wall to try it yourself.`,
    steps: (c) => [`The big walls of ${c.place.art}`, "Small works most people walk past", "How stencils and spray cans work", "Your turn on a legal wall"],
    included: ["Spray cans and gloves", "A mask"],
    minutes: [120, 150], hours: [11, 14, 15], price: [20, 35], maxGroup: 12,
  },
  {
    meet: "old",
    titles: (c) => [`Golden Hour Photography Walk`, `${c.place.old} Photography Walk`],
    about: (c) => `Walk through ${c.place.old} with a photographer and come home with pictures you want to print. We look for light, reflections and people, and I help you with your own camera or phone.\n\nAny camera is fine. A phone is enough, as long as it is charged.`,
    steps: (c) => ["Three simple rules for a better picture", `Corners of ${c.place.old} with good light`, "Portraits of each other", "Look at the results over coffee"],
    included: ["Tips for your own camera", "Coffee", "Five edited portraits of you"],
    minutes: [120, 150], hours: [9, 15], price: [30, 55], maxGroup: 8,
  },
  {
    meet: "area",
    titles: (c) => [`Small Cellar Wine Tasting`, `Wine Tasting in ${c.place.area}`],
    about: (c) => `Six wines, good bread and no complicated words. We sit in a small cellar in ${c.place.area} and taste wines from growers I know personally. I tell you their stories, and you find out what you actually like.\n\nFor adults only. There is always water and something to eat.`,
    steps: () => ["A first glass and a quick hello", "Three white wines, side by side", "Three red wines with cheese and bread", "Have another glass of your favourite"],
    included: ["Six wines", "Bread, cheese and olives", "Water"],
    minutes: [120, 150], hours: [17, 18, 19], price: [40, 70], maxGroup: 12,
  },
  {
    meet: "water",
    titles: (c) => [`${c.place.water} Boat Cruise`, `Boat Cruise with a Local Skipper`],
    about: (c) => `See ${c.name} from the water on a small open boat. No loudspeaker and no crowd, just a few people, a blanket and a skipper who grew up here.\n\nWe go in light rain too. If there is a storm, I will write to you and we agree on a new date.`,
    steps: () => ["Come on board and pick a seat", "Out past the famous buildings", "Into the quieter parts where big boats cannot go", "Back with a warm drink"],
    included: ["Blankets", "A hot or cold drink", "Life jackets in every size"],
    minutes: [90, 120], hours: [11, 14, 16], price: [30, 60], maxGroup: 10,
  },
  {
    meet: "water",
    titles: (c) => [`${c.place.water} Kayak Trip`, `Calm Water Kayak Trip for Beginners`],
    about: (c) => `Paddle through ${c.name} in a stable two person kayak. We start with a short lesson on land, then stay in calm water the whole time.\n\nYou need to be able to swim. Bring a towel and dry socks, because some water always finds a way in.`,
    steps: () => ["Get your gear and learn the basics on land", "First metres in calm water", "Paddle to a spot you can only reach by boat", "Dry clothes and tea"],
    included: ["Kayak and paddle", "Life jacket", "Dry bag for your phone", "Tea"],
    minutes: [120, 180], hours: [9, 10, 13], price: [35, 60], maxGroup: 10,
  },
  {
    meet: "old",
    titles: (c) => [`${c.place.old} History Walk`, `Hidden Courtyards History Walk`],
    about: (c) => `The streets of ${c.place.old} are full of stories that are not on the signs. I studied history here and I like the small ones best: the baker, the smuggler, the neighbour who hid a whole library.\n\nWe walk slowly, about two kilometres, with places to sit along the way.`,
    steps: (c) => ["Meet and look at an old map of the city", `Through the back streets of ${c.place.old}`, "A courtyard that most visitors miss", "Questions and coffee tips"],
    included: ["Copies of old maps and photos"],
    minutes: [90, 120], hours: [10, 11, 15], price: [15, 30], maxGroup: 14,
  },
  {
    meet: "area",
    titles: (c) => [`Coffee Roasting for Beginners`, `Coffee Roasting Class in ${c.place.area}`],
    about: (c) => `Find out why the same bean can taste like berries or like chocolate. In my small roastery in ${c.place.area} we roast two batches together, listen for the first crack and taste the difference.\n\nYou take home a bag of the coffee you roasted yourself.`,
    steps: () => ["Smell and compare green beans", "Roast a light and a dark batch", "Taste them side by side", "Pack your own bag"],
    included: ["All the coffee you can taste", "250 g of your own roast", "A short guide for home"],
    minutes: [90, 120], hours: [10, 13, 15], price: [35, 60], maxGroup: 8,
  },
  {
    meet: "hill",
    titles: (c) => [`${c.place.hill} Sunrise Hike`, `Easy Sunrise Hike with Breakfast`],
    about: (c) => `Getting up early is hard, but the view from ${c.place.hill} is worth it. We walk up in the dark with head torches, watch the sun come up and have breakfast outside.\n\nThe path is easy and takes about an hour each way. Wear warm layers and shoes with a good grip.`,
    steps: (c) => ["Meet in the dark and get a head torch", `Walk up to ${c.place.hill}`, "Watch the sun come up", "Breakfast outside, then back down"],
    included: ["Head torch", "Breakfast with hot coffee or tea"],
    minutes: [180, 210], hours: [6], price: [20, 40], maxGroup: 12,
  },
];
