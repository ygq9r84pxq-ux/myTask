import { useState, useCallback, useRef, useEffect } from 'react';
import type { SectionColumn } from '../api/client';

interface UseColumnResizeOptions {
    columns: SectionColumn[];
    onResizeEnd?: (columnId: string, width: number) => void;
    minWidth?: number;
}

export function useColumnResize({ columns, onResizeEnd, minWidth = 80 }: UseColumnResizeOptions) {
    const [columnWidths, setColumnWidths] = useState<Record<string, number>>(() => {
        const widths: Record<string, number> = {};
        for (const col of columns) {
            widths[col.id] = col.width;
        }
        return widths;
    });

    // Keep onResizeEnd in a ref to avoid stale closures in event handlers
    const onResizeEndRef = useRef(onResizeEnd);
    onResizeEndRef.current = onResizeEnd;

    // Sync widths when columns change (e.g. after DB update)
    const prevColumnsRef = useRef(columns);
    useEffect(() => {
        const prev = prevColumnsRef.current;
        if (prev !== columns) {
            prevColumnsRef.current = columns;
            setColumnWidths((current) => {
                const next: Record<string, number> = {};
                for (const col of columns) {
                    next[col.id] = current[col.id] ?? col.width;
                }
                return next;
            });
        }
    }, [columns]);

    const dragState = useRef<{
        columnId: string;
        startX: number;
        startWidth: number;
    } | null>(null);

    const handleMouseDown = useCallback((e: React.MouseEvent, columnId: string) => {
        e.preventDefault();
        e.stopPropagation();

        const startWidth = columnWidths[columnId] ?? 150;
        dragState.current = { columnId, startX: e.clientX, startWidth };

        const handleMouseMove = (moveEvent: MouseEvent) => {
            if (!dragState.current) return;
            const delta = moveEvent.clientX - dragState.current.startX;
            const newWidth = Math.max(minWidth, dragState.current.startWidth + delta);
            setColumnWidths((prev) => ({
                ...prev,
                [dragState.current!.columnId]: newWidth,
            }));
        };

        const handleMouseUp = () => {
            if (dragState.current) {
                const colId = dragState.current.columnId;
                // Use functional updater to read latest width
                setColumnWidths((prev) => {
                    const finalWidth = prev[colId];
                    if (finalWidth != null && onResizeEndRef.current) {
                        onResizeEndRef.current(colId, finalWidth);
                    }
                    return prev;
                });
                dragState.current = null;
            }
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
    }, [columnWidths, minWidth]);

    const getWidth = useCallback((columnId: string) => {
        return columnWidths[columnId];
    }, [columnWidths]);

    return { handleMouseDown, getWidth };
}
