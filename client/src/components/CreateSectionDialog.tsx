import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createSection } from '../api/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './Dialog';
import { Plus } from 'lucide-react';

interface SectionFormData {
    name: string;
    color: string;
}

const SECTION_COLORS = [
    '#0073EA', '#00CA72', '#FDAB3D', '#E2445C',
    '#A25DDC', '#579BFC', '#CAB641', '#FF642E',
];

interface CreateSectionDialogProps {
    projectId: string;
}

export function CreateSectionDialog({ projectId }: CreateSectionDialogProps) {
    const [open, setOpen] = useState(false);
    const { register, handleSubmit, reset, setValue, watch } = useForm<SectionFormData>({
        defaultValues: {
            name: '',
            color: SECTION_COLORS[0],
        },
    });

    const selectedColor = watch('color');
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: (data: SectionFormData) =>
            createSection({ projectId, name: data.name, color: data.color }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sections'] });
            reset();
            setOpen(false);
        },
    });

    const onSubmit = (data: SectionFormData) => {
        mutation.mutate(data);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <button className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-md flex items-center gap-1.5 transition-smooth">
                    <Plus className="w-4 h-4" />
                    New Section
                </button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create Section</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Section Name
                        </label>
                        <input
                            {...register('name', { required: true })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="e.g., To Do, In Progress, Done"
                            autoFocus
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Color
                        </label>
                        <div className="flex gap-2">
                            {SECTION_COLORS.map((color) => (
                                <button
                                    key={color}
                                    type="button"
                                    onClick={() => setValue('color', color)}
                                    className={`w-8 h-8 rounded-full transition-transform hover:scale-110 ${selectedColor === color ? 'ring-2 ring-offset-2 ring-primary' : ''
                                        }`}
                                    style={{ backgroundColor: color }}
                                />
                            ))}
                        </div>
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
                            {mutation.isPending ? 'Creating...' : 'Create Section'}
                        </button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
