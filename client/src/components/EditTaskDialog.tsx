import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { updateTask, getSections } from '../api/client';
import { X } from 'lucide-react';
import type { Task } from '../api/client';

interface TaskFormData {
    name: string;
    description: string;
    status: 'todo' | 'in_progress' | 'done' | 'stuck';
    priority: 'low' | 'medium' | 'high';
    dueDate: string;
    sectionId: string;
}

interface EditTaskDialogProps {
    task: Task;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

function formDefaults(task: Task): TaskFormData {
    let dueDateStr = '';
    if (task.dueDate) {
        try {
            const d = task.dueDate instanceof Date ? task.dueDate : new Date(task.dueDate);
            if (!isNaN(d.getTime())) {
                dueDateStr = d.toISOString().split('T')[0];
            }
        } catch {
            // ignore invalid dates
        }
    }
    return {
        name: task.name,
        description: task.description || '',
        status: task.status,
        priority: task.priority,
        dueDate: dueDateStr,
        sectionId: task.sectionId || '',
    };
}

export function EditTaskDialog({ task, open, onOpenChange }: EditTaskDialogProps) {
    const queryClient = useQueryClient();

    const { data: sections } = useQuery({
        queryKey: ['sections', task.projectId],
        queryFn: () => getSections(task.projectId),
        enabled: open,
    });

    const { register, handleSubmit, reset } = useForm<TaskFormData>({
        defaultValues: formDefaults(task),
    });

    useEffect(() => {
        if (open) {
            reset(formDefaults(task));
        }
    }, [open, task, reset]);

    const mutation = useMutation({
        mutationFn: (data: TaskFormData) => {
            const updates: Partial<Task> = {
                name: data.name,
                description: data.description || null,
                status: data.status,
                priority: data.priority,
                dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
                sectionId: data.sectionId || null,
            };
            return updateTask(task.id, updates);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            onOpenChange(false);
        },
    });

    const onSubmit = (data: TaskFormData) => {
        mutation.mutate(data);
    };

    if (!open) return null;

    return createPortal(
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
            onClick={() => onOpenChange(false)}
        >
            <div
                className="bg-white rounded-lg shadow-lg p-6 max-w-lg w-full mx-4 relative"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    onClick={() => onOpenChange(false)}
                    className="absolute right-4 top-4 rounded-sm opacity-70 hover:opacity-100 transition-opacity"
                >
                    <X className="h-4 w-4" />
                </button>

                <h2 className="text-lg font-semibold mb-4">Edit Task</h2>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Task Name
                        </label>
                        <input
                            {...register('name', { required: true })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                            autoFocus
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Description
                        </label>
                        <textarea
                            {...register('description')}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary resize-y"
                            rows={3}
                            placeholder="Add a description..."
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Status
                            </label>
                            <select
                                {...register('status')}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                                <option value="todo">To Do</option>
                                <option value="in_progress">In Progress</option>
                                <option value="done">Done</option>
                                <option value="stuck">Stuck</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Priority
                            </label>
                            <select
                                {...register('priority')}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Due Date
                            </label>
                            <input
                                type="date"
                                {...register('dueDate')}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Section
                            </label>
                            <select
                                {...register('sectionId')}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                                <option value="">Uncategorized</option>
                                {sections?.sort((a, b) => a.order - b.order).map((section) => (
                                    <option key={section.id} value={section.id}>
                                        {section.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                        <button
                            type="button"
                            onClick={() => onOpenChange(false)}
                            className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition-smooth"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={mutation.isPending}
                            className="px-4 py-2 text-sm bg-primary text-white rounded-md hover:bg-primary-dark disabled:opacity-50 transition-smooth"
                        >
                            {mutation.isPending ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    );
}
