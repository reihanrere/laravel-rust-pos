import type * as React from 'react';
import { usePage } from '@inertiajs/react';
import { ArrowUpDownIcon } from 'lucide-react';

import { Checkbox } from '@/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { focusRing } from '@/lib/focus';
import { visitWithQuery } from '@/lib/url-query';
import { cn } from '@/lib/utils';

export type DataTableColumn<T> = {
    key: string;
    header: React.ReactNode;
    cell: (row: T) => React.ReactNode;
    align?: 'left' | 'right' | 'center';
    /** Fixed width in px, as in the design; leave out for the column that fills the rest. */
    width?: number;
    sortable?: boolean;
    /** Hide the column below this breakpoint; whatever stays scrolls sideways inside the card. */
    hideBelow?: 'sm' | 'md' | 'lg';
};

export type DataTableSort = { column: string; direction: 'asc' | 'desc' } | null;

const alignClass = { left: 'text-left', right: 'text-right', center: 'text-center' };
const hiddenBelow = { sm: 'max-sm:hidden', md: 'max-md:hidden', lg: 'max-lg:hidden' };

function columnClass<T>(column: DataTableColumn<T>) {
    return cn(alignClass[column.align ?? 'left'], column.hideBelow && hiddenBelow[column.hideBelow]);
}

// `UI.table` (frames 04.1, 04.2, 02.1, 07.1). Sorting writes `sort`/`dir` to the URL for the server to apply;
// selection is a Set of row ids owned by the page (it feeds BulkBar). No client-side sorting or paging.
export function DataTable<T>({
    columns,
    rows,
    getRowId,
    sort = null,
    selection,
    onSelectionChange,
    isRowDimmed,
    rowActions,
    rowHeight = 48,
    className,
}: {
    columns: DataTableColumn<T>[];
    rows: T[];
    getRowId: (row: T) => string;
    sort?: DataTableSort;
    selection?: Set<string>;
    onSelectionChange?: (next: Set<string>) => void;
    isRowDimmed?: (row: T) => boolean;
    rowActions?: (row: T) => React.ReactNode;
    /** 48px by default; 56px for rows with a second line, like the menu list in 04.1. */
    rowHeight?: 48 | 56;
    className?: string;
}) {
    const { url } = usePage();
    const selectable = selection !== undefined && onSelectionChange !== undefined;
    const ids = rows.map(getRowId);
    const selectedCount = selectable ? ids.filter((id) => selection.has(id)).length : 0;

    function toggleAll(checked: boolean) {
        if (!selectable) {
            return;
        }

        const next = new Set(selection);
        ids.forEach((id) => (checked ? next.add(id) : next.delete(id)));
        onSelectionChange(next);
    }

    function toggleRow(id: string, checked: boolean) {
        if (!selectable) {
            return;
        }

        const next = new Set(selection);

        if (checked) {
            next.add(id);
        } else {
            next.delete(id);
        }

        onSelectionChange(next);
    }

    function sortBy(column: string) {
        const direction = sort?.column === column && sort.direction === 'asc' ? 'desc' : 'asc';
        visitWithQuery(url, { sort: column, dir: direction });
    }

    return (
        <div
            data-slot="data-table"
            className={cn('overflow-hidden rounded-xl border border-border bg-card', className)}
        >
            <Table>
                <TableHeader>
                    <TableRow className="hover:bg-transparent">
                        {selectable && (
                            <TableHead className="w-10">
                                <Checkbox
                                    aria-label="Pilih semua baris"
                                    checked={rows.length > 0 && selectedCount === rows.length}
                                    indeterminate={selectedCount > 0 && selectedCount < rows.length}
                                    onCheckedChange={(checked) => toggleAll(checked)}
                                />
                            </TableHead>
                        )}
                        {columns.map((column) => {
                            const active = sort?.column === column.key;

                            return (
                                <TableHead
                                    key={column.key}
                                    style={column.width ? { width: column.width } : undefined}
                                    className={columnClass(column)}
                                    aria-sort={
                                        active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined
                                    }
                                >
                                    {column.sortable ? (
                                        <button
                                            type="button"
                                            onClick={() => sortBy(column.key)}
                                            className={cn(
                                                'inline-flex items-center gap-1 rounded-xs uppercase hover:text-foreground',
                                                focusRing,
                                            )}
                                        >
                                            {column.header}
                                            {active && <ArrowUpDownIcon className="size-3 text-foreground" />}
                                        </button>
                                    ) : (
                                        column.header
                                    )}
                                </TableHead>
                            );
                        })}
                        {rowActions && <TableHead aria-label="Aksi" className="w-px" />}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {rows.map((row) => {
                        const id = getRowId(row);
                        const selected = selectable && selection.has(id);

                        return (
                            <TableRow
                                key={id}
                                data-state={selected ? 'selected' : undefined}
                                className={cn(rowHeight === 56 && 'h-14', isRowDimmed?.(row) && 'opacity-55')}
                            >
                                {selectable && (
                                    <TableCell>
                                        <Checkbox
                                            aria-label="Pilih baris"
                                            checked={selected}
                                            onCheckedChange={(checked) => toggleRow(id, checked)}
                                        />
                                    </TableCell>
                                )}
                                {columns.map((column) => (
                                    <TableCell key={column.key} className={columnClass(column)}>
                                        {column.cell(row)}
                                    </TableCell>
                                ))}
                                {rowActions && (
                                    <TableCell className="w-px text-right whitespace-nowrap">
                                        <div className="inline-flex items-center gap-0">{rowActions(row)}</div>
                                    </TableCell>
                                )}
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </div>
    );
}
