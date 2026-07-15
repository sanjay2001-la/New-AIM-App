import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { queryOptions } from "@tanstack/react-query";
import { format, isSameMonth, parseISO, startOfMonth, endOfMonth, isSameDay, addMonths, subMonths, getDay } from "date-fns";
import { ChevronLeft, ChevronRight, CalendarDays, MapPin, ExternalLink } from "lucide-react";
import { useState } from "react";
import { fetchEvents, type Event } from "@/lib/events-queries";

const eventsQueryOptions = () =>
  queryOptions({
    queryKey: ["events"],
    queryFn: () => fetchEvents(200),
  });

export const Route = createFileRoute("/events/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(eventsQueryOptions()),
  component: EventsPage,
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
      <p className="text-sm text-muted-foreground">No events found.</p>
    </div>
  ),
});

function EventsPage() {
  const { data: events } = useSuspenseQuery(eventsQueryOptions());
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const startDay = getDay(monthStart);

  const days: Date[] = [];
  const totalSlots = 42;
  const startCalendar = new Date(monthStart);
  startCalendar.setDate(startCalendar.getDate() - startDay);
  for (let i = 0; i < totalSlots; i++) {
    days.push(new Date(startCalendar));
    startCalendar.setDate(startCalendar.getDate() + 1);
  }

  const eventsByDate = new Map<string, Event[]>();
  for (const event of events) {
    const start = parseISO(event.start_date);
    const key = format(start, "yyyy-MM-dd");
    if (!eventsByDate.has(key)) eventsByDate.set(key, []);
    eventsByDate.get(key)!.push(event);
  }

  const selectedEvents = selectedDate
    ? eventsByDate.get(format(selectedDate, "yyyy-MM-dd")) ?? []
    : events.filter((e) => {
        const start = parseISO(e.start_date);
        return isSameMonth(start, currentMonth);
      });

  return (
    <div className="flex flex-col min-h-dvh">
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold">Events</h1>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              className="h-8 w-8 grid place-items-center rounded-full hover:bg-muted"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-semibold min-w-[120px] text-center">
              {format(currentMonth, "MMMM yyyy")}
            </span>
            <button
              type="button"
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              className="h-8 w-8 grid place-items-center rounded-full hover:bg-muted"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-0 text-center">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
            <div key={d} className="text-[11px] font-medium text-muted-foreground py-1">
              {d}
            </div>
          ))}
          {days.map((day, i) => {
            const key = format(day, "yyyy-MM-dd");
            const hasEvent = eventsByDate.has(key);
            const isCurrentMonth = isSameMonth(day, currentMonth);
            const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;
            const isToday = isSameDay(day, new Date());
            return (
              <button
                key={i}
                type="button"
                onClick={() => setSelectedDate(isSelected ? null : day)}
                className={[
                  "aspect-square flex flex-col items-center justify-center rounded-lg text-sm relative",
                  !isCurrentMonth && "text-muted-foreground/40",
                  isSelected && "bg-primary text-primary-foreground",
                  !isSelected && isToday && "bg-accent text-accent-foreground",
                  !isSelected && isCurrentMonth && !isToday && "hover:bg-muted",
                ].join(" ")}
              >
                <span className="font-medium">{format(day, "d")}</span>
                {hasEvent && (
                  <span
                    className={[
                      "h-1 w-1 rounded-full mt-0.5",
                      isSelected ? "bg-primary-foreground" : "bg-primary",
                    ].join(" ")}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 px-4 pb-24">
        <div className="flex items-center gap-2 mb-3 mt-2">
          <CalendarDays className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold text-muted-foreground">
            {selectedDate
              ? format(selectedDate, "EEEE, MMM d")
              : format(currentMonth, "MMMM yyyy")}
          </h2>
        </div>

        {selectedEvents.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">No events for this date.</p>
        ) : (
          <div className="space-y-3">
            {selectedEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function EventCard({ event }: { event: Event }) {
  const start = parseISO(event.start_date);
  const end = event.end_date ? parseISO(event.end_date) : start;
  const isMultiDay = !isSameDay(start, end);

  return (
    <Link
      to="/events/$slug"
      params={{ slug: event.slug }}
      className="flex gap-3 p-3 rounded-xl bg-card border border-border hover:bg-accent/50 transition-colors"
    >
      {event.featured_image ? (
        <img
          src={event.featured_image}
          alt={event.name}
          className="w-20 h-20 rounded-lg object-cover shrink-0 bg-muted"
          loading="lazy"
        />
      ) : (
        <div className="w-20 h-20 rounded-lg bg-muted shrink-0 grid place-items-center">
          <CalendarDays className="h-6 w-6 text-muted-foreground" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-sm leading-tight line-clamp-2">{event.name}</h3>
        {event.tagline && event.tagline !== "In association with" && (
          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{event.tagline}</p>
        )}
        <div className="flex items-center gap-1 mt-1.5 text-xs text-muted-foreground">
          <CalendarDays className="h-3 w-3" />
          <span>
            {format(start, "MMM d")}
            {isMultiDay && ` – ${format(end, "MMM d")}`}
          </span>
        </div>
        {event.location && (
          <div className="flex items-center gap-1 mt-0.5 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" />
            <span className="line-clamp-1">{event.location}</span>
          </div>
        )}
      </div>
    </Link>
  );
}
