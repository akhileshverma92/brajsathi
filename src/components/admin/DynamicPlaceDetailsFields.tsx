"use client";

import type { DetailsKey } from "@/components/admin/placeConfig";

interface DynamicPlaceDetailsFieldsProps {
  activeKey: DetailsKey;
  value: Record<string, unknown>;
  onChange: (patch: Record<string, unknown>) => void;
}

const inputCls =
  "w-full rounded-xl border border-[#e5e5e2] bg-[#f7f7f6] px-3 py-2 text-xs text-[#111111] placeholder:text-[#888888] focus:border-[#111111] focus:bg-white focus:outline-none";

const labelCls = "block text-[11px] font-semibold text-[#555555] mb-1";

function strVal(obj: Record<string, unknown>, key: string): string {
  const v = obj[key];
  return typeof v === "string" || typeof v === "number" ? String(v) : "";
}

function boolVal(obj: Record<string, unknown>, key: string): boolean {
  return Boolean(obj[key]);
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="inline-flex items-center gap-2 rounded-xl border border-[#e5e5e2] bg-[#f7f7f6] px-3 py-2 text-xs font-medium text-[#111111] cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-3.5 w-3.5 accent-[#111111]"
      />
      <span>{label}</span>
    </label>
  );
}

/**
 * Config-driven dynamic category fieldset rendered inside the shared
 * Admin PlaceFormModal ("2. Specifics" tab).
 */
export function DynamicPlaceDetailsFields({
  activeKey,
  value,
  onChange,
}: DynamicPlaceDetailsFieldsProps) {
  if (activeKey === "temple") {
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Primary Deity</label>
            <input
              type="text"
              value={strVal(value, "deity")}
              onChange={(e) => onChange({ deity: e.target.value })}
              placeholder="e.g., Shri Banke Bihari Ji"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Sampradaya / Tradition</label>
            <input
              type="text"
              value={strVal(value, "sampradaya")}
              onChange={(e) => onChange({ sampradaya: e.target.value })}
              placeholder="e.g., Haridasi / Gaudiya"
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>Prasad &amp; Offerings</label>
          <input
            type="text"
            value={strVal(value, "prasadAndOfferings")}
            onChange={(e) => onChange({ prasadAndOfferings: e.target.value })}
            placeholder="e.g., Makhan Mishri, Peda (no outside garlands)"
            className={inputCls}
          />
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <Toggle
            label="Phone Locker Available"
            checked={boolVal(value, "phoneLocker")}
            onChange={(v) => onChange({ phoneLocker: v })}
          />
          <Toggle
            label="Shoe Storage Available"
            checked={boolVal(value, "shoeStorage")}
            onChange={(v) => onChange({ shoeStorage: v })}
          />
        </div>
      </div>
    );
  }

  if (activeKey === "ghats") {
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Aarti Time (with seasonal note)</label>
            <input
              type="text"
              value={strVal(value, "aartiTime")}
              onChange={(e) => onChange({ aartiTime: e.target.value })}
              placeholder="e.g., 6:30 PM (summer) / 5:45 PM (winter)"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Approx Boat Fare (verify locally)</label>
            <input
              type="text"
              value={strVal(value, "approxBoatFare")}
              onChange={(e) => onChange({ approxBoatFare: e.target.value })}
              placeholder="e.g., ₹50–₹100 shared / ₹400 private"
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>Boat Boarding Info</label>
          <input
            type="text"
            value={strVal(value, "boatBoardingInfo")}
            onChange={(e) => onChange({ boatBoardingInfo: e.target.value })}
            placeholder="Where boats depart & safety tips"
            className={inputCls}
          />
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <Toggle
            label="Snan (Holy Dip) Allowed"
            checked={boolVal(value, "snanAllowed")}
            onChange={(v) => onChange({ snanAllowed: v })}
          />
          <Toggle
            label="Changing Rooms"
            checked={boolVal(value, "changingRooms")}
            onChange={(v) => onChange({ changingRooms: v })}
          />
          <Toggle
            label="Flag Fare: Verify Locally"
            checked={boolVal(value, "verifyLocally")}
            onChange={(v) => onChange({ verifyLocally: v })}
          />
        </div>
      </div>
    );
  }

  if (activeKey === "kunds") {
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Water Condition</label>
            <input
              type="text"
              value={strVal(value, "waterCondition")}
              onChange={(e) => onChange({ waterCondition: e.target.value })}
              placeholder="e.g., Clean; steps slippery"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Shade &amp; Seating</label>
            <input
              type="text"
              value={strVal(value, "shadeAndSeating")}
              onChange={(e) => onChange({ shadeAndSeating: e.target.value })}
              placeholder="e.g., Shaded pavilions around west ghat"
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>Parikrama Link (if part of one)</label>
          <input
            type="text"
            value={strVal(value, "partOfParikrama")}
            onChange={(e) => onChange({ partOfParikrama: e.target.value })}
            placeholder="e.g., Govardhan Parikrama"
            className={inputCls}
          />
        </div>
        <Toggle
          label="Snan Allowed"
          checked={boolVal(value, "snanAllowed")}
          onChange={(v) => onChange({ snanAllowed: v })}
        />
      </div>
    );
  }

  if (activeKey === "parikrama") {
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Distance (km)</label>
            <input
              type="text"
              value={strVal(value, "distanceKm")}
              onChange={(e) => onChange({ distanceKm: e.target.value })}
              placeholder="e.g., 21 km"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Approx Duration</label>
            <input
              type="text"
              value={strVal(value, "approxDuration")}
              onChange={(e) => onChange({ approxDuration: e.target.value })}
              placeholder="e.g., 5–6 hours on foot"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Start Point</label>
            <input
              type="text"
              value={strVal(value, "startPoint")}
              onChange={(e) => onChange({ startPoint: e.target.value })}
              placeholder="e.g., Danghati Mandir"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>End Point</label>
            <input
              type="text"
              value={strVal(value, "endPoint")}
              onChange={(e) => onChange({ endPoint: e.target.value })}
              placeholder="e.g., Loop back to Danghati"
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>Barefoot / Footwear Rule</label>
          <input
            type="text"
            value={strVal(value, "barefootRule")}
            onChange={(e) => onChange({ barefootRule: e.target.value })}
            placeholder="e.g., Many devotees walk barefoot; socks recommended in summer"
            className={inputCls}
          />
        </div>
        <Toggle
          label="E-Rickshaw / Auto Available"
          checked={boolVal(value, "eRickshawAvailable")}
          onChange={(v) => onChange({ eRickshawAvailable: v })}
        />
      </div>
    );
  }

  if (activeKey === "experiences") {
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className={labelCls}>Schedule Type</label>
            <select
              value={strVal(value, "scheduleType") || "daily"}
              onChange={(e) => onChange({ scheduleType: e.target.value })}
              className={inputCls}
            >
              <option value="daily">Daily</option>
              <option value="seasonal">Seasonal</option>
              <option value="festival">Festival</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Event Time</label>
            <input
              type="text"
              value={strVal(value, "eventTime")}
              onChange={(e) => onChange({ eventTime: e.target.value })}
              placeholder="e.g., 7:00 PM"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Duration</label>
            <input
              type="text"
              value={strVal(value, "duration")}
              onChange={(e) => onChange({ duration: e.target.value })}
              placeholder="e.g., 45 mins"
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>Free Viewpoint Tip</label>
          <input
            type="text"
            value={strVal(value, "freeViewpointTip")}
            onChange={(e) => onChange({ freeViewpointTip: e.target.value })}
            placeholder="Where to get the best unobstructed view"
            className={inputCls}
          />
        </div>
        <Toggle
          label="Booking / Pass Required"
          checked={boolVal(value, "bookingRequired")}
          onChange={(v) => onChange({ bookingRequired: v })}
        />
      </div>
    );
  }

  if (activeKey === "ashrams") {
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Quiet Hours</label>
            <input
              type="text"
              value={strVal(value, "quietHours")}
              onChange={(e) => onChange({ quietHours: e.target.value })}
              placeholder="e.g., 9:00 PM – 5:00 AM"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Kirtan / Satsang Time</label>
            <input
              type="text"
              value={strVal(value, "kirtanOrSatsangTime")}
              onChange={(e) => onChange({ kirtanOrSatsangTime: e.target.value })}
              placeholder="e.g., 6:00 AM & 6:30 PM"
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>Dress Code</label>
          <input
            type="text"
            value={strVal(value, "dressCode")}
            onChange={(e) => onChange({ dressCode: e.target.value })}
            placeholder="e.g., Modest traditional attire"
            className={inputCls}
          />
        </div>
        <Toggle
          label="Overnight Stay Available (link to Trusted)"
          checked={boolVal(value, "overnightStayAvailable")}
          onChange={(v) => onChange({ overnightStayAvailable: v })}
        />
      </div>
    );
  }

  if (activeKey === "markets") {
    return (
      <div className="space-y-3">
        <div>
          <label className={labelCls}>Known For (comma-separated)</label>
          <input
            type="text"
            value={strVal(value, "knownFor")}
            onChange={(e) => onChange({ knownFor: e.target.value })}
            placeholder="e.g., Prasad, Poshak, Brassware, Silk"
            className={inputCls}
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Open Days</label>
            <input
              type="text"
              value={strVal(value, "openDays")}
              onChange={(e) => onChange({ openDays: e.target.value })}
              placeholder="e.g., Daily (Tue partial close)"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Peak Hours</label>
            <input
              type="text"
              value={strVal(value, "peakHours")}
              onChange={(e) => onChange({ peakHours: e.target.value })}
              placeholder="e.g., 5:00 PM – 9:00 PM"
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>Bargaining Tip</label>
          <input
            type="text"
            value={strVal(value, "bargainingTip")}
            onChange={(e) => onChange({ bargainingTip: e.target.value })}
            placeholder="Practical pricing advice"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Scam Watch / Tout Alert</label>
          <input
            type="text"
            value={strVal(value, "scamWatch")}
            onChange={(e) => onChange({ scamWatch: e.target.value })}
            placeholder="Common overpricing or fake prasad alerts"
            className={inputCls}
          />
        </div>
      </div>
    );
  }

  if (activeKey === "heritage" || activeKey === "day_trips") {
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {activeKey === "day_trips" && (
            <div>
              <label className={labelCls}>Distance From City</label>
              <input
                type="text"
                value={strVal(value, "distanceFromCity")}
                onChange={(e) => onChange({ distanceFromCity: e.target.value })}
                placeholder="e.g., 45 km"
                className={inputCls}
              />
            </div>
          )}
          <div>
            <label className={labelCls}>Ideal Duration</label>
            <input
              type="text"
              value={strVal(value, "idealDuration")}
              onChange={(e) => onChange({ idealDuration: e.target.value })}
              placeholder="e.g., 2–3 hours"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Ticket Details</label>
            <input
              type="text"
              value={strVal(value, "ticketDetails")}
              onChange={(e) => onChange({ ticketDetails: e.target.value })}
              placeholder="e.g., Free / ₹50 Indian"
              className={inputCls}
            />
          </div>
          {activeKey === "heritage" && (
            <div>
              <label className={labelCls}>Light Show Timing (optional)</label>
              <input
                type="text"
                value={strVal(value, "lightShowTiming")}
                onChange={(e) => onChange({ lightShowTiming: e.target.value })}
                placeholder="e.g., 7:00 PM – 8:00 PM"
                className={inputCls}
              />
            </div>
          )}
        </div>
        <div>
          <label className={labelCls}>Best Way to Reach</label>
          <input
            type="text"
            value={strVal(value, "bestWayToReach")}
            onChange={(e) => onChange({ bestWayToReach: e.target.value })}
            placeholder="e.g., Cab, bus or shared auto"
            className={inputCls}
          />
        </div>
      </div>
    );
  }

  // trusted
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Trusted Listing Type</label>
          <select
            value={strVal(value, "trustedKind") || "stay"}
            onChange={(e) => onChange({ trustedKind: e.target.value })}
            className={inputCls}
          >
            <option value="stay">Hotel / Dharamshala / Ashram</option>
            <option value="food">Pure Veg Restaurant / Bhojanalaya</option>
            <option value="shop">Prasad / Sweet / Local Shop</option>
            <option value="essential">Medical / Parking / Transport</option>
          </select>
        </div>
        <div>
          <label className={labelCls}>Price Range</label>
          <input
            type="text"
            value={strVal(value, "priceRange")}
            onChange={(e) => onChange({ priceRange: e.target.value })}
            placeholder="e.g., ₹800–₹1500/night"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>WhatsApp / Contact Number</label>
          <input
            type="text"
            value={strVal(value, "whatsappNumber")}
            onChange={(e) => onChange({ whatsappNumber: e.target.value })}
            placeholder="+91 98XXXXXXXX"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Family Room / Seating Policy</label>
          <input
            type="text"
            value={strVal(value, "familyRoomPolicy")}
            onChange={(e) => onChange({ familyRoomPolicy: e.target.value })}
            placeholder="e.g., Families preferred, valid ID required"
            className={inputCls}
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-2 pt-1">
        <Toggle
          label="Pure Veg Confirmed"
          checked={boolVal(value, "pureVeg")}
          onChange={(v) => onChange({ pureVeg: v })}
        />
        <Toggle
          label="No Onion / Garlic"
          checked={boolVal(value, "noOnionGarlic")}
          onChange={(v) => onChange({ noOnionGarlic: v })}
        />
      </div>
    </div>
  );
}
