import { TravelGuide } from "@/types";

export const travelGuides: TravelGuide[] = [
  {
    id: "first-time-vrindavan",
    slug: "how-to-reach-vrindavan",
    title: "First-Time Guide: How to Reach Vrindavan",
    subtitle: "Trains, expressways, and the easiest arrival routes for first-time visitors.",
    category: "Getting Around",
    readTime: "4 min read",
    image: "/images/guides/guide-default.svg",
    summary:
      "A clear, step-by-step overview of reaching Vrindavan from Delhi, Agra, or Mathura Junction without overpaying or getting lost.",
    keyTakeaways: [
      "Mathura Junction is the nearest major railway station (approx. 14 km away).",
      "From Delhi NCR, the Yamuna Expressway takes around 2.5 to 3.5 hours by road.",
      "Pre-agreed e-rickshaws or shared autos are best for the final stretch into temple lanes.",
    ],
    sections: [
      {
        heading: "By Train (Most Convenient)",
        content: [
          "Mathura Junction (MTJ) is well connected to Delhi, Agra, Jaipur, Mumbai, and Kolkata. Once you exit the station, auto-rickshaws and cabs are readily available toward Vrindavan.",
          "Vrindavan also has a small local station, but most express trains stop only at Mathura Junction.",
        ],
      },
      {
        heading: "By Road from Delhi or Agra",
        content: [
          "Driving via the Yamuna Expressway is smooth and straightforward. Take the Vrindavan exit near Mant/Chhatikara depending on your hotel location.",
          "If arriving on a weekend, park at designated outer parking zones such as Chhatikara or near Prem Mandir, as inner temple lanes restrict four-wheelers.",
        ],
      },
    ],
    relatedDestinations: ["Vrindavan", "Mathura"],
    featured: true,
  },
  {
    id: "mathura-to-vrindavan",
    slug: "travel-from-mathura-junction",
    title: "How to Travel from Mathura Junction to Vrindavan",
    subtitle: "Shared autos, private cabs, fares, and what to expect outside the station.",
    category: "Getting Around",
    readTime: "3 min read",
    image: "/images/guides/guide-default.svg",
    summary:
      "Everything you need to know the moment you step out of Mathura Junction, including typical transport options and drop-off points.",
    keyTakeaways: [
      "Expect a 25–40 minute ride depending on traffic near Masani and Chhatikara.",
      "Always agree on the fare before boarding an auto or e-rickshaw.",
      "Shared tempos run frequently from the main road outside the station.",
    ],
    sections: [
      {
        heading: "Choosing Your Ride",
        content: [
          "Solo and budget travellers can take shared tempos or e-rickshaws toward Chhatikara or Attalla Chungi. Families with luggage will be more comfortable in a reserved auto or cab.",
          "Keep small cash notes handy, though many drivers now accept UPI.",
        ],
      },
      {
        heading: "Where You Will Be Dropped",
        content: [
          "Large vehicles usually stop at outer junctions like Vidyapeeth Chauraha, Prem Mandir Road, or Chhatikara. From there, take a local e-rickshaw into the narrower temple streets.",
        ],
      },
    ],
    relatedDestinations: ["Mathura", "Vrindavan"],
    featured: true,
  },
  {
    id: "visit-banke-bihari",
    slug: "how-to-visit-banke-bihari-temple",
    title: "How to Visit Banke Bihari Temple Smoothly",
    subtitle: "Managing crowds, shoe stands, lane entry rules, and darshan etiquette.",
    category: "Temple Etiquette",
    readTime: "5 min read",
    image: "/images/guides/guide-default.svg",
    summary:
      "Banke Bihari Temple is the busiest shrine in Vrindavan. A few simple precautions make the experience calm and memorable.",
    keyTakeaways: [
      "Arrive 30–45 minutes before opening on weekends or Ekadashi.",
      "Use official shoe stands outside the main lane; avoid leaving bags unattended.",
      "Keep phones and spectacles secure—monkeys in the lanes are quick.",
    ],
    sections: [
      {
        heading: "Navigating the Lanes",
        content: [
          "The temple sits inside a pedestrian-only market lane. E-rickshaws drop visitors at Vidyapeeth Chauraha or Jugal Ghat, from where it is a 5–10 minute walk.",
          "Follow the one-way barricades during peak hours so crowd flow stays steady.",
        ],
      },
      {
        heading: "Darshan Etiquette",
        content: [
          "The curtain (parda) opens and closes at short intervals during darshan. Avoid pushing forward; even from the courtyard you get a clear view.",
          "Photography inside the main sanctum area is generally restricted.",
        ],
      },
    ],
    relatedDestinations: ["Vrindavan"],
  },
  {
    id: "barsana-and-nandgaon",
    slug: "complete-barsana-and-nandgaon-guide",
    title: "Complete Barsana & Nandgaon Travel Guide",
    subtitle: "Planning a peaceful half-day or full-day countryside loop from Vrindavan.",
    category: "Planning",
    readTime: "4 min read",
    image: "/images/guides/guide-default.svg",
    summary:
      "Barsana and Nandgaon sit just 15 minutes apart. Combining them in a morning trip is the easiest way to see rural Braj.",
    keyTakeaways: [
      "Start early (around 7:00 AM) from Vrindavan or Mathura to beat afternoon heat.",
      "Both main temples sit on gentle hills with stone steps (and road access up to a point).",
      "Pre-book a round-trip cab or auto, as return transport can be sparse late afternoon.",
    ],
    sections: [
      {
        heading: "Suggested Sequence",
        content: [
          "Visit Barsana's Radha Rani Temple first in the cool morning hours, then drive 15 minutes to Nandgaon's Nand Bhavan before lunch.",
          "Carry water and light snacks, especially if travelling with children or elders.",
        ],
      },
    ],
    relatedDestinations: ["Barsana", "Nandgaon"],
    featured: true,
  },
  {
    id: "three-day-braj-yatra",
    slug: "how-to-plan-3-day-braj-yatra",
    title: "How to Plan a 3-Day Braj Yatra",
    subtitle: "A balanced pace covering Vrindavan, Mathura, Govardhan, Barsana, and Nandgaon.",
    category: "Planning",
    readTime: "5 min read",
    image: "/images/guides/guide-default.svg",
    summary:
      "Three days is the sweet spot for first-time visitors—enough time for major temples, Yamuna aarti, and a relaxed day trip.",
    keyTakeaways: [
      "Day 1: Vrindavan morning shrines + Prem Mandir evening illumination.",
      "Day 2: Mathura (Dwarkadhish & Vishram Ghat) + Govardhan Kunds.",
      "Day 3: Morning loop to Barsana & Nandgaon, returning before dusk.",
    ],
    sections: [
      {
        heading: "Avoid Over-Scheduling",
        content: [
          "Most Braj temples close between roughly 12:30 PM and 4:00 PM for afternoon rest. Use those hours for lunch and a nap at your hotel.",
          "Base yourself in either Vrindavan or Mathura so you don't have to pack and unpack daily.",
        ],
      },
    ],
    relatedDestinations: ["Vrindavan", "Mathura", "Govardhan", "Barsana", "Nandgaon"],
    featured: true,
  },
  {
    id: "what-to-carry",
    slug: "what-to-carry-during-braj-yatra",
    title: "What to Carry During Your Braj Yatra",
    subtitle: "A practical packing checklist for temple lanes, ghats, and seasonal weather.",
    category: "Planning",
    readTime: "3 min read",
    image: "/images/guides/guide-default.svg",
    summary:
      "Comfortable slip-on footwear, a small crossbody bag, and modest clothing make walking between temples effortless.",
    keyTakeaways: [
      "Slip-on sandals or shoes make frequent temple shoe-removal much easier.",
      "Carry a reusable water bottle, wet wipes, and small cash denominations.",
      "Wear breathable cotton in summer and layered woollens for winter morning aartis.",
    ],
    sections: [
      {
        heading: "Temple-Friendly Essentials",
        content: [
          "Avoid dangling earrings, loose spectacles, or open phone pouches in monkey-prone lanes around Banke Bihari and Vrindavan's old town.",
          "Socks are helpful in peak summer or winter when temple marble floors get very hot or cold.",
        ],
      },
    ],
    relatedDestinations: ["Vrindavan", "Mathura", "Govardhan"],
  },
  {
    id: "travelling-with-elders",
    slug: "travelling-with-elderly-family-members",
    title: "Travelling with Elderly Family Members",
    subtitle: "Accessibility, rest breaks, wheelchair-friendly temples, and pacing tips.",
    category: "Safety & Care",
    readTime: "4 min read",
    image: "/images/guides/guide-default.svg",
    summary:
      "Braj can be deeply rewarding for senior citizens when you choose flatter temple complexes and avoid peak weekend crushes.",
    keyTakeaways: [
      "Prem Mandir and ISKCON Vrindavan have spacious, relatively flat courtyards.",
      "In Govardhan, hire an e-rickshaw for the parikrama instead of walking 21 km.",
      "Plan midday rest between 12:30 PM and 4:30 PM when temples are closed anyway.",
    ],
    sections: [
      {
        heading: "Smart Temple Selection",
        content: [
          "For narrow-lane temples like Banke Bihari, visit on weekday mornings right after opening rather than Saturday evenings.",
          "At Barsana's Shriji Temple, ask your driver about the upper road approach to reduce the number of steps.",
        ],
      },
    ],
    relatedDestinations: ["Vrindavan", "Govardhan", "Barsana"],
  },
  {
    id: "safety-and-scams",
    slug: "common-tourist-scams-and-safety",
    title: "Common Tourist Scams & Safety Precautions",
    subtitle: "How to handle unsolicited guides, monkey-spectacle incidents, and pricing.",
    category: "Safety & Care",
    readTime: "4 min read",
    image: "/images/guides/guide-default.svg",
    summary:
      "Most locals in Braj are warm and helpful, but a few common street hassles are easy to avoid once you know what to watch for.",
    keyTakeaways: [
      "Politely decline unsolicited 'VIP darshan' or unofficial guide offers outside temples.",
      "Keep spectacles in a pocket near Banke Bihari lanes—monkeys often snatch them.",
      "Confirm e-rickshaw and auto fares clearly before starting your ride.",
    ],
    sections: [
      {
        heading: "Staying Confident in Busy Zones",
        content: [
          "Official temple entry is generally free—there is no need to pay middlemen for entry.",
          "Buy prasad and sweets from busy, clean shops with clearly displayed prices.",
        ],
      },
    ],
    relatedDestinations: ["Vrindavan", "Mathura"],
  },
  {
    id: "local-transport-guide",
    slug: "local-transport-guide-braj",
    title: "Local Transport Guide: E-Rickshaws, Autos & Cabs",
    subtitle: "How people actually move within and between Braj towns.",
    category: "Getting Around",
    readTime: "3 min read",
    image: "/images/guides/guide-default.svg",
    summary:
      "Understanding which vehicle works best for short lane hops versus inter-town day trips.",
    keyTakeaways: [
      "E-rickshaws are ideal for short 1–4 km hops inside Vrindavan and Mathura.",
      "Autos work well for Mathura–Vrindavan transfers.",
      "Private cabs are best for full-day Govardhan, Barsana, and Nandgaon loops.",
    ],
    sections: [
      {
        heading: "Inside Towns vs Between Towns",
        content: [
          "Inner Vrindavan and Mathura bazaars are congested; e-rickshaws weave through smoothly while cars are often stopped at outer barricades.",
          "For inter-town circuits (such as Barsana + Nandgaon + Govardhan), booking a cab for 8 hours saves hours of waiting.",
        ],
      },
    ],
    relatedDestinations: ["Vrindavan", "Mathura", "Barsana", "Govardhan", "Nandgaon"],
  },
];
