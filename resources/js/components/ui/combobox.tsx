'use client';

import * as React from 'react';
import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox';
import { CheckIcon, ChevronDownIcon, XIcon } from 'lucide-react';

import { focusRing } from '@/lib/focus';
import { cn } from '@/lib/utils';

// The field frame matches `UI.select` / `UI.input` (38px, 6px radius, primary inset ring on focus) and the
// popup matches the Select popup, so a searchable select reads as the same control as a plain one.

const Combobox = ComboboxPrimitive.Root;
const ComboboxValue = ComboboxPrimitive.Value;

function ComboboxField({ className, ...props }: ComboboxPrimitive.InputGroup.Props) {
    return (
        <ComboboxPrimitive.InputGroup
            data-slot="combobox-field"
            className={cn(
                'flex min-h-9.5 w-full items-center gap-1 rounded-lg border border-input bg-card py-1 pr-1.5 pl-1.5 text-sm transition-colors focus-within:border-primary focus-within:inset-ring-1 focus-within:inset-ring-primary has-aria-invalid:border-destructive has-aria-invalid:inset-ring-1 has-aria-invalid:inset-ring-destructive data-disabled:bg-muted',
                className,
            )}
            {...props}
        />
    );
}

function ComboboxChips({ className, ...props }: ComboboxPrimitive.Chips.Props) {
    return (
        <ComboboxPrimitive.Chips
            data-slot="combobox-chips"
            className={cn('flex min-w-0 flex-1 flex-wrap items-center gap-1', className)}
            {...props}
        />
    );
}

// Same box as a muted Badge (22px, 4px radius, 12px/600) with a remove button.
function ComboboxChip({ className, children, ...props }: ComboboxPrimitive.Chip.Props) {
    return (
        <ComboboxPrimitive.Chip
            data-slot="combobox-chip"
            className={cn(
                'flex h-5.5 items-center gap-1 rounded-sm bg-muted pr-0.5 pl-2 text-xs font-semibold text-foreground outline-none data-highlighted:bg-primary-muted data-highlighted:text-primary-strong',
                className,
            )}
            {...props}
        >
            {children}
            <ComboboxPrimitive.ChipRemove
                aria-label="Hapus"
                className={cn(
                    'flex size-4.5 items-center justify-center rounded-xs text-muted-foreground hover:bg-card hover:text-foreground',
                    focusRing,
                )}
            >
                <XIcon className="size-3" />
            </ComboboxPrimitive.ChipRemove>
        </ComboboxPrimitive.Chip>
    );
}

function ComboboxInput({ className, ...props }: ComboboxPrimitive.Input.Props) {
    return (
        <ComboboxPrimitive.Input
            data-slot="combobox-input"
            className={cn(
                'h-7 min-w-16 flex-1 bg-transparent px-1.5 text-sm text-foreground outline-none placeholder:text-faint-foreground disabled:cursor-not-allowed',
                className,
            )}
            {...props}
        />
    );
}

function ComboboxClear({ className, ...props }: ComboboxPrimitive.Clear.Props) {
    return (
        <ComboboxPrimitive.Clear
            data-slot="combobox-clear"
            aria-label="Kosongkan"
            className={cn(
                'flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground',
                focusRing,
                className,
            )}
            {...props}
        >
            <XIcon className="size-3.5" />
        </ComboboxPrimitive.Clear>
    );
}

function ComboboxTrigger({ className, ...props }: ComboboxPrimitive.Trigger.Props) {
    return (
        <ComboboxPrimitive.Trigger
            data-slot="combobox-trigger"
            aria-label="Buka pilihan"
            className={cn(
                'flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted',
                focusRing,
                className,
            )}
            {...props}
        >
            <ChevronDownIcon className="size-4" />
        </ComboboxPrimitive.Trigger>
    );
}

function ComboboxContent({
    className,
    children,
    anchor,
    sideOffset = 4,
    ...props
}: ComboboxPrimitive.Popup.Props & Pick<ComboboxPrimitive.Positioner.Props, 'anchor' | 'sideOffset'>) {
    return (
        <ComboboxPrimitive.Portal>
            <ComboboxPrimitive.Positioner anchor={anchor} sideOffset={sideOffset} className="isolate z-50">
                <ComboboxPrimitive.Popup
                    data-slot="combobox-content"
                    className={cn(
                        'relative isolate z-50 flex max-h-[min(var(--available-height),20rem)] w-(--anchor-width) min-w-48 origin-(--transform-origin) flex-col overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-toast duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95',
                        className,
                    )}
                    {...props}
                >
                    {children}
                </ComboboxPrimitive.Popup>
            </ComboboxPrimitive.Positioner>
        </ComboboxPrimitive.Portal>
    );
}

function ComboboxList({ className, ...props }: ComboboxPrimitive.List.Props) {
    return (
        <ComboboxPrimitive.List
            data-slot="combobox-list"
            className={cn('scroll-py-1 overflow-y-auto overscroll-contain p-1 data-empty:hidden', className)}
            {...props}
        />
    );
}

function ComboboxItem({ className, children, ...props }: ComboboxPrimitive.Item.Props) {
    return (
        <ComboboxPrimitive.Item
            data-slot="combobox-item"
            className={cn(
                'relative flex w-full cursor-default items-center gap-2 rounded-md py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-muted data-selected:font-semibold',
                className,
            )}
            {...props}
        >
            {children}
            <ComboboxPrimitive.ItemIndicator
                render={
                    <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center" />
                }
            >
                <CheckIcon className="size-4 text-primary" />
            </ComboboxPrimitive.ItemIndicator>
        </ComboboxPrimitive.Item>
    );
}

// "Tidak ada hasil", "Memuat…", errors: one 13px muted line in place of the list.
const messageClassName = 'px-3 py-2.5 text-label text-muted-foreground empty:hidden';

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
    return (
        <ComboboxPrimitive.Empty data-slot="combobox-empty" className={cn(messageClassName, className)} {...props} />
    );
}

function ComboboxStatus({ className, ...props }: ComboboxPrimitive.Status.Props) {
    return (
        <ComboboxPrimitive.Status data-slot="combobox-status" className={cn(messageClassName, className)} {...props} />
    );
}

export {
    Combobox,
    ComboboxChip,
    ComboboxChips,
    ComboboxClear,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxField,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
    ComboboxStatus,
    ComboboxTrigger,
    ComboboxValue,
};
