import { Clock, ExternalLink, MapPin, Phone } from "lucide-react";
import { LocalPlace } from "@/types";
import { SafeImage } from "@/components/shared/SafeImage";
import { SaveButton } from "@/components/shared/SaveButton";
import { getGoogleMapsUrl } from "@/lib/utils";

export function LocalPlaceCard({ place }: { place: LocalPlace }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-[24px] border border-[var(--border)] bg-white shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5">
      <div className="relative aspect-[16/10] overflow-hidden bg-[var(--surface-muted)]">
        <SafeImage src={place.image} alt={place.name} />
        <div className="absolute right-3 top-3">
          <SaveButton
            id={`local-${place.id}`}
            type="local-place"
            title={place.name}
            subtitle={`${place.category} • ${place.destination}`}
            image={place.image}
            href={`/local-guide?category=${encodeURIComponent(place.category)}`}
          />
        </div>
        <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-medium text-[var(--foreground)] shadow-xs">
          {place.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)]">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span>{place.destination}</span>
        </p>

        <h3 className="mt-1.5 text-base sm:text-lg font-semibold text-[var(--foreground)] leading-snug">
          {place.name}
        </h3>
        <p className="mt-1 text-xs text-[var(--muted)] line-clamp-1">
          {place.location}
        </p>

        <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--muted)] line-clamp-2">
          {place.description}
        </p>

        <div className="mt-3 space-y-1 border-t border-[var(--border)] pt-3 text-xs text-[var(--muted)]">
          <p className="font-medium text-[var(--foreground)]">{place.priceRange}</p>
          <p className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span>{place.openingHours}</span>
          </p>
          {place.contactPlaceholder && (
            <p className="flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 shrink-0" />
              <span>{place.contactPlaceholder}</span>
            </p>
          )}
        </div>

        <a
          href={getGoogleMapsUrl(place.mapQuery)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-xs font-medium text-[var(--foreground)] hover:bg-[var(--surface-muted)] transition-colors"
        >
          <span>Open in Maps</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
