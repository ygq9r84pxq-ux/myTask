import { Hono } from 'hono';
import { db } from '../db';
import { workspaces, projects, sections, tasks, sectionColumns } from '../db/schema';
import { eq } from 'drizzle-orm';

const app = new Hono();

// GET /api/workspaces - List all workspaces
app.get('/', async (c) => {
    const allWorkspaces = await db.select().from(workspaces);
    return c.json(allWorkspaces);
});

// POST /api/workspaces - Create a workspace
app.post('/', async (c) => {
    const body = await c.req.json();
    const newWorkspace = await db.insert(workspaces).values(body).returning();
    return c.json(newWorkspace[0], 201);
});

// GET /api/workspaces/:id - Get a workspace by ID
app.get('/:id', async (c) => {
    const id = c.req.param('id');
    const workspace = await db.select().from(workspaces).where(eq(workspaces.id, id));
    if (workspace.length === 0) {
        return c.json({ error: 'Workspace not found' }, 404);
    }
    return c.json(workspace[0]);
});

// DELETE /api/workspaces/:id - Delete a workspace and all its data
app.delete('/:id', async (c) => {
    const id = c.req.param('id');
    // Get all projects in this workspace
    const wsProjects = await db.select({ id: projects.id }).from(projects).where(eq(projects.workspaceId, id));
    for (const proj of wsProjects) {
        // Delete section columns for each project's sections
        const projSections = await db.select({ id: sections.id }).from(sections).where(eq(sections.projectId, proj.id));
        for (const sec of projSections) {
            await db.delete(sectionColumns).where(eq(sectionColumns.sectionId, sec.id));
        }
        // Delete tasks and sections
        await db.delete(tasks).where(eq(tasks.projectId, proj.id));
        await db.delete(sections).where(eq(sections.projectId, proj.id));
    }
    // Delete projects, then workspace
    await db.delete(projects).where(eq(projects.workspaceId, id));
    await db.delete(workspaces).where(eq(workspaces.id, id));
    return c.json({ success: true });
});

export default app;
