import { Hono } from 'hono';
import { db } from '../db';
import { tasks } from '../db/schema';
import { eq } from 'drizzle-orm';

const app = new Hono();

// GET /api/tasks - List all tasks (optionally filter by project)
app.get('/', async (c) => {
    const projectId = c.req.query('projectId');

    if (projectId) {
        const filtered = await db.select().from(tasks).where(eq(tasks.projectId, projectId));
        return c.json(filtered);
    }

    const allTasks = await db.select().from(tasks);
    return c.json(allTasks);
});

// POST /api/tasks - Create a task
app.post('/', async (c) => {
    try {
        const body = await c.req.json();

        // Validate required fields
        if (!body.projectId || !body.name) {
            return c.json({ error: 'Missing required fields: projectId and name' }, 400);
        }

        // Prepare task data
        const taskData: any = {
            projectId: body.projectId,
            name: body.name,
            status: body.status || 'todo',
            priority: body.priority || 'medium',
            order: body.order || 0,
        };

        // Handle optional new fields
        if (body.sectionId !== undefined) taskData.sectionId = body.sectionId;
        if (body.description !== undefined) taskData.description = body.description;
        if (body.customFields !== undefined) taskData.customFields = body.customFields;

        // Handle dueDate - convert string/Date to timestamp
        if (body.dueDate) {
            const date = new Date(body.dueDate);
            if (!isNaN(date.getTime())) {
                taskData.dueDate = date;
            }
        }

        const newTask = await db.insert(tasks).values(taskData).returning();
        return c.json(newTask[0], 201);
    } catch (error) {
        console.error('Error creating task:', error);
        return c.json({ error: 'Failed to create task', details: error.message }, 500);
    }
});

// PATCH /api/tasks/reorder - Batch update task order (must be before /:id)
app.patch('/reorder', async (c) => {
    try {
        const body = await c.req.json();
        const items: { id: string; order: number }[] = body.items;

        if (!Array.isArray(items)) {
            return c.json({ error: 'items array is required' }, 400);
        }

        await Promise.all(
            items.map((item) =>
                db.update(tasks).set({ order: item.order, updatedAt: new Date() }).where(eq(tasks.id, item.id))
            )
        );

        return c.json({ success: true });
    } catch (error) {
        console.error('Error reordering tasks:', error);
        return c.json({ error: 'Failed to reorder tasks', details: error.message }, 500);
    }
});

// GET /api/tasks/:id - Get a task by ID
app.get('/:id', async (c) => {
    const id = c.req.param('id');
    const task = await db.select().from(tasks).where(eq(tasks.id, id));
    if (task.length === 0) {
        return c.json({ error: 'Task not found' }, 404);
    }
    return c.json(task[0]);
});

// PATCH /api/tasks/:id - Update a task
app.patch('/:id', async (c) => {
    try {
        const id = c.req.param('id');
        const body = await c.req.json();

        // Prepare update data
        const updateData: any = { ...body, updatedAt: new Date() };

        // Handle dueDate conversion if present
        if (body.dueDate) {
            const date = new Date(body.dueDate);
            if (!isNaN(date.getTime())) {
                updateData.dueDate = date;
            }
        }

        const updated = await db.update(tasks).set(updateData).where(eq(tasks.id, id)).returning();
        if (updated.length === 0) {
            return c.json({ error: 'Task not found' }, 404);
        }
        return c.json(updated[0]);
    } catch (error) {
        console.error('Error updating task:', error);
        return c.json({ error: 'Failed to update task', details: error.message }, 500);
    }
});

// DELETE /api/tasks/:id - Delete a task
app.delete('/:id', async (c) => {
    const id = c.req.param('id');
    await db.delete(tasks).where(eq(tasks.id, id));
    return c.json({ success: true });
});

export default app;
