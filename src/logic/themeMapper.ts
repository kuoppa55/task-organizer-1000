import type { KeywordMapping } from '../types';

/**
 * Match a calendar event title to a theme based on keyword mappings.
 *
 * Performs case-insensitive substring matching against all configured
 * keyword mappings.
 *
 * Args:
 *     eventTitle: The title of the calendar event.
 *     mappings: Array of keyword-to-theme mappings.
 *
 * Returns:
 *     The matched theme name, or null if no match found (triggers Admin queue).
 */
export function matchEventToTheme(
    eventTitle: string,
    mappings: KeywordMapping[]
): string | null {
    const lowerTitle = eventTitle.toLowerCase();

    for (const mapping of mappings) {
        for (const keyword of mapping.keywords) {
            if (lowerTitle.includes(keyword.toLowerCase())) {
                return mapping.theme;
            }
        }
    }

    return null;
}

/**
 * Check if a theme is the Admin/Misc queue.
 *
 * Args:
 *     theme: The theme name to check.
 *
 * Returns:
 *     True if this is the Admin queue theme.
 */
export function isAdminTheme(theme: string | null): boolean {
    if (!theme) return true;
    return theme.toLowerCase() === 'admin';
}

/**
 * Get the display text for an unmapped calendar block.
 *
 * Args:
 *     eventTitle: The original event title.
 *
 * Returns:
 *     User-friendly text explaining the unmapped status.
 */
export function getUnmappedBlockText(eventTitle: string): string {
    return `"${eventTitle}" isn't mapped to a theme. Using Admin queue for low-priority cross-project tasks.`;
}
