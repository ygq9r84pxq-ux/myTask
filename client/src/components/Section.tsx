import { useState, useCallback } from 'react';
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
    arrayMove,
} from '@dnd-kit/sortable';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getSectionColumns, updateSectionColumn, reorderTasks } from '../api/client';
import { SectionHeader } from './SectionHeader';
import { TaskRow, DEFAULT_COLUMNS } from './TaskRow';
import type { Section as SectionType, Task, SectionColumn } from '../api/client';
import { ColumnConfigMenu } from './ColumnConfigMenu';
import { useColumnResize } from '../hooks/useColumnResize';

interface SectionProps {
    section: SectionType;
    tasks: Task[];
    dragHandleProps?: React.HTMLAttributes<HTMLButtonElement>;
}

export function Section({ section, tasks, dragHandleProps }: SectionProps) {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const queryClient = useQueryClient();

    const { data: sectionColumns } = useQuery({
        queryKey: ['section-columns', section.id],
        queryFn: () => getSectionColumns(section.id),
    });

    const columns: SectionColumn[] = sectionColumns && sectionColumns.length > 0
        ? sectionColumns
        : DEFAULT_COLUMNS;

    const visibleColumns = columns
        .filter((col) => col.visible)
        .sort((a, b) => a.order - b.order);

    const resizeMutation = useMutation({
        mutationFn: ({ id, width }: { id: string; width: number }) =>
            updateSectionColumn(id, { width }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['section-columns', section.id] });
        },
    });

    const handleResizeEnd = useCallback((columnId: string, width: number) => {
        if (!columnId.startsWith('_')) {
            resizeMutation.mutate({ id: columnId, width: Math.round(width) });
        }
    }, [resizeMutation]);

    const { handleMouseDown, getWidth } = useColumnResize({
        columns: visibleColumns,
        onResizeEnd: handleResizeEnd,
    });

    // Task reorder DnD
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
    );

    const reorderMutation = useMutation({
        mutationFn: reorderTasks,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
        },
    });

    const handleTaskDragEnd = useCallback((event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const oldIndex = tasks.findIndex((t) => t.id === active.id);
        const newIndex = tasks.findIndex((t) => t.id === over.id);
        if (oldIndex === -1 || newIndex === -1) return;

        const reordered = arrayMove(tasks, oldIndex, newIndex);
        const items = reordered.map((t, i) => ({ id: t.id, order: i }));
        reorderMutation.mutate(items);
    }, [tasks, reorderMutation]);

    const taskIds = tasks.map((t) => t.id);

    return (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm animate-fade-in">
            <SectionHeader
                section={section}
                taskCount={tasks.length}
                isCollapsed={isCollapsed}
                onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
                dragHandleProps={dragHandleProps}
                extraActions={
                    <ColumnConfigMenu sectionId={section.id} columns={columns} />
                }
            />

            {!isCollapsed && (
                tasks.length > 0 ? (
                    <div className="overflow-x-auto">
                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleTaskDragEnd}
                        >
                            <table className="w-full" style={{ tableLayout: 'fixed' }}>
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="w-14" />
                                        {visibleColumns.map((col) => (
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
                                <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
                                    <tbody>
                                        {tasks.map((task) => (
                                            <TaskRow
                                                key={task.id}
                                                task={task}
                                                columns={columns}
                                                columnWidths={getWidth}
                                                sortable
                                            />
                                        ))}
                                    </tbody>
                                </SortableContext>
                            </table>
                        </DndContext>
                    </div>
                ) : (
                    <div className="px-4 py-6 text-center text-sm text-gray-400">
                        No tasks in this section
                    </div>
                )
            )}
        </div>
    );
}
