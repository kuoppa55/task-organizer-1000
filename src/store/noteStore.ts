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

                set((state) => ({
                    currentSession: session,
                    notes: state.notes.map((note) =>
                        dealtNoteIds.includes(note.id)
                            ? { ...note, status: 'in_progress' as const }
                            : note
                    ),
                }));
            },

            endSession: () => {
                set((state) => ({
                    currentSession: null,
                    notes: state.notes.map((note) =>
                        note.status === 'in_progress'
                            ? { ...note, status: 'pending' as const }
                            : note
                    ),
                }));
            },

            setCurrentCalendarEvent: (event) => {
                set({ currentCalendarEvent: event });
            },

            setGoogleConnection: (connected, token) => {
                set({
                    isGoogleConnected: connected,
                    accessToken: token,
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
            }),
        }
    )
);
