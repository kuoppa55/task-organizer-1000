import { useState } from 'react';
import { useNoteStore } from '../../store/noteStore';
import { Button } from '../common/Button';
import type { Project, NoteColor } from '../../types';

const colors: { value: NoteColor; label: string; class: string }[] = [
    { value: 'yellow', label: 'Yellow', class: 'bg-yellow-300' },
    { value: 'pink', label: 'Pink', class: 'bg-pink-300' },
    { value: 'blue', label: 'Blue', class: 'bg-blue-300' },
    { value: 'green', label: 'Green', class: 'bg-green-300' },
    { value: 'orange', label: 'Orange', class: 'bg-orange-300' },
    { value: 'purple', label: 'Purple', class: 'bg-purple-300' },
];

/**
 * UI for managing projects (add, edit, delete).
 */
export function ProjectManager() {
    const { projects, addProject, updateProject, deleteProject, notes } = useNoteStore();
    const [editingId, setEditingId] = useState<string | null>(null);
    const [newName, setNewName] = useState('');
    const [newColor, setNewColor] = useState<NoteColor>('blue');

    const handleAddProject = () => {
        if (!newName.trim()) return;

        addProject({
            name: newName.trim(),
            color: newColor,
        });
        setNewName('');
        setNewColor('blue');
    };

    const getNotesCount = (projectId: string) => {
        return notes.filter((n) => n.project === projectId).length;
    };

    return (
        <div className="space-y-4">
            <p className="text-sm text-amber-700">
                Manage your projects. Notes are organized by project for better task diversity.
            </p>

            {/* Existing projects */}
            <div className="space-y-2">
                {projects.map((project) => (
                    <ProjectRow
                        key={project.id}
                        project={project}
                        notesCount={getNotesCount(project.id)}
                        isEditing={editingId === project.id}
                        onEdit={() => setEditingId(project.id)}
                        onSave={(updates) => {
                            updateProject(project.id, updates);
                            setEditingId(null);
                        }}
                        onCancel={() => setEditingId(null)}
                        onDelete={() => deleteProject(project.id)}
                    />
                ))}
            </div>

            {/* Add new project */}
            <div className="pt-4 border-t border-amber-200">
                <h4 className="text-sm font-medium text-amber-800 mb-2">
                    Add New Project
                </h4>
                <div className="flex gap-2 items-center">
                    <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="Project name"
                        className="
                            flex-1 px-3 py-2 rounded-lg
                            bg-white border border-amber-200
                            text-sm text-amber-900
                            placeholder:text-amber-400
                            focus:outline-none focus:ring-2 focus:ring-amber-400
                        "
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') handleAddProject();
                        }}
                    />
                    <ColorPicker value={newColor} onChange={setNewColor} />
                    <Button
                        size="sm"
                        onClick={handleAddProject}
                        disabled={!newName.trim()}
                    >
                        Add
                    </Button>
                </div>
            </div>
        </div>
    );
}

interface ProjectRowProps {
    project: Project;
    notesCount: number;
    isEditing: boolean;
    onEdit: () => void;
    onSave: (updates: Partial<Project>) => void;
    onCancel: () => void;
    onDelete: () => void;
}

function ProjectRow({
    project,
    notesCount,
    isEditing,
    onEdit,
    onSave,
    onCancel,
    onDelete,
}: ProjectRowProps) {
    const [name, setName] = useState(project.name);
    const [color, setColor] = useState(project.color);

    const handleSave = () => {
        if (name.trim()) {
            onSave({ name: name.trim(), color });
        }
    };

    if (isEditing) {
        return (
            <div className="flex gap-2 items-center p-2 bg-amber-50 rounded-lg">
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="
                        flex-1 px-2 py-1 rounded
                        bg-white border border-amber-200
                        text-sm
                        focus:outline-none focus:ring-1 focus:ring-amber-400
                    "
                    autoFocus
                />
                <ColorPicker value={color} onChange={setColor} />
                <button
                    onClick={handleSave}
                    className="p-1 text-green-600 hover:text-green-700"
                    title="Save"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                </button>
                <button
                    onClick={onCancel}
                    className="p-1 text-gray-500 hover:text-gray-700"
                    title="Cancel"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-2 p-2 bg-white rounded-lg border border-amber-100">
            <div
                className={`w-4 h-4 rounded-full ${colors.find((c) => c.value === project.color)?.class || 'bg-gray-300'}`}
            />
            <span className="flex-1 text-sm text-amber-800 font-medium">
                {project.name}
            </span>
            <span className="text-xs text-amber-500">
                {notesCount} note{notesCount !== 1 ? 's' : ''}
            </span>
            <button
                onClick={onEdit}
                className="p-1 text-amber-600 hover:text-amber-700"
                title="Edit"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
            </button>
            <button
                onClick={onDelete}
                className="p-1 text-red-500 hover:text-red-600 disabled:opacity-30 disabled:cursor-not-allowed"
                title={notesCount > 0 ? "Can't delete project with notes" : 'Delete'}
                disabled={notesCount > 0}
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
            </button>
        </div>
    );
}

interface ColorPickerProps {
    value: NoteColor;
    onChange: (color: NoteColor) => void;
}

function ColorPicker({ value, onChange }: ColorPickerProps) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-8 h-8 rounded-full border-2 border-white shadow ${colors.find((c) => c.value === value)?.class || 'bg-gray-300'}`}
                title="Choose color"
            />
            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-[60]"
                        onClick={() => setIsOpen(false)}
                    />
                    <div className="absolute right-0 bottom-10 z-[70] bg-white rounded-lg shadow-lg p-2 flex gap-1 border border-amber-200">
                        {colors.map((c) => (
                            <button
                                key={c.value}
                                onClick={() => {
                                    onChange(c.value);
                                    setIsOpen(false);
                                }}
                                className={`w-6 h-6 rounded-full ${c.class} hover:scale-110 transition-transform ${value === c.value ? 'ring-2 ring-amber-500 ring-offset-1' : ''}`}
                                title={c.label}
                            />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
