import { useNoteStore } from '../../store/noteStore';

interface ThemeSelectorProps {
    value: string;
    onChange: (theme: string) => void;
    includeAdmin?: boolean;
}

/**
 * Dropdown selector for choosing a theme.
 *
 * Args:
 *     value: Currently selected theme.
 *     onChange: Callback when theme selection changes.
 *     includeAdmin: Whether to include the Admin queue option.
 */
export function ThemeSelector({
    value,
    onChange,
    includeAdmin = true,
}: ThemeSelectorProps) {
    const { themes } = useNoteStore();

    return (
        <div className="relative">
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="
                    w-full px-4 py-2 rounded-lg appearance-none cursor-pointer
                    bg-gradient-to-b from-amber-50 to-amber-100
                    border border-amber-300
                    text-amber-900 font-medium
                    focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-1
                    shadow-sm
                "
            >
                <option value="">Select a theme...</option>
                {themes.map((theme) => (
                    <option key={theme.id} value={theme.name}>
                        {theme.name}
                    </option>
                ))}
                {includeAdmin && (
                    <option value="Admin">Admin (Cross-project)</option>
                )}
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <svg
                    className="w-5 h-5 text-amber-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                    />
                </svg>
            </div>
        </div>
    );
}
