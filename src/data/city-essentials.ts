import type { CityEssentials, Place } from "@/types";

/**
 * Default city essentials using only universally true India emergency numbers
 * and official government/trust portals. Any unverified local desk, water
 * point, or city-specific helpline is intentionally left as a clearly marked
 * placeholder until confirmed and added in Firestore under `places/{id}.essentials`.
 */
const DEFAULT_CITY_ESSENTIALS: Record<string, CityEssentials> = {
  mathura: {
    helplines: [
      { label: "Emergency (Police / Fire / Ambulance)", number: "112", note: "All-India 24×7 emergency" },
      { label: "Women Helpline", number: "1090", note: "Uttar Pradesh 24×7" },
      { label: "Ambulance", number: "108", note: "Emergency medical response" },
    ],
    lostAndFound: [
      {
        name: "Temple Police Assistance Booths",
        location: "Major temple entry lanes (Banke Bihari, Prem Mandir, Janmabhoomi)",
        note: "Confirm exact counter location on-site during festivals.",
      },
    ],
    freeWaterAndAnnakshetra: [
      {
        name: "Free Drinking Water & Annakshetra Points",
        location: "Confirm exact verified locations locally or in Admin",
        note: "Placeholder — add verified community kitchens & RO counters here.",
      },
    ],
    toutWarnings: [
      "Do not pay street agents for 'VIP darshan' or fast-track entry.",
      "Agree on the shared or reserved e-rickshaw / auto fare before boarding.",
      "Keep mobile phones, wallets, and spectacles secure in crowded temple lanes.",
      "Confirm prasad weights and prices before purchasing from unmarked stalls.",
    ],
    officialPortals: [
      {
        label: "Mathura District Official Tourism",
        url: "https://mathura.nic.in/",
        note: "Official district information portal",
      },
      {
        label: "Shri Krishna Janmasthan Official Site",
        url: "https://shrikrishnajanmasthan.net/",
        note: "Official trust website",
      },
      {
        label: "UP Braj Teerth Vikas Parishad",
        url: "https://www.upbtvp.in/",
        note: "Official Braj pilgrimage development portal",
      },
    ],
  },
  ayodhya: {
    helplines: [
      { label: "Emergency (Police / Fire / Ambulance)", number: "112", note: "All-India 24×7 emergency" },
      { label: "Women Helpline", number: "1090", note: "Uttar Pradesh 24×7" },
      { label: "Ambulance", number: "108", note: "Emergency medical response" },
    ],
    lostAndFound: [
      {
        name: "Pilgrim Facilitation Centre (Helpdesk)",
        location: "Near Ram Janmabhoomi entry zone",
        note: "Confirm current counter locations on-site.",
      },
    ],
    freeWaterAndAnnakshetra: [
      {
        name: "Free Drinking Water & Annakshetra Points",
        location: "Confirm exact verified locations locally or in Admin",
        note: "Placeholder — add verified free water & prasad counters here.",
      },
    ],
    toutWarnings: [
      "General darshan at Shri Ram Janmabhoomi Mandir is completely free.",
      "Book optional darshan or aarti passes only through the official trust portal.",
      "Do not pay touts or unofficial agents promising VIP darshan or lockers.",
      "Avoid carrying mobile phones, smartwatches, or electronics into restricted temple zones.",
    ],
    officialPortals: [
      {
        label: "Shri Ram Janmabhoomi Teerth Kshetra (Official)",
        url: "https://srjbtkshetra.org",
        note: "Official temple trust website",
      },
      {
        label: "Official Darshan & Aarti Booking Portal",
        url: "https://online.srjbtkshetra.org",
        note: "Book optional passes here only",
      },
      {
        label: "Ayodhya District Official Portal",
        url: "https://ayodhya.nic.in/",
        note: "Official district information",
      },
    ],
  },
};

export function getCityEssentials(place?: Place | null): CityEssentials {
  if (place?.essentials) return place.essentials;
  const key = (place?.id || place?.slug || "").toLowerCase();
  if (key && DEFAULT_CITY_ESSENTIALS[key]) {
    return DEFAULT_CITY_ESSENTIALS[key];
  }
  return {
    helplines: [
      { label: "Emergency (Police / Fire / Ambulance)", number: "112", note: "All-India 24×7 emergency" },
      { label: "Ambulance", number: "108", note: "Emergency medical response" },
    ],
    lostAndFound: [
      {
        name: "Local Police & Temple Helpdesk",
        location: "Main temple entry area",
        note: "City-specific lost & found counters can be added in Admin.",
      },
    ],
    freeWaterAndAnnakshetra: [
      {
        name: "Free Drinking Water & Annakshetra",
        location: "Confirm locally or add verified points in Admin",
      },
    ],
    toutWarnings: [
      "Never pay touts for unofficial VIP darshan or priority entry.",
      "Confirm local auto / e-rickshaw fares before starting your ride.",
      "Use official temple trust websites for any optional bookings or donations.",
    ],
    officialPortals: [],
  };
}
