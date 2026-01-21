export interface StickyNote {
    id: string;
    content: string;
    theme: string;
    project: string;
    color: NoteColor;
    estimatedMinutes: number;
    status: NoteStatus;
    priority: Priority;
    tags: string[];
    createdAt: string;
    updatedAt: string;
    completedAt: string | null;
    sessionHistory: SessionEntry[];
}

export type NoteStatus = 'pending' | 'completed' | 'deferred';

export type Priority = 1 | 2 | 3 | 4 | 5;

export type NoteColor = 'yellow' | 'pink' | 'blue' | 'green' | 'orange' | 'purple';

export interface SessionEntry {
    sessionId: string;
    dealtAt: string;
    outcome: 'completed' | 'deferred' | 'partial';
}

export interface Theme {
    id: string;
    name: string;
    keywords: string[];
}

export interface Project {
    id: string;
    name: string;
    color: NoteColor;
}

export interface CalendarEvent {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
    matchedTheme: string | null;
}

export interface DealerConfig {
    targetMinutes: number;
    theme: string;
    priorityWeight: number;
    projectDiversity: number;
}

export interface KeywordMapping {
    keywords: string[];
    theme: string;
}

export interface Session {
    id: string;
    theme: string;
    targetMinutes: number;
    startedAt: string;
    dealtNotes: string[];
    isActive: boolean;
}

export interface NoteStore {
    notes: StickyNote[];
    projects: Project[];
    themes: Theme[];
    keywordMappings: KeywordMapping[];
    currentSession: Session | null;
    currentCalendarEvent: CalendarEvent | null;
    isGoogleConnected: boolean;
    accessToken: string | null;
    tokenExpiresAt: number | null;

    // Note actions
    addNote: (note: Omit<StickyNote, 'id' | 'createdAt' | 'updatedAt' | 'sessionHistory' | 'completedAt'>) => void;
    updateNote: (id: string, updates: Partial<StickyNote>) => void;
    deleteNote: (id: string) => void;
    completeNote: (id: string) => void;
    deferNote: (id: string) => void;

    // Project actions
    addProject: (project: Omit<Project, 'id'>) => void;
    updateProject: (id: string, updates: Partial<Project>) => void;
    deleteProject: (id: string) => void;

    // Theme actions
    addTheme: (theme: Omit<Theme, 'id'>) => void;
    updateTheme: (id: string, updates: Partial<Theme>) => void;
    deleteTheme: (id: string) => void;

    // Keyword mapping actions
    setKeywordMappings: (mappings: KeywordMapping[]) => void;

    // Session actions
    startSession: (theme: string, targetMinutes: number, dealtNoteIds: string[]) => void;
    endSession: () => void;

    // Calendar actions
    setCurrentCalendarEvent: (event: CalendarEvent | null) => void;
    setGoogleConnection: (connected: boolean, token: string | null, expiresAt?: number | null) => void;
}
