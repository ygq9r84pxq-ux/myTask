import { useState } from 'react';
import { createPortal } from 'react-dom';

interface DeleteConfirmDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
    title: string;
    /** Description shown below the title */
    description: string;
    /** If provided, user must type this name to enable the delete button */
    confirmName?: string;
    /** Label for the confirm button (default: "Delete") */
    confirmLabel?: string;
    isDeleting?: boolean;
}

export function DeleteConfirmDialog({
    open,
    onOpenChange,
    onConfirm,
    title,
    description,
    confirmName,
    confirmLabel = 'Delete',
    isDeleting = false,
}: DeleteConfirmDialogProps) {
    const [typedName, setTypedName] = useState('');

    if (!open) return null;

    const canConfirm = confirmName ? typedName === confirmName : true;

    const handleClose = () => {
        setTypedName('');
        onOpenChange(false);
    };

    const handleConfirm = () => {
        if (!canConfirm || isDeleting) return;
        onConfirm();
    };

    return createPortal(
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
            onClick={handleClose}
        >
            <div
                className="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full mx-4"
                onClick={(e) => e.stopPropagation()}
            >
                <h3 className="text-lg font-semibold mb-2">{title}</h3>
                <p className="text-sm text-gray-600 mb-4">{description}</p>

                {confirmName && (
                    <div className="mb-4">
                        <label className="block text-sm text-gray-600 mb-1">
                            Type <span className="font-semibold">"{confirmName}"</span> to confirm:
                        </label>
                        <input
                            type="text"
                            value={typedName}
                            onChange={(e) => setTypedName(e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                            placeholder={confirmName}
                            autoFocus
                        />
                    </div>
                )}

                <div className="flex justify-end gap-2">
                    <button
                        onClick={handleClose}
                        className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition-smooth"
                        disabled={isDeleting}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleConfirm}
                        disabled={!canConfirm || isDeleting}
                        className="px-4 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 transition-smooth disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isDeleting ? 'Deleting...' : confirmLabel}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}
