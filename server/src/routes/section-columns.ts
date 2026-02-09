import { Hono } from 'hono';
import { db } from '../db';
import { sectionColumns } from '../db/schema';
import { eq } from 'drizzle-orm';

const app = new Hono();

// GET /api/section-columns - List columns (optionally filter by section)
app.get('/', async (c) => {
    const sectionId = c.req.query('sectionId');

    if (sectionId) {
        const filtered = await db.select().from(sectionColumns).where(eq(sectionColumns.sectionId, sectionId));
        return c.json(filtered);
    }

    const allColumns = await db.select().from(sectionColumns);
    return c.json(allColumns);
});

// POST /api/section-columns - Create a column
app.post('/', async (c) => {
    try {
        const body = await c.req.json();

        if (!body.sectionId || !body.columnKey || !body.columnName || !body.columnType) {
            return c.json({ error: 'Missing required fields: sectionId, columnKey, columnName, columnType' }, 400);
        }

        const columnData: any = {
            sectionId: body.sectionId,
            columnKey: body.columnKey,
            columnName: body.columnName,
            columnType: body.columnType,
            order: body.order ?? 0,
            width: body.width ?? 150,
            visible: body.visible ?? true,
        };

        const newColumn = await db.insert(sectionColumns).values(columnData).returning();
        return c.json(newColumn[0], 201);
    } catch (error) {
        console.error('Error creating section column:', error);
        return c.json({ error: 'Failed to create section column', details: error.message }, 500);
    }
});

// PATCH /api/section-columns/:id - Update a column
app.patch('/:id', async (c) => {
    try {
        const id = c.req.param('id');
        const body = await c.req.json();

        const updated = await db.update(sectionColumns).set(body).where(eq(sectionColumns.id, id)).returning();
        if (updated.length === 0) {
            return c.json({ error: 'Section column not found' }, 404);
        }
        return c.json(updated[0]);
    } catch (error) {
        console.error('Error updating section column:', error);
        return c.json({ error: 'Failed to update section column', details: error.message }, 500);
    }
});

// DELETE /api/section-columns/:id - Delete a column
app.delete('/:id', async (c) => {
    const id = c.req.param('id');
    await db.delete(sectionColumns).where(eq(sectionColumns.id, id));
    return c.json({ success: true });
});

export default app;
