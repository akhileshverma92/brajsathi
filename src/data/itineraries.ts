import {
  BudgetTier,
  DestinationName,
  ItineraryDay,
  ItineraryPlan,
  TransportPreference,
  TravellerType,
  TripDuration,
} from "@/types";

export const sampleItineraries: ItineraryPlan[] = [
  {
    id: "template-1-day-vrindavan",
    title: "Classic 1-Day Vrindavan Highlights",
    destinations: ["Vrindavan"],
    duration: 1,
    travellerType: "Family",
    budget: "Comfort",
    transport: "E-rickshaw",
    estimatedBudgetRange: "₹1,500 – ₹3,000 per person (Sample)",
    days: [
      {
        day: 1,
        title: "Sacred Shrines & Illuminated Evening",
        focusDestination: "Vrindavan",
        estimatedTravelDuration: "Approx. 45 mins total local hops",
        foodSuggestion: "Sattvic thali near Raman Reti or Prem Mandir Road",
        stops: [
          {
            id: "s1",
            timeSlot: "8:00 AM",
            title: "Banke Bihari Temple",
            type: "Temple",
            destination: "Vrindavan",
            duration: "1.5 hrs",
            notes: "Arrive early to avoid peak lane crowds; keep spectacles secure.",
            mapQuery: "Banke Bihari Temple Vrindavan",
          },
          {
            id: "s2",
            timeSlot: "10:00 AM",
            title: "Radha Raman Temple & Nidhivan",
            type: "Temple",
            destination: "Vrindavan",
            duration: "1.5 hrs",
            notes: "Peaceful morning walk through historic Goswami heritage.",
            mapQuery: "Radha Raman Temple Vrindavan",
          },
          {
            id: "s3",
            timeSlot: "12:30 PM",
            title: "Lunch & Midday Rest",
            type: "Rest",
            destination: "Vrindavan",
            duration: "3 hrs",
            notes: "Most temples close midday; enjoy a relaxed meal and rest.",
          },
          {
            id: "s4",
            timeSlot: "4:30 PM",
            title: "ISKCON Vrindavan (Krishna Balaram Mandir)",
            type: "Temple",
            destination: "Vrindavan",
            duration: "1.5 hrs",
            notes: "Soulful evening kirtan and clean campus facilities.",
            mapQuery: "ISKCON Vrindavan",
          },
          {
            id: "s5",
            timeSlot: "6:15 PM",
            title: "Prem Mandir Evening Illumination",
            type: "Temple",
            destination: "Vrindavan",
            duration: "1.5 hrs",
            notes: "Stay until dusk for white-marble lighting and fountain.",
            mapQuery: "Prem Mandir Vrindavan",
          },
        ],
      },
    ],
  },
  {
    id: "template-2-day-vrindavan-mathura",
    title: "2-Day Vrindavan & Mathura Essential",
    destinations: ["Vrindavan", "Mathura"],
    duration: 2,
    travellerType: "Family",
    budget: "Comfort",
    transport: "Auto",
    estimatedBudgetRange: "₹3,500 – ₹6,000 per person (Sample)",
    days: [
      {
        day: 1,
        title: "Vrindavan Temples & Evening Aarti",
        focusDestination: "Vrindavan",
        estimatedTravelDuration: "Approx. 45 mins local travel",
        foodSuggestion: "Govinda's or Raman Reti pure-veg dining",
        stops: [
          {
            id: "d1s1",
            timeSlot: "8:00 AM",
            title: "Banke Bihari & Radha Vallabh Temple",
            type: "Temple",
            destination: "Vrindavan",
            duration: "2 hrs",
            notes: "Morning darshan before midday closure.",
            mapQuery: "Banke Bihari Temple Vrindavan",
          },
          {
            id: "d1s2",
            timeSlot: "1:00 PM",
            title: "Lunch & Afternoon Rest",
            type: "Rest",
            destination: "Vrindavan",
            duration: "3 hrs",
            notes: "Recharge during temple afternoon break.",
          },
          {
            id: "d1s3",
            timeSlot: "5:00 PM",
            title: "ISKCON & Prem Mandir",
            type: "Temple",
            destination: "Vrindavan",
            duration: "3 hrs",
            notes: "Evening kirtan followed by Prem Mandir lighting.",
            mapQuery: "Prem Mandir Vrindavan",
          },
        ],
      },
      {
        day: 2,
        title: "Mathura Heritage & Yamuna Ghats",
        focusDestination: "Mathura",
        estimatedTravelDuration: "Approx. 1 hr including Vrindavan–Mathura transfer",
        foodSuggestion: "Holi Gate Bhojanalaya & Mathura Peda tasting",
        stops: [
          {
            id: "d2s1",
            timeSlot: "8:00 AM",
            title: "Krishna Janmasthan Complex",
            type: "Temple",
            destination: "Mathura",
            duration: "1.5 hrs",
            notes: "Use official cloakrooms for phones/bags before entry.",
            mapQuery: "Krishna Janmasthan Mathura",
          },
          {
            id: "d2s2",
            timeSlot: "10:15 AM",
            title: "Dwarkadhish Temple",
            type: "Temple",
            destination: "Mathura",
            duration: "1 hr",
            notes: "Admire the painted courtyard and Rajasthani pillars.",
            mapQuery: "Dwarkadhish Temple Mathura",
          },
          {
            id: "d2s3",
            timeSlot: "5:30 PM",
            title: "Vishram Ghat Yamuna Aarti",
            type: "Ghat",
            destination: "Mathura",
            duration: "1.5 hrs",
            notes: "Arrive 20 minutes before sunset for riverfront lamps.",
            mapQuery: "Vishram Ghat Mathura",
          },
        ],
      },
    ],
  },
  {
    id: "template-3-day-complete-braj",
    title: "3-Day Complete Braj Yatra",
    destinations: ["Vrindavan", "Mathura", "Govardhan", "Barsana", "Nandgaon"],
    duration: 3,
    travellerType: "Family",
    budget: "Comfort",
    transport: "Private Car",
    estimatedBudgetRange: "₹6,500 – ₹10,500 per person (Sample)",
    days: [
      {
        day: 1,
        title: "Vrindavan Shrines & Prem Mandir",
        focusDestination: "Vrindavan",
        estimatedTravelDuration: "45 mins local hops",
        foodSuggestion: "Sattvic thali near Raman Reti",
        stops: [
          {
            id: "t3d1s1",
            timeSlot: "8:00 AM",
            title: "Banke Bihari & Nidhivan",
            type: "Temple",
            destination: "Vrindavan",
            duration: "2.5 hrs",
            notes: "Early start for smooth darshan.",
            mapQuery: "Banke Bihari Temple Vrindavan",
          },
          {
            id: "t3d1s2",
            timeSlot: "5:30 PM",
            title: "ISKCON & Prem Mandir",
            type: "Temple",
            destination: "Vrindavan",
            duration: "3 hrs",
            notes: "Evening illumination and kirtan.",
            mapQuery: "Prem Mandir Vrindavan",
          },
        ],
      },
      {
        day: 2,
        title: "Govardhan Kunds & Mathura Ghats",
        focusDestination: "Govardhan",
        estimatedTravelDuration: "2 hrs total road time",
        foodSuggestion: "Simple lunch in Govardhan; evening sweets in Mathura",
        stops: [
          {
            id: "t3d2s1",
            timeSlot: "7:30 AM",
            title: "Daan Ghati & Kusum Sarovar",
            type: "Temple",
            destination: "Govardhan",
            duration: "3 hrs",
            notes: "Walk or take an e-rickshaw along key kunds.",
            mapQuery: "Kusum Sarovar Govardhan",
          },
          {
            id: "t3d2s2",
            timeSlot: "4:30 PM",
            title: "Dwarkadhish & Vishram Ghat Aarti",
            type: "Ghat",
            destination: "Mathura",
            duration: "2.5 hrs",
            notes: "Conclude Day 2 by the Yamuna River.",
            mapQuery: "Vishram Ghat Mathura",
          },
        ],
      },
      {
        day: 3,
        title: "Barsana & Nandgaon Countryside Loop",
        focusDestination: "Barsana",
        estimatedTravelDuration: "2.5 hrs round-trip drive",
        foodSuggestion: "Pack light snacks; late lunch back in Vrindavan",
        stops: [
          {
            id: "t3d3s1",
            timeSlot: "7:30 AM",
            title: "Radha Rani Temple (Barsana)",
            type: "Temple",
            destination: "Barsana",
            duration: "2 hrs",
            notes: "Enjoy cool morning views from Brahmagiri hill.",
            mapQuery: "Radha Rani Temple Barsana",
          },
          {
            id: "t3d3s2",
            timeSlot: "10:15 AM",
            title: "Nand Bhavan (Nandgaon)",
            type: "Temple",
            destination: "Nandgaon",
            duration: "1.5 hrs",
            notes: "15-minute drive from Barsana; calm hilltop courtyard.",
            mapQuery: "Nand Bhavan Nandgaon",
          },
        ],
      },
    ],
  },
  {
    id: "template-senior-friendly",
    title: "2-Day Relaxed Senior-Friendly Braj",
    destinations: ["Vrindavan", "Govardhan"],
    duration: 2,
    travellerType: "Senior Citizens",
    budget: "Comfort",
    transport: "Private Car",
    estimatedBudgetRange: "₹4,500 – ₹7,500 per person (Sample)",
    days: [
      {
        day: 1,
        title: "Accessible Vrindavan Courtyard Temples",
        focusDestination: "Vrindavan",
        estimatedTravelDuration: "30 mins total car/e-rickshaw",
        foodSuggestion: "Soft, low-spice sattvic meal at Govinda's",
        stops: [
          {
            id: "sr1",
            timeSlot: "8:30 AM",
            title: "ISKCON Vrindavan",
            type: "Temple",
            destination: "Vrindavan",
            duration: "1.5 hrs",
            notes: "Flat courtyard, seating available, clean washrooms.",
            mapQuery: "ISKCON Vrindavan",
          },
          {
            id: "sr2",
            timeSlot: "12:30 PM",
            title: "Long Afternoon Rest",
            type: "Rest",
            destination: "Vrindavan",
            duration: "4 hrs",
            notes: "Essential midday break at hotel.",
          },
          {
            id: "sr3",
            timeSlot: "5:30 PM",
            title: "Prem Mandir",
            type: "Temple",
            destination: "Vrindavan",
            duration: "2 hrs",
            notes: "Wide, flat pathways and gentle evening breeze.",
            mapQuery: "Prem Mandir Vrindavan",
          },
        ],
      },
      {
        day: 2,
        title: "Scenic Govardhan by E-Rickshaw",
        focusDestination: "Govardhan",
        estimatedTravelDuration: "1.5 hrs round-trip",
        foodSuggestion: "Light lunch near Daan Ghati",
        stops: [
          {
            id: "sr4",
            timeSlot: "8:00 AM",
            title: "Kusum Sarovar & E-Rickshaw Parikrama",
            type: "Temple",
            destination: "Govardhan",
            duration: "3 hrs",
            notes: "No long walking required; pause at shaded pavilions.",
            mapQuery: "Kusum Sarovar Govardhan",
          },
        ],
      },
    ],
  },
  {
    id: "template-budget-backpacker",
    title: "1-Day Budget Solo Braj Explorer",
    destinations: ["Mathura", "Vrindavan"],
    duration: 1,
    travellerType: "Solo",
    budget: "Budget",
    transport: "Walking",
    estimatedBudgetRange: "₹600 – ₹1,200 per person (Sample)",
    days: [
      {
        day: 1,
        title: "Shared Tempos & Heritage Lanes",
        focusDestination: "Vrindavan",
        estimatedTravelDuration: "Shared tempo + walking",
        foodSuggestion: "Dharamshala canteen or local kachori-sabzi & lassi",
        stops: [
          {
            id: "bg1",
            timeSlot: "7:30 AM",
            title: "Dwarkadhish & Vishram Ghat (Mathura)",
            type: "Ghat",
            destination: "Mathura",
            duration: "2 hrs",
            notes: "Morning walk along the quiet Yamuna ghats.",
            mapQuery: "Vishram Ghat Mathura",
          },
          {
            id: "bg2",
            timeSlot: "10:30 AM",
            title: "Madan Mohan & Banke Bihari (Vrindavan)",
            type: "Temple",
            destination: "Vrindavan",
            duration: "2 hrs",
            notes: "Take a shared tempo from Mathura to Vrindavan.",
            mapQuery: "Madan Mohan Temple Vrindavan",
          },
          {
            id: "bg3",
            timeSlot: "5:30 PM",
            title: "Prem Mandir Evening",
            type: "Temple",
            destination: "Vrindavan",
            duration: "2 hrs",
            notes: "Free entry and unforgettable evening atmosphere.",
            mapQuery: "Prem Mandir Vrindavan",
          },
        ],
      },
    ],
  },
];

const destinationStopsLibrary: Record<
  DestinationName,
  { morning: string; afternoon: string; evening: string; food: string; mapQuery: string }
> = {
  Vrindavan: {
    morning: "Banke Bihari Temple & Radha Raman Temple",
    afternoon: "Nidhivan & Rangji Temple",
    evening: "ISKCON Kirtan & Prem Mandir Illumination",
    food: "Pure-veg sattvic thali near Raman Reti",
    mapQuery: "Banke Bihari Temple Vrindavan",
  },
  Mathura: {
    morning: "Krishna Janmasthan Complex",
    afternoon: "Dwarkadhish Temple & Old Bazaar",
    evening: "Vishram Ghat Evening Yamuna Aarti",
    food: "Traditional thali near Holi Gate & fresh Mathura Peda",
    mapQuery: "Vishram Ghat Mathura",
  },
  Barsana: {
    morning: "Radha Rani (Shriji) Temple on Brahmagiri Hill",
    afternoon: "Prem Sarovar & Kirti Mandir",
    evening: "Sunset view from Barsana hill terrace",
    food: "Simple local lunch & lassi near Barsana market",
    mapQuery: "Radha Rani Temple Barsana",
  },
  Govardhan: {
    morning: "Daan Ghati Temple & Giriraj Ji Darshan",
    afternoon: "Kusum Sarovar Sandstone Stepwell",
    evening: "Manasi Ganga quiet evening walk",
    food: "Prasad & light vegetarian meal near Daan Ghati",
    mapQuery: "Kusum Sarovar Govardhan",
  },
  Nandgaon: {
    morning: "Nand Bhavan Temple atop Nandishwar Hill",
    afternoon: "Pan Sarovar & Ter Kadamb",
    evening: "Return toward Vrindavan/Barsana before dusk",
    food: "Pack light snacks or dine back in Barsana/Vrindavan",
    mapQuery: "Nand Bhavan Nandgaon",
  },
};

export function generateDeterministicItinerary(params: {
  destinations: DestinationName[];
  duration: TripDuration;
  travellerType: TravellerType;
  budget: BudgetTier;
  transport: TransportPreference;
}): ItineraryPlan {
  const chosenDestinations: DestinationName[] =
    params.destinations.length > 0 ? params.destinations : ["Vrindavan"];

  const perDayBudget: Record<BudgetTier, [number, number]> = {
    Budget: [700, 1400],
    Comfort: [1800, 3200],
    Premium: [4000, 7000],
  };

  const [minPerDay, maxPerDay] = perDayBudget[params.budget];
  const minTotal = minPerDay * params.duration;
  const maxTotal = maxPerDay * params.duration;

  const isSenior = params.travellerType === "Senior Citizens";
  const paceNote = isSenior
    ? "Relaxed pace with extra midday rest and minimal stair climbing."
    : params.transport === "Walking"
      ? "Compact walking sequence—wear comfortable slip-on footwear."
      : `Planned for smooth ${params.transport.toLowerCase()} transfers.`;

  const days: ItineraryDay[] = [];

  for (let i = 0; i < params.duration; i++) {
    const dest = chosenDestinations[i % chosenDestinations.length];
    const lib = destinationStopsLibrary[dest];
    const dayNum = i + 1;

    days.push({
      day: dayNum,
      title: `Exploring ${dest}${dayNum > chosenDestinations.length ? " (Deeper Dive)" : ""}`,
      focusDestination: dest,
      estimatedTravelDuration:
        params.transport === "Walking"
          ? "Local walks (15–25 min segments)"
          : `Approx. 45–90 mins via ${params.transport}`,
      foodSuggestion: lib.food,
      stops: [
        {
          id: `gen-d${dayNum}-1`,
          timeSlot: isSenior ? "8:30 AM" : "7:45 AM",
          title: lib.morning,
          type: "Temple",
          destination: dest,
          duration: "2 hrs",
          notes: `${paceNote} Sample morning darshan window.`,
          mapQuery: lib.mapQuery,
        },
        {
          id: `gen-d${dayNum}-2`,
          timeSlot: "12:30 PM",
          title: "Lunch & Midday Rest Break",
          type: "Rest",
          destination: dest,
          duration: isSenior ? "3.5 hrs" : "2.5 hrs",
          notes: "Most shrines close in the afternoon—ideal time for meals and rest.",
        },
        {
          id: `gen-d${dayNum}-3`,
          timeSlot: "4:15 PM",
          title: lib.afternoon,
          type: dest === "Govardhan" || dest === "Mathura" ? "Ghat" : "Temple",
          destination: dest,
          duration: "1.5 hrs",
          notes: "Pleasant late-afternoon light and calmer crowds.",
          mapQuery: `${dest} Uttar Pradesh`,
        },
        {
          id: `gen-d${dayNum}-4`,
          timeSlot: "6:15 PM",
          title: lib.evening,
          type: dest === "Mathura" ? "Ghat" : "Temple",
          destination: dest,
          duration: "1.5 hrs",
          notes: "Illustrative evening aarti/illumination window; confirm locally.",
          mapQuery: lib.mapQuery,
        },
      ],
    });
  }

  return {
    id: `custom-${Date.now()}`,
    title: `${params.duration}-Day ${chosenDestinations.slice(0, 2).join(" & ")}${
      chosenDestinations.length > 2 ? ` +${chosenDestinations.length - 2}` : ""
    } Yatra`,
    destinations: chosenDestinations,
    duration: params.duration,
    travellerType: params.travellerType,
    budget: params.budget,
    transport: params.transport,
    estimatedBudgetRange: `₹${minTotal.toLocaleString("en-IN")} – ₹${maxTotal.toLocaleString(
      "en-IN"
    )} per person (Illustrative)`,
    days,
    createdAt: new Date().toISOString(),
  };
}
