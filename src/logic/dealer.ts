import type { StickyNote, DealerConfig } from '../types';

const OVERFLOW_TOLERANCE = 0.1; // Allow 10% overflow

/**
 * Calculate a weighted score for a note based on dealer configuration.
 *
 * Args:
 *     note: The sticky note to score.
 *     config: The dealer configuration.
 *     projectCounts: Map of project ID to count of notes already selected.
 *     totalSelected: Total number of notes already selected.
 *
 * Returns:
 *     A numeric score where higher values indicate higher selection priority.
 */
function calculateWeight(
    note: StickyNote,
    config: DealerConfig,
    projectCounts: Map<string, number>,
    totalSelected: number
): number {
    // Base score from priority (1-5, where 1 is highest priority)
    const priorityScore = (6 - note.priority) * config.priorityWeight;

    // Recency bonus - newer notes get a small boost
    const daysSinceCreation = Math.floor(
        (Date.now() - new Date(note.createdAt).getTime()) / (1000 * 60 * 60 * 24)
    );
    const recencyScore = Math.max(0, 10 - daysSinceCreation * 0.5);

    // Project diversity penalty
    let diversityBonus = 0;
    if (totalSelected > 0 && config.projectDiversity > 0) {
        const projectCount = projectCounts.get(note.project) || 0;
        const avgPerProject = totalSelected / Math.max(projectCounts.size, 1);
        if (projectCount < avgPerProject) {
            diversityBonus = config.projectDiversity * 5;
        } else if (projectCount > avgPerProject) {
            diversityBonus = -config.projectDiversity * 3;
        }
    }

    // Deferred notes get a slight penalty to prevent them from always being picked
    const deferredPenalty = note.status === 'deferred' ? -2 : 0;

    return priorityScore + recencyScore + diversityBonus + deferredPenalty;
}

/**
 * Shuffle an array with weighted randomness.
 *
 * Higher weight items are more likely to appear earlier in the result.
 *
 * Args:
 *     items: Array of items to shuffle.
 *     weights: Corresponding weights for each item.
 *
 * Returns:
 *     A new array with items shuffled according to their weights.
 */
function shuffleWeighted<T>(items: T[], weights: number[]): T[] {
    const result: T[] = [];
    const remaining = items.map((item, i) => ({ item, weight: weights[i] }));

    while (remaining.length > 0) {
        // Normalize weights to positive values
        const minWeight = Math.min(...remaining.map((r) => r.weight));
        const normalizedWeights = remaining.map((r) => r.weight - minWeight + 1);
        const totalWeight = normalizedWeights.reduce((a, b) => a + b, 0);

        // Random weighted selection
        let random = Math.random() * totalWeight;
        let selectedIndex = 0;

        for (let i = 0; i < normalizedWeights.length; i++) {
            random -= normalizedWeights[i];
            if (random <= 0) {
                selectedIndex = i;
                break;
            }
        }

        result.push(remaining[selectedIndex].item);
        remaining.splice(selectedIndex, 1);
    }

    return result;
}

/**
 * Deal notes for a session based on theme and time constraints.
 *
 * Filters notes by theme, calculates weighted scores, and greedily fills
 * the time bucket until the target minutes (plus tolerance) is reached.
 *
 * Args:
 *     notes: All available sticky notes.
 *     config: The dealer configuration specifying theme, target time, etc.
 *
 * Returns:
 *     Array of notes dealt for this session.
 */
export function dealNotes(notes: StickyNote[], config: DealerConfig): StickyNote[] {
    // Filter to eligible notes (matching theme, pending or deferred status)
    const isAdminTheme = config.theme.toLowerCase() === 'admin';

    const eligibleNotes = notes.filter((note) => {
        // Must be pending, in_progress, or deferred (not completed)
        if (note.status === 'completed') {
            return false;
        }

        // Theme matching - Admin theme includes all themes (cross-project tasks)
        if (isAdminTheme) {
            return true;
        }

        return note.theme.toLowerCase() === config.theme.toLowerCase();
    });

    if (eligibleNotes.length === 0) {
        return [];
    }

    // Calculate initial weights
    const projectCounts = new Map<string, number>();
    const weights = eligibleNotes.map((note) =>
        calculateWeight(note, config, projectCounts, 0)
    );

    // Shuffle with weighted randomness
    const shuffled = shuffleWeighted(eligibleNotes, weights);

    // Greedily fill time bucket
    const maxMinutes = config.targetMinutes * (1 + OVERFLOW_TOLERANCE);
    const dealt: StickyNote[] = [];
    let totalMinutes = 0;
    const selectedProjectCounts = new Map<string, number>();

    for (const note of shuffled) {
        // Check if adding this note would exceed max time
        if (totalMinutes + note.estimatedMinutes > maxMinutes) {
            // If we haven't met the target yet, allow overflow
            if (totalMinutes < config.targetMinutes) {
                dealt.push(note);
                totalMinutes += note.estimatedMinutes;
                selectedProjectCounts.set(
                    note.project,
                    (selectedProjectCounts.get(note.project) || 0) + 1
                );
            }
            continue;
        }

        dealt.push(note);
        totalMinutes += note.estimatedMinutes;
        selectedProjectCounts.set(
            note.project,
            (selectedProjectCounts.get(note.project) || 0) + 1
        );

        // Stop if we've reached or exceeded target
        if (totalMinutes >= config.targetMinutes) {
            break;
        }
    }

    // Try to ensure at least 2 projects if possible
    if (config.projectDiversity > 0 && selectedProjectCounts.size < 2) {
        const otherProjectNotes = shuffled.filter(
            (note) =>
                !dealt.includes(note) &&
                !selectedProjectCounts.has(note.project)
        );

        if (otherProjectNotes.length > 0) {
            // Swap in a note from another project if it doesn't exceed max time too much
            const candidate = otherProjectNotes[0];
            if (totalMinutes + candidate.estimatedMinutes <= maxMinutes * 1.1) {
                dealt.push(candidate);
            }
        }
    }

    return dealt;
}

/**
 * Calculate the total estimated time for a set of notes.
 *
 * Args:
 *     notes: Array of sticky notes.
 *
 * Returns:
 *     Total estimated minutes.
 */
export function calculateTotalTime(notes: StickyNote[]): number {
    return notes.reduce((total, note) => total + note.estimatedMinutes, 0);
}

/**
 * Get summary statistics for dealt notes.
 *
 * Args:
 *     notes: Array of dealt notes.
 *
 * Returns:
 *     Object with count, total minutes, and project breakdown.
 */
export function getDealSummary(notes: StickyNote[]): {
    count: number;
    totalMinutes: number;
    projectBreakdown: Record<string, number>;
} {
    const projectBreakdown: Record<string, number> = {};

    for (const note of notes) {
        projectBreakdown[note.project] = (projectBreakdown[note.project] || 0) + 1;
    }

    return {
        count: notes.length,
        totalMinutes: calculateTotalTime(notes),
        projectBreakdown,
    };
}
