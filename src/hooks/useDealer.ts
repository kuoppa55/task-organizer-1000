import { useState, useCallback } from 'react';
import { useNoteStore } from '../store/noteStore';
import { dealNotes, getDealSummary } from '../logic/dealer';
import type { StickyNote, DealerConfig } from '../types';

/**
 * Hook to manage the dealer functionality.
 *
 * Provides methods to deal notes and start sessions.
 *
 * Returns:
 *     Object with deal functions, dealt notes, and session controls.
 */
export function useDealer() {
    const { notes, startSession, endSession, currentSession } = useNoteStore();
    const [dealtNotes, setDealtNotes] = useState<StickyNote[]>([]);
    const [lastDealConfig, setLastDealConfig] = useState<DealerConfig | null>(null);

    const deal = useCallback(
        (config: DealerConfig) => {
            const dealt = dealNotes(notes, config);
            setDealtNotes(dealt);
            setLastDealConfig(config);
            return dealt;
        },
        [notes]
    );

    // Deal and immediately start session (avoids race condition)
    const dealAndStart = useCallback(
        (config: DealerConfig) => {
            const dealt = dealNotes(notes, config);
            setDealtNotes(dealt);
            setLastDealConfig(config);

            if (dealt.length > 0) {
                startSession(
                    config.theme,
                    config.targetMinutes,
                    dealt.map((n) => n.id)
                );
            }

            return dealt;
        },
        [notes, startSession]
    );

    const confirmDeal = useCallback(() => {
        if (dealtNotes.length === 0 || !lastDealConfig) return;

        startSession(
            lastDealConfig.theme,
            lastDealConfig.targetMinutes,
            dealtNotes.map((n) => n.id)
        );
    }, [dealtNotes, lastDealConfig, startSession]);

    const clearDeal = useCallback(() => {
        setDealtNotes([]);
        setLastDealConfig(null);
    }, []);

    const cancelSession = useCallback(() => {
        endSession();
        clearDeal();
    }, [endSession, clearDeal]);

    const summary = dealtNotes.length > 0 ? getDealSummary(dealtNotes) : null;

    return {
        deal,
        dealAndStart,
        dealtNotes,
        summary,
        confirmDeal,
        clearDeal,
        cancelSession,
        isSessionActive: currentSession?.isActive ?? false,
        currentSession,
    };
}
