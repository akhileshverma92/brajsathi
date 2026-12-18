import { Temple } from "@/types";

export const temples: Temple[] = [
  {
    id: "banke-bihari",
    slug: "banke-bihari-temple",
    name: "Banke Bihari Temple",
    destination: "Vrindavan",
    description:
      "Vrindavan's most beloved Krishna shrine, known for its intimate courtyard and unique curtain-opening darshan tradition.",
    history:
      "Established in the 19th century by the followers of Swami Haridas, Banke Bihari Temple features traditional Rajasthani-style arches and a lively central courtyard.",
    image: "/images/temples/banke-bihari.svg",
    morningTiming: "7:45 AM – 12:00 PM (Illustrative sample)",
    eveningTiming: "5:30 PM – 9:30 PM (Illustrative sample)",
    bestVisitingTime: "Weekday mornings right after opening",
    entryFee: "Free",
    category: "Krishna Temple",
    attractionCategory: "Temples",
    verificationStatus: "sample",
    lastUpdated: null,
    timingsBreakdown: [
      {
        season: "Summer (Illustrative Sample)",
        morning: "7:45 AM – 12:00 PM",
        evening: "5:30 PM – 9:30 PM",
        note: "Sample schedule only; festival days may shift timings.",
      },
      {
        season: "Winter (Illustrative Sample)",
        morning: "8:45 AM – 1:00 PM",
        evening: "4:30 PM – 8:30 PM",
        note: "Sample schedule only; confirm locally before visiting.",
      },
    ],
    aartiInfo: [
      {
        name: "Shringar Aarti (Sample)",
        timing: "Morning opening",
        description: "Illustrative morning darshan shortly after doors open.",
      },
      {
        name: "Shayan Aarti (Sample)",
        timing: "Closing hour",
        description: "Illustrative final evening darshan before temple closes.",
      },
    ],
    templeRules: [
      "Keep mobile phones and cameras tucked away inside the sanctum hall.",
      "Remove footwear at designated stands outside the approach lane.",
      "Follow one-way crowd barricades during busy hours.",
    ],
    visitorTips: [
      "Keep spectacles in a pocket—monkeys in the approach lanes are quick.",
      "Arrive 30 minutes early on weekends and Ekadashi.",
      "E-rickshaws drop at Vidyapeeth Chauraha, followed by a short walk.",
    ],
    nearbyPlaces: ["Radha Vallabh Temple", "Nidhivan", "Seva Kunj"],
    distancesFromNearby: [
      { place: "Prem Mandir", distance: "3.2 km", estimatedTime: "15 min by e-rickshaw" },
      { place: "ISKCON Vrindavan", distance: "2.8 km", estimatedTime: "12 min by e-rickshaw" },
      { place: "Mathura Junction", distance: "14 km", estimatedTime: "35 min by auto/cab" },
    ],
    mapQuery: "Banke Bihari Temple Vrindavan",
    isPopular: true,
  },
  {
    id: "prem-mandir",
    slug: "prem-mandir",
    name: "Prem Mandir",
    destination: "Vrindavan",
    description:
      "A grand white-marble temple complex celebrated for intricate carvings, spacious gardens, and evening illumination.",
    history:
      "Inaugurated in 2012, Prem Mandir showcases detailed marble reliefs depicting episodes from the lives of Radha-Krishna and Sita-Ram across a 54-acre campus.",
    image: "/images/temples/prem-mandir.svg",
    morningTiming: "5:30 AM – 12:00 PM (Illustrative sample)",
    eveningTiming: "4:30 PM – 8:30 PM (Illustrative sample)",
    bestVisitingTime: "Sunset to 8:00 PM for lighting & musical fountain",
    entryFee: "Free",
    category: "Modern Marble Temple",
    attractionCategory: "Temples",
    verificationStatus: "sample",
    lastUpdated: null,
    timingsBreakdown: [
      {
        season: "All Seasons (Illustrative Sample)",
        morning: "5:30 AM – 12:00 PM",
        evening: "4:30 PM – 8:30 PM",
        note: "Illustrative schedule; evening lighting begins around dusk.",
      },
    ],
    aartiInfo: [
      {
        name: "Evening Parikrama & Lighting (Sample)",
        timing: "6:30 PM – 8:00 PM",
        description: "Illustrative dusk illumination and fountain show window.",
      },
    ],
    templeRules: [
      "Large bags may require security screening at the main gate.",
      "Maintain quiet decorum inside the main prayer hall.",
    ],
    visitorTips: [
      "Spacious flat pathways make this ideal for senior citizens and strollers.",
      "Visit around 5:30 PM to see the marble in daylight and then lit up at dusk.",
    ],
    nearbyPlaces: ["ISKCON Vrindavan", "Vaishno Devi Dham"],
    distancesFromNearby: [
      { place: "ISKCON Vrindavan", distance: "1.1 km", estimatedTime: "5 min by e-rickshaw" },
      { place: "Banke Bihari Temple", distance: "3.2 km", estimatedTime: "15 min by e-rickshaw" },
    ],
    mapQuery: "Prem Mandir Vrindavan",
    isPopular: true,
  },
  {
    id: "iskcon-vrindavan",
    slug: "iskcon-temple-vrindavan",
    name: "ISKCON Temple (Krishna Balaram Mandir)",
    destination: "Vrindavan",
    description:
      "A serene white-marble temple in Raman Reti known for soulful continuous kirtan and a welcoming international courtyard.",
    history:
      "Founded in 1975 by A.C. Bhaktivedanta Swami Prabhupada, the Krishna Balaram Mandir is one of the most organized and accessible temples in Vrindavan.",
    image: "/images/temples/iskcon.svg",
    morningTiming: "4:30 AM – 12:45 PM (Illustrative sample)",
    eveningTiming: "4:30 PM – 8:30 PM (Illustrative sample)",
    bestVisitingTime: "Morning Mangala Aarti or evening Sandhya Aarti",
    entryFee: "Free",
    category: "Krishna Balaram Temple",
    attractionCategory: "Temples",
    verificationStatus: "sample",
    lastUpdated: null,
    timingsBreakdown: [
      {
        season: "All Seasons (Illustrative Sample)",
        morning: "4:30 AM – 12:45 PM",
        evening: "4:30 PM – 8:30 PM",
        note: "Sample timings only; check notice board at entrance.",
      },
    ],
    aartiInfo: [
      {
        name: "Mangala Aarti (Sample)",
        timing: "4:30 AM",
        description: "Illustrative early morning kirtan and aarti.",
      },
      {
        name: "Sandhya Aarti (Sample)",
        timing: "7:00 PM",
        description: "Illustrative evening kirtan in the main courtyard.",
      },
    ],
    templeRules: [
      "Use the free shoe counter near the main gate.",
      "Modest, comfortable attire is appreciated.",
    ],
    visitorTips: [
      "Great spot for first-time visitors—clean restrooms and Govinda's restaurant on campus.",
      "Only a 5-minute e-rickshaw ride from Prem Mandir.",
    ],
    nearbyPlaces: ["Prem Mandir", "Fogla Ashram"],
    distancesFromNearby: [
      { place: "Prem Mandir", distance: "1.1 km", estimatedTime: "5 min by e-rickshaw" },
      { place: "Mathura Junction", distance: "12 km", estimatedTime: "30 min by cab" },
    ],
    mapQuery: "ISKCON Vrindavan",
    isPopular: true,
  },
  {
    id: "radha-raman",
    slug: "radha-raman-temple",
    name: "Radha Raman Temple",
    destination: "Vrindavan",
    description:
      "One of Vrindavan's seven historic Goswami temples, revered for its timeless heritage and peaceful morning rituals.",
    history:
      "Established in the 16th century by Gopala Bhatta Goswami, the temple preserves traditional Gaudiya Vaishnava worship and classic Braj sandstone architecture.",
    image: "/images/temples/radha-raman.svg",
    morningTiming: "8:00 AM – 12:30 PM (Illustrative sample)",
    eveningTiming: "6:00 PM – 8:30 PM (Illustrative sample)",
    bestVisitingTime: "Morning 8:30 AM – 10:30 AM",
    entryFee: "Free",
    category: "Historic Goswami Temple",
    attractionCategory: "Temples",
    verificationStatus: "sample",
    lastUpdated: null,
    timingsBreakdown: [
      {
        season: "Seasonal (Illustrative Sample)",
        morning: "8:00 AM – 12:30 PM",
        evening: "6:00 PM – 8:30 PM",
        note: "Illustrative schedule; shifts slightly in winter.",
      },
    ],
    aartiInfo: [
      {
        name: "Rajbhog Darshan (Sample)",
        timing: "11:30 AM",
        description: "Illustrative midday offering window.",
      },
    ],
    templeRules: [
      "Photography inside the inner sanctum is restricted.",
      "Footwear must be left outside the entrance steps.",
    ],
    visitorTips: [
      "Much calmer than Banke Bihari Temple—ideal if you want quiet reflection.",
      "Easily combined with Nidhivan and Keshi Ghat nearby.",
    ],
    nearbyPlaces: ["Nidhivan", "Keshi Ghat", "Shahji Temple"],
    distancesFromNearby: [
      { place: "Nidhivan", distance: "0.7 km", estimatedTime: "5 min walk" },
      { place: "Keshi Ghat", distance: "0.9 km", estimatedTime: "7 min walk" },
    ],
    mapQuery: "Radha Raman Temple Vrindavan",
    isPopular: true,
  },
  {
    id: "radha-rani-barsana",
    slug: "radha-rani-temple-barsana",
    name: "Radha Rani Temple (Shriji Mandir)",
    destination: "Barsana",
    description:
      "A majestic hilltop sandstone temple overlooking Barsana town, dedicated to Radha Rani.",
    history:
      "Perched atop Brahmagiri hill, the red-and-white sandstone Shriji Mandir is the focal point of Barsana and offers sweeping views of the surrounding Braj plains.",
    image: "/images/temples/radha-rani.svg",
    morningTiming: "5:00 AM – 2:00 PM (Illustrative sample)",
    eveningTiming: "4:30 PM – 9:00 PM (Illustrative sample)",
    bestVisitingTime: "Early morning (7:00 AM – 10:00 AM)",
    entryFee: "Free",
    category: "Hilltop Heritage Temple",
    attractionCategory: "Temples",
    verificationStatus: "sample",
    lastUpdated: null,
    timingsBreakdown: [
      {
        season: "All Seasons (Illustrative Sample)",
        morning: "5:00 AM – 2:00 PM",
        evening: "4:30 PM – 9:00 PM",
        note: "Illustrative timings; check locally during Holi.",
      },
    ],
    aartiInfo: [
      {
        name: "Shringar & Rajbhog (Sample)",
        timing: "8:30 AM & 12:00 PM",
        description: "Illustrative morning and midday darshan windows.",
      },
    ],
    templeRules: [
      "Carry water for the stone steps climb.",
      "Do not feed monkeys along the staircase.",
    ],
    visitorTips: [
      "Senior citizens can use the upper motorable road to skip most of the 200+ steps.",
      "Pair with Nandgaon's Nand Bhavan, just 15 minutes away.",
    ],
    nearbyPlaces: ["Prem Sarovar", "Kirti Mandir", "Nandgaon"],
    distancesFromNearby: [
      { place: "Nandgaon", distance: "8 km", estimatedTime: "15 min by cab" },
      { place: "Vrindavan", distance: "45 km", estimatedTime: "1 hr 15 min by cab" },
    ],
    mapQuery: "Radha Rani Temple Barsana",
    isPopular: true,
  },
  {
    id: "dwarkadhish-mathura",
    slug: "dwarkadhish-temple-mathura",
    name: "Dwarkadhish Temple",
    destination: "Mathura",
    description:
      "Mathura's vibrant historic temple near Vishram Ghat, admired for painted ceilings and festive swings.",
    history:
      "Built in 1814 near the Yamuna riverfront, Dwarkadhish Temple is celebrated for its carved Rajasthani pillars, colourful courtyard, and lively morning and evening aartis.",
    image: "/images/temples/dwarkadhish.svg",
    morningTiming: "6:30 AM – 10:30 AM (Illustrative sample)",
    eveningTiming: "4:00 PM – 7:00 PM (Illustrative sample)",
    bestVisitingTime: "Morning 7:00 AM – 9:30 AM or before evening Yamuna Aarti",
    entryFee: "Free",
    category: "Heritage Krishna Temple",
    attractionCategory: "Temples",
    verificationStatus: "sample",
    lastUpdated: null,
    timingsBreakdown: [
      {
        season: "All Seasons (Illustrative Sample)",
        morning: "6:30 AM – 10:30 AM",
        evening: "4:00 PM – 7:00 PM",
        note: "Illustrative sample schedule; jhanki darshan opens in intervals.",
      },
    ],
    aartiInfo: [
      {
        name: "Mangala & Shringar (Sample)",
        timing: "6:30 AM – 8:30 AM",
        description: "Illustrative morning darshan sessions.",
      },
    ],
    templeRules: [
      "Photography is not allowed inside the main hall.",
      "Leave bags and shoes at authorized stalls outside the narrow market lane.",
    ],
    visitorTips: [
      "Walk 5 minutes from here to Vishram Ghat for the evening Yamuna Aarti.",
      "Try fresh Mathura Peda from the bazaar outside after darshan.",
    ],
    nearbyPlaces: ["Vishram Ghat", "Krishna Janmasthan"],
    distancesFromNearby: [
      { place: "Vishram Ghat", distance: "0.4 km", estimatedTime: "5 min walk" },
      { place: "Mathura Junction", distance: "3.5 km", estimatedTime: "15 min by auto" },
    ],
    mapQuery: "Dwarkadhish Temple Mathura",
    isPopular: true,
  },
  {
    id: "rangji-temple",
    slug: "rangji-temple-vrindavan",
    name: "Rangji Temple",
    destination: "Vrindavan",
    description:
      "A unique South Indian Dravidian-style temple in Vrindavan featuring towering gopurams and a tranquil golden pillar.",
    history:
      "Constructed in 1851 by Seth Gobind Das, Rangji Temple blends South Indian Sri Vaishnava temple architecture with North Indian Rajput influences.",
    image: "/images/temples/rangji.svg",
    morningTiming: "5:30 AM – 10:30 AM (Illustrative sample)",
    eveningTiming: "4:00 PM – 8:30 PM (Illustrative sample)",
    bestVisitingTime: "Late afternoon around 4:30 PM",
    entryFee: "Nominal entry note for outer museum/garden if applicable (Sample)",
    category: "Dravidian Architecture Temple",
    attractionCategory: "Temples",
    verificationStatus: "sample",
    lastUpdated: null,
    timingsBreakdown: [
      {
        season: "All Seasons (Illustrative Sample)",
        morning: "5:30 AM – 10:30 AM",
        evening: "4:00 PM – 8:30 PM",
        note: "Illustrative timings only.",
      },
    ],
    aartiInfo: [
      {
        name: "Evening Deepa Darshan (Sample)",
        timing: "6:30 PM",
        description: "Illustrative evening lamp lighting in the outer courtyard.",
      },
    ],
    templeRules: [
      "Outer courtyards are open to all visitors; follow signage near the inner sanctum.",
    ],
    visitorTips: [
      "Notice the tall gold-plated Dhwaja Stambha in the main courtyard.",
      "Very spacious and uncrowded compared to old-town lanes.",
    ],
    nearbyPlaces: ["Shahji Temple", "Nidhivan"],
    distancesFromNearby: [
      { place: "Banke Bihari Temple", distance: "1.8 km", estimatedTime: "10 min by e-rickshaw" },
    ],
    mapQuery: "Rangji Temple Vrindavan",
    isPopular: true,
  },
  {
    id: "nidhivan",
    slug: "nidhivan-vrindavan",
    name: "Nidhivan",
    destination: "Vrindavan",
    description:
      "A sacred, quiet grove of intertwined Tulsi trees in Vrindavan, closed strictly before dusk.",
    history:
      "Revered as a spiritual grove associated with Swami Haridas and divine pastimes, Nidhivan is known for its low, twisted Tulsi trees and peaceful daytime pathways.",
    image: "/images/temples/nidhivan.svg",
    morningTiming: "5:00 AM – 12:00 PM (Illustrative sample)",
    eveningTiming: "3:30 PM – 6:30 PM (Closes before sunset - Sample)",
    bestVisitingTime: "Morning 8:00 AM – 11:00 AM",
    entryFee: "Free",
    category: "Sacred Grove",
    attractionCategory: "Gardens",
    verificationStatus: "sample",
    lastUpdated: null,
    timingsBreakdown: [
      {
        season: "All Seasons (Illustrative Sample)",
        morning: "5:00 AM – 12:00 PM",
        evening: "3:30 PM – Sunset",
        note: "Strictly vacated before sunset; confirm closing time at gate.",
      },
    ],
    aartiInfo: [
      {
        name: "Evening Closure (Sample)",
        timing: "Before sunset",
        description: "All visitors exit the grove prior to dusk.",
      },
    ],
    templeRules: [
      "Do not touch or pluck Tulsi leaves or branches.",
      "Visitors must exit promptly when bells ring before sunset.",
    ],
    visitorTips: [
      "Visit in the morning for a calm walk under the shaded grove.",
      "Keep valuables secure from monkeys near the entrance.",
    ],
    nearbyPlaces: ["Radha Raman Temple", "Seva Kunj"],
    distancesFromNearby: [
      { place: "Radha Raman Temple", distance: "0.7 km", estimatedTime: "5 min walk" },
    ],
    mapQuery: "Nidhivan Vrindavan",
    isPopular: true,
  },
  {
    id: "krishna-janmasthan",
    slug: "krishna-janmasthan-mathura",
    name: "Krishna Janmasthan Complex",
    destination: "Mathura",
    description:
      "Mathura's major pilgrimage complex with strict security, serene prayer halls, and historic shrines.",
    history:
      "Located in the heart of Mathura, the complex encompasses Keshavdev Temple, Garbha Griha shrine, and Bhagavata Bhavan.",
    image: "/images/temples/krishna-janmabhoomi.svg",
    morningTiming: "5:00 AM – 12:00 PM (Illustrative sample)",
    eveningTiming: "4:00 PM – 9:30 PM (Illustrative sample)",
    bestVisitingTime: "Morning 7:00 AM – 10:00 AM",
    entryFee: "Free",
    category: "Sacred Heritage Complex",
    attractionCategory: "Temples",
    verificationStatus: "sample",
    lastUpdated: null,
    timingsBreakdown: [
      {
        season: "All Seasons (Illustrative Sample)",
        morning: "5:00 AM – 12:00 PM",
        evening: "4:00 PM – 9:30 PM",
        note: "Illustrative timings; allow 15 minutes for locker & security check.",
      },
    ],
    aartiInfo: [
      {
        name: "Bhagavata Bhavan Aarti (Sample)",
        timing: "7:00 PM",
        description: "Illustrative evening aarti inside the main hall.",
      },
    ],
    templeRules: [
      "Mobile phones, cameras, and electronic items are not permitted inside—use official cloakrooms outside.",
    ],
    visitorTips: [
      "Leave phones in your car or hotel if possible to skip long locker queues.",
    ],
    nearbyPlaces: ["Dwarkadhish Temple", "Potara Kund"],
    distancesFromNearby: [
      { place: "Mathura Junction", distance: "3.2 km", estimatedTime: "15 min by auto" },
    ],
    mapQuery: "Krishna Janmasthan Temple Mathura",
  },
  {
    id: "vishram-ghat",
    slug: "vishram-ghat-mathura",
    name: "Vishram Ghat",
    destination: "Mathura",
    description:
      "Mathura's principal riverfront ghat along the Yamuna, famous for glowing evening diya aartis.",
    history:
      "Considered the central ghat of Mathura's 25 riverfront ghats, Vishram Ghat is lined with small shrines and stone steps leading down to the Yamuna.",
    image: "/images/temples/vishram-ghat.svg",
    morningTiming: "Open all morning (Illustrative)",
    eveningTiming: "Evening Aarti around sunset (Illustrative sample)",
    bestVisitingTime: "Dusk (5:30 PM – 7:00 PM)",
    entryFee: "Free",
    category: "Yamuna Ghat",
    attractionCategory: "Ghats",
    verificationStatus: "sample",
    lastUpdated: null,
    timingsBreakdown: [
      {
        season: "All Seasons (Illustrative Sample)",
        morning: "6:00 AM – 12:00 PM",
        evening: "5:00 PM – 8:30 PM",
        note: "Yamuna Aarti timing shifts with sunset.",
      },
    ],
    aartiInfo: [
      {
        name: "Yamuna Evening Aarti (Sample)",
        timing: "Around sunset",
        description: "Illustrative lamps and chanting along the river steps.",
      },
    ],
    templeRules: ["Be cautious on wet river steps near the water."],
    visitorTips: ["Arrive 20 minutes before sunset to find a good spot on the steps."],
    nearbyPlaces: ["Dwarkadhish Temple", "Sati Burj"],
    distancesFromNearby: [
      { place: "Dwarkadhish Temple", distance: "0.4 km", estimatedTime: "5 min walk" },
    ],
    mapQuery: "Vishram Ghat Mathura",
  },
  {
    id: "radha-vallabh",
    slug: "radha-vallabh-temple",
    name: "Radha Vallabh Temple",
    destination: "Vrindavan",
    description:
      "A revered 16th-century Vrindavan temple celebrated for devotional music and traditional sandstone work.",
    history:
      "Founded in the tradition of Shri Hita Harivansh Mahaprabhu, the temple stands near Banke Bihari and features a distinctive red sandstone courtyard.",
    image: "/images/temples/radha-vallabh.svg",
    morningTiming: "5:30 AM – 12:00 PM (Illustrative sample)",
    eveningTiming: "5:30 PM – 9:00 PM (Illustrative sample)",
    bestVisitingTime: "Morning 8:00 AM – 10:30 AM",
    entryFee: "Free",
    category: "Historic Temple",
    attractionCategory: "Temples",
    verificationStatus: "sample",
    lastUpdated: null,
    timingsBreakdown: [
      {
        season: "All Seasons (Illustrative Sample)",
        morning: "5:30 AM – 12:00 PM",
        evening: "5:30 PM – 9:00 PM",
        note: "Illustrative sample timings.",
      },
    ],
    aartiInfo: [
      {
        name: "Samaj Gayan (Sample)",
        timing: "Morning & Evening",
        description: "Traditional devotional singing in the courtyard.",
      },
    ],
    templeRules: ["Follow local photography guidelines inside the courtyard."],
    visitorTips: ["Easy 4-minute walk from Banke Bihari Temple."],
    nearbyPlaces: ["Banke Bihari Temple", "Madan Mohan Temple"],
    distancesFromNearby: [
      { place: "Banke Bihari Temple", distance: "0.4 km", estimatedTime: "4 min walk" },
    ],
    mapQuery: "Radha Vallabh Temple Vrindavan",
  },
  {
    id: "madan-mohan",
    slug: "madan-mohan-temple",
    name: "Madan Mohan Temple",
    destination: "Vrindavan",
    description:
      "One of Vrindavan's oldest surviving sandstone temples perched on Aditya Tila hillock near the Yamuna.",
    history:
      "Built in the 16th century, its distinctive 60-foot octagonal shikhara rises gracefully above old Vrindavan's rooftops.",
    image: "/images/temples/madan-mohan.svg",
    morningTiming: "6:00 AM – 11:30 AM (Illustrative sample)",
    eveningTiming: "4:30 PM – 8:30 PM (Illustrative sample)",
    bestVisitingTime: "Late afternoon for golden light on the sandstone",
    entryFee: "Free",
    category: "16th-Century Heritage Temple",
    attractionCategory: "Historical Places",
    verificationStatus: "sample",
    lastUpdated: null,
    timingsBreakdown: [
      {
        season: "All Seasons (Illustrative Sample)",
        morning: "6:00 AM – 11:30 AM",
        evening: "4:30 PM – 8:30 PM",
        note: "Illustrative sample timings.",
      },
    ],
    aartiInfo: [
      {
        name: "Evening Aarti (Sample)",
        timing: "7:00 PM",
        description: "Illustrative quiet evening aarti.",
      },
    ],
    templeRules: ["Climb the stone steps carefully; wear slip-on shoes."],
    visitorTips: ["Great spot for heritage architecture lovers and quiet views."],
    nearbyPlaces: ["Kaliya Ghat", "Banke Bihari Temple"],
    distancesFromNearby: [
      { place: "Banke Bihari Temple", distance: "0.8 km", estimatedTime: "8 min walk" },
    ],
    mapQuery: "Madan Mohan Temple Vrindavan",
  },
  {
    id: "daan-ghati-govardhan",
    slug: "daan-ghati-temple-govardhan",
    name: "Daan Ghati Temple",
    destination: "Govardhan",
    description:
      "The primary starting point for many Govardhan Parikrama pilgrims, housing the sacred Giriraj Ji shrine.",
    history:
      "Located in the heart of Govardhan town, Daan Ghati Temple is where devotees offer prayers before beginning or completing the 21 km parikrama.",
    image: "/images/temples/daan-ghati.svg",
    morningTiming: "5:00 AM – 12:30 PM (Illustrative sample)",
    eveningTiming: "4:00 PM – 9:30 PM (Illustrative sample)",
    bestVisitingTime: "Early morning 6:00 AM – 9:00 AM",
    entryFee: "Free",
    category: "Giriraj Temple",
    attractionCategory: "Temples",
    verificationStatus: "sample",
    lastUpdated: null,
    timingsBreakdown: [
      {
        season: "All Seasons (Illustrative Sample)",
        morning: "5:00 AM – 12:30 PM",
        evening: "4:00 PM – 9:30 PM",
        note: "Illustrative sample timings.",
      },
    ],
    aartiInfo: [
      {
        name: "Shringar Aarti (Sample)",
        timing: "7:30 AM",
        description: "Illustrative morning darshan.",
      },
    ],
    templeRules: ["Keep footwear at designated stalls outside."],
    visitorTips: ["E-rickshaws for Govardhan Parikrama are easily hired right outside."],
    nearbyPlaces: ["Manasi Ganga", "Kusum Sarovar"],
    distancesFromNearby: [
      { place: "Kusum Sarovar", distance: "3.5 km", estimatedTime: "12 min by e-rickshaw" },
    ],
    mapQuery: "Daan Ghati Temple Govardhan",
  },
  {
    id: "kusum-sarovar",
    slug: "kusum-sarovar-govardhan",
    name: "Kusum Sarovar",
    destination: "Govardhan",
    description:
      "A breathtaking 18th-century sandstone stepwell and memorial pavilions along the Govardhan Parikrama.",
    history:
      "Built by Raja Suraj Mal of Bharatpur, Kusum Sarovar features sculpted red-and-buff sandstone chhatris reflected in a tranquil rectangular kund.",
    image: "/images/temples/kusum-sarovar.svg",
    morningTiming: "5:30 AM – 12:00 PM (Illustrative)",
    eveningTiming: "4:00 PM – 7:30 PM (Illustrative)",
    bestVisitingTime: "Sunrise or late afternoon before sunset",
    entryFee: "Free",
    category: "Historic Stepwell & Kund",
    attractionCategory: "Historical Places",
    verificationStatus: "sample",
    lastUpdated: null,
    timingsBreakdown: [
      {
        season: "All Seasons (Illustrative Sample)",
        morning: "5:30 AM – 12:00 PM",
        evening: "4:00 PM – 7:30 PM",
        note: "Open-air heritage site; best in cool daylight.",
      },
    ],
    aartiInfo: [
      {
        name: "Evening Deepdan (Sample)",
        timing: "Dusk",
        description: "Illustrative lamps along the stepwell.",
      },
    ],
    templeRules: ["Do not swim in deep sections of the kund; watch children on steps."],
    visitorTips: ["One of the most photogenic architectural spots in all of Braj."],
    nearbyPlaces: ["Radha Kund", "Daan Ghati Temple"],
    distancesFromNearby: [
      { place: "Daan Ghati Temple", distance: "3.5 km", estimatedTime: "12 min by e-rickshaw" },
    ],
    mapQuery: "Kusum Sarovar Govardhan",
  },
  {
    id: "nand-bhavan",
    slug: "nand-bhavan-nandgaon",
    name: "Nand Bhavan Temple",
    destination: "Nandgaon",
    description:
      "A serene hilltop temple atop Nandishwar hill overlooking quiet fields and sacred ponds in Nandgaon.",
    history:
      "Built in the 19th century on Nandishwar hill, Nand Bhavan honours Nanda Baba and Yashoda Maiya, offering a peaceful atmosphere far from city crowds.",
    image: "/images/temples/nand-bhavan.svg",
    morningTiming: "6:00 AM – 12:30 PM (Illustrative sample)",
    eveningTiming: "4:30 PM – 8:30 PM (Illustrative sample)",
    bestVisitingTime: "Morning 8:00 AM – 11:00 AM",
    entryFee: "Free",
    category: "Hilltop Temple",
    attractionCategory: "Spiritual Attractions",
    verificationStatus: "sample",
    lastUpdated: null,
    timingsBreakdown: [
      {
        season: "All Seasons (Illustrative Sample)",
        morning: "6:00 AM – 12:30 PM",
        evening: "4:30 PM – 8:30 PM",
        note: "Illustrative sample timings.",
      },
    ],
    aartiInfo: [
      {
        name: "Morning Aarti (Sample)",
        timing: "7:30 AM",
        description: "Illustrative morning darshan.",
      },
    ],
    templeRules: ["Respect the quiet village atmosphere; remove shoes at the gate."],
    visitorTips: ["Easily visited right after Barsana's Radha Rani Temple."],
    nearbyPlaces: ["Pan Sarovar", "Radha Rani Temple (Barsana)"],
    distancesFromNearby: [
      { place: "Barsana", distance: "8 km", estimatedTime: "15 min by cab" },
    ],
    mapQuery: "Nand Bhavan Temple Nandgaon",
  },
];
