import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createTask } from '../api/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './Dialog';
import { Plus, Calendar } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

interface TaskFormData {
    projectId: string;
    name: string;
    status: 'todo' | 'in_progress' | 'done' | 'stuck';
    priority: 'low' | 'medium' | 'high';
    dueDate?: Date | null;
}

interface CreateTaskDialogProps {
    projectId: string;
}

export function CreateTaskDialog({ projectId }: CreateTaskDialogProps) {
    const [open, setOpen] = useState(false);
    const { register, handleSubmit, reset, control } = useForm<TaskFormData>({
        defaultValues: {
            projectId,
            name: '',
            status: 'todo',
            priority: 'medium',
            dueDate: null,
        },
    });

    // Reset form when projectId changes
    useEffect(() => {
        reset({
            projectId,
            name: '',
            status: 'todo',
            priority: 'medium',
            dueDate: null,
        });
    }, [projectId, reset]);

    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationFn: createTask,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            reset();
            setOpen(false);
        },
    });

    const onSubmit = (data: TaskFormData) => {
        // Build payload, only include dueDate if it has a value
        const payload: any = {
            projectId: data.projectId,
            name: data.name,
            status: data.status,
            priority: data.priority,
        };

        // Only add dueDate if it's provided
        if (data.dueDate) {
            payload.dueDate = data.dueDate;
        }

        mutation.mutate(payload);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <button className="px-4 py-2 text-sm bg-primary text-white rounded-md hover:bg-primary-dark flex items-center gap-2 transition-smooth">
                    <Plus className="w-4 h-4" />
                    New Task
                </button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create Task</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Task Name
                        </label>
                        <input
                            {...register('name', { required: true })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="e.g., Design homepage mockup"
                            autoFocus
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

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Due Date (Optional)
                        </label>
                        <Controller
                            control={control}
                            name="dueDate"
                            render={({ field }) => (
                                <DatePicker
                                    selected={field.value}
                                    onChange={(date) => field.onChange(date)}
                                    dateFormat="MMMM d, yyyy"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                                    placeholderText="Select a date"
                                    isClearable
                                    minDate={new Date()}
                                    showPopperArrow={false}
                                    customInput={
                                        <div className="relative">
                                            <input
                                                className="w-full px-3 py-2 pl-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                                                placeholder="Select a date"
                                                readOnly
                                                value={field.value ? field.value.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : ''}
                                            />
                                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                                        </div>
                                    }
                                />
                            )}
                        />
                        <p className="text-xs text-gray-500 mt-1">Select a due date for this task</p>
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition-smooth"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={mutation.isPending}
                            className="px-4 py-2 text-sm bg-primary text-white rounded-md hover:bg-primary-dark disabled:opacity-50 transition-smooth"
                        >
                            {mutation.isPending ? 'Creating...' : 'Create Task'}
                        </button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
