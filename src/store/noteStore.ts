import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type {
    StickyNote,
    Project,
    Theme,
    Session,
    NoteStore,
} from '../types';
import {
    defaultKeywordMappings,
    defaultThemes,
    defaultProjects,
} from '../config/keywordMappings';

export const useNoteStore = create<NoteStore>()(
    persist(
        (set, get) => ({
            notes: [],
            projects: defaultProjects,
            themes: defaultThemes,
            keywordMappings: defaultKeywordMappings,
            currentSession: null,
            currentCalendarEvent: null,
            isGoogleConnected: false,
            accessToken: null,
            tokenExpiresAt: null,

            addNote: (noteData) => {
                const now = new Date().toISOString();
                const newNote: StickyNote = {
                    ...noteData,
                    id: uuidv4(),
                    createdAt: now,
                    updatedAt: now,
                    completedAt: null,
                    sessionHistory: [],
                };
                set((state) => ({
                    notes: [...state.notes, newNote],
                }));
            },

            updateNote: (id, updates) => {
                set((state) => ({
                    notes: state.notes.map((note) =>
                        note.id === id
                            ? { ...note, ...updates, updatedAt: new Date().toISOString() }
                            : note
                    ),
                }));
            },

            deleteNote: (id) => {
                set((state) => ({
                    notes: state.notes.filter((note) => note.id !== id),
                }));
            },

            completeNote: (id) => {
                const now = new Date().toISOString();
                const { currentSession } = get();

                set((state) => ({
                    notes: state.notes.map((note) => {
                        if (note.id !== id) return note;

                        const sessionEntry = currentSession
                            ? {
                                  sessionId: currentSession.id,
                                  dealtAt: now,
                                  outcome: 'completed' as const,
                              }
                            : null;

                        return {
                            ...note,
                            status: 'completed' as const,
                            completedAt: now,
                            updatedAt: now,
                            sessionHistory: sessionEntry
                                ? [...note.sessionHistory, sessionEntry]
                                : note.sessionHistory,
                        };
                    }),
                }));
            },

            deferNote: (id) => {
                const now = new Date().toISOString();
                const { currentSession } = get();

                set((state) => ({
                    notes: state.notes.map((note) => {
                        if (note.id !== id) return note;

                        const sessionEntry = currentSession
                            ? {
                                  sessionId: currentSession.id,
                                  dealtAt: now,
                                  outcome: 'deferred' as const,
                              }
                            : null;

                        return {
                            ...note,
                            status: 'deferred' as const,
                            updatedAt: now,
                            sessionHistory: sessionEntry
                                ? [...note.sessionHistory, sessionEntry]
                                : note.sessionHistory,
                        };
                    }),
                }));
            },

            addProject: (projectData) => {
                const newProject: Project = {
                    ...projectData,
                    id: uuidv4(),
                };
                set((state) => ({
                    projects: [...state.projects, newProject],
                }));
            },

            updateProject: (id, updates) => {
                set((state) => ({
                    projects: state.projects.map((project) =>
                        project.id === id ? { ...project, ...updates } : project
                    ),
                }));
            },

            deleteProject: (id) => {
                set((state) => ({
                    projects: state.projects.filter((project) => project.id !== id),
                }));
            },

            addTheme: (themeData) => {
                const newTheme: Theme = {
                    ...themeData,
                    id: uuidv4(),
                };
                set((state) => ({
                    themes: [...state.themes, newTheme],
                }));
            },

            updateTheme: (id, updates) => {
                set((state) => ({
                    themes: state.themes.map((theme) =>
                        theme.id === id ? { ...theme, ...updates } : theme
                    ),
                }));
            },

            deleteTheme: (id) => {
                set((state) => ({
                    themes: state.themes.filter((theme) => theme.id !== id),
                }));
            },

            setKeywordMappings: (mappings) => {
                set({ keywordMappings: mappings });
            },

            startSession: (theme, targetMinutes, dealtNoteIds) => {
                const session: Session = {
                    id: uuidv4(),
                    theme,
                    targetMinutes,
                    startedAt: new Date().toISOString(),
                    dealtNotes: dealtNoteIds,
                    isActive: true,
                };

                set({ currentSession: session });
            },

            endSession: () => {
                set({ currentSession: null });
            },

            setCurrentCalendarEvent: (event) => {
                set({ currentCalendarEvent: event });
            },

            setGoogleConnection: (connected, token, expiresAt) => {
                set({
                    isGoogleConnected: connected,
                    accessToken: token,
                    tokenExpiresAt: expiresAt ?? null,
                });
            },
        }),
        {
            name: 'sticky-note-storage',
            partialize: (state) => ({
                notes: state.notes,
                projects: state.projects,
                themes: state.themes,
                keywordMappings: state.keywordMappings,
                isGoogleConnected: state.isGoogleConnected,
                accessToken: state.accessToken,
                tokenExpiresAt: state.tokenExpiresAt,
            }),
            migrate: (persistedState: unknown, _version: number) => {
                const state = persistedState as Record<string, unknown>;
                // Migration: convert any existing in_progress notes to pending
                if (state.notes && Array.isArray(state.notes)) {
                    state.notes = (state.notes as Array<{ status: string }>).map(
                        (note) => ({
                            ...note,
                            status: note.status === 'in_progress' ? 'pending' : note.status,
                        })
                    );
                }
                // Migration: add tokenExpiresAt if not present
                if (state.tokenExpiresAt === undefined) {
                    state.tokenExpiresAt = null;
                }
                return state as unknown as NoteStore;
            },
            version: 1,
        }
    )
);
