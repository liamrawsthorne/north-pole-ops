// Made-up sample families and starting data for the demo. Nothing here is real.

export const FAMILY = {
  parent: "Dan",
  child: "Maya",
  age: 7,
  street: "Birch Lane",
};

// The day after which wish changes count as late changes (month is 1-based).
export const CUTOFF = { month: 12, day: 20 };

export const DEFAULTS = {
  wishlist: {
    items: [
      { id: "horse", name: "Toy horse with a saddle", source: "Drawn in her letter", giver: "santa" },
      { id: "pens", name: "Glitter gel pens", source: "In her letter", giver: "santa", alsoOn: "Grandma" },
      { id: "book", name: "A book about space", source: "Added 2 December", giver: "family" },
      { id: "real-horse", name: "A real horse", source: "In her letter", giver: "reply", note: "Santa will write back about this one" },
    ],
    sent: null,
    sentAt: null,
  },

  niceNotes: [
    { id: "n1", child: "Maya, 7", time: "12:40", text: "Shared her lunch with a new classmate who forgot theirs.", tag: "Sharing", mention: true },
    { id: "n2", child: "Ollie, 5", time: "10:15", text: "Helped his grandad rake up all the leaves in the garden.", tag: "Helping", mention: false },
    { id: "n3", child: "Sam, 9", time: "08:55", text: "Said sorry first after falling out with his sister.", tag: "Owning up", mention: false },
  ],

  workshop: {
    cards: [
      { id: "w1", toy: "Toy horse with saddle", qty: 136, where: "UK and Ireland", stage: "queued" },
      { id: "w2", toy: "Wooden train set", qty: 80, where: "Nordics", stage: "queued" },
      { id: "w3", toy: "Spinning tops", qty: 300, where: "All routes", stage: "queued" },
      { id: "w4", toy: "Toy horse with saddle", qty: 200, where: "Bench 3", stage: "build" },
      { id: "w5", toy: "Rocking sheep", qty: 40, where: "Bench 5", stage: "build" },
      { id: "w6", toy: "Wooden train set", qty: 40, where: "Wheel check", stage: "check" },
      { id: "w7", toy: "Doll's house", qty: 12, where: "Paint drying", stage: "check" },
      { id: "w8", toy: "Spinning tops", qty: 450, where: "Packed by route", stage: "wrapped" },
      { id: "w9", toy: "Building blocks", qty: 220, where: "Packed by route", stage: "wrapped" },
    ],
    late: [
      { id: "l1", who: "Ollie, 5", change: "Red train instead of blue", detail: "Same line, paint swap only", fits: true, status: "open" },
      { id: "l2", who: "Ava, 8", change: "Added a telescope", detail: "Not on this line. The optics team is full.", fits: false, status: "open" },
    ],
  },

  doorstep: null,

  boxing: {
    gifts: {
      horse: { action: "repair", note: "The stirrup snapped." },
    },
    loved: "horse",
    letter: "",
    sentAt: null,
  },
};

export const SHIFTS = [
  { name: "Early", hours: "06:00 to 14:00", elves: 14 },
  { name: "Late", hours: "14:00 to 22:00", elves: 12 },
  { name: "Night", hours: "22:00 to 06:00", elves: 6 },
];

export const KIND_TAGS = ["Sharing", "Helping", "Owning up", "Being brave", "Including others"];

export const ENTRY_OPTIONS = [
  { id: "chimney", label: "Down the chimney" },
  { id: "magic-key", label: "Santa's magic key, front door" },
  { id: "back-door", label: "Back door, by the garden" },
];

export const LEFT_OUT = [
  { id: "mince-pie", label: "Mince pie" },
  { id: "carrot", label: "Carrot for Rudolph" },
  { id: "milk", label: "Glass of milk" },
  { id: "warming", label: "Something warming" },
];

export const BEDTIMES = ["7:30pm", "8:00pm", "8:30pm", "9:00pm", "9:30pm", "Not a chance before 10pm"];

// Other stops on Birch Lane's part of the route, made up.
export const NEARBY_STOPS = [
  { street: "Elm Court", note: "Chimney. Two kids, likely still awake." },
  { street: "Harbour Flats", note: "Fourth floor. Leave by the tree, no snacks." },
];
