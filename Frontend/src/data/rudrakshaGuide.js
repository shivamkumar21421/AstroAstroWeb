// Rudraksha Guide data — 1 Mukhi to 14 Mukhi.
// Traditional (Shastra) associations, kept short. Edit any line you want.
//
// HOW TO LINK A PRODUCT TO A MUKHI:
// In products.js a Rudraksha product needs these two fields:
//   category: "Rudraksha",
//   productType: "5 Mukhi",   // must match the `key` below exactly
// Gems stay as they are: category: "Gems", productType: "Gemstone" / "Bracelet" / "Ring".
//
// No product is required for a type to appear in the guide — if nothing is listed
// for that mukhi yet, the guide shows "Coming soon".

export const rudrakshaTypes = [
  {
    id: "1-mukhi",
    key: "1 Mukhi",
    mukhi: 1,
    name: "1 Mukhi Rudraksha",
    deity: "Lord Shiva",
    planet: "",
    short: "The rarest mukhi — said to hold Lord Shiva himself.",
    description:
      "Traditionally worn for awakening and inner stillness. It is believed to burn away the ego and lead the wearer towards moksha.",
  },
  {
    id: "2-mukhi",
    key: "2 Mukhi",
    mukhi: 2,
    name: "2 Mukhi Rudraksha",
    deity: "Ardhanarishvara (Shiva–Parvati)",
    planet: "Moon",
    short: "Shiva and Shakti in one bead — harmony in relationships.",
    description:
      "Traditionally worn for harmony in marriage and relationships, and for emotional balance and calm.",
  },
  {
    id: "3-mukhi",
    key: "3 Mukhi",
    mukhi: 3,
    name: "3 Mukhi Rudraksha",
    deity: "Agni (Fire)",
    planet: "Mars",
    short: "The fire bead — release from past karma and guilt.",
    description:
      "Traditionally worn to cleanse past karma, let go of guilt and bring energy, courage and good health.",
  },
  {
    id: "4-mukhi",
    key: "4 Mukhi",
    mukhi: 4,
    name: "4 Mukhi Rudraksha",
    deity: "Brahma",
    planet: "Mercury",
    short: "The bead of knowledge — memory and concentration.",
    description:
      "Traditionally worn for memory, focus and clarity of thought. Often recommended for students.",
  },
  {
    id: "5-mukhi",
    key: "5 Mukhi",
    mukhi: 5,
    name: "5 Mukhi Rudraksha",
    deity: "Kalagni Rudra",
    planet: "Jupiter",
    short: "The most common mukhi — health, peace and protection.",
    description:
      "Traditionally worn for good health, peace of mind and protection from negative energy. Considered suitable for every age.",
  },
  {
    id: "6-mukhi",
    key: "6 Mukhi",
    mukhi: 6,
    name: "6 Mukhi Rudraksha",
    deity: "Kartikeya (Skanda)",
    planet: "Venus",
    short: "The bead of willpower — courage and victory.",
    description:
      "Traditionally worn for courage, focus and victory over obstacles.",
  },
  {
    id: "7-mukhi",
    key: "7 Mukhi",
    mukhi: 7,
    name: "7 Mukhi Rudraksha",
    deity: "Mahalakshmi",
    planet: "Saturn",
    short: "The bead of prosperity — wealth and business growth.",
    description:
      "Traditionally worn for wealth, business growth and abundance.",
  },
  {
    id: "8-mukhi",
    key: "8 Mukhi",
    mukhi: 8,
    name: "8 Mukhi Rudraksha",
    deity: "Ganesha",
    planet: "Rahu",
    short: "The remover of obstacles — good for new beginnings.",
    description:
      "Traditionally worn before a new beginning, for success in work and for clear decisions.",
  },
  {
    id: "9-mukhi",
    key: "9 Mukhi",
    mukhi: 9,
    name: "9 Mukhi Rudraksha",
    deity: "Durga (Navadurga)",
    planet: "Ketu",
    short: "The bead of strength — courage and protection.",
    description:
      "Traditionally worn for courage, protection and inner strength in difficult times.",
  },
  {
    id: "10-mukhi",
    key: "10 Mukhi",
    mukhi: 10,
    name: "10 Mukhi Rudraksha",
    deity: "Vishnu",
    planet: "",
    short: "The protector — a shield from negativity.",
    description:
      "Traditionally worn for protection from negative energy and for peace and stability at home.",
  },
  {
    id: "11-mukhi",
    key: "11 Mukhi",
    mukhi: 11,
    name: "11 Mukhi Rudraksha",
    deity: "Hanuman",
    planet: "",
    short: "The bead of valour — fearlessness in tough times.",
    description:
      "Traditionally worn for fearlessness, strength and victory in difficult situations.",
  },
  {
    id: "12-mukhi",
    key: "12 Mukhi",
    mukhi: 12,
    name: "12 Mukhi Rudraksha",
    deity: "Surya (Sun)",
    planet: "Sun",
    short: "The bead of vitality — leadership and confidence.",
    description:
      "Traditionally worn for leadership, confidence, health and a strong presence in public life.",
  },
  {
    id: "13-mukhi",
    key: "13 Mukhi",
    mukhi: 13,
    name: "13 Mukhi Rudraksha",
    deity: "Indra / Kamadeva",
    planet: "",
    short: "The bead of attraction — confidence and fulfilment of desires.",
    description:
      "Traditionally worn for charm, confidence and for one's wishes to be fulfilled.",
  },
  {
    id: "14-mukhi",
    key: "14 Mukhi",
    mukhi: 14,
    name: "14 Mukhi Rudraksha",
    deity: "Hanuman (Deva Mani)",
    planet: "",
    short: "The rarest of the fourteen — the bead of intuition.",
    description:
      "Traditionally worn for intuition, the 'third eye' and deep self-realisation.",
  },
    {
    id: "gauri-shankar",
    key: "Gauri Shankar",
    mukhi: 2,
    name: "Gauri Shankar Rudraksha",
    deity: "Shiva–Parvati",
    planet: "",
    short: "Two beads joined as one — the union of Shiva and Shakti.",
    description:
      "Traditionally worn for harmony in married life, family peace and the blessing of togetherness.",
  },

];

// Find one type by its key ("5 Mukhi")
export function getRudrakshaType(key) {
  return rudrakshaTypes.find((type) => type.key === key) || null;
}

// How many Rudraksha products of this mukhi exist in the catalogue
export function countRudrakshaByType(products, key) {
  return products.filter(
    (item) => item.category === "Rudraksha" && item.productType === key
  ).length;
}
