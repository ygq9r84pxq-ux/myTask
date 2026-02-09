import { useCallback } from 'react';
import {
    DndContext,
    closestCenter,
    PointerSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
} from '@dnd-kit/core';
import {
    SortableContext,
    verticalListSortingStrategy,
    useSortable,
    arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { reorderSections } from '../api/client';
import { Section } from './Section';
import { TaskRow, DEFAULT_COLUMNS } from './TaskRow';
import { useColumnResize } from '../hooks/useColumnResize';
import type { Section as SectionType, Task } from '../api/client';

interface SortableSectionProps {
    section: SectionType;
    tasks: Task[];
}

function SortableSection({ section, tasks }: SortableSectionProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: section.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 10 : undefined,
    };

    return (
        <div ref={setNodeRef} style={style}>
            <Section
                section={section}
                tasks={tasks}
                dragHandleProps={{ ...attributes, ...listeners } as React.HTMLAttributes<HTMLButtonElement>}
            />
        </div>
    );
}

interface SectionListProps {
    sections: SectionType[];
    tasks: Task[];
}

export function SectionList({ sections, tasks }: SectionListProps) {
    const queryClient = useQueryClient();
    const sortedSections = [...sections].sort((a, b) => a.order - b.order);

    // Group tasks by sectionId
    const tasksBySection = new Map<string | null, Task[]>();
    for (const task of tasks) {
        const key = task.sectionId || null;
        if (!tasksBySection.has(key)) {
            tasksBySection.set(key, []);
        }
        tasksBySection.get(key)!.push(task);
    }

    // Sort tasks within each section by order
    for (const [, sectionTasks] of tasksBySection) {
        sectionTasks.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    }

    const uncategorizedTasks = tasksBySection.get(null) || [];

    const defaultVisibleColumns = DEFAULT_COLUMNS
        .filter((col) => col.visible)
        .sort((a, b) => a.order - b.order);

    const { handleMouseDown, getWidth } = useColumnResize({
        columns: defaultVisibleColumns,
    });

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
    );

    const reorderMutation = useMutation({
        mutationFn: reorderSections,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sections'] });
        },
    });

    const handleDragEnd = useCallback((event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const oldIndex = sortedSections.findIndex((s) => s.id === active.id);
        const newIndex = sortedSections.findIndex((s) => s.id === over.id);
        if (oldIndex === -1 || newIndex === -1) return;

        const reordered = arrayMove(sortedSections, oldIndex, newIndex);
        const items = reordered.map((s, i) => ({ id: s.id, order: i }));
        reorderMutation.mutate(items);
    }, [sortedSections, reorderMutation]);

    const sectionIds = sortedSections.map((s) => s.id);

    return (
        <div className="space-y-4">
            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
            >
                <SortableContext items={sectionIds} strategy={verticalListSortingStrategy}>
                    {sortedSections.map((section) => (
                        <SortableSection
                            key={section.id}
                            section={section}
                            tasks={tasksBySection.get(section.id) || []}
                        />
                    ))}
                </SortableContext>
            </DndContext>

            {/* Uncategorized tasks (no section) */}
            {uncategorizedTasks.length > 0 && (
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm animate-fade-in">
                    <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-200">
                        <span className="text-sm font-semibold text-gray-500">Uncategorized</span>
                        <span className="text-xs text-gray-400">
                            {uncategorizedTasks.length} {uncategorizedTasks.length === 1 ? 'task' : 'tasks'}
                        </span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full" style={{ tableLayout: 'fixed' }}>
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="w-14" />
                                    {defaultVisibleColumns.map((col) => (
                                        <th
                                            key={col.columnKey}
                                            className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase relative group/th"
                                            style={{ width: getWidth(col.id) ?? col.width }}
                                        >
                                            {col.columnName}
                                            <div
                                                className="absolute top-0 right-0 w-1 h-full cursor-col-resize bg-transparent hover:bg-primary/40 group-hover/th:bg-gray-300 transition-colors"
                                                onMouseDown={(e) => handleMouseDown(e, col.id)}
                                            />
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {uncategorizedTasks.map((task) => (
                                    <TaskRow key={task.id} task={task} columnWidths={getWidth} />
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Empty state */}
            {sortedSections.length === 0 && uncategorizedTasks.length === 0 && (
                <div className="bg-white rounded-lg border border-gray-200 p-8 text-center animate-fade-in">
                    <p className="text-gray-400">No tasks yet. Create a section or add a task!</p>
                </div>
            )}
        </div>
    );
}
