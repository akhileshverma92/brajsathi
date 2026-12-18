import { Destination } from "@/types";

export const destinations: Destination[] = [
  {
    id: "vrindavan",
    slug: "vrindavan",
    name: "Vrindavan",
    tagline: "Sacred Groves, Evening Aartis & Centuries-Old Shrines",
    description:
      "The spiritual heart of Braj, known for narrow temple lanes, serene Yamuna ghats, and vibrant evening kirtans.",
    history:
      "Vrindavan is celebrated as the town where Krishna spent his childhood days. Over the centuries, saints and devotees established hundreds of temples—from 16th-century sandstone shrines like Madan Mohan and Govind Devji to modern marble landmarks like Prem Mandir.",
    image: "/images/destinations/vrindavan.svg",
    attractionCount: 24,
    bestTimeToVisit: "October to March (pleasant mornings and evenings)",
    nearestRailStation: "Mathura Junction (approx. 14 km)",
    distanceFromMathura: "14 km",
    highlights: [
      "Banke Bihari Temple & narrow heritage lanes",
      "Illuminated evening darshan at Prem Mandir",
      "Tranquil Keshi Ghat along the Yamuna",
      "Historic Goswami temples around Seva Kunj",
    ],
    mapQuery: "Vrindavan Uttar Pradesh",
    featuredCategories: ["Temples", "Ghats", "Gardens", "Spiritual Attractions"],
  },
  {
    id: "mathura",
    slug: "mathura",
    name: "Mathura",
    tagline: "Ancient Heritage City & Sacred Yamuna Ghats",
    description:
      "The gateway to Braj Bhoomi and the main rail hub, blending ancient riverfront ghats with bustling bazaar streets.",
    history:
      "One of India's oldest living cities, Mathura sits along the western bank of the Yamuna River. Historically a major cultural and sculptural centre, today it serves as the primary arrival point for pilgrims heading into Vrindavan, Govardhan, and Barsana.",
    image: "/images/destinations/mathura.svg",
    attractionCount: 18,
    bestTimeToVisit: "October to March",
    nearestRailStation: "Mathura Junction (in city)",
    distanceFromMathura: "0 km (Hub)",
    highlights: [
      "Vishram Ghat evening Yamuna Aarti",
      "Dwarkadhish Temple in the old bazaar",
      "Krishna Janmasthan heritage complex",
      "Traditional Mathura Peda sweet shops",
    ],
    mapQuery: "Mathura Uttar Pradesh",
    featuredCategories: ["Temples", "Ghats", "Historical Places"],
  },
  {
    id: "barsana",
    slug: "barsana",
    name: "Barsana",
    tagline: "Hilltop Shriji Temple & Vibrant Braj Traditions",
    description:
      "A scenic town nestled around Brahmagiri hill, famed for the hilltop Radha Rani Temple and peaceful surroundings.",
    history:
      "Associated with Radha Rani's childhood, Barsana is surrounded by four gentle hills. Visitors climb stone steps—or take a winding road—to reach the red-and-white sandstone Shriji Temple overlooking the Braj plains.",
    image: "/images/destinations/barsana.svg",
    attractionCount: 11,
    bestTimeToVisit: "October to March (very crowded during Holi)",
    nearestRailStation: "Mathura Junction (approx. 48 km)",
    distanceFromMathura: "48 km",
    highlights: [
      "Radha Rani (Shriji) Temple on Brahmagiri hill",
      "Prem Sarovar & tranquil kunds nearby",
      "Panoramic countryside views from the temple terrace",
      "Easy half-day pairing with nearby Nandgaon",
    ],
    mapQuery: "Barsana Uttar Pradesh",
    featuredCategories: ["Temples", "Historical Places", "Spiritual Attractions"],
  },
  {
    id: "govardhan",
    slug: "govardhan",
    name: "Govardhan",
    tagline: "Sacred Parikrama Path & Sandstone Kunds",
    description:
      "A serene pilgrimage town centred around the 21 km Govardhan Hill parikrama route and historic stepwells.",
    history:
      "Pilgrims from across the country visit Govardhan to walk the traditional 21-kilometre parikrama around Giriraj Ji. Along the route lie peaceful water tanks like Kusum Sarovar, Manasi Ganga, and Radha Kund.",
    image: "/images/destinations/govardhan.svg",
    attractionCount: 14,
    bestTimeToVisit: "October to February (ideal for walking parikrama)",
    nearestRailStation: "Mathura Junction (approx. 24 km)",
    distanceFromMathura: "24 km",
    highlights: [
      "21 km Govardhan Parikrama path (walk or e-rickshaw)",
      "Kusum Sarovar sandstone chhatris",
      "Daan Ghati & Mukharavind temples",
      "Quiet evening reflection by Manasi Ganga",
    ],
    mapQuery: "Govardhan Uttar Pradesh",
    featuredCategories: ["Temples", "Ghats", "Historical Places", "Spiritual Attractions"],
  },
  {
    id: "nandgaon",
    slug: "nandgaon",
    name: "Nandgaon",
    tagline: "Hilltop Nand Bhavan & Quiet Village Charm",
    description:
      "A calm, less-crowded Braj village crowned by the Nand Bhavan temple on Nandishwar hill.",
    history:
      "Located just a short drive from Barsana, Nandgaon offers an unhurried glimpse into rural Braj. The main Nand Bhavan temple sits atop Nandishwar hill and looks out over fields and sacred ponds like Pan Sarovar.",
    image: "/images/destinations/nandgaon.svg",
    attractionCount: 8,
    bestTimeToVisit: "October to March",
    nearestRailStation: "Mathura Junction (approx. 52 km)",
    distanceFromMathura: "52 km",
    highlights: [
      "Nand Bhavan Temple atop Nandishwar hill",
      "Peaceful courtyard & views of rural Braj",
      "Pan Sarovar & Ter Kadamb nearby",
      "Short 15-minute drive from Barsana",
    ],
    mapQuery: "Nandgaon Uttar Pradesh",
    featuredCategories: ["Temples", "Gardens", "Spiritual Attractions"],
  },
];
