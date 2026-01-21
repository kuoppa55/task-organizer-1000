/// <reference types="vite/client" />

declare interface TokenResponse {
    access_token: string;
    expires_in: number;
    token_type: string;
    scope: string;
    error?: string;
    error_description?: string;
}

declare interface GISError {
    type: string;
    message: string;
}

declare interface TokenClientConfig {
    client_id: string;
    scope: string;
    callback: (response: TokenResponse) => void;
    error_callback?: (error: GISError) => void;
}

declare interface TokenClient {
    requestAccessToken: (config?: { prompt?: string }) => void;
}

declare interface GoogleAccounts {
    oauth2: {
        initTokenClient: (config: TokenClientConfig) => TokenClient;
        revoke: (token: string, callback?: () => void) => void;
    };
}

declare interface GoogleGlobal {
    accounts: GoogleAccounts;
}

declare interface Window {
    google?: GoogleGlobal;
}
