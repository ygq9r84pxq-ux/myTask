import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createSectionColumn, updateSectionColumn, deleteSectionColumn } from '../api/client';
import type { SectionColumn } from '../api/client';
import { Settings2, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';

// Available column types for adding new columns
const ADDABLE_COLUMNS = [
    { columnKey: 'description', columnName: 'Description', columnType: 'text' as const },
    { columnKey: 'name', columnName: 'Task', columnType: 'text' as const },
    { columnKey: 'status', columnName: 'Status', columnType: 'dropdown' as const },
    { columnKey: 'priority', columnName: 'Priority', columnType: 'dropdown' as const },
    { columnKey: 'dueDate', columnName: 'Due Date', columnType: 'date' as const },
];

interface ColumnConfigMenuProps {
    sectionId: string;
    columns: SectionColumn[];
}

export function ColumnConfigMenu({ sectionId, columns }: ColumnConfigMenuProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newColName, setNewColName] = useState('');
    const [newColType, setNewColType] = useState<'text' | 'number' | 'date' | 'dropdown'>('text');
    const queryClient = useQueryClient();

    const isCustomSection = columns.some((col) => !col.id.startsWith('_'));

    const toggleMutation = useMutation({
        mutationFn: ({ id, visible }: { id: string; visible: boolean }) =>
            updateSectionColumn(id, { visible }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['section-columns', sectionId] });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deleteSectionColumn(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['section-columns', sectionId] });
        },
    });

    const createMutation = useMutation({
        mutationFn: (data: Partial<SectionColumn>) => createSectionColumn(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['section-columns', sectionId] });
            setNewColName('');
            setShowAddForm(false);
        },
    });

    const initializeColumns = useMutation({
        mutationFn: async () => {
            // Create the default columns as real DB entries so they can be toggled
            const defaults = ADDABLE_COLUMNS.filter(c => c.columnKey !== 'description');
            for (let i = 0; i < defaults.length; i++) {
                await createSectionColumn({
                    sectionId,
                    columnKey: defaults[i].columnKey,
                    columnName: defaults[i].columnName,
                    columnType: defaults[i].columnType,
                    order: i,
                    width: defaults[i].columnKey === 'name' ? 300 : 150,
                    visible: true,
                } as any);
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['section-columns', sectionId] });
        },
    });

    const handleAddColumn = () => {
        if (!newColName.trim()) return;

        const existingKeys = columns.map((c) => c.columnKey);
        // Check if it's a known column key
        const known = ADDABLE_COLUMNS.find(
            (c) => c.columnName.toLowerCase() === newColName.trim().toLowerCase()
        );

        const columnKey = known?.columnKey || `custom_${newColName.trim().toLowerCase().replace(/\s+/g, '_')}`;

        if (existingKeys.includes(columnKey)) return; // Already exists

        // If using default columns, initialize them first
        if (!isCustomSection) {
            initializeColumns.mutate();
            // After initialization, add the new column
            setTimeout(() => {
                createMutation.mutate({
                    sectionId,
                    columnKey,
                    columnName: known?.columnName || newColName.trim(),
                    columnType: known?.columnType || newColType,
                    order: columns.length,
                    width: 150,
                    visible: true,
                } as any);
            }, 500);
        } else {
            createMutation.mutate({
                sectionId,
                columnKey,
                columnName: known?.columnName || newColName.trim(),
                columnType: known?.columnType || newColType,
                order: columns.length,
                width: 150,
                visible: true,
            } as any);
        }
    };

    const handleQuickAdd = (col: typeof ADDABLE_COLUMNS[0]) => {
        const existingKeys = columns.map((c) => c.columnKey);
        if (existingKeys.includes(col.columnKey)) return;

        if (!isCustomSection) {
            initializeColumns.mutate();
            setTimeout(() => {
                createMutation.mutate({
                    sectionId,
                    columnKey: col.columnKey,
                    columnName: col.columnName,
                    columnType: col.columnType,
                    order: columns.length,
                    width: 150,
                    visible: true,
                } as any);
            }, 500);
        } else {
            createMutation.mutate({
                sectionId,
                columnKey: col.columnKey,
                columnName: col.columnName,
                columnType: col.columnType,
                order: columns.length,
                width: 150,
                visible: true,
            } as any);
        }
    };

    const existingKeys = columns.map((c) => c.columnKey);
    const availableToAdd = ADDABLE_COLUMNS.filter((c) => !existingKeys.includes(c.columnKey));

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-1 rounded hover:bg-gray-200 transition-smooth"
                title="Configure columns"
            >
                <Settings2 className="w-4 h-4 text-gray-500" />
            </button>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
                    <div className="absolute right-0 top-8 z-20 w-64 bg-white rounded-lg border border-gray-200 shadow-lg py-2">
                        <div className="px-3 py-1.5 text-xs font-semibold text-gray-500 uppercase">
                            Columns
                        </div>

                        {/* Existing columns with toggle */}
                        {columns.map((col) => (
                            <div
                                key={col.columnKey}
                                className="flex items-center justify-between px-3 py-1.5 hover:bg-gray-50"
                            >
                                <span className="text-sm text-gray-700">{col.columnName}</span>
                                <div className="flex items-center gap-1">
                                    {isCustomSection && (
                                        <button
                                            onClick={() =>
                                                toggleMutation.mutate({ id: col.id, visible: !col.visible })
                                            }
                                            className="p-1 rounded hover:bg-gray-200"
                                            title={col.visible ? 'Hide column' : 'Show column'}
                                        >
                                            {col.visible ? (
                                                <Eye className="w-3.5 h-3.5 text-gray-500" />
                                            ) : (
                                                <EyeOff className="w-3.5 h-3.5 text-gray-400" />
                                            )}
                                        </button>
                                    )}
                                    {isCustomSection && col.columnKey.startsWith('custom_') && (
                                        <button
                                            onClick={() => deleteMutation.mutate(col.id)}
                                            className="p-1 rounded hover:bg-red-50"
                                            title="Remove column"
                                        >
                                            <Trash2 className="w-3.5 h-3.5 text-red-400" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}

                        {/* Quick-add known columns */}
                        {availableToAdd.length > 0 && (
                            <>
                                <div className="border-t border-gray-100 my-1" />
                                <div className="px-3 py-1.5 text-xs font-semibold text-gray-500 uppercase">
                                    Add Column
                                </div>
                                {availableToAdd.map((col) => (
                                    <button
                                        key={col.columnKey}
                                        onClick={() => handleQuickAdd(col)}
                                        className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        {col.columnName}
                                    </button>
                                ))}
                            </>
                        )}

                        {/* Custom column form */}
                        <div className="border-t border-gray-100 my-1" />
                        {showAddForm ? (
                            <div className="px-3 py-2 space-y-2">
                                <input
                                    type="text"
                                    value={newColName}
                                    onChange={(e) => setNewColName(e.target.value)}
                                    placeholder="Column name"
                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary"
                                    autoFocus
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleAddColumn();
                                        if (e.key === 'Escape') setShowAddForm(false);
                                    }}
                                />
                                <select
                                    value={newColType}
                                    onChange={(e) => setNewColType(e.target.value as any)}
                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
                                >
                                    <option value="text">Text</option>
                                    <option value="number">Number</option>
                                    <option value="date">Date</option>
                                    <option value="dropdown">Dropdown</option>
                                </select>
                                <div className="flex gap-1">
                                    <button
                                        onClick={handleAddColumn}
                                        className="px-2 py-1 text-xs bg-primary text-white rounded hover:bg-primary-dark"
                                    >
                                        Add
                                    </button>
                                    <button
                                        onClick={() => setShowAddForm(false)}
                                        className="px-2 py-1 text-xs text-gray-500 hover:bg-gray-100 rounded"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button
                                onClick={() => setShowAddForm(true)}
                                className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-primary hover:bg-gray-50"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                Custom Column...
                            </button>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
