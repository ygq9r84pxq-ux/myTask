import { Hono } from 'hono';
import { db } from '../db';
import { settings } from '../db/schema';
import { eq } from 'drizzle-orm';

const app = new Hono();

// GET /api/settings/:key - Get a setting by key
app.get('/:key', async (c) => {
    const key = c.req.param('key');
    const setting = await db.select().from(settings).where(eq(settings.key, key));
    if (setting.length === 0) {
        return c.json({ error: 'Setting not found' }, 404);
    }
    return c.json(setting[0]);
});

// PUT /api/settings/:key - Create or update a setting
app.put('/:key', async (c) => {
    try {
        const key = c.req.param('key');
        const body = await c.req.json();

        // Check if setting exists
        const existing = await db.select().from(settings).where(eq(settings.key, key));

        if (existing.length > 0) {
            // Update existing
            const updated = await db.update(settings)
                .set({ value: body.value, updatedAt: new Date() })
                .where(eq(settings.key, key))
                .returning();
            return c.json(updated[0]);
        } else {
            // Create new
            const created = await db.insert(settings)
                .values({ key, value: body.value })
                .returning();
            return c.json(created[0], 201);
        }
    } catch (error) {
        console.error('Error saving setting:', error);
        return c.json({ error: 'Failed to save setting', details: error.message }, 500);
    }
});

export default app;
