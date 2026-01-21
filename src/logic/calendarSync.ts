import type { CalendarEvent, KeywordMapping } from '../types';
import {
    fetchTodayEvents,
    findActiveEvent,
    processEventsWithThemes,
} from '../api/googleCalendar';

const POLL_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

type CalendarSyncCallback = (event: CalendarEvent | null) => void;
type CalendarErrorCallback = (error: Error) => void;

interface CalendarSyncState {
    intervalId: ReturnType<typeof setInterval> | null;
    lastFetchedEvents: CalendarEvent[];
    isPolling: boolean;
    onError: CalendarErrorCallback | null;
}

const state: CalendarSyncState = {
    intervalId: null,
    lastFetchedEvents: [],
    isPolling: false,
    onError: null,
};

/**
 * Start polling Google Calendar for events.
 *
 * Args:
 *     accessToken: The OAuth access token.
 *     mappings: Keyword-to-theme mappings.
 *     onEventChange: Callback invoked when the active event changes.
 *     onError: Optional callback invoked on auth errors (e.g., token expired).
 *
 * Returns:
 *     A cleanup function to stop polling.
 */
export function startCalendarPolling(
    accessToken: string,
    mappings: KeywordMapping[],
    onEventChange: CalendarSyncCallback,
    onError?: CalendarErrorCallback
): () => void {
    if (state.isPolling) {
        stopCalendarPolling();
    }

    state.isPolling = true;
    state.onError = onError || null;

    const poll = async () => {
        try {
            const events = await fetchTodayEvents(accessToken);
            const processedEvents = processEventsWithThemes(events, mappings);
            state.lastFetchedEvents = processedEvents;

            const activeEvent = findActiveEvent(processedEvents);
            onEventChange(activeEvent);
        } catch (error) {
            console.error('Calendar sync error:', error);
            // Check for auth errors (401)
            if (error instanceof Error && error.message.includes('401')) {
                state.onError?.(error);
                stopCalendarPolling();
            }
        }
    };

    // Initial fetch
    poll();

    // Set up polling interval
    state.intervalId = setInterval(poll, POLL_INTERVAL_MS);

    return stopCalendarPolling;
}

/**
 * Stop calendar polling.
 */
export function stopCalendarPolling(): void {
    if (state.intervalId) {
        clearInterval(state.intervalId);
        state.intervalId = null;
    }
    state.isPolling = false;
}

/**
 * Manually trigger a calendar refresh.
 *
 * Args:
 *     accessToken: The OAuth access token.
 *     mappings: Keyword-to-theme mappings.
 *
 * Returns:
 *     The currently active event after refresh.
 */
export async function refreshCalendar(
    accessToken: string,
    mappings: KeywordMapping[]
): Promise<CalendarEvent | null> {
    const events = await fetchTodayEvents(accessToken);
    const processedEvents = processEventsWithThemes(events, mappings);
    state.lastFetchedEvents = processedEvents;
    return findActiveEvent(processedEvents);
}

/**
 * Get the last fetched calendar events.
 *
 * Returns:
 *     Array of the most recently fetched events.
 */
export function getLastFetchedEvents(): CalendarEvent[] {
    return state.lastFetchedEvents;
}

/**
 * Check if calendar polling is currently active.
 *
 * Returns:
 *     True if polling is active.
 */
export function isPollingActive(): boolean {
    return state.isPolling;
}
