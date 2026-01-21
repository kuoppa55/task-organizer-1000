import { StickyNote } from './StickyNote';
import type { StickyNote as StickyNoteType } from '../../types';

interface NoteGridProps {
    notes: StickyNoteType[];
    dealtNoteIds?: string[];
    onComplete?: (id: string) => void;
    onDefer?: (id: string) => void;
    onEdit?: (note: StickyNoteType) => void;
    onDelete?: (id: string) => void;
    emptyMessage?: string;
}

/**
 * Grid layout for sticky notes with masonry-like wrapping.
 *
 * Args:
 *     notes: Array of notes to display.
 *     dealtNoteIds: IDs of notes that are in the current dealt set.
 *     onComplete: Callback when a note is completed.
 *     onDefer: Callback when a note is deferred.
 *     onEdit: Callback when a note is edited.
 *     onDelete: Callback when a note is deleted.
 *     emptyMessage: Message to show when no notes exist.
 */
export function NoteGrid({
    notes,
    dealtNoteIds = [],
    onComplete,
    onDefer,
    onEdit,
    onDelete,
    emptyMessage = 'No notes yet. Create your first sticky note!',
}: NoteGridProps) {
    if (notes.length === 0) {
        return (
            <div className="flex items-center justify-center h-64">
                <p className="text-amber-700/60 text-lg font-medium">{emptyMessage}</p>
            </div>
        );
    }

    // Sort notes: in_progress first, then by priority, then by creation date
    const sortedNotes = [...notes].sort((a, b) => {
        // In progress notes first
        if (a.status === 'in_progress' && b.status !== 'in_progress') return -1;
        if (b.status === 'in_progress' && a.status !== 'in_progress') return 1;

        // Completed notes last
        if (a.status === 'completed' && b.status !== 'completed') return 1;
        if (b.status === 'completed' && a.status !== 'completed') return -1;

        // Dealt notes before non-dealt
        const aDealt = dealtNoteIds.includes(a.id);
        const bDealt = dealtNoteIds.includes(b.id);
        if (aDealt && !bDealt) return -1;
        if (bDealt && !aDealt) return 1;

        // Then by priority
        if (a.priority !== b.priority) return a.priority - b.priority;

        // Then by creation date (newest first)
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return (
        <div className="flex flex-wrap gap-6 p-6 justify-center">
            {sortedNotes.map((note) => (
                <StickyNote
                    key={note.id}
                    note={note}
                    isDealt={dealtNoteIds.includes(note.id)}
                    onComplete={onComplete}
                    onDefer={onDefer}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            ))}
        </div>
    );
}
