import { useState, useEffect, useRef } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { NoteGrid } from './NoteGrid';
import { NoteEditor } from './NoteEditor';
import { AllTasksModal } from './AllTasksModal';
import { ActiveBlock } from '../session/ActiveBlock';
import { SettingsModal } from '../settings/SettingsModal';
import { useNotes } from '../../hooks/useNotes';
import { useDealer } from '../../hooks/useDealer';
import { useCalendarSync } from '../../hooks/useCalendarSync';
import type { StickyNote } from '../../types';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

/**
 * Main desk component with corkboard background.
 *
 * Shows dealt tasks for the current calendar block session.
 */
export function Desk() {
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isAllTasksOpen, setIsAllTasksOpen] = useState(false);
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [editingNote, setEditingNote] = useState<StickyNote | null>(null);

    const {
        notes,
        pendingNotes,
        completedNotes,
        addNote,
        updateNote,
        deleteNote,
        completeNote,
        deferNote,
    } = useNotes();

    const {
        dealAndStart,
        summary,
        cancelSession,
        isSessionActive,
    } = useDealer();

    const { currentEvent, refresh, isConnected } = useCalendarSync();

    // Track the last event ID to detect changes
    const lastEventIdRef = useRef<string | null>(null);

    // Auto-end session when calendar event changes
    useEffect(() => {
        const currentEventId = currentEvent?.id || null;

        if (lastEventIdRef.current !== null && currentEventId !== lastEventIdRef.current) {
            // Event changed - end the current session
            if (isSessionActive) {
                cancelSession();
            }
        }

        lastEventIdRef.current = currentEventId;
    }, [currentEvent?.id, isSessionActive, cancelSession]);

    const handleNewNote = () => {
        setEditingNote(null);
        setIsEditorOpen(true);
    };

    const handleEditNote = (note: StickyNote) => {
        setEditingNote(note);
        setIsEditorOpen(true);
    };

    const handleDealForBlock = (theme: string, minutes: number) => {
        dealAndStart({
            theme,
            targetMinutes: minutes,
            priorityWeight: 2,
            projectDiversity: 0.5,
        });
    };

    const handleRedeal = () => {
        if (currentEvent) {
            cancelSession();
            const theme = currentEvent.matchedTheme || 'Admin';
            const minutes = Math.max(5, Math.floor(
                (new Date(currentEvent.endTime).getTime() - Date.now()) / (1000 * 60)
            ));
            handleDealForBlock(theme, minutes);
        }
    };

    // Get in-progress notes (dealt for current session)
    const sessionNotes = notes.filter((n) => n.status === 'in_progress');

    return (
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
            <div className="min-h-screen corkboard-background">
                {/* Header */}
                <header className="sticky top-0 z-20 bg-gradient-to-b from-amber-900/90 to-amber-900/70 backdrop-blur-sm border-b border-amber-800/50 px-6 py-4">
                    <div className="max-w-7xl mx-auto flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center shadow-inner">
                                <svg className="w-6 h-6 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                            </div>
                            <h1 className="text-xl font-bold text-amber-100">Sticky Note Tasks</h1>
                        </div>

                        <div className="flex items-center gap-3">
                            {/* All Tasks button */}
                            <button
                                onClick={() => setIsAllTasksOpen(true)}
                                className="flex items-center gap-2 px-3 py-2 text-amber-200 hover:text-amber-100 hover:bg-amber-800/50 rounded-lg transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                                </svg>
                                <span className="text-sm font-medium">All Tasks</span>
                                <span className="bg-amber-700 text-amber-100 text-xs px-1.5 py-0.5 rounded-full">
                                    {pendingNotes.length}
                                </span>
                            </button>

                            {/* Refresh button */}
                            {isConnected && (
                                <button
                                    onClick={() => refresh()}
                                    className="p-2 text-amber-200 hover:text-amber-100 hover:bg-amber-800/50 rounded-lg transition-colors"
                                    title="Refresh Calendar"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                </button>
                            )}

                            {/* Settings button */}
                            <button
                                onClick={() => setIsSettingsOpen(true)}
                                className="p-2 text-amber-200 hover:text-amber-100 hover:bg-amber-800/50 rounded-lg transition-colors"
                                title="Settings"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </header>

                {/* Main content */}
                <main className="max-w-7xl mx-auto px-6 py-6">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                        {/* Sidebar */}
                        <aside className="lg:col-span-1 space-y-4">
                            {/* Active calendar block */}
                            <ActiveBlock
                                event={currentEvent}
                                onDealForBlock={handleDealForBlock}
                                onEndSession={cancelSession}
                                onRedeal={handleRedeal}
                                isSessionActive={isSessionActive}
                                dealtCount={sessionNotes.length}
                                totalMinutes={summary?.totalMinutes || 0}
                            />

                            {/* Quick stats */}
                            <div className="paper-panel rounded-lg p-4">
                                <h3 className="font-semibold text-amber-900 mb-3">Stats</h3>
                                <div className="grid grid-cols-2 gap-4 text-center">
                                    <div>
                                        <p className="text-2xl font-bold text-amber-800">{pendingNotes.length}</p>
                                        <p className="text-xs text-amber-600">Pending</p>
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold text-green-700">{completedNotes.length}</p>
                                        <p className="text-xs text-amber-600">Done</p>
                                    </div>
                                </div>
                            </div>
                        </aside>

                        {/* Note grid - shows session tasks */}
                        <section className="lg:col-span-3">
                            <div className="paper-panel rounded-lg min-h-[500px]">
                                {isSessionActive ? (
                                    <NoteGrid
                                        notes={sessionNotes}
                                        dealtNoteIds={sessionNotes.map((n) => n.id)}
                                        onComplete={completeNote}
                                        onDefer={deferNote}
                                        onEdit={handleEditNote}
                                        onDelete={deleteNote}
                                        emptyMessage="All tasks completed! Great work!"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-[500px] text-center px-6">
                                        <svg className="w-16 h-16 text-amber-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        <h2 className="text-xl font-semibold text-amber-800 mb-2">
                                            No Active Session
                                        </h2>
                                        <p className="text-amber-600 max-w-md">
                                            {currentEvent
                                                ? 'Click "Deal Tasks" to get your tasks for this time block.'
                                                : 'Waiting for a calendar event to start. Tasks will be dealt automatically based on your calendar.'}
                                        </p>
                                        {!isConnected && (
                                            <button
                                                onClick={() => setIsSettingsOpen(true)}
                                                className="mt-4 text-amber-700 underline hover:text-amber-900"
                                            >
                                                Connect Google Calendar
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>
                </main>

                {/* Floating action button */}
                <button
                    onClick={handleNewNote}
                    className="
                        fixed bottom-6 right-6 w-14 h-14
                        bg-gradient-to-br from-amber-400 to-amber-500
                        text-white rounded-full shadow-lg
                        hover:from-amber-300 hover:to-amber-400
                        active:scale-95 transition-all
                        flex items-center justify-center
                        z-30
                    "
                    title="New Note"
                >
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                </button>

                {/* Modals */}
                <NoteEditor
                    isOpen={isEditorOpen}
                    onClose={() => setIsEditorOpen(false)}
                    note={editingNote}
                    onSave={addNote}
                    onUpdate={updateNote}
                />

                <AllTasksModal
                    isOpen={isAllTasksOpen}
                    onClose={() => setIsAllTasksOpen(false)}
                    onEdit={handleEditNote}
                />

                <SettingsModal
                    isOpen={isSettingsOpen}
                    onClose={() => setIsSettingsOpen(false)}
                />
            </div>
        </GoogleOAuthProvider>
    );
}
