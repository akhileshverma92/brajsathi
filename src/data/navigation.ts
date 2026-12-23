import { Language } from "@/types";

export interface NavItem {
  href: string;
  labelKey: keyof typeof translations.en.nav;
}

export const mainNavItems: NavItem[] = [
  { href: "/explore", labelKey: "explore" },
  { href: "/temples", labelKey: "temples" },
  // { href: "/plan-yatra", labelKey: "planYatra" }, // Hidden for now
  { href: "/braj-verified", labelKey: "localGuide" },
  { href: "/travel-guide", labelKey: "travelGuide" },
];

export const translations: Record<
  Language,
  {
    brand: string;
    tagline: string;
    nav: {
      home: string;
      explore: string;
      temples: string;
      planYatra: string;
      localGuide: string;
      travelGuide: string;
      saved: string;
      planShort: string;
      guideShort: string;
    };
    searchPlaceholder: string;
    hero: {
      headline: string;
      subtitle: string;
      ctaExplore: string;
      ctaPlan: string;
    };
    sections: {
      destinationsTitle: string;
      destinationsSubtitle: string;
      templesTitle: string;
      templesSubtitle: string;
      whyTitle: string;
      whySubtitle: string;
      guidesTitle: string;
      guidesSubtitle: string;
    };
    common: {
      exploreBtn: string;
      viewDetails: string;
      viewAll: string;
      save: string;
      saved: string;
      illustrativeNote: string;
      openInMaps: string;
    };
  }
> = {
  en: {
    brand: "TeerthWise",
    tagline: "Your Personal Pilgrimage Guide.",
    nav: {
      home: "Home",
      explore: "Explore",
      temples: "Temples",
      planYatra: "Plan Yatra",
      localGuide: "Verified Places",
      travelGuide: "Travel Guide",
      saved: "Saved",
      planShort: "Plan",
      guideShort: "Guide",
    },
    searchPlaceholder: "Search temples, stays, food or areas...",
    hero: {
      headline: "Discover Sacred Cities. Experience Every Moment.",
      subtitle:
        "Explore temples, darshan timings, verified hotels, pure veg food, and travel routes across your chosen pilgrimage city.",
      ctaExplore: "Explore City",
      ctaPlan: "Plan Your Yatra",
    },
    sections: {
      destinationsTitle: "Explore Sacred Destinations",
      destinationsSubtitle:
        "Five timeless towns across Braj Bhoomi, each with its own rhythm, heritage, and must-see shrines.",
      templesTitle: "Popular Temples",
      templesSubtitle:
        "Start with Braj's most visited temples. Sample darshan timings are illustrative—always confirm locally before visiting.",
      whyTitle: "Why Braj Saarthi?",
      whySubtitle:
        "Designed specifically for first-time visitors and families seeking clarity without confusion.",
      guidesTitle: "Featured Travel Guides",
      guidesSubtitle:
        "Practical, beginner-friendly advice on routes, temple etiquette, and travelling comfortably.",
    },
    common: {
      exploreBtn: "Explore",
      viewDetails: "View details",
      viewAll: "View all",
      save: "Save",
      saved: "Saved",
      illustrativeNote:
        "Illustrative sample data for MVP planning. Always verify live temple timings locally.",
      openInMaps: "Open in Google Maps",
    },
  },
  hi: {
    brand: "तीर्थवाइज",
    tagline: "आपकी तीर्थ यात्रा के लिए व्यक्तिगत मार्गदर्शक।",
    nav: {
      home: "होम",
      explore: "एक्सप्लोर",
      temples: "मंदिर",
      planYatra: "यात्रा प्लान",
      localGuide: "वेरीफाइड स्थान",
      travelGuide: "यात्रा गाइड",
      saved: "सहेजे गए",
      planShort: "प्लान",
      guideShort: "गाइड",
    },
    searchPlaceholder: "मंदिर, होटल, भोजन या स्थान खोजें...",
    hero: {
      headline: "पवित्र नगर जानें। हर पल को अनुभव करें।",
      subtitle:
        "अपने चुने हुए तीर्थ नगर के मंदिर, दर्शन समय, वेरीफाइड होटल, शुद्ध शाकाहारी भोजन और यात्रा मार्ग देखें।",
      ctaExplore: "शहर एक्सप्लोर करें",
      ctaPlan: "यात्रा प्लान बनाएं",
    },
    sections: {
      destinationsTitle: "पवित्र ब्रज स्थल",
      destinationsSubtitle:
        "ब्रज भूमि के पाँच प्रमुख नगर, हर एक की अपनी अनूठी परंपरा और दर्शन।",
      templesTitle: "प्रमुख मंदिर",
      templesSubtitle:
        "ब्रज के प्रसिद्ध मंदिरों से शुरुआत करें। यहाँ दिए गए समय केवल उदाहरण हैं—यात्रा से पहले स्थानीय पुष्टि अवश्य करें।",
      whyTitle: "ब्रज सारथी ही क्यों?",
      whySubtitle:
        "पहली बार आने वाले यात्रियों और परिवारों के लिए सरल और स्पष्ट जानकारी।",
      guidesTitle: "प्रमुख यात्रा गाइड",
      guidesSubtitle:
        "रास्तों, मंदिर नियमों और आरामदायक यात्रा के लिए व्यावहारिक सुझाव।",
    },
    common: {
      exploreBtn: "देखें",
      viewDetails: "विवरण देखें",
      viewAll: "सभी देखें",
      save: "सहेजें",
      saved: "सहेजा गया",
      illustrativeNote:
        "यह केवल नमूना जानकारी है। कृपया दर्शन के समय की स्थानीय पुष्टि अवश्य करें।",
      openInMaps: "Google Maps में खोलें",
    },
  },
};
