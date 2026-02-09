import { Hono } from 'hono';
import { db } from '../db';
import { projects, sections, tasks, sectionColumns } from '../db/schema';
import { eq } from 'drizzle-orm';

const app = new Hono();

// GET /api/projects - List all projects (optionally filter by workspace)
app.get('/', async (c) => {
    const workspaceId = c.req.query('workspaceId');

    if (workspaceId) {
        const filtered = await db.select().from(projects).where(eq(projects.workspaceId, workspaceId));
        return c.json(filtered);
    }

    const allProjects = await db.select().from(projects);
    return c.json(allProjects);
});

// POST /api/projects - Create a project
app.post('/', async (c) => {
    const body = await c.req.json();
    const newProject = await db.insert(projects).values(body).returning();
    return c.json(newProject[0], 201);
});

// GET /api/projects/:id - Get a project by ID
app.get('/:id', async (c) => {
    const id = c.req.param('id');
    const project = await db.select().from(projects).where(eq(projects.id, id));
    if (project.length === 0) {
        return c.json({ error: 'Project not found' }, 404);
    }
    return c.json(project[0]);
});

// DELETE /api/projects/:id - Delete a project and all its data
app.delete('/:id', async (c) => {
    const id = c.req.param('id');
    // Get all sections in this project to delete their columns
    const projectSections = await db.select({ id: sections.id }).from(sections).where(eq(sections.projectId, id));
    for (const sec of projectSections) {
        await db.delete(sectionColumns).where(eq(sectionColumns.sectionId, sec.id));
    }
    // Delete tasks, sections, then the project
    await db.delete(tasks).where(eq(tasks.projectId, id));
    await db.delete(sections).where(eq(sections.projectId, id));
    await db.delete(projects).where(eq(projects.id, id));
    return c.json({ success: true });
});

export default app;
