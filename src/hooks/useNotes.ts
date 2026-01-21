import { useMemo } from 'react';
import { useNoteStore } from '../store/noteStore';
import type { StickyNote, NoteStatus } from '../types';

/**
 * Hook to manage sticky notes with convenient filtering and grouping.
 *
 * Returns:
 *     Object with notes, filtered views, and CRUD operations.
 */
export function useNotes() {
    const {
        notes,
        projects,
        themes,
        addNote,
        updateNote,
        deleteNote,
        completeNote,
        deferNote,
    } = useNoteStore();

    const pendingNotes = useMemo(
        () => notes.filter((n) => n.status === 'pending'),
        [notes]
    );

    const inProgressNotes = useMemo(
        () => notes.filter((n) => n.status === 'in_progress'),
        [notes]
    );

    const completedNotes = useMemo(
        () => notes.filter((n) => n.status === 'completed'),
        [notes]
    );

    const deferredNotes = useMemo(
        () => notes.filter((n) => n.status === 'deferred'),
        [notes]
    );

    const notesByTheme = useMemo(() => {
        const grouped: Record<string, StickyNote[]> = {};
        for (const note of notes) {
            if (!grouped[note.theme]) {
                grouped[note.theme] = [];
            }
            grouped[note.theme].push(note);
        }
        return grouped;
    }, [notes]);

    const notesByProject = useMemo(() => {
        const grouped: Record<string, StickyNote[]> = {};
        for (const note of notes) {
            if (!grouped[note.project]) {
                grouped[note.project] = [];
            }
            grouped[note.project].push(note);
        }
        return grouped;
    }, [notes]);

    const filterByStatus = (status: NoteStatus) =>
        notes.filter((n) => n.status === status);

    const filterByTheme = (theme: string) =>
        notes.filter((n) => n.theme.toLowerCase() === theme.toLowerCase());

    const filterByProject = (project: string) =>
        notes.filter((n) => n.project === project);

    const getProjectName = (projectId: string) => {
        const project = projects.find((p) => p.id === projectId);
        return project?.name ?? projectId;
    };

    const getThemeName = (themeId: string) => {
        const theme = themes.find((t) => t.id === themeId);
        return theme?.name ?? themeId;
    };

    return {
        notes,
        pendingNotes,
        inProgressNotes,
        completedNotes,
        deferredNotes,
        notesByTheme,
        notesByProject,
        projects,
        themes,
        addNote,
        updateNote,
        deleteNote,
        completeNote,
        deferNote,
        filterByStatus,
        filterByTheme,
        filterByProject,
        getProjectName,
        getThemeName,
    };
}
