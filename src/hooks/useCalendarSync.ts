import { useEffect, useCallback } from 'react';
import { useNoteStore } from '../store/noteStore';
import {
    startCalendarPolling,
    stopCalendarPolling,
    refreshCalendar,
} from '../logic/calendarSync';

/**
 * Hook to manage Google Calendar synchronization.
 *
 * Automatically starts polling when connected and stops when disconnected.
 * Handles token expiration by auto-disconnecting.
 *
 * Returns:
 *     Object with refresh function and current event state.
 */
export function useCalendarSync() {
    const {
        isGoogleConnected,
        accessToken,
        keywordMappings,
        currentCalendarEvent,
        setCurrentCalendarEvent,
        setGoogleConnection,
    } = useNoteStore();

    // Handle auth errors by disconnecting
    const handleAuthError = useCallback(() => {
        console.warn('Google token expired, disconnecting...');
        setGoogleConnection(false, null);
    }, [setGoogleConnection]);

    // Start/stop polling based on connection status
    useEffect(() => {
        if (isGoogleConnected && accessToken) {
            const cleanup = startCalendarPolling(
                accessToken,
                keywordMappings,
                setCurrentCalendarEvent,
                handleAuthError
            );

            return cleanup;
        } else {
            stopCalendarPolling();
            setCurrentCalendarEvent(null);
        }
    }, [
        isGoogleConnected,
        accessToken,
        keywordMappings,
        setCurrentCalendarEvent,
        handleAuthError,
    ]);

    const refresh = useCallback(async () => {
        if (!accessToken) return null;

        try {
            const event = await refreshCalendar(accessToken, keywordMappings);
            setCurrentCalendarEvent(event);
            return event;
        } catch (error) {
            console.error('Failed to refresh calendar:', error);
            // Check for auth error
            if (error instanceof Error && error.message.includes('401')) {
                handleAuthError();
            }
            return null;
        }
    }, [accessToken, keywordMappings, setCurrentCalendarEvent, handleAuthError]);

    return {
        currentEvent: currentCalendarEvent,
        refresh,
        isConnected: isGoogleConnected,
    };
}
