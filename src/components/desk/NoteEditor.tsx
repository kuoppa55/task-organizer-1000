import { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useNoteStore } from '../../store/noteStore';
import type { StickyNote, NoteColor, Priority } from '../../types';

interface NoteEditorProps {
    isOpen: boolean;
    onClose: () => void;
    note?: StickyNote | null;
    onSave: (noteData: Omit<StickyNote, 'id' | 'createdAt' | 'updatedAt' | 'sessionHistory' | 'completedAt'>) => void;
    onUpdate?: (id: string, updates: Partial<StickyNote>) => void;
}

const colors: { value: NoteColor; label: string; class: string }[] = [
    { value: 'yellow', label: 'Yellow', class: 'bg-yellow-200' },
    { value: 'pink', label: 'Pink', class: 'bg-pink-200' },
    { value: 'blue', label: 'Blue', class: 'bg-blue-200' },
    { value: 'green', label: 'Green', class: 'bg-green-200' },
    { value: 'orange', label: 'Orange', class: 'bg-orange-200' },
    { value: 'purple', label: 'Purple', class: 'bg-purple-200' },
];

const priorities: { value: Priority; label: string }[] = [
    { value: 1, label: 'Urgent' },
    { value: 2, label: 'High' },
    { value: 3, label: 'Medium' },
    { value: 4, label: 'Low' },
    { value: 5, label: 'Someday' },
];

/**
 * Modal for creating or editing sticky notes.
 *
 * Args:
 *     isOpen: Whether the modal is visible.
 *     onClose: Callback when modal is closed.
 *     note: Existing note to edit (null for new note).
 *     onSave: Callback to save a new note.
 *     onUpdate: Callback to update an existing note.
 */
export function NoteEditor({
    isOpen,
    onClose,
    note,
    onSave,
    onUpdate,
}: NoteEditorProps) {
    const { themes, projects } = useNoteStore();

    const [content, setContent] = useState('');
    const [theme, setTheme] = useState('');
    const [project, setProject] = useState('');
    const [color, setColor] = useState<NoteColor>('yellow');
    const [estimatedMinutes, setEstimatedMinutes] = useState(30);
    const [priority, setPriority] = useState<Priority>(3);
    const [tags, setTags] = useState('');

    // Reset form when note changes
    useEffect(() => {
        if (note) {
            setContent(note.content);
            setTheme(note.theme);
            setProject(note.project);
            setColor(note.color);
            setEstimatedMinutes(note.estimatedMinutes);
            setPriority(note.priority);
            setTags(note.tags.join(', '));
        } else {
            setContent('');
            setTheme(themes[0]?.name || '');
            setProject(projects[0]?.id || '');
            setColor('yellow');
            setEstimatedMinutes(30);
            setPriority(3);
            setTags('');
        }
    }, [note, themes, projects]);

    const handleSubmit = () => {
        if (!content.trim() || !theme || !project) return;

        const parsedTags = tags
            .split(',')
            .map((t) => t.trim())
            .filter((t) => t.length > 0);

        const noteData = {
            content: content.trim(),
            theme,
            project,
            color,
            estimatedMinutes,
            priority,
            tags: parsedTags,
            status: 'pending' as const,
        };

        if (note && onUpdate) {
            onUpdate(note.id, noteData);
        } else {
            onSave(noteData);
        }

        onClose();
    };

    const isEditing = !!note;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEditing ? 'Edit Note' : 'New Sticky Note'}
        >
            <div className="space-y-4">
                {/* Content */}
                <div>
                    <label className="block text-sm font-medium text-amber-800 mb-1">
                        Task
                    </label>
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="What needs to be done?"
                        rows={3}
                        className="
                            w-full px-3 py-2 rounded-lg
                            bg-white border border-amber-200
                            text-amber-900
                            placeholder:text-amber-400
                            focus:outline-none focus:ring-2 focus:ring-amber-400
                            resize-none
                        "
                    />
                </div>

                {/* Theme & Project */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-amber-800 mb-1">
                            Theme
                        </label>
                        <select
                            value={theme}
                            onChange={(e) => setTheme(e.target.value)}
                            className="
                                w-full px-3 py-2 rounded-lg
                                bg-white border border-amber-200
                                text-amber-900
                                focus:outline-none focus:ring-2 focus:ring-amber-400
                            "
                        >
                            <option value="">Select theme...</option>
                            {themes.map((t) => (
                                <option key={t.id} value={t.name}>
                                    {t.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-amber-800 mb-1">
                            Project
                        </label>
                        <select
                            value={project}
                            onChange={(e) => setProject(e.target.value)}
                            className="
                                w-full px-3 py-2 rounded-lg
                                bg-white border border-amber-200
                                text-amber-900
                                focus:outline-none focus:ring-2 focus:ring-amber-400
                            "
                        >
                            <option value="">Select project...</option>
                            {projects.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Priority & Time */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-amber-800 mb-1">
                            Priority
                        </label>
                        <select
                            value={priority}
                            onChange={(e) => setPriority(Number(e.target.value) as Priority)}
                            className="
                                w-full px-3 py-2 rounded-lg
                                bg-white border border-amber-200
                                text-amber-900
                                focus:outline-none focus:ring-2 focus:ring-amber-400
                            "
                        >
                            {priorities.map((p) => (
                                <option key={p.value} value={p.value}>
                                    {p.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-amber-800 mb-1">
                            Estimated Time
                        </label>
                        <div className="flex items-center gap-2">
                            <input
                                type="number"
                                min={5}
                                max={480}
                                step={5}
                                value={estimatedMinutes}
                                onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                                className="
                                    w-full px-3 py-2 rounded-lg
                                    bg-white border border-amber-200
                                    text-amber-900
                                    focus:outline-none focus:ring-2 focus:ring-amber-400
                                "
                            />
                            <span className="text-amber-700 text-sm">min</span>
                        </div>
                    </div>
                </div>

                {/* Color */}
                <div>
                    <label className="block text-sm font-medium text-amber-800 mb-2">
                        Color
                    </label>
                    <div className="flex gap-2">
                        {colors.map((c) => (
                            <button
                                key={c.value}
                                onClick={() => setColor(c.value)}
                                className={`
                                    w-8 h-8 rounded-full ${c.class}
                                    transition-all
                                    ${
                                        color === c.value
                                            ? 'ring-2 ring-amber-500 ring-offset-2 scale-110'
                                            : 'hover:scale-105'
                                    }
                                `}
                                title={c.label}
                            />
                        ))}
                    </div>
                </div>

                {/* Tags */}
                <div>
                    <label className="block text-sm font-medium text-amber-800 mb-1">
                        Tags (optional)
                    </label>
                    <input
                        type="text"
                        value={tags}
                        onChange={(e) => setTags(e.target.value)}
                        placeholder="Comma-separated tags"
                        className="
                            w-full px-3 py-2 rounded-lg
                            bg-white border border-amber-200
                            text-amber-900
                            placeholder:text-amber-400
                            focus:outline-none focus:ring-2 focus:ring-amber-400
                        "
                    />
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                    <Button
                        onClick={handleSubmit}
                        disabled={!content.trim() || !theme || !project}
                        className="flex-1"
                    >
                        {isEditing ? 'Save Changes' : 'Create Note'}
                    </Button>
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
