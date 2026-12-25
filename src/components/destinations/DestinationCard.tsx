import Link from "next/link";
import { MapPin, Train } from "lucide-react";
import { Destination } from "@/types";
import { SafeImage } from "@/components/shared/SafeImage";
import { SaveButton } from "@/components/shared/SaveButton";
import { PeacockFeatherIcon } from "@/components/shared/PeacockFeatherIcon";

export function DestinationCard({ destination }: { destination: Destination }) {
  return (
    <div className="group relative flex aspect-[4/4.3] sm:aspect-[4/4.5] flex-col justify-end overflow-hidden rounded-[28px] border border-black/10 bg-[#1c1917] shadow-[0_12px_32px_rgba(15,15,15,0.12)] transition-all duration-300 hover:-translate-y-1">
      <Link
        href={`/destinations/${destination.slug}`}
        className="absolute inset-0 block"
      >
        <SafeImage
          src={destination.image}
          alt={destination.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/15" />
      </Link>

      {/* Top Floating Pill + Save */}
      <div className="absolute left-3.5 right-3.5 top-3.5 z-10 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
          <MapPin className="h-3 w-3 text-white/90" />
          <span>{destination.distanceFromMathura}</span>
        </span>
        <SaveButton
          id={`dest-${destination.id}`}
          type="destination"
          title={destination.name}
          subtitle={destination.tagline || destination.distanceFromMathura}
          image={destination.image}
          href={`/destinations/${destination.slug}`}
        />
      </div>

      {/* Bottom Glass Info + Pill CTA */}
      <div className="relative z-10 p-4 sm:p-5 text-white space-y-3">
        <div>
          <h3 className="font-serif text-2xl font-bold tracking-tight">
            {destination.name}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-white/80 line-clamp-2">
            {destination.tagline || destination.description}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-white/15 pt-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-white/85 truncate">
            <Train className="h-3.5 w-3.5 shrink-0 text-white/90" />
            <span className="truncate">{destination.nearestRailStation}</span>
          </span>
          <Link
            href={`/destinations/${destination.slug}`}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#171717] shadow-sm hover:bg-white/90 transition-colors"
          >
            <PeacockFeatherIcon className="h-3.5 w-3.5" />
            <span>Explore</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
