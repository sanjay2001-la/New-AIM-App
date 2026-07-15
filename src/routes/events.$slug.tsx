import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { format, parseISO, isSameDay } from "date-fns";
import { ArrowLeft, CalendarDays, MapPin, ExternalLink, Bookmark } from "lucide-react";
import { fetchEventBySlug, type Event } from "@/lib/events-queries";
import { useState } from "react";

const eventQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["event", slug],
    queryFn: () => fetchEventBySlug(slug),
  });

export const Route = createFileRoute("/events/$slug")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(eventQueryOptions(params.slug)),
  component: EventDetailPage,
  errorComponent: ({ error, reset }) => {
    const router = useRouter();
    return (
      <div className="flex min-h-[80dvh] items-center justify-center px-6">
        <div className="max-w-sm text-center">
          <h1 className="text-lg font-semibold">Something went wrong</h1>
          <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
          <button
            onClick={() => { router.invalidate(); reset(); }}
            className="mt-4 rounded-full bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold"
          >
            Try again
          </button>
        </div>
      </div>
    );
  },
  notFoundComponent: () => (
    <div className="flex min-h-[80dvh] items-center justify-center px-6 text-center">
      <p className="text-sm text-muted-foreground">Event not found.</p>
      <Link to="/events" className="mt-4 inline-block rounded-full bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold">
        Back to events
      </Link>
    </div>
  ),
  head: ({ loaderData }) => {
    const event = loaderData as Event | undefined;
    if (!event) return {};
    return {
      meta: [
        { title: `${event.name} — AIM Events` },
        { name: "description", content: event.description?.slice(0, 160) ?? "" },
        { property: "og:title", content: event.name },
        { property: "og:description", content: event.description?.slice(0, 160) ?? "" },
      ],
    };
  },
});

function EventDetailPage() {
  const { slug } = Route.useParams();
  const { data: event } = useSuspenseQuery(eventQueryOptions(slug));
  const [imgError, setImgError] = useState(false);

  if (!event) {
    return (
      <div className="flex min-h-[80dvh] items-center justify-center px-6 text-center">
        <p className="text-sm text-muted-foreground">Event not found.</p>
      </div>
    );
  }

  const start = parseISO(event.start_date);
  const end = event.end_date ? parseISO(event.end_date) : start;
  const isMultiDay = !isSameDay(start, end);

  return (
    <div className="min-h-dvh">
      <div className="sticky top-0 z-30 bg-background/85 backdrop-blur-lg border-b border-border">
        <div className="flex items-center h-14 px-4 gap-3" style={{ paddingTop: "var(--safe-top)" }}>
          <button
            type="button"
            onClick={() => window.history.back()}
            className="h-9 w-9 grid place-items-center rounded-full hover:bg-muted active:bg-muted"
            aria-label="Go back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <span className="font-semibold text-sm truncate flex-1">Event</span>
        </div>
      </div>

      {event.featured_image && !imgError ? (
        <img
          src={event.featured_image}
          alt={event.name}
          className="w-full aspect-[16/9] object-cover"
          onError={() => setImgError(true)}
        />
      ) : null}

      <div className="px-5 pt-5 pb-24 space-y-4">
        <div>
          <h1 className="text-xl font-bold leading-snug">{event.name}</h1>
          {event.tagline && event.tagline !== "In association with" && (
            <p className="text-sm text-muted-foreground mt-1">{event.tagline}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-1.5 text-sm">
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
            <span>
              {format(start, "EEEE, MMM d, yyyy")}
              {isMultiDay && ` – ${format(end, "EEEE, MMM d, yyyy")}`}
            </span>
          </div>
          {event.location && (
            <div className="flex items-center gap-1.5 text-sm">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span>{event.location}</span>
            </div>
          )}
        </div>

        {event.description && (
          <div className="prose-aim" dangerouslySetInnerHTML={{ __html: event.description }} />
        )}

        {event.website && (
          <a
            href={event.website}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-semibold"
          >
            <ExternalLink className="h-4 w-4" />
            Visit Website
          </a>
        )}
      </div>
    </div>
  );
}
