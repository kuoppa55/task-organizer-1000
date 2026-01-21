import { useState } from 'react';
import { Modal } from '../common/Modal';
import { useNotes } from '../../hooks/useNotes';
import type { StickyNote } from '../../types';

interface AllTasksModalProps {
    isOpen: boolean;
    onClose: () => void;
    onEdit: (note: StickyNote) => void;
}

type FilterStatus = 'all' | 'pending' | 'completed';
type SortBy = 'priority' | 'created' | 'theme' | 'project';

/**
 * Modal to view and manage all tasks.
 */
export function AllTasksModal({ isOpen, onClose, onEdit }: AllTasksModalProps) {
    const {
        notes,
        projects,
        themes,
        completeNote,
        deferNote,
        deleteNote,
    } = useNotes();

    const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
    const [filterTheme, setFilterTheme] = useState<string>('');
    const [filterProject, setFilterProject] = useState<string>('');
    const [sortBy, setSortBy] = useState<SortBy>('priority');

    // Filter notes
    let filteredNotes = notes.filter((note) => {
        if (filterStatus === 'pending' && note.status === 'completed') return false;
        if (filterStatus === 'completed' && note.status !== 'completed') return false;
        if (filterTheme && note.theme !== filterTheme) return false;
        if (filterProject && note.project !== filterProject) return false;
        return true;
    });

    // Sort notes
    filteredNotes = [...filteredNotes].sort((a, b) => {
        switch (sortBy) {
            case 'priority':
                return a.priority - b.priority;
            case 'created':
                return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            case 'theme':
                return a.theme.localeCompare(b.theme);
            case 'project':
                return a.project.localeCompare(b.project);
            default:
                return 0;
        }
    });

    const getProjectName = (projectId: string) => {
        return projects.find((p) => p.id === projectId)?.name || projectId;
    };

    const priorityLabels: Record<number, string> = {
        1: 'Urgent',
        2: 'High',
        3: 'Medium',
        4: 'Low',
        5: 'Someday',
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="All Tasks">
            <div className="space-y-4">
                {/* Filters */}
                <div className="flex flex-wrap gap-2">
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value as FilterStatus)}
                        className="px-2 py-1 text-sm rounded border border-amber-200 bg-white text-amber-800"
                    >
                        <option value="all">All Status</option>
                        <option value="pending">Active</option>
                        <option value="completed">Completed</option>
                    </select>

                    <select
                        value={filterTheme}
                        onChange={(e) => setFilterTheme(e.target.value)}
                        className="px-2 py-1 text-sm rounded border border-amber-200 bg-white text-amber-800"
                    >
                        <option value="">All Themes</option>
                        {themes.map((t) => (
                            <option key={t.id} value={t.name}>{t.name}</option>
                        ))}
                    </select>

                    <select
                        value={filterProject}
                        onChange={(e) => setFilterProject(e.target.value)}
                        className="px-2 py-1 text-sm rounded border border-amber-200 bg-white text-amber-800"
                    >
                        <option value="">All Projects</option>
                        {projects.map((p) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                    </select>

                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as SortBy)}
                        className="px-2 py-1 text-sm rounded border border-amber-200 bg-white text-amber-800"
                    >
                        <option value="priority">Sort: Priority</option>
                        <option value="created">Sort: Newest</option>
                        <option value="theme">Sort: Theme</option>
                        <option value="project">Sort: Project</option>
                    </select>
                </div>

                {/* Task count */}
                <p className="text-sm text-amber-600">
                    {filteredNotes.length} task{filteredNotes.length !== 1 ? 's' : ''}
                </p>

                {/* Task list */}
                <div className="space-y-2 max-h-[50vh] overflow-y-auto scrollbar-thin">
                    {filteredNotes.length === 0 ? (
                        <p className="text-center text-amber-500 py-8">No tasks match your filters</p>
                    ) : (
                        filteredNotes.map((note) => (
                            <div
                                key={note.id}
                                className={`
                                    p-3 rounded-lg border cursor-pointer
                                    transition-colors hover:border-amber-400
                                    ${note.status === 'completed'
                                        ? 'bg-gray-50 border-gray-200'
                                        : 'bg-white border-amber-200'
                                    }
                                `}
                                onClick={() => onEdit(note)}
                            >
                                <div className="flex items-start gap-3">
                                    {/* Checkbox */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (note.status !== 'completed') {
                                                completeNote(note.id);
                                            }
                                        }}
                                        className={`
                                            mt-0.5 w-5 h-5 rounded border-2 flex-shrink-0
                                            flex items-center justify-center
                                            ${note.status === 'completed'
                                                ? 'bg-green-500 border-green-500 text-white'
                                                : 'border-amber-300 hover:border-amber-500'
                                            }
                                        `}
                                    >
                                        {note.status === 'completed' && (
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                            </svg>
                                        )}
                                    </button>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">
                                        <p className={`text-sm text-amber-900 ${note.status === 'completed' ? 'line-through text-gray-500' : ''}`}>
                                            {note.content}
                                        </p>
                                        <div className="flex flex-wrap gap-2 mt-1">
                                            <span className="text-xs text-amber-600">{note.theme}</span>
                                            <span className="text-xs text-amber-400">•</span>
                                            <span className="text-xs text-amber-600">{getProjectName(note.project)}</span>
                                            <span className="text-xs text-amber-400">•</span>
                                            <span className="text-xs text-amber-600">{note.estimatedMinutes}m</span>
                                        </div>
                                    </div>

                                    {/* Priority badge */}
                                    <span
                                        className={`
                                            text-xs px-1.5 py-0.5 rounded flex-shrink-0
                                            ${note.priority <= 2 ? 'bg-red-100 text-red-700' : ''}
                                            ${note.priority === 3 ? 'bg-yellow-100 text-yellow-700' : ''}
                                            ${note.priority >= 4 ? 'bg-gray-100 text-gray-600' : ''}
                                        `}
                                    >
                                        {priorityLabels[note.priority]}
                                    </span>

                                    {/* Actions */}
                                    {note.status !== 'completed' && (
                                        <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                                            <button
                                                onClick={() => deferNote(note.id)}
                                                className="p-1 text-yellow-600 hover:text-yellow-700"
                                                title="Defer"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                            </button>
                                            <button
                                                onClick={() => deleteNote(note.id)}
                                                className="p-1 text-red-500 hover:text-red-600"
                                                title="Delete"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </Modal>
    );
}
