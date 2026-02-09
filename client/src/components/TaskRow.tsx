import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { updateTask, deleteTask } from '../api/client';
import { EditTaskDialog } from './EditTaskDialog';
import { MoreVertical, GripVertical } from 'lucide-react';
import type { Task, SectionColumn } from '../api/client';

// Default columns when no section column config exists
export const DEFAULT_COLUMNS: SectionColumn[] = [
    { id: '_name', sectionId: '', columnKey: 'name', columnName: 'Task', columnType: 'text', order: 0, width: 300, visible: true },
    { id: '_status', sectionId: '', columnKey: 'status', columnName: 'Status', columnType: 'dropdown', order: 1, width: 150, visible: true },
    { id: '_priority', sectionId: '', columnKey: 'priority', columnName: 'Priority', columnType: 'dropdown', order: 2, width: 150, visible: true },
    { id: '_dueDate', sectionId: '', columnKey: 'dueDate', columnName: 'Due Date', columnType: 'date', order: 3, width: 150, visible: true },
];

interface InlineEditableTextProps {
    value: string;
    onSave: (value: string) => void;
    className?: string;
}

function InlineEditableText({ value, onSave, className = '' }: InlineEditableTextProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState(value);

    const handleBlur = () => {
        if (editValue !== value && editValue.trim()) {
            onSave(editValue);
        }
        setIsEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleBlur();
        } else if (e.key === 'Escape') {
            setEditValue(value);
            setIsEditing(false);
        }
    };

    if (isEditing) {
        return (
            <input
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
                className={`${className} border border-primary rounded px-2 py-1`}
                autoFocus
            />
        );
    }

    return (
        <span
            onClick={() => setIsEditing(true)}
            className={`${className} cursor-pointer hover:bg-gray-100 px-2 py-1 rounded`}
        >
            {value}
        </span>
    );
}

interface StatusSelectProps {
    value: 'todo' | 'in_progress' | 'done' | 'stuck';
    onChange: (value: 'todo' | 'in_progress' | 'done' | 'stuck') => void;
}

function StatusSelect({ value, onChange }: StatusSelectProps) {
    const statusColors = {
        todo: 'bg-gray-200 text-gray-700',
        in_progress: 'bg-blue-100 text-blue-700',
        done: 'bg-green-100 text-green-700',
        stuck: 'bg-red-100 text-red-700',
    };

    const statusLabels = {
        todo: 'To Do',
        in_progress: 'In Progress',
        done: 'Done',
        stuck: 'Stuck',
    };

    return (
        <select
            value={value}
            onChange={(e) => onChange(e.target.value as any)}
            className={`status-pill ${statusColors[value]} border-0 cursor-pointer`}
        >
            <option value="todo">{statusLabels.todo}</option>
            <option value="in_progress">{statusLabels.in_progress}</option>
            <option value="done">{statusLabels.done}</option>
            <option value="stuck">{statusLabels.stuck}</option>
        </select>
    );
}

interface PrioritySelectProps {
    value: 'low' | 'medium' | 'high';
    onChange: (value: 'low' | 'medium' | 'high') => void;
}

function PrioritySelect({ value, onChange }: PrioritySelectProps) {
    const priorityColors = {
        low: 'bg-gray-100 text-gray-600',
        medium: 'bg-orange-100 text-orange-700',
        high: 'bg-red-100 text-red-700',
    };

    return (
        <select
            value={value}
            onChange={(e) => onChange(e.target.value as any)}
            className={`status-pill ${priorityColors[value]} border-0 cursor-pointer`}
        >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
        </select>
    );
}

interface TaskMenuProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onEdit: () => void;
    onDelete: () => void;
}

function TaskMenu({ open, onOpenChange, onEdit, onDelete }: TaskMenuProps) {
    const buttonRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });

    // Position the portal dropdown relative to the button
    useEffect(() => {
        if (open && buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            setMenuPos({ top: rect.bottom + 4, left: rect.left });
        }
    }, [open]);

    // Click-outside closes menu
    useEffect(() => {
        if (!open) return;
        const handleClickOutside = (e: MouseEvent) => {
            if (
                menuRef.current && !menuRef.current.contains(e.target as Node) &&
                buttonRef.current && !buttonRef.current.contains(e.target as Node)
            ) {
                onOpenChange(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [open, onOpenChange]);

    return (
        <>
            <button
                ref={buttonRef}
                onClick={(e) => {
                    e.stopPropagation();
                    onOpenChange(!open);
                }}
                className="p-1 rounded hover:bg-gray-200 transition-smooth"
            >
                <MoreVertical className="w-4 h-4 text-gray-400" />
            </button>
            {open && createPortal(
                <div
                    ref={menuRef}
                    className="fixed bg-white border border-gray-200 rounded-md shadow-lg z-50 py-1 min-w-[120px]"
                    style={{ top: menuPos.top, left: menuPos.left }}
                >
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onOpenChange(false);
                            onEdit();
                        }}
                        className="w-full text-left px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100"
                    >
                        Edit
                    </button>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onOpenChange(false);
                            onDelete();
                        }}
                        className="w-full text-left px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
                    >
                        Delete
                    </button>
                </div>,
                document.body
            )}
        </>
    );
}

function DeleteConfirm({ taskName, onConfirm, onCancel }: { taskName: string; onConfirm: () => void; onCancel: () => void }) {
    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full mx-4">
                <h3 className="text-lg font-semibold mb-2">Delete Task</h3>
                <p className="text-sm text-gray-600 mb-4">
                    Are you sure you want to delete "<span className="font-medium">{taskName}</span>"? This cannot be undone.
                </p>
                <div className="flex justify-end gap-2">
                    <button
                        onClick={onCancel}
                        className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition-smooth"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        className="px-4 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 transition-smooth"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}

interface TaskRowProps {
    task: Task;
    columns?: SectionColumn[];
    columnWidths?: (columnId: string) => number | undefined;
    sortable?: boolean;
}

export function TaskRow({ task, columns, columnWidths, sortable = false }: TaskRowProps) {
    const [isHovered, setIsHovered] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const queryClient = useQueryClient();

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: task.id, disabled: !sortable });

    const mutation = useMutation({
        mutationFn: ({ id, updates }: { id: string; updates: Partial<Task> }) =>
            updateTask(id, updates),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deleteTask(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
        },
    });

    const visibleColumns = (columns || DEFAULT_COLUMNS)
        .filter((col) => col.visible)
        .sort((a, b) => a.order - b.order);

    const renderCell = (col: SectionColumn) => {
        switch (col.columnKey) {
            case 'name':
                return (
                    <InlineEditableText
                        value={task.name}
                        onSave={(name) => mutation.mutate({ id: task.id, updates: { name } })}
                        className="font-medium"
                    />
                );
            case 'status':
                return (
                    <StatusSelect
                        value={task.status}
                        onChange={(status) => mutation.mutate({ id: task.id, updates: { status } })}
                    />
                );
            case 'priority':
                return (
                    <PrioritySelect
                        value={task.priority}
                        onChange={(priority) => mutation.mutate({ id: task.id, updates: { priority } })}
                    />
                );
            case 'dueDate':
                return (
                    <span className="text-gray-500">
                        {task.dueDate
                            ? task.dueDate instanceof Date
                                ? task.dueDate.toLocaleDateString()
                                : new Date(task.dueDate).toLocaleDateString()
                            : '-'}
                    </span>
                );
            case 'description':
                return (
                    <InlineEditableText
                        value={task.description || ''}
                        onSave={(description) => mutation.mutate({ id: task.id, updates: { description } })}
                        className="text-gray-500 text-sm"
                    />
                );
            default:
                // Custom fields from JSONB
                const value = task.customFields?.[col.columnKey];
                return <span className="text-gray-500 text-sm">{value != null ? String(value) : '-'}</span>;
        }
    };

    // Show menu icon when hovered OR when menu dropdown is open
    const showMenu = isHovered || menuOpen;

    const sortableStyle = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <tr
            ref={setNodeRef}
            style={sortableStyle}
            className="border-b border-gray-200 hover:bg-gray-50 group bg-white"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => {
                setIsHovered(false);
            }}
        >
            <td className="py-3 pl-1 pr-0 w-14">
                <div className={`flex items-center gap-0.5 transition-opacity ${showMenu ? 'opacity-100' : 'opacity-0'}`}>
                    {sortable && (
                        <button
                            {...attributes}
                            {...listeners}
                            className="cursor-grab active:cursor-grabbing p-0.5 rounded hover:bg-gray-200 touch-none"
                        >
                            <GripVertical className="w-3.5 h-3.5 text-gray-400" />
                        </button>
                    )}
                    <TaskMenu
                        open={menuOpen}
                        onOpenChange={setMenuOpen}
                        onEdit={() => setEditOpen(true)}
                        onDelete={() => setDeleteConfirmOpen(true)}
                    />
                </div>
            </td>
            {visibleColumns.map((col) => (
                <td key={col.columnKey} className="py-3 px-4" style={{ width: columnWidths?.(col.id) ?? col.width }}>
                    {renderCell(col)}
                </td>
            ))}

            {/* EditTaskDialog handles its own portal internally */}
            <EditTaskDialog
                task={task}
                open={editOpen}
                onOpenChange={setEditOpen}
            />

            {deleteConfirmOpen && (
                <DeleteConfirm
                    taskName={task.name}
                    onConfirm={() => {
                        deleteMutation.mutate(task.id);
                        setDeleteConfirmOpen(false);
                    }}
                    onCancel={() => setDeleteConfirmOpen(false)}
                />
            )}
        </tr>
    );
}
