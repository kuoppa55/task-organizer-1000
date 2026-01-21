import { useMemo } from 'react';
import { format } from 'date-fns';
import type { CalendarEvent } from '../../types';
import { getRemainingMinutes } from '../../api/googleCalendar';
import { getUnmappedBlockText, isAdminTheme } from '../../logic/themeMapper';
import { Button } from '../common/Button';

interface ActiveBlockProps {
    event: CalendarEvent | null;
    onDealForBlock: (theme: string, minutes: number) => void;
    onEndSession: () => void;
    onRedeal: () => void;
    isSessionActive: boolean;
    dealtCount: number;
    totalMinutes: number;
}

/**
 * Display panel for the currently active calendar block.
 *
 * Shows event details, matched theme, and session controls.
 */
export function ActiveBlock({
    event,
    onDealForBlock,
    onEndSession,
    onRedeal,
    isSessionActive,
    dealtCount,
    totalMinutes,
}: ActiveBlockProps) {
    const remainingMinutes = useMemo(() => {
        if (!event) return 0;
        return getRemainingMinutes(event);
    }, [event]);

    const isUnmapped = event && isAdminTheme(event.matchedTheme);

    if (!event) {
        return (
            <div className="paper-panel rounded-lg p-4">
                <div className="flex items-center gap-3 text-amber-700">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="font-medium">No active calendar block</span>
                </div>
                <p className="text-sm text-amber-600 mt-2">
                    Waiting for a calendar event to start...
                </p>
            </div>
        );
    }

    const timeRange = `${format(new Date(event.startTime), 'h:mm a')} - ${format(new Date(event.endTime), 'h:mm a')}`;
    const effectiveTheme = event.matchedTheme || 'Admin';

    return (
        <div className="paper-panel rounded-lg p-4">
            {/* Event info */}
            <div className="flex items-center gap-2 mb-2">
                <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <h3 className="font-semibold text-amber-900 flex-1">{event.title}</h3>
                {isSessionActive && (
                    <span className="flex items-center gap-1 text-xs text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        Active
                    </span>
                )}
            </div>

            <div className="text-sm text-amber-700 space-y-1 mb-3">
                <p className="flex justify-between">
                    <span>{timeRange}</span>
                    <span className="font-medium">{remainingMinutes}m left</span>
                </p>
                <p>
                    <span
                        className={`
                            inline-block px-2 py-0.5 rounded text-xs font-medium
                            ${isUnmapped ? 'bg-gray-200 text-gray-700' : 'bg-amber-200 text-amber-800'}
                        `}
                    >
                        {effectiveTheme}
                    </span>
                </p>
            </div>

            {isUnmapped && !isSessionActive && (
                <p className="text-xs text-gray-600 mb-3 italic">
                    {getUnmappedBlockText(event.title)}
                </p>
            )}

            {/* Session info */}
            {isSessionActive && (
                <div className="bg-amber-50 rounded-lg p-3 mb-3 border border-amber-200">
                    <p className="text-sm text-amber-800">
                        <span className="font-medium">{dealtCount}</span> tasks dealt
                        <span className="text-amber-500 mx-2">•</span>
                        <span className="font-medium">{totalMinutes}</span> min estimated
                    </p>
                </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
                {!isSessionActive ? (
                    <Button
                        onClick={() => onDealForBlock(effectiveTheme, remainingMinutes)}
                        disabled={remainingMinutes < 5}
                        className="flex-1"
                    >
                        Deal Tasks
                    </Button>
                ) : (
                    <>
                        <Button
                            variant="secondary"
                            onClick={onRedeal}
                            size="sm"
                        >
                            Re-deal
                        </Button>
                        <Button
                            variant="danger"
                            onClick={onEndSession}
                            size="sm"
                        >
                            End Session
                        </Button>
                    </>
                )}
            </div>
        </div>
    );
}
