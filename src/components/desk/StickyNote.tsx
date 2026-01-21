import { useState, useMemo } from 'react';
import type { StickyNote as StickyNoteType, NoteColor } from '../../types';

interface StickyNoteProps {
    note: StickyNoteType;
    onComplete?: (id: string) => void;
    onDefer?: (id: string) => void;
    onEdit?: (note: StickyNoteType) => void;
    onDelete?: (id: string) => void;
    isDealt?: boolean;
}

const colorClasses: Record<NoteColor, string> = {
    yellow: 'note-yellow',
    pink: 'note-pink',
    blue: 'note-blue',
    green: 'note-green',
    orange: 'note-orange',
    purple: 'note-purple',
};

const priorityLabels: Record<number, string> = {
    1: 'Urgent',
    2: 'High',
    3: 'Medium',
    4: 'Low',
    5: 'Someday',
};

/**
 * Skeuomorphic sticky note component.
 *
 * Features a slight random rotation, pushpin, paper texture, and shadow.
 *
 * Args:
 *     note: The sticky note data.
 *     onComplete: Callback when note is marked complete.
 *     onDefer: Callback when note is deferred.
 *     onEdit: Callback when note is edited.
 *     onDelete: Callback when note is deleted.
 *     isDealt: Whether this note is in the current dealt set.
 */
export function StickyNote({
    note,
    onComplete,
    onDefer,
    onEdit,
    onDelete,
    isDealt = false,
}: StickyNoteProps) {
    const [isHovered, setIsHovered] = useState(false);

    // Generate a consistent random rotation based on note ID
    const rotation = useMemo(() => {
        const hash = note.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        return ((hash % 7) - 3); // -3 to +3 degrees
    }, [note.id]);

    const isCompleted = note.status === 'completed';
    const isInProgress = note.status === 'in_progress';

    return (
        <div
            className={`
                sticky-note ${colorClasses[note.color]}
                relative w-48 min-h-[180px] p-4 pt-8 rounded-sm
                transition-all duration-200 cursor-pointer
                ${isHovered ? 'scale-105 z-10' : ''}
                ${isDealt ? 'ring-2 ring-amber-500 ring-offset-2' : ''}
                ${isCompleted ? 'opacity-60' : ''}
            `}
            style={{ transform: `rotate(${rotation}deg)` }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onClick={() => onEdit?.(note)}
        >
            {/* Pushpin */}
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 pushpin" />

            {/* Status indicator */}
            {isInProgress && (
                <div className="absolute top-2 right-2 w-3 h-3 bg-green-500 rounded-full animate-pulse" />
            )}
            {isCompleted && (
                <div className="absolute top-2 right-2 text-green-600">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                        />
                    </svg>
                </div>
            )}

            {/* Content */}
            <p
                className={`text-sm text-gray-800 font-medium leading-snug mb-3 ${isCompleted ? 'line-through' : ''}`}
            >
                {note.content}
            </p>

            {/* Meta info */}
            <div className="absolute bottom-3 left-3 right-3">
                <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
                    <span className="truncate max-w-[60%]">{note.theme}</span>
                    <span>{note.estimatedMinutes}m</span>
                </div>

                <div className="flex items-center justify-between">
                    <span
                        className={`
                            text-xs px-1.5 py-0.5 rounded
                            ${note.priority <= 2 ? 'bg-red-200 text-red-800' : ''}
                            ${note.priority === 3 ? 'bg-yellow-200 text-yellow-800' : ''}
                            ${note.priority >= 4 ? 'bg-gray-200 text-gray-600' : ''}
                        `}
                    >
                        {priorityLabels[note.priority]}
                    </span>
                </div>
            </div>

            {/* Hover actions */}
            {isHovered && !isCompleted && (
                <div
                    className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex gap-1 bg-white rounded-full shadow-lg p-1"
                    onClick={(e) => e.stopPropagation()}
                >
                    <button
                        onClick={() => onComplete?.(note.id)}
                        className="p-1.5 hover:bg-green-100 rounded-full transition-colors"
                        title="Complete"
                    >
                        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </button>
                    <button
                        onClick={() => onDefer?.(note.id)}
                        className="p-1.5 hover:bg-yellow-100 rounded-full transition-colors"
                        title="Defer"
                    >
                        <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </button>
                    <button
                        onClick={() => onDelete?.(note.id)}
                        className="p-1.5 hover:bg-red-100 rounded-full transition-colors"
                        title="Delete"
                    >
                        <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </button>
                </div>
            )}
        </div>
    );
}
