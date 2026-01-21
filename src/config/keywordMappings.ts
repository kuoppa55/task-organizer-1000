import type { KeywordMapping, Theme, Project } from '../types';

export const defaultKeywordMappings: KeywordMapping[] = [
    { keywords: ['coding', 'dev', 'programming', 'code review'], theme: 'Coding' },
    { keywords: ['writing', 'blog', 'draft', 'documentation'], theme: 'Writing' },
    { keywords: ['creative', 'drawing', 'art', 'design'], theme: 'Creative' },
    { keywords: ['meeting', 'sync', '1:1', 'standup'], theme: 'Meetings' },
    { keywords: ['admin', 'misc', 'email', 'planning'], theme: 'Admin' },
];

export const defaultThemes: Theme[] = [
    { id: 'theme-coding', name: 'Coding', keywords: ['coding', 'dev', 'programming'] },
    { id: 'theme-writing', name: 'Writing', keywords: ['writing', 'blog', 'draft'] },
    { id: 'theme-creative', name: 'Creative', keywords: ['creative', 'drawing', 'art'] },
    { id: 'theme-meetings', name: 'Meetings', keywords: ['meeting', 'sync', '1:1'] },
    { id: 'theme-admin', name: 'Admin', keywords: ['admin', 'misc', 'email'] },
];

export const defaultProjects: Project[] = [
    { id: 'project-personal', name: 'Personal', color: 'blue' },
    { id: 'project-work', name: 'Work', color: 'yellow' },
    { id: 'project-side', name: 'Side Project', color: 'green' },
];
