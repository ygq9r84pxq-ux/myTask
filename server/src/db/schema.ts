

import { pgTable, uuid, text, timestamp, date, integer, jsonb, boolean } from 'drizzle-orm/pg-core';

export const workspaces = pgTable('workspaces', {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    color: text('color').default('#000000'),
    createdAt: timestamp('created_at').defaultNow(),
});

export const projects = pgTable('projects', {
    id: uuid('id').defaultRandom().primaryKey(),
    workspaceId: uuid('workspace_id').references(() => workspaces.id).notNull(),
    name: text('name').notNull(),
    description: text('description'),
    createdAt: timestamp('created_at').defaultNow(),
});

export const sections = pgTable('sections', {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: uuid('project_id').references(() => projects.id).notNull(),
    name: text('name').notNull(),
    order: integer('order').notNull().default(0),
    color: text('color'),
    createdAt: timestamp('created_at').defaultNow(),
});

export const tasks = pgTable('tasks', {
    id: uuid('id').primaryKey().defaultRandom(),
    projectId: uuid('project_id').references(() => projects.id).notNull(),
    sectionId: uuid('section_id').references(() => sections.id),
    name: text('name').notNull(),
    description: text('description'),
    status: text('status', { enum: ['todo', 'in_progress', 'done', 'stuck'] }).notNull().default('todo'),
    priority: text('priority', { enum: ['low', 'medium', 'high'] }).notNull().default('medium'),
    order: integer('order').notNull().default(0),
    dueDate: timestamp('due_date'),
    customFields: jsonb('custom_fields'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const sectionColumns = pgTable('section_columns', {
    id: uuid('id').defaultRandom().primaryKey(),
    sectionId: uuid('section_id').references(() => sections.id).notNull(),
    columnKey: text('column_key').notNull(),
    columnName: text('column_name').notNull(),
    columnType: text('column_type', { enum: ['text', 'number', 'date', 'dropdown'] }).notNull(),
    order: integer('order').notNull().default(0),
    width: integer('width').default(150),
    visible: boolean('visible').default(true),
});

export const settings = pgTable('settings', {
    id: uuid('id').defaultRandom().primaryKey(),
    key: text('key').notNull().unique(),
    value: text('value'),
    updatedAt: timestamp('updated_at').defaultNow(),
});
