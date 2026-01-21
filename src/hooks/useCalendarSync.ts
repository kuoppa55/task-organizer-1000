import { useEffect, useCallback } from 'react';
import { useNoteStore } from '../store/noteStore';
import {
    startCalendarPolling,
    stopCalendarPolling,
    refreshCalendar,
} from '../logic/calendarSync';

const TOKEN_EXPIRY_BUFFER_MS = 60 * 1000; // 1 minute buffer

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
        tokenExpiresAt,
        keywordMappings,
        currentCalendarEvent,
        setCurrentCalendarEvent,
        setGoogleConnection,
    } = useNoteStore();

    /**
     * Check if the current token is valid (not expired).
     */
    const isTokenValid = useCallback(() => {
        if (!accessToken) return false;
        if (!tokenExpiresAt) return true; // No expiry info, assume valid
        return Date.now() < tokenExpiresAt - TOKEN_EXPIRY_BUFFER_MS;
    }, [accessToken, tokenExpiresAt]);

    // Handle auth errors by disconnecting
    const handleAuthError = useCallback(() => {
        console.warn('Google token expired, disconnecting...');
        setGoogleConnection(false, null, null);
    }, [setGoogleConnection]);

    // Start/stop polling based on connection status and token validity
    useEffect(() => {
        if (isGoogleConnected && accessToken && isTokenValid()) {
            const cleanup = startCalendarPolling(
                accessToken,
                keywordMappings,
                setCurrentCalendarEvent,
                handleAuthError
            );

            return cleanup;
        } else {
            stopCalendarPolling();
            if (!isTokenValid() && isGoogleConnected) {
                // Token expired while connected, let auth button handle refresh
                console.log('Token expired, waiting for refresh...');
            } else if (!isGoogleConnected) {
                setCurrentCalendarEvent(null);
            }
        }
    }, [
        isGoogleConnected,
        accessToken,
        tokenExpiresAt,
        keywordMappings,
        setCurrentCalendarEvent,
        handleAuthError,
        isTokenValid,
    ]);

    const refresh = useCallback(async () => {
        if (!accessToken) return null;

        // Check token validity before making API call
        if (!isTokenValid()) {
            console.warn('Token expired, skipping calendar refresh');
            handleAuthError();
            return null;
        }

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
    }, [accessToken, keywordMappings, setCurrentCalendarEvent, handleAuthError, isTokenValid]);

    return {
        currentEvent: currentCalendarEvent,
        refresh,
        isConnected: isGoogleConnected,
    };
}
