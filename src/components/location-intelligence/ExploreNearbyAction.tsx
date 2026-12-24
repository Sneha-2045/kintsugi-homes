import { Link } from "@tanstack/react-router";
import { MapPinned } from "lucide-react";
import { exploreNearbyRouteIdentity, type NearbyListingProvider } from "@/lib/explore-nearby-location";

type ListingLocation = {
  id: string;
  title: string;
  address?: string | null | undefined;
  latitude?: number | null | undefined;
  longitude?: number | null | undefined;
  provider?: NearbyListingProvider | undefined;
};

export function ExploreNearbyAction({ listing, className = "" }: { listing: ListingLocation; className?: string }) {
  const { provider, id } = exploreNearbyRouteIdentity(listing.id, listing.provider);
  return (
    <Link
      to="/property/$id/explore-nearby"
      params={{ id }}
      search={{ provider }}
      aria-label={`Explore nearby places for ${listing.title}`}
      className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-semibold text-foreground transition hover:bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
    >
      <MapPinned className="h-3.5 w-3.5 text-primary-light" />Explore Nearby
    </Link>
  );
}
