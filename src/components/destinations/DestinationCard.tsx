import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Destination } from "@/types";
import { SafeImage } from "@/components/shared/SafeImage";
import { SaveButton } from "@/components/shared/SaveButton";

export function DestinationCard({ destination }: { destination: Destination }) {
  return (
    <div className="group relative flex flex-col overflow-hidden rounded-[24px] border border-[var(--border)] bg-white shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5">
      <Link href={`/destinations/${destination.slug}`} className="relative aspect-[16/10] overflow-hidden bg-[var(--surface-muted)]">
        <SafeImage
          src={destination.image}
          alt={destination.name}
          className="transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 text-white">
          <h3 className="font-serif text-xl font-semibold tracking-tight">
            {destination.name}
          </h3>
        </div>
      </Link>

      <div className="absolute right-3 top-3">
        <SaveButton
          id={`dest-${destination.id}`}
          type="destination"
          title={destination.name}
          subtitle={`${destination.distanceFromMathura} from Mathura`}
          image={destination.image}
          href={`/destinations/${destination.slug}`}
        />
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="flex-1 text-sm leading-relaxed text-[var(--muted)] line-clamp-2">
          {destination.description}
        </p>

        <Link
          href={`/destinations/${destination.slug}`}
          className="mt-3.5 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:opacity-80 transition-opacity"
        >
          <span>Explore {destination.name}</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
