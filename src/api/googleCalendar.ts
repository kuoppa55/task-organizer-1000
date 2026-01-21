import type { CalendarEvent, KeywordMapping } from '../types';
import { matchEventToTheme } from '../logic/themeMapper';

const CALENDAR_API_BASE = 'https://www.googleapis.com/calendar/v3';

/**
 * Fetch today's calendar events from Google Calendar API.
 *
 * Args:
 *     accessToken: The OAuth access token.
 *
 * Returns:
 *     Array of calendar events for today.
 *
 * Raises:
 *     Error: If the API request fails.
 */
export async function fetchTodayEvents(accessToken: string): Promise<CalendarEvent[]> {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfDay = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        23,
        59,
        59
    );

    const params = new URLSearchParams({
        timeMin: startOfDay.toISOString(),
        timeMax: endOfDay.toISOString(),
        singleEvents: 'true',
        orderBy: 'startTime',
    });

    const response = await fetch(
        `${CALENDAR_API_BASE}/calendars/primary/events?${params}`,
        {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        }
    );

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
            `Failed to fetch calendar events: ${response.status} ${errorData.error?.message || ''}`
        );
    }

    const data = await response.json();

    return (data.items || []).map((item: GoogleCalendarEvent) => ({
        id: item.id,
        title: item.summary || 'Untitled Event',
        startTime: item.start?.dateTime || item.start?.date || '',
        endTime: item.end?.dateTime || item.end?.date || '',
        matchedTheme: null,
    }));
}

interface GoogleCalendarEvent {
    id: string;
    summary?: string;
    start?: { dateTime?: string; date?: string };
    end?: { dateTime?: string; date?: string };
}

/**
 * Find the currently active calendar event.
 *
 * Args:
 *     events: Array of today's calendar events.
 *
 * Returns:
 *     The currently active event, or null if none.
 */
export function findActiveEvent(events: CalendarEvent[]): CalendarEvent | null {
    const now = new Date();

    for (const event of events) {
        const start = new Date(event.startTime);
        const end = new Date(event.endTime);

        if (now >= start && now < end) {
            return event;
        }
    }

    return null;
}

/**
 * Process events by matching them to themes.
 *
 * Args:
 *     events: Array of calendar events.
 *     mappings: Keyword-to-theme mappings.
 *
 * Returns:
 *     Events with matchedTheme populated.
 */
export function processEventsWithThemes(
    events: CalendarEvent[],
    mappings: KeywordMapping[]
): CalendarEvent[] {
    return events.map((event) => ({
        ...event,
        matchedTheme: matchEventToTheme(event.title, mappings),
    }));
}

/**
 * Calculate remaining minutes in a calendar event.
 *
 * Args:
 *     event: The calendar event.
 *
 * Returns:
 *     Minutes remaining until the event ends.
 */
export function getRemainingMinutes(event: CalendarEvent): number {
    const now = new Date();
    const end = new Date(event.endTime);
    const remainingMs = end.getTime() - now.getTime();
    return Math.max(0, Math.floor(remainingMs / (1000 * 60)));
}
