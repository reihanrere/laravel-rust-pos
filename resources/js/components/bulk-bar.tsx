import type * as React from 'react';

import { Checkbox } from '@/components/ui/checkbox';
import { focusRing } from '@/lib/focus';
import { cn } from '@/lib/utils';

export type BulkAction = { label: string; icon?: React.ReactNode; onClick: () => void; danger?: boolean };

// `UI.bulk` (frame 04.2): 44px ink bar above the table while rows are selected. Unticking clears the selection.
export function BulkBar({
    count,
    onClear,
    actions,
    className,
}: {
    count: number;
    onClear: () => void;
    actions: BulkAction[];
    className?: string;
}) {
    return (
        <div
            data-slot="bulk-bar"
            className={cn(
                'flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 rounded-xl py-1.5 bg-inverse pr-2 pl-3.5 text-inverse-foreground',
                className,
            )}
        >
            <Checkbox
                checked
                onCheckedChange={onClear}
                aria-label="Batalkan pilihan"
                className="border-inverse-foreground data-checked:border-inverse data-checked:bg-inverse data-checked:text-inverse-foreground"
            />
            <span className="text-sm font-semibold">
                <span className="font-mono tabular-nums">{count}</span> dipilih
            </span>
            <div className="ml-auto flex flex-wrap items-center justify-end gap-1">
                {actions.map((action) => (
                    <button
                        key={action.label}
                        type="button"
                        onClick={action.onClick}
                        className={cn(
                            'flex h-7.5 items-center gap-1.5 rounded-lg px-2.5 text-label font-semibold transition-colors hover:bg-inverse-raised [&_svg]:size-3.5',
                            action.danger ? 'text-inverse-accent' : 'text-inverse-foreground',
                            focusRing,
                            'focus-visible:ring-offset-inverse',
                        )}
                    >
                        {action.icon}
                        {action.label}
                    </button>
                ))}
            </div>
        </div>
    );
}
