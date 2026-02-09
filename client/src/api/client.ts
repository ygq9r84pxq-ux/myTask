const API_BASE = 'http://localhost:3000/api';

export interface Workspace {
    id: string;
    name: string;
    color: string;
    createdAt: Date;
}

export interface Project {
    id: string;
    workspaceId: string;
    name: string;
    description?: string;
    createdAt: Date;
}

export interface Section {
    id: string;
    projectId: string;
    name: string;
    order: number;
    color?: string | null;
    createdAt: Date;
}

export interface SectionColumn {
    id: string;
    sectionId: string;
    columnKey: string;
    columnName: string;
    columnType: 'text' | 'number' | 'date' | 'dropdown';
    order: number;
    width: number;
    visible: boolean;
}

export interface Task {
    id: string;
    projectId: string;
    sectionId?: string | null;
    name: string;
    description?: string | null;
    status: 'todo' | 'in_progress' | 'done' | 'stuck';
    priority: 'low' | 'medium' | 'high';
    order?: number;
    dueDate?: Date;
    customFields?: Record<string, any> | null;
    createdAt: Date;
    updatedAt: Date;
}

// Workspaces
export const getWorkspaces = async (): Promise<Workspace[]> => {
    const res = await fetch(`${API_BASE}/workspaces`);
    return res.json();
};

export const createWorkspace = async (data: Partial<Workspace>): Promise<Workspace> => {
    const res = await fetch(`${API_BASE}/workspaces`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    return res.json();
};

export const deleteWorkspace = async (id: string): Promise<void> => {
    await fetch(`${API_BASE}/workspaces/${id}`, { method: 'DELETE' });
};

// Projects
export const getProjects = async (workspaceId?: string): Promise<Project[]> => {
    const url = workspaceId
        ? `${API_BASE}/projects?workspaceId=${workspaceId}`
        : `${API_BASE}/projects`;
    const res = await fetch(url);
    return res.json();
};

export const createProject = async (data: Partial<Project>): Promise<Project> => {
    const res = await fetch(`${API_BASE}/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    return res.json();
};

export const deleteProject = async (id: string): Promise<void> => {
    await fetch(`${API_BASE}/projects/${id}`, { method: 'DELETE' });
};

// Tasks
export const getTasks = async (projectId?: string): Promise<Task[]> => {
    const url = projectId
        ? `${API_BASE}/tasks?projectId=${projectId}`
        : `${API_BASE}/tasks`;
    const res = await fetch(url);
    return res.json();
};

export const createTask = async (data: Partial<Task>): Promise<Task> => {
    const res = await fetch(`${API_BASE}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    return res.json();
};

export const updateTask = async (id: string, data: Partial<Task>): Promise<Task> => {
    const res = await fetch(`${API_BASE}/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    return res.json();
};

export const deleteTask = async (id: string): Promise<void> => {
    await fetch(`${API_BASE}/tasks/${id}`, { method: 'DELETE' });
};

export const reorderTasks = async (items: { id: string; order: number }[]): Promise<void> => {
    await fetch(`${API_BASE}/tasks/reorder`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
    });
};

// Sections
export const getSections = async (projectId?: string): Promise<Section[]> => {
    const url = projectId
        ? `${API_BASE}/sections?projectId=${projectId}`
        : `${API_BASE}/sections`;
    const res = await fetch(url);
    return res.json();
};

export const createSection = async (data: Partial<Section>): Promise<Section> => {
    const res = await fetch(`${API_BASE}/sections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    return res.json();
};

export const updateSection = async (id: string, data: Partial<Section>): Promise<Section> => {
    const res = await fetch(`${API_BASE}/sections/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    return res.json();
};

export const deleteSection = async (id: string): Promise<void> => {
    await fetch(`${API_BASE}/sections/${id}`, { method: 'DELETE' });
};

export const reorderSections = async (items: { id: string; order: number }[]): Promise<void> => {
    await fetch(`${API_BASE}/sections/reorder`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
    });
};

// Section Columns
export const getSectionColumns = async (sectionId?: string): Promise<SectionColumn[]> => {
    const url = sectionId
        ? `${API_BASE}/section-columns?sectionId=${sectionId}`
        : `${API_BASE}/section-columns`;
    const res = await fetch(url);
    return res.json();
};

export const createSectionColumn = async (data: Partial<SectionColumn>): Promise<SectionColumn> => {
    const res = await fetch(`${API_BASE}/section-columns`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    return res.json();
};

export const updateSectionColumn = async (id: string, data: Partial<SectionColumn>): Promise<SectionColumn> => {
    const res = await fetch(`${API_BASE}/section-columns/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    return res.json();
};

export const deleteSectionColumn = async (id: string): Promise<void> => {
    await fetch(`${API_BASE}/section-columns/${id}`, { method: 'DELETE' });
};
