import { useEffect, useRef, useCallback } from 'react';
import { Button } from '../common/Button';
import { useNoteStore } from '../../store/noteStore';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
const CALENDAR_SCOPE = 'https://www.googleapis.com/auth/calendar.readonly';
const REFRESH_MARGIN_MS = 5 * 60 * 1000; // Refresh 5 minutes before expiration

/**
 * Button for connecting/disconnecting Google Calendar.
 *
 * Uses Google Identity Services (GIS) for OAuth with automatic token refresh.
 */
export function GoogleAuthButton() {
    const {
        isGoogleConnected,
        accessToken,
        tokenExpiresAt,
        setGoogleConnection,
    } = useNoteStore();

    const tokenClientRef = useRef<TokenClient | null>(null);
    const refreshTimerRef = useRef<number | null>(null);

    /**
     * Handle successful token response from GIS.
     */
    const handleTokenResponse = useCallback(
        (response: TokenResponse) => {
            if (response.error) {
                console.error('Token error:', response.error, response.error_description);
                setGoogleConnection(false, null, null);
                return;
            }

            const expiresAt = Date.now() + response.expires_in * 1000;
            console.log(
                'Token received, expires at:',
                new Date(expiresAt).toLocaleTimeString()
            );
            setGoogleConnection(true, response.access_token, expiresAt);
        },
        [setGoogleConnection]
    );

    /**
     * Initialize the GIS token client.
     */
    const initializeTokenClient = useCallback(() => {
        if (!window.google?.accounts?.oauth2) {
            console.warn('Google Identity Services not loaded yet');
            return null;
        }

        return window.google.accounts.oauth2.initTokenClient({
            client_id: GOOGLE_CLIENT_ID,
            scope: CALENDAR_SCOPE,
            callback: handleTokenResponse,
            error_callback: (error: GISError) => {
                console.error('GIS error:', error);
                // Only disconnect if it's a fatal error, not a user cancel
                if (error.type !== 'popup_closed') {
                    setGoogleConnection(false, null, null);
                }
            },
        });
    }, [handleTokenResponse, setGoogleConnection]);

    /**
     * Request a new access token (silent refresh or with prompt).
     */
    const requestToken = useCallback(
        (silent: boolean = false) => {
            if (!tokenClientRef.current) {
                tokenClientRef.current = initializeTokenClient();
            }

            if (!tokenClientRef.current) {
                console.error('Failed to initialize token client');
                return;
            }

            // Use empty prompt string for silent refresh
            tokenClientRef.current.requestAccessToken({
                prompt: silent ? '' : 'consent',
            });
        },
        [initializeTokenClient]
    );

    /**
     * Schedule a token refresh before expiration.
     */
    const scheduleRefresh = useCallback(() => {
        // Clear any existing timer
        if (refreshTimerRef.current) {
            window.clearTimeout(refreshTimerRef.current);
            refreshTimerRef.current = null;
        }

        if (!tokenExpiresAt) return;

        const timeUntilRefresh = tokenExpiresAt - Date.now() - REFRESH_MARGIN_MS;

        if (timeUntilRefresh <= 0) {
            // Token is expired or about to expire, refresh now
            console.log('Token expired or expiring soon, refreshing...');
            requestToken(true);
            return;
        }

        console.log(
            `Scheduling token refresh in ${Math.round(timeUntilRefresh / 1000 / 60)} minutes`
        );

        refreshTimerRef.current = window.setTimeout(() => {
            console.log('Executing scheduled token refresh');
            requestToken(true);
        }, timeUntilRefresh);
    }, [tokenExpiresAt, requestToken]);

    /**
     * Set up token refresh scheduling when connected.
     */
    useEffect(() => {
        if (isGoogleConnected && accessToken && tokenExpiresAt) {
            scheduleRefresh();
        }

        return () => {
            if (refreshTimerRef.current) {
                window.clearTimeout(refreshTimerRef.current);
            }
        };
    }, [isGoogleConnected, accessToken, tokenExpiresAt, scheduleRefresh]);

    /**
     * Handle login button click.
     */
    const handleLogin = () => {
        requestToken(false);
    };

    /**
     * Handle disconnect button click.
     */
    const handleDisconnect = () => {
        // Clear refresh timer
        if (refreshTimerRef.current) {
            window.clearTimeout(refreshTimerRef.current);
            refreshTimerRef.current = null;
        }

        // Revoke the token if we have one
        if (accessToken && window.google?.accounts?.oauth2) {
            window.google.accounts.oauth2.revoke(accessToken, () => {
                console.log('Token revoked');
            });
        }

        setGoogleConnection(false, null, null);
    };

    if (isGoogleConnected) {
        return (
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    <span className="text-sm font-medium text-green-700">
                        Google Calendar Connected
                    </span>
                </div>
                <Button variant="danger" size="sm" onClick={handleDisconnect}>
                    Disconnect
                </Button>
            </div>
        );
    }

    return (
        <button
            onClick={handleLogin}
            className="
                w-full flex items-center justify-center gap-3 px-4 py-3
                bg-white border border-gray-300 rounded-lg
                text-gray-700 font-medium
                hover:bg-gray-50 hover:border-gray-400
                transition-colors
                shadow-sm
            "
        >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
            </svg>
            Connect Google Calendar
        </button>
    );
}
