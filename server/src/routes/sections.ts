import { Hono } from 'hono';
import { db } from '../db';
import { sections, tasks, sectionColumns } from '../db/schema';
import { eq } from 'drizzle-orm';

const app = new Hono();

// GET /api/sections - List all sections (optionally filter by project)
app.get('/', async (c) => {
    const projectId = c.req.query('projectId');

    if (projectId) {
        const filtered = await db.select().from(sections).where(eq(sections.projectId, projectId));
        return c.json(filtered);
    }

    const allSections = await db.select().from(sections);
    return c.json(allSections);
});

// POST /api/sections - Create a section
app.post('/', async (c) => {
    try {
        const body = await c.req.json();

        if (!body.projectId || !body.name) {
            return c.json({ error: 'Missing required fields: projectId and name' }, 400);
        }

        const sectionData: any = {
            projectId: body.projectId,
            name: body.name,
            order: body.order ?? 0,
            color: body.color || null,
        };

        const newSection = await db.insert(sections).values(sectionData).returning();
        return c.json(newSection[0], 201);
    } catch (error) {
        console.error('Error creating section:', error);
        return c.json({ error: 'Failed to create section', details: error.message }, 500);
    }
});

// PATCH /api/sections/reorder - Batch update section order (must be before /:id)
app.patch('/reorder', async (c) => {
    try {
        const body = await c.req.json();
        const items: { id: string; order: number }[] = body.items;

        if (!Array.isArray(items)) {
            return c.json({ error: 'items array is required' }, 400);
        }

        await Promise.all(
            items.map((item) =>
                db.update(sections).set({ order: item.order }).where(eq(sections.id, item.id))
            )
        );

        return c.json({ success: true });
    } catch (error) {
        console.error('Error reordering sections:', error);
        return c.json({ error: 'Failed to reorder sections', details: error.message }, 500);
    }
});

// GET /api/sections/:id - Get a section by ID
app.get('/:id', async (c) => {
    const id = c.req.param('id');
    const section = await db.select().from(sections).where(eq(sections.id, id));
    if (section.length === 0) {
        return c.json({ error: 'Section not found' }, 404);
    }
    return c.json(section[0]);
});

// PATCH /api/sections/:id - Update a section
app.patch('/:id', async (c) => {
    try {
        const id = c.req.param('id');
        const body = await c.req.json();

        const updated = await db.update(sections).set(body).where(eq(sections.id, id)).returning();
        if (updated.length === 0) {
            return c.json({ error: 'Section not found' }, 404);
        }
        return c.json(updated[0]);
    } catch (error) {
        console.error('Error updating section:', error);
        return c.json({ error: 'Failed to update section', details: error.message }, 500);
    }
});

// DELETE /api/sections/:id - Delete a section (tasks become uncategorized)
app.delete('/:id', async (c) => {
    const id = c.req.param('id');
    // Nullify sectionId on tasks so they become uncategorized
    await db.update(tasks).set({ sectionId: null }).where(eq(tasks.sectionId, id));
    // Delete section columns
    await db.delete(sectionColumns).where(eq(sectionColumns.sectionId, id));
    // Delete the section
    await db.delete(sections).where(eq(sections.id, id));
    return c.json({ success: true });
});

export default app;
