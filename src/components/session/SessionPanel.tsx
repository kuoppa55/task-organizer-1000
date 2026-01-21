import { useState } from 'react';
import { ThemeSelector } from './ThemeSelector';
import { Button } from '../common/Button';
import type { StickyNote } from '../../types';

interface SessionPanelProps {
    onDeal: (theme: string, targetMinutes: number) => void;
    onConfirmDeal: () => void;
    onClearDeal: () => void;
    onCancelSession: () => void;
    dealtNotes: StickyNote[];
    isSessionActive: boolean;
    summary: {
        count: number;
        totalMinutes: number;
        projectBreakdown: Record<string, number>;
    } | null;
}

/**
 * Panel for starting and managing work sessions.
 *
 * Allows theme selection, time target configuration, and dealing tasks.
 *
 * Args:
 *     onDeal: Callback to deal tasks for a theme.
 *     onConfirmDeal: Callback to confirm and start session with dealt tasks.
 *     onClearDeal: Callback to clear the current dealt tasks.
 *     onCancelSession: Callback to cancel the active session.
 *     dealtNotes: Array of currently dealt notes.
 *     isSessionActive: Whether a session is in progress.
 *     summary: Summary statistics for dealt notes.
 */
export function SessionPanel({
    onDeal,
    onConfirmDeal,
    onClearDeal,
    onCancelSession,
    dealtNotes,
    isSessionActive,
    summary,
}: SessionPanelProps) {
    const [selectedTheme, setSelectedTheme] = useState('');
    const [targetMinutes, setTargetMinutes] = useState(60);

    const handleDeal = () => {
        if (!selectedTheme) return;
        onDeal(selectedTheme, targetMinutes);
    };

    if (isSessionActive) {
        return (
            <div className="paper-panel rounded-lg p-4 mb-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="font-semibold text-amber-900 flex items-center gap-2">
                            <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                            Session in Progress
                        </h3>
                        <p className="text-sm text-amber-700 mt-1">
                            {dealtNotes.length} tasks dealt • Complete or defer tasks as you work
                        </p>
                    </div>
                    <Button variant="danger" size="sm" onClick={onCancelSession}>
                        End Session
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="paper-panel rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-amber-900 mb-4">Start a Session</h3>

            {/* Deal configuration */}
            {dealtNotes.length === 0 ? (
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-amber-800 mb-1">
                            Theme
                        </label>
                        <ThemeSelector
                            value={selectedTheme}
                            onChange={setSelectedTheme}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-amber-800 mb-1">
                            Target Time
                        </label>
                        <div className="flex items-center gap-2">
                            <input
                                type="range"
                                min={15}
                                max={240}
                                step={15}
                                value={targetMinutes}
                                onChange={(e) => setTargetMinutes(Number(e.target.value))}
                                className="flex-1 accent-amber-500"
                            />
                            <span className="w-20 text-right font-medium text-amber-800">
                                {targetMinutes} min
                            </span>
                        </div>
                        <div className="flex justify-between text-xs text-amber-600 mt-1">
                            <span>15m</span>
                            <span>1h</span>
                            <span>2h</span>
                            <span>4h</span>
                        </div>
                    </div>

                    <Button
                        onClick={handleDeal}
                        disabled={!selectedTheme}
                        className="w-full"
                    >
                        Deal Tasks
                    </Button>
                </div>
            ) : (
                /* Deal preview */
                <div className="space-y-4">
                    <div className="bg-amber-50 rounded-lg p-3 border border-amber-200">
                        <h4 className="font-medium text-amber-900 mb-2">
                            Dealt {summary?.count} tasks ({summary?.totalMinutes} min)
                        </h4>
                        <div className="text-sm text-amber-700 space-y-1">
                            {Object.entries(summary?.projectBreakdown || {}).map(
                                ([project, count]) => (
                                    <p key={project}>
                                        • {project}: {count} task{count !== 1 ? 's' : ''}
                                    </p>
                                )
                            )}
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <Button onClick={onConfirmDeal} className="flex-1">
                            Start Session
                        </Button>
                        <Button variant="secondary" onClick={onClearDeal}>
                            Re-deal
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
