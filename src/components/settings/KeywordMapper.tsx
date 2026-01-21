import { useState } from 'react';
import { useNoteStore } from '../../store/noteStore';
import { Button } from '../common/Button';
import type { KeywordMapping } from '../../types';

/**
 * Table UI for editing keyword-to-theme mappings.
 *
 * Allows adding, editing, and removing mappings that determine
 * how calendar events are matched to themes.
 */
export function KeywordMapper() {
    const { keywordMappings, setKeywordMappings, themes } = useNoteStore();
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [newKeywords, setNewKeywords] = useState('');
    const [newTheme, setNewTheme] = useState('');

    const handleAddMapping = () => {
        if (!newKeywords.trim() || !newTheme) return;

        const keywords = newKeywords
            .split(',')
            .map((k) => k.trim().toLowerCase())
            .filter((k) => k.length > 0);

        if (keywords.length === 0) return;

        setKeywordMappings([
            ...keywordMappings,
            { keywords, theme: newTheme },
        ]);
        setNewKeywords('');
        setNewTheme('');
    };

    const handleUpdateMapping = (index: number, mapping: KeywordMapping) => {
        const updated = [...keywordMappings];
        updated[index] = mapping;
        setKeywordMappings(updated);
        setEditingIndex(null);
    };

    const handleDeleteMapping = (index: number) => {
        setKeywordMappings(keywordMappings.filter((_, i) => i !== index));
    };

    return (
        <div className="space-y-4">
            <p className="text-sm text-amber-700">
                Map calendar event keywords to themes. When a calendar event title
                contains any of the keywords, it will be matched to the corresponding theme.
            </p>

            {/* Existing mappings */}
            <div className="space-y-2">
                {keywordMappings.map((mapping, index) => (
                    <MappingRow
                        key={index}
                        mapping={mapping}
                        themes={themes.map((t) => t.name)}
                        isEditing={editingIndex === index}
                        onEdit={() => setEditingIndex(index)}
                        onSave={(updated) => handleUpdateMapping(index, updated)}
                        onCancel={() => setEditingIndex(null)}
                        onDelete={() => handleDeleteMapping(index)}
                    />
                ))}
            </div>

            {/* Add new mapping */}
            <div className="pt-4 border-t border-amber-200">
                <h4 className="text-sm font-medium text-amber-800 mb-2">
                    Add New Mapping
                </h4>
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={newKeywords}
                        onChange={(e) => setNewKeywords(e.target.value)}
                        placeholder="Keywords (comma-separated)"
                        className="
                            flex-1 px-3 py-2 rounded-lg
                            bg-white border border-amber-200
                            text-sm text-amber-900
                            placeholder:text-amber-400
                            focus:outline-none focus:ring-2 focus:ring-amber-400
                        "
                    />
                    <select
                        value={newTheme}
                        onChange={(e) => setNewTheme(e.target.value)}
                        className="
                            px-3 py-2 rounded-lg
                            bg-white border border-amber-200
                            text-sm text-amber-900
                            focus:outline-none focus:ring-2 focus:ring-amber-400
                        "
                    >
                        <option value="">Select theme...</option>
                        {themes.map((theme) => (
                            <option key={theme.id} value={theme.name}>
                                {theme.name}
                            </option>
                        ))}
                    </select>
                    <Button
                        size="sm"
                        onClick={handleAddMapping}
                        disabled={!newKeywords.trim() || !newTheme}
                    >
                        Add
                    </Button>
                </div>
            </div>
        </div>
    );
}

interface MappingRowProps {
    mapping: KeywordMapping;
    themes: string[];
    isEditing: boolean;
    onEdit: () => void;
    onSave: (mapping: KeywordMapping) => void;
    onCancel: () => void;
    onDelete: () => void;
}

function MappingRow({
    mapping,
    themes,
    isEditing,
    onEdit,
    onSave,
    onCancel,
    onDelete,
}: MappingRowProps) {
    const [keywords, setKeywords] = useState(mapping.keywords.join(', '));
    const [theme, setTheme] = useState(mapping.theme);

    const handleSave = () => {
        const parsedKeywords = keywords
            .split(',')
            .map((k) => k.trim().toLowerCase())
            .filter((k) => k.length > 0);

        if (parsedKeywords.length > 0 && theme) {
            onSave({ keywords: parsedKeywords, theme });
        }
    };

    if (isEditing) {
        return (
            <div className="flex gap-2 p-2 bg-amber-50 rounded-lg">
                <input
                    type="text"
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                    className="
                        flex-1 px-2 py-1 rounded
                        bg-white border border-amber-200
                        text-sm
                        focus:outline-none focus:ring-1 focus:ring-amber-400
                    "
                />
                <select
                    value={theme}
                    onChange={(e) => setTheme(e.target.value)}
                    className="
                        px-2 py-1 rounded
                        bg-white border border-amber-200
                        text-sm
                        focus:outline-none focus:ring-1 focus:ring-amber-400
                    "
                >
                    {themes.map((t) => (
                        <option key={t} value={t}>
                            {t}
                        </option>
                    ))}
                </select>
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
            <div className="flex-1">
                <span className="text-sm text-amber-800">
                    {mapping.keywords.join(', ')}
                </span>
            </div>
            <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-xs font-medium rounded">
                {mapping.theme}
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
                className="p-1 text-red-500 hover:text-red-600"
                title="Delete"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
            </button>
        </div>
    );
}
