import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import 'dotenv/config';

import workspacesRoutes from './routes/workspaces';
import projectsRoutes from './routes/projects';
import tasksRoutes from './routes/tasks';
import sectionsRoutes from './routes/sections';
import sectionColumnsRoutes from './routes/section-columns';
import settingsRoutes from './routes/settings';

const app = new Hono();

// Enable CORS for frontend
app.use('/*', cors());

// API Routes
app.route('/api/workspaces', workspacesRoutes);
app.route('/api/projects', projectsRoutes);
app.route('/api/tasks', tasksRoutes);
app.route('/api/sections', sectionsRoutes);
app.route('/api/section-columns', sectionColumnsRoutes);
app.route('/api/settings', settingsRoutes);

// Health check
app.get('/', (c) => {
    return c.json({ message: 'myTask API is running!' });
});

const port = Number(process.env.PORT) || 3000;
console.log(`🚀 Server is running on http://localhost:${port}`);

serve({
    fetch: app.fetch,
    port
});
