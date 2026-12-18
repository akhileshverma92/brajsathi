export interface DetailedTempleRecord {
  id: string;
  slug: string;
  name: { en: string; hi: string };
  shortDescription: { en: string; hi: string };
  description: { en: string; hi: string };
  identity: {
    type: string;
    deities: string[];
    tradition: string;
    establishedYear: number | null;
    managedBy: string | null;
  };
  location: {
    city: string;
    district: string;
    state: string;
    country: string;
    fullAddress: string;
    latitude: number | null;
    longitude: number | null;
    googleMapsUrl: string;
    nearbyLandmarks: string[];
  };
  darshan: {
    timezone: string;
    seasonalSchedules: {
      summer: {
        morning: { openingTime: string | null; closingTime: string | null };
        evening: { openingTime: string | null; closingTime: string | null };
      };
      winter: {
        morning: { openingTime: string | null; closingTime: string | null };
        evening: { openingTime: string | null; closingTime: string | null };
      };
    };
    specialDarshan: unknown[];
    scheduleNote: string;
  };
  aartiAndRituals: {
    name: string;
    description: string;
    time: string | null;
  }[];
  visitorInformation: {
    entryFee: string | null;
    dressCode: string;
    photographyAllowed: boolean | null;
    mobileAllowed: boolean | null;
    footwearRules: string;
    facilities: string[];
    accessibility: string[];
  };
  travel: {
    transportOptions: string[];
    parkingAvailable: boolean | null;
    nearestRailwayStation: string;
    nearestBusStand: string;
    recommendedVisitDurationMinutes: number;
  };
  media: {
    coverImage: string | null;
    gallery: string[];
    imageResearchUrl: string;
    imageAttribution: string[];
  };
  nearbyPlaces: string[];
  festivals: string[];
  visitorTips: { en: string[]; hi: string[] };
  contact: {
    phone: string | null;
    website: string | null;
    email: string | null;
  };
  verification: {
    status: string;
    sources: { name: string; url: string; fields: string[] }[];
    lastVerifiedAt: string | null;
    verifiedFields: string[];
  };
  metadata: {
    isPublished: boolean;
    isFeatured: boolean;
    createdAt: string | null;
    updatedAt: string | null;
  };
}

export const verifiedTemplesData: DetailedTempleRecord[] = [
  {
    id: "banke-bihari",
    slug: "banke-bihari-temple-vrindavan",
    name: {
      en: "Shri Banke Bihari Temple",
      hi: "श्री बांके बिहारी मंदिर",
    },
    shortDescription: {
      en: "One of Vrindavan's most famous Krishna temples, known for its unique curtain-style Jhanki Darshan.",
      hi: "वृंदावन का प्रसिद्ध कृष्ण मंदिर, जो झांकी दर्शन की अनोखी परंपरा के लिए जाना जाता है।",
    },
    description: {
      en: "Shri Banke Bihari Temple is a major pilgrimage destination in the heart of Vrindavan. The deity of Shri Banke Bihari is worshipped in the Haridasi tradition associated with Swami Haridas. Devotees experience Jhanki Darshan, during which a curtain is periodically drawn before the deity.",
      hi: "श्री बांके बिहारी मंदिर वृंदावन के प्रमुख तीर्थ स्थलों में से एक है। यहां स्वामी हरिदास से जुड़ी हरिदासी परंपरा में श्री बांके बिहारी जी की पूजा होती है। यहां झांकी दर्शन की विशेष परंपरा है।",
    },
    identity: {
      type: "krishna_temple",
      deities: ["Shri Banke Bihari"],
      tradition: "Haridasi Sampradaya",
      establishedYear: null,
      managedBy: null,
    },
    location: {
      city: "Vrindavan",
      district: "Mathura",
      state: "Uttar Pradesh",
      country: "India",
      fullAddress: "Banke Bihari Colony, Vrindavan, Mathura, Uttar Pradesh 281121",
      latitude: null,
      longitude: null,
      googleMapsUrl:
        "https://www.google.com/maps/search/?api=1&query=Banke+Bihari+Temple+Vrindavan",
      nearbyLandmarks: ["Radha Vallabh Temple", "Nidhivan", "Seva Kunj"],
    },
    darshan: {
      timezone: "Asia/Kolkata",
      seasonalSchedules: {
        summer: {
          morning: { openingTime: null, closingTime: null },
          evening: { openingTime: null, closingTime: null },
        },
        winter: {
          morning: { openingTime: null, closingTime: null },
          evening: { openingTime: null, closingTime: null },
        },
      },
      specialDarshan: [],
      scheduleNote:
        "Timings change seasonally and on festivals. Confirm the current schedule with temple management before visiting. Famous for Jhanki Darshan and periodic curtain closing.",
    },
    aartiAndRituals: [
      {
        name: "Jhanki Darshan",
        description: "The curtain is periodically drawn and opened during darshan.",
        time: null,
      },
    ],
    visitorInformation: {
      entryFee: null,
      dressCode: "Modest traditional or comfortable clothing recommended.",
      photographyAllowed: null,
      mobileAllowed: null,
      footwearRules: "Remove footwear before entering the temple.",
      facilities: [],
      accessibility: [],
    },
    travel: {
      transportOptions: ["Walking", "E-rickshaw", "Auto-rickshaw"],
      parkingAvailable: null,
      nearestRailwayStation: "Mathura Junction",
      nearestBusStand: "Vrindavan Bus Stand",
      recommendedVisitDurationMinutes: 90,
    },
    media: {
      coverImage: null,
      gallery: [],
      imageResearchUrl:
        "https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Banke+Bihari+Temple+Vrindavan",
      imageAttribution: [],
    },
    nearbyPlaces: ["radha-vallabh", "nidhivan", "seva-kunj"],
    festivals: ["Janmashtami", "Holi", "Radhashtami"],
    visitorTips: {
      en: [
        "Expect heavy crowds, especially on weekends and festivals.",
        "Keep your phone and valuables secure in crowded lanes.",
        "Beware of monkeys around the temple area.",
        "Do not purchase unofficial VIP darshan promises.",
      ],
      hi: [
        "सप्ताहांत और त्योहारों पर भारी भीड़ हो सकती है।",
        "भीड़ में मोबाइल और कीमती सामान सुरक्षित रखें।",
        "मंदिर क्षेत्र में बंदरों से सावधान रहें।",
      ],
    },
    contact: { phone: null, website: null, email: null },
    verification: {
      status: "source_checked",
      sources: [
        {
          name: "Mathura District Government",
          url: "https://mathura.nic.in/Tourist%20Places/",
          fields: ["name", "location", "description"],
        },
      ],
      lastVerifiedAt: null,
      verifiedFields: ["name", "city", "district"],
    },
    metadata: {
      isPublished: false,
      isFeatured: true,
      createdAt: null,
      updatedAt: null,
    },
  },
  {
    id: "prem-mandir",
    slug: "prem-mandir-vrindavan",
    name: {
      en: "Prem Mandir",
      hi: "प्रेम मंदिर",
    },
    shortDescription: {
      en: "A magnificent white marble temple dedicated to Radha Krishna and Sita Ram, famous for its gardens and evening illumination.",
      hi: "राधा कृष्ण और सीता राम को समर्पित भव्य सफेद संगमरमर का मंदिर।",
    },
    description: {
      en: "Prem Mandir is a prominent modern temple in Vrindavan maintained by Jagadguru Kripalu Parishat. The temple is known for its intricate marble carvings depicting devotional themes and scenes associated with Radha Krishna and Sita Ram. Its spacious gardens and evening illumination make it a popular destination for visitors.",
      hi: "प्रेम मंदिर वृंदावन का एक प्रसिद्ध आधुनिक मंदिर है, जिसका प्रबंधन जगद्गुरु कृपालु परिषद करती है। यह मंदिर अपनी संगमरमर की नक्काशी, सुंदर उद्यानों और शाम की रोशनी के लिए प्रसिद्ध है।",
    },
    identity: {
      type: "krishna_temple",
      deities: ["Radha Krishna", "Sita Ram"],
      tradition: "Krishna Bhakti",
      establishedYear: 2012,
      managedBy: "Jagadguru Kripalu Parishat",
    },
    location: {
      city: "Vrindavan",
      district: "Mathura",
      state: "Uttar Pradesh",
      country: "India",
      fullAddress: "Raman Reti, Vrindavan, Mathura, Uttar Pradesh 281121",
      latitude: null,
      longitude: null,
      googleMapsUrl:
        "https://www.google.com/maps/search/?api=1&query=Prem+Mandir+Vrindavan",
      nearbyLandmarks: ["ISKCON Krishna Balaram Mandir", "Raman Reti"],
    },
    darshan: {
      timezone: "Asia/Kolkata",
      seasonalSchedules: {
        summer: {
          morning: { openingTime: null, closingTime: null },
          evening: { openingTime: null, closingTime: null },
        },
        winter: {
          morning: { openingTime: null, closingTime: null },
          evening: { openingTime: null, closingTime: null },
        },
      },
      specialDarshan: [],
      scheduleNote:
        "Published travel guides commonly report morning and evening darshan sessions. Confirm exact seasonal timings and illumination schedules with temple management.",
    },
    aartiAndRituals: [],
    visitorInformation: {
      entryFee: null,
      dressCode: "Modest clothing recommended.",
      photographyAllowed: null,
      mobileAllowed: null,
      footwearRules: "Follow temple footwear instructions.",
      facilities: ["Gardens"],
      accessibility: [],
    },
    travel: {
      transportOptions: ["Auto-rickshaw", "E-rickshaw", "Private car"],
      parkingAvailable: null,
      nearestRailwayStation: "Mathura Junction",
      nearestBusStand: "Vrindavan Bus Stand",
      recommendedVisitDurationMinutes: 120,
    },
    media: {
      coverImage: null,
      gallery: [],
      imageResearchUrl:
        "https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Prem+Mandir+Vrindavan",
      imageAttribution: [],
    },
    nearbyPlaces: ["iskcon-krishna-balaram"],
    festivals: ["Janmashtami", "Radhashtami", "Holi"],
    visitorTips: {
      en: [
        "Allow extra time to explore the temple gardens.",
        "Evening illumination is a popular attraction.",
        "Check the current light and fountain show schedule.",
        "Follow photography and security instructions.",
      ],
      hi: [
        "मंदिर के उद्यान देखने के लिए पर्याप्त समय रखें।",
        "शाम की रोशनी देखने के लिए समय से पहुंचें।",
        "फोटोग्राफी और सुरक्षा नियमों का पालन करें।",
      ],
    },
    contact: {
      phone: null,
      website: "https://www.premmandir.org/",
      email: null,
    },
    verification: {
      status: "source_checked",
      sources: [
        {
          name: "Mathura District Government",
          url: "https://mathura.nic.in/Tourist%20Places/",
          fields: ["name", "location", "description", "management"],
        },
        {
          name: "Prem Mandir",
          url: "https://www.premmandir.org/",
          fields: ["management", "officialInformation"],
        },
      ],
      lastVerifiedAt: null,
      verifiedFields: ["name", "city", "district", "management"],
    },
    metadata: {
      isPublished: false,
      isFeatured: true,
      createdAt: null,
      updatedAt: null,
    },
  },
  {
    id: "iskcon-krishna-balaram",
    slug: "iskcon-krishna-balaram-mandir-vrindavan",
    name: {
      en: "ISKCON Krishna Balaram Mandir",
      hi: "इस्कॉन श्री कृष्ण बलराम मंदिर",
    },
    shortDescription: {
      en: "An internationally known Krishna temple famous for devotional kirtan and the worship of Krishna and Balaram.",
      hi: "कृष्ण और बलराम की पूजा तथा भजन-कीर्तन के लिए प्रसिद्ध अंतरराष्ट्रीय मंदिर।",
    },
    description: {
      en: "Sri Sri Krishna Balaram Mandir is an important ISKCON temple located in Raman Reti, Vrindavan. Established under the guidance of A.C. Bhaktivedanta Swami Prabhupada, it is known for its devotional atmosphere, congregational chanting, temple worship and association with the international Hare Krishna movement.",
      hi: "श्री श्री कृष्ण बलराम मंदिर वृंदावन के रमण रेती क्षेत्र में स्थित एक प्रमुख इस्कॉन मंदिर है। यह भजन, कीर्तन, पूजा और हरे कृष्ण आंदोलन से जुड़े आध्यात्मिक वातावरण के लिए प्रसिद्ध है।",
    },
    identity: {
      type: "vaishnava_temple",
      deities: ["Krishna", "Balaram", "Radha Shyamasundar", "Gaur Nitai"],
      tradition: "Gaudiya Vaishnavism",
      establishedYear: 1975,
      managedBy: "International Society for Krishna Consciousness",
    },
    location: {
      city: "Vrindavan",
      district: "Mathura",
      state: "Uttar Pradesh",
      country: "India",
      fullAddress:
        "Krishna Balaram Mandir, Bhaktivedanta Swami Marg, Raman Reti, Vrindavan, Mathura, Uttar Pradesh 281121",
      latitude: null,
      longitude: null,
      googleMapsUrl:
        "https://www.google.com/maps/search/?api=1&query=ISKCON+Krishna+Balaram+Mandir+Vrindavan",
      nearbyLandmarks: ["Prem Mandir", "Raman Reti"],
    },
    darshan: {
      timezone: "Asia/Kolkata",
      seasonalSchedules: {
        summer: {
          morning: { openingTime: null, closingTime: null },
          evening: { openingTime: null, closingTime: null },
        },
        winter: {
          morning: { openingTime: null, closingTime: null },
          evening: { openingTime: null, closingTime: null },
        },
      },
      specialDarshan: [],
      scheduleNote:
        "The temple has multiple daily worship and kirtan sessions. Confirm current darshan and aarti times using the official temple information.",
    },
    aartiAndRituals: [
      {
        name: "Mangala Aarti",
        time: null,
        description: "Early morning devotional worship.",
      },
      {
        name: "Sandhya Aarti",
        time: null,
        description: "Evening devotional worship and kirtan.",
      },
    ],
    visitorInformation: {
      entryFee: null,
      dressCode: "Modest and respectful clothing recommended.",
      photographyAllowed: null,
      mobileAllowed: null,
      footwearRules: "Remove footwear before entering designated temple areas.",
      facilities: ["Prasadam", "Devotional activities"],
      accessibility: [],
    },
    travel: {
      transportOptions: ["Auto-rickshaw", "E-rickshaw", "Private car"],
      parkingAvailable: null,
      nearestRailwayStation: "Mathura Junction",
      nearestBusStand: "Vrindavan Bus Stand",
      recommendedVisitDurationMinutes: 90,
    },
    media: {
      coverImage: null,
      gallery: [],
      imageResearchUrl:
        "https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=ISKCON+Krishna+Balaram+Mandir+Vrindavan",
      imageAttribution: [],
    },
    nearbyPlaces: ["prem-mandir"],
    festivals: ["Janmashtami", "Gaura Purnima", "Radhashtami", "Kartika"],
    visitorTips: {
      en: [
        "Visitors can experience devotional kirtan.",
        "Ask about the current aarti schedule on arrival.",
        "Check the availability of prasadam.",
        "Follow temple photography guidelines.",
      ],
      hi: [
        "यहां भजन और कीर्तन का अनुभव कर सकते हैं।",
        "आने पर वर्तमान आरती समय की जानकारी लें।",
        "प्रसाद की उपलब्धता पूछें।",
      ],
    },
    contact: {
      phone: null,
      website: "https://www.iskconvrindavan.com/",
      email: null,
    },
    verification: {
      status: "source_checked",
      sources: [
        {
          name: "Mathura District Government",
          url: "https://mathura.nic.in/Tourist%20Places/",
          fields: ["name", "location"],
        },
        {
          name: "ISKCON Vrindavan",
          url: "https://www.iskconvrindavan.com/",
          fields: ["management", "templeInformation"],
        },
      ],
      lastVerifiedAt: null,
      verifiedFields: ["name", "city", "district", "tradition"],
    },
    metadata: {
      isPublished: false,
      isFeatured: true,
      createdAt: null,
      updatedAt: null,
    },
  },
  {
    id: "radha-raman",
    slug: "radha-raman-temple-vrindavan",
    name: {
      en: "Shri Radha Raman Temple",
      hi: "श्री राधा रमण मंदिर",
    },
    shortDescription: {
      en: "A historic Vaishnava temple known for the self-manifested deity of Radha Raman.",
      hi: "स्वयं प्रकट श्री राधा रमण जी के विग्रह के लिए प्रसिद्ध ऐतिहासिक वैष्णव मंदिर।",
    },
    description: {
      en: "Shri Radha Raman Temple is one of Vrindavan's historic Goswami temples. It is closely associated with Gopal Bhatta Goswami and the Gaudiya Vaishnava tradition. The temple is especially revered for its deity of Radha Raman, traditionally believed to have manifested from a Shaligram Shila in 1542.",
      hi: "श्री राधा रमण मंदिर वृंदावन के ऐतिहासिक गोस्वामी मंदिरों में से एक है। इसका संबंध गोपाल भट्ट गोस्वामी और गौड़ीय वैष्णव परंपरा से है। यहां श्री राधा रमण जी के विग्रह की विशेष पूजा होती है।",
    },
    identity: {
      type: "vaishnava_temple",
      deities: ["Shri Radha Raman"],
      tradition: "Gaudiya Vaishnavism",
      establishedYear: 1542,
      managedBy: null,
    },
    location: {
      city: "Vrindavan",
      district: "Mathura",
      state: "Uttar Pradesh",
      country: "India",
      fullAddress: "Radha Raman Temple, Loi Bazaar area, Vrindavan, Mathura, Uttar Pradesh",
      latitude: null,
      longitude: null,
      googleMapsUrl:
        "https://www.google.com/maps/search/?api=1&query=Radha+Raman+Temple+Vrindavan",
      nearbyLandmarks: ["Radha Damodar Temple", "Seva Kunj", "Nidhivan"],
    },
    darshan: {
      timezone: "Asia/Kolkata",
      seasonalSchedules: {
        summer: {
          morning: { openingTime: null, closingTime: null },
          evening: { openingTime: null, closingTime: null },
        },
        winter: {
          morning: { openingTime: null, closingTime: null },
          evening: { openingTime: null, closingTime: null },
        },
      },
      specialDarshan: [],
      scheduleNote:
        "Darshan is conducted around traditional seva and ritual schedules. Confirm current timings with temple management.",
    },
    aartiAndRituals: [],
    visitorInformation: {
      entryFee: null,
      dressCode: "Modest and respectful clothing recommended.",
      photographyAllowed: null,
      mobileAllowed: null,
      footwearRules: "Remove footwear before entering.",
      facilities: [],
      accessibility: [],
    },
    travel: {
      transportOptions: ["Walking", "E-rickshaw"],
      parkingAvailable: null,
      nearestRailwayStation: "Mathura Junction",
      nearestBusStand: "Vrindavan Bus Stand",
      recommendedVisitDurationMinutes: 45,
    },
    media: {
      coverImage: null,
      gallery: [],
      imageResearchUrl:
        "https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Radha+Raman+Temple+Vrindavan",
      imageAttribution: [],
    },
    nearbyPlaces: ["radha-damodar", "nidhivan"],
    festivals: ["Radha Raman Appearance Day", "Janmashtami", "Kartika"],
    visitorTips: {
      en: [
        "The temple is situated in the old-town area.",
        "Allow time for walking through narrow lanes.",
        "Check photography restrictions before taking pictures.",
      ],
      hi: [
        "मंदिर पुराने वृंदावन क्षेत्र की गलियों में स्थित है।",
        "संकरी गलियों में पैदल चलने के लिए समय रखें।",
        "फोटोग्राफी से पहले नियमों की जानकारी लें।",
      ],
    },
    contact: { phone: null, website: null, email: null },
    verification: {
      status: "source_checked",
      sources: [
        {
          name: "Mathura District Government",
          url: "https://mathura.nic.in/Tourist%20Places/",
          fields: ["name", "location", "description"],
        },
      ],
      lastVerifiedAt: null,
      verifiedFields: ["name", "city", "district"],
    },
    metadata: {
      isPublished: false,
      isFeatured: false,
      createdAt: null,
      updatedAt: null,
    },
  },
  {
    id: "radha-vallabh",
    slug: "radha-vallabh-temple-vrindavan",
    name: {
      en: "Shri Radha Vallabh Temple",
      hi: "श्री राधा वल्लभ मंदिर",
    },
    shortDescription: {
      en: "A historic temple of the Radha Vallabh tradition, dedicated to the divine worship of Radha and Krishna.",
      hi: "राधा वल्लभ संप्रदाय का ऐतिहासिक मंदिर, जो राधा-कृष्ण भक्ति के लिए प्रसिद्ध है।",
    },
    description: {
      en: "Shri Radha Vallabh Temple is an important historic temple in Vrindavan associated with Hit Harivansh Mahaprabhu and the Radha Vallabh Sampradaya. Its devotional tradition places special emphasis on the worship of Radha and Krishna. The temple is an important destination for pilgrims exploring the old temple quarter of Vrindavan.",
      hi: "श्री राधा वल्लभ मंदिर वृंदावन का एक महत्वपूर्ण ऐतिहासिक मंदिर है। इसका संबंध हित हरिवंश महाप्रभु और राधा वल्लभ संप्रदाय से है।",
    },
    identity: {
      type: "krishna_temple",
      deities: ["Shri Radha Vallabh", "Shri Radha"],
      tradition: "Radha Vallabh Sampradaya",
      establishedYear: null,
      managedBy: null,
    },
    location: {
      city: "Vrindavan",
      district: "Mathura",
      state: "Uttar Pradesh",
      country: "India",
      fullAddress: "Radha Vallabh Temple, Vrindavan, Mathura, Uttar Pradesh",
      latitude: null,
      longitude: null,
      googleMapsUrl:
        "https://www.google.com/maps/search/?api=1&query=Radha+Vallabh+Temple+Vrindavan",
      nearbyLandmarks: ["Banke Bihari Temple", "Nidhivan", "Seva Kunj"],
    },
    darshan: {
      timezone: "Asia/Kolkata",
      seasonalSchedules: {
        summer: {
          morning: { openingTime: null, closingTime: null },
          evening: { openingTime: null, closingTime: null },
        },
        winter: {
          morning: { openingTime: null, closingTime: null },
          evening: { openingTime: null, closingTime: null },
        },
      },
      specialDarshan: [],
      scheduleNote:
        "Temple darshan and seva follow traditional schedules. Exact current timings have not been confirmed from a primary temple source.",
    },
    aartiAndRituals: [],
    visitorInformation: {
      entryFee: null,
      dressCode: "Modest clothing recommended.",
      photographyAllowed: null,
      mobileAllowed: null,
      footwearRules: "Remove footwear before entering.",
      facilities: [],
      accessibility: [],
    },
    travel: {
      transportOptions: ["Walking", "E-rickshaw"],
      parkingAvailable: null,
      nearestRailwayStation: "Mathura Junction",
      nearestBusStand: "Vrindavan Bus Stand",
      recommendedVisitDurationMinutes: 45,
    },
    media: {
      coverImage: null,
      gallery: [],
      imageResearchUrl:
        "https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Radha+Vallabh+Temple+Vrindavan",
      imageAttribution: [],
    },
    nearbyPlaces: ["banke-bihari", "nidhivan"],
    festivals: ["Radhashtami", "Holi", "Janmashtami"],
    visitorTips: {
      en: [
        "Explore the traditional temple lanes around the complex.",
        "Confirm darshan timings before visiting.",
        "Respect temple customs and photography rules.",
      ],
      hi: [
        "मंदिर के आसपास की पुरानी गलियों को देख सकते हैं।",
        "दर्शन से पहले समय की पुष्टि करें।",
        "मंदिर के नियमों का सम्मान करें।",
      ],
    },
    contact: { phone: null, website: null, email: null },
    verification: {
      status: "source_checked",
      sources: [
        {
          name: "Uttar Pradesh Tourism",
          url: "https://guesthouse.uppwd.gov.in/Web/Mathura_Tourism",
          fields: ["regionalTempleInformation"],
        },
        {
          name: "Mathura Vrindavan Government Heritage Map",
          url: "https://cdn.s3waas.gov.in/s326e359e83860db1d11b6acca57d8ea88/uploads/2022/10/2022102090.pdf",
          fields: ["location"],
        },
      ],
      lastVerifiedAt: null,
      verifiedFields: ["name", "city", "district"],
    },
    metadata: {
      isPublished: false,
      isFeatured: false,
      createdAt: null,
      updatedAt: null,
    },
  },
  {
    id: "rangji",
    slug: "rangji-temple-vrindavan",
    name: {
      en: "Shri Rangji Temple",
      hi: "श्री रंगजी मंदिर",
    },
    shortDescription: {
      en: "A prominent temple dedicated to Lord Ranganatha, known for its South Indian architectural style.",
      hi: "भगवान रंगनाथ को समर्पित प्रसिद्ध मंदिर, जो अपनी दक्षिण भारतीय स्थापत्य शैली के लिए जाना जाता है।",
    },
    description: {
      en: "Shri Rangji Temple, also known as Shri Ranganatha Temple, is a major temple in Vrindavan dedicated to Lord Ranganatha, a form of Lord Vishnu. Its architecture combines South Indian Dravidian influences with elements of North Indian temple design. The temple complex is an important attraction for visitors interested in the architectural and devotional heritage of Vrindavan.",
      hi: "श्री रंगजी मंदिर वृंदावन का एक प्रमुख मंदिर है, जो भगवान विष्णु के स्वरूप भगवान रंगनाथ को समर्पित है। इसकी वास्तुकला में दक्षिण भारतीय द्रविड़ शैली और उत्तर भारतीय स्थापत्य के तत्व दिखाई देते हैं।",
    },
    identity: {
      type: "vaishnava_temple",
      deities: ["Lord Ranganatha", "Goddess Lakshmi"],
      tradition: "Sri Vaishnavism",
      establishedYear: 1851,
      managedBy: null,
    },
    location: {
      city: "Vrindavan",
      district: "Mathura",
      state: "Uttar Pradesh",
      country: "India",
      fullAddress: "Shri Rangji Temple, Vrindavan, Mathura, Uttar Pradesh 281121",
      latitude: null,
      longitude: null,
      googleMapsUrl:
        "https://www.google.com/maps/search/?api=1&query=Rangji+Temple+Vrindavan",
      nearbyLandmarks: ["Govind Dev Ji Temple", "Shahji Temple"],
    },
    darshan: {
      timezone: "Asia/Kolkata",
      seasonalSchedules: {
        summer: {
          morning: { openingTime: null, closingTime: null },
          evening: { openingTime: null, closingTime: null },
        },
        winter: {
          morning: { openingTime: null, closingTime: null },
          evening: { openingTime: null, closingTime: null },
        },
      },
      specialDarshan: [],
      scheduleNote:
        "Darshan and temple access may follow different schedules for the main shrine and outer complex. Confirm current visiting hours with temple management.",
    },
    aartiAndRituals: [],
    visitorInformation: {
      entryFee: null,
      dressCode: "Modest and respectful clothing recommended.",
      photographyAllowed: null,
      mobileAllowed: null,
      footwearRules: "Follow instructions at the temple entrance.",
      facilities: [],
      accessibility: [],
    },
    travel: {
      transportOptions: ["Walking", "E-rickshaw", "Auto-rickshaw"],
      parkingAvailable: null,
      nearestRailwayStation: "Mathura Junction",
      nearestBusStand: "Vrindavan Bus Stand",
      recommendedVisitDurationMinutes: 60,
    },
    media: {
      coverImage: null,
      gallery: [],
      imageResearchUrl:
        "https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Rangji+Temple+Vrindavan",
      imageAttribution: [],
    },
    nearbyPlaces: ["govind-dev-ji", "shahji-temple"],
    festivals: ["Brahmotsavam", "Rath Yatra", "Vaikuntha Ekadashi"],
    visitorTips: {
      en: [
        "Allow time to appreciate the temple architecture.",
        "Check which areas of the complex are open to visitors.",
        "Confirm photography permissions before taking pictures.",
      ],
      hi: [
        "मंदिर की वास्तुकला देखने के लिए पर्याप्त समय रखें।",
        "परिसर के खुले क्षेत्रों की जानकारी लें।",
        "फोटोग्राफी से पहले अनुमति की पुष्टि करें।",
      ],
    },
    contact: { phone: null, website: null, email: null },
    verification: {
      status: "source_checked",
      sources: [
        {
          name: "Mathura District Government",
          url: "https://mathura.nic.in/home1/",
          fields: ["name", "location"],
        },
        {
          name: "Uttar Pradesh Tourism",
          url: "https://guesthouse.uppwd.gov.in/Web/Mathura_Tourism",
          fields: ["regionalTempleInformation"],
        },
      ],
      lastVerifiedAt: null,
      verifiedFields: ["name", "city", "district"],
    },
    metadata: {
      isPublished: false,
      isFeatured: false,
      createdAt: null,
      updatedAt: null,
    },
  },
];
