import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateSection, deleteSection } from '../api/client';
import type { Section } from '../api/client';
import { ChevronDown, ChevronRight, GripVertical, Trash2 } from 'lucide-react';
import { DeleteConfirmDialog } from './DeleteConfirmDialog';

interface SectionHeaderProps {
    section: Section;
    taskCount: number;
    isCollapsed: boolean;
    onToggleCollapse: () => void;
    extraActions?: React.ReactNode;
    dragHandleProps?: React.HTMLAttributes<HTMLButtonElement>;
}

export function SectionHeader({ section, taskCount, isCollapsed, onToggleCollapse, extraActions, dragHandleProps }: SectionHeaderProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState(section.name);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: (name: string) => updateSection(section.id, { name }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sections'] });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: () => deleteSection(section.id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sections'] });
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            setDeleteOpen(false);
        },
    });

    const handleSave = () => {
        if (editName.trim() && editName !== section.name) {
            mutation.mutate(editName.trim());
        }
        setIsEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') handleSave();
        if (e.key === 'Escape') {
            setEditName(section.name);
            setIsEditing(false);
        }
    };

    return (
        <div
            className="flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-200 cursor-pointer select-none"
            onClick={onToggleCollapse}
        >
            {dragHandleProps && (
                <button
                    {...dragHandleProps}
                    className="cursor-grab active:cursor-grabbing p-0.5 -ml-1 rounded hover:bg-gray-200 flex-shrink-0 touch-none"
                    onClick={(e) => e.stopPropagation()}
                >
                    <GripVertical className="w-4 h-4 text-gray-400" />
                </button>
            )}

            {isCollapsed ? (
                <ChevronRight className="w-4 h-4 text-gray-500 flex-shrink-0" />
            ) : (
                <ChevronDown className="w-4 h-4 text-gray-500 flex-shrink-0" />
            )}

            {section.color && (
                <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: section.color }}
                />
            )}

            {isEditing ? (
                <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onBlur={handleSave}
                    onKeyDown={handleKeyDown}
                    onClick={(e) => e.stopPropagation()}
                    className="text-sm font-semibold text-gray-800 border border-primary rounded px-2 py-0.5"
                    autoFocus
                />
            ) : (
                <span
                    className="text-sm font-semibold text-gray-800 hover:text-primary"
                    onDoubleClick={(e) => {
                        e.stopPropagation();
                        setIsEditing(true);
                    }}
                >
                    {section.name}
                </span>
            )}

            <span className="text-xs text-gray-400 ml-1">
                {taskCount} {taskCount === 1 ? 'task' : 'tasks'}
            </span>

            <div className="ml-auto flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                {extraActions}
                <button
                    onClick={() => setDeleteOpen(true)}
                    className="p-1 rounded hover:bg-red-100 transition-smooth"
                    title="Delete section"
                >
                    <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-500" />
                </button>
            </div>

            <DeleteConfirmDialog
                open={deleteOpen}
                onOpenChange={setDeleteOpen}
                onConfirm={() => deleteMutation.mutate()}
                title="Delete Section"
                description={`Are you sure you want to delete "${section.name}"? Tasks in this section will become uncategorized, not deleted.`}
                isDeleting={deleteMutation.isPending}
            />
        </div>
    );
}
