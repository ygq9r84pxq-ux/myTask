import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createProject, getWorkspaces } from '../api/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './Dialog';
import { Plus } from 'lucide-react';

interface ProjectFormData {
    workspaceId: string;
    name: string;
    description?: string;
}

interface CreateProjectDialogProps {
    defaultWorkspaceId?: string;
}

export function CreateProjectDialog({ defaultWorkspaceId }: CreateProjectDialogProps) {
    const [open, setOpen] = useState(false);
    const { register, handleSubmit, reset } = useForm<ProjectFormData>({
        defaultValues: {
            workspaceId: defaultWorkspaceId || '',
            name: '',
            description: '',
        },
    });

    const { data: workspaces } = useQuery({
        queryKey: ['workspaces'],
        queryFn: getWorkspaces,
    });

    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationFn: createProject,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['projects'] });
            reset();
            setOpen(false);
        },
    });

    const onSubmit = (data: ProjectFormData) => {
        mutation.mutate(data);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <button className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md w-full">
                    <Plus className="w-4 h-4" />
                    Add Project
                </button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create Project</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Workspace
                        </label>
                        <select
                            {...register('workspaceId', { required: true })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            <option value="">Select a workspace</option>
                            {workspaces?.map((workspace) => (
                                <option key={workspace.id} value={workspace.id}>
                                    {workspace.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Project Name
                        </label>
                        <input
                            {...register('name', { required: true })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="e.g., Website Redesign"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Description (Optional)
                        </label>
                        <textarea
                            {...register('description')}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                            rows={3}
                            placeholder="What is this project about?"
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={mutation.isPending}
                            className="px-4 py-2 text-sm bg-primary text-white rounded-md hover:bg-primary-dark disabled:opacity-50"
                        >
                            {mutation.isPending ? 'Creating...' : 'Create Project'}
                        </button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
