import * as React from 'react';
import { usePage } from '@inertiajs/react';
import { ChevronDownIcon, SearchIcon, XIcon } from 'lucide-react';

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { focusRing } from '@/lib/focus';
import { readQuery, visitWithQuery } from '@/lib/url-query';
import { cn } from '@/lib/utils';

// `UI.filter_bar` / `UI.chip_filter` (frames 04.1, 02.1, 07.1, 09.1). Filters live in the URL query, so the
// server filters and paginates; this component only reads and rewrites the query string.

export function FilterBar({
    search,
    right,
    className,
    children,
}: {
    search?: { param?: string; placeholder: string };
    right?: React.ReactNode;
    className?: string;
    children?: React.ReactNode;
}) {
    return (
        <div data-slot="filter-bar" className={cn('flex flex-wrap items-center gap-2', className)}>
            {search && <FilterSearch param={search.param ?? 'q'} placeholder={search.placeholder} />}
            {children}
            {right && <div className="ml-auto flex items-center gap-2">{right}</div>}
        </div>
    );
}

function FilterSearch({ param, placeholder }: { param: string; placeholder: string }) {
    const { url } = usePage();
    const applied = readQuery(url).get(param) ?? '';
    const [text, setText] = React.useState(applied);
    const [synced, setSynced] = React.useState(applied);

    // Back/Forward or a chip reset changes the URL under us: take the URL's value instead of re-applying ours.
    if (applied !== synced) {
        setSynced(applied);
        setText(applied);
    }

    React.useEffect(() => {
        if (text === applied) {
            return;
        }

        const timer = setTimeout(() => visitWithQuery(url, { [param]: text }, { replace: true }), 300);

        return () => clearTimeout(timer);
    }, [text, applied, url, param]);

    return (
        <div
            className={cn(
                'flex h-8.5 w-full items-center gap-2 rounded-lg border bg-card px-2.5 transition-colors focus-within:border-primary focus-within:inset-ring-1 focus-within:inset-ring-primary',
                text ? 'border-primary' : 'border-input',
                'sm:w-75',
            )}
        >
            <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
            <input
                type="search"
                aria-label={placeholder}
                placeholder={placeholder}
                value={text}
                onChange={(event) => setText(event.target.value)}
                className="h-full min-w-0 flex-1 bg-transparent text-sm font-medium outline-none placeholder:font-normal placeholder:text-faint-foreground [&::-webkit-search-cancel-button]:hidden"
            />
            {text && (
                <button
                    type="button"
                    aria-label="Hapus pencarian"
                    onClick={() => setText('')}
                    className={cn('rounded-xs text-muted-foreground hover:text-foreground', focusRing)}
                >
                    <XIcon className="size-3.5" />
                </button>
            )}
        </div>
    );
}

export type FilterOption = { value: string; label: string };

export function FilterChip({
    label,
    param,
    options,
    defaultValue = '',
    clearable = true,
}: {
    label: string;
    param: string;
    options: FilterOption[];
    defaultValue?: string;
    clearable?: boolean;
}) {
    const { url } = usePage();
    const value = readQuery(url).get(param) ?? defaultValue;
    const selected = options.find((option) => option.value === value) ?? options[0];
    const active = value !== defaultValue;
    const showClear = active && clearable;

    const apply = (next: string) => visitWithQuery(url, { [param]: next === defaultValue ? null : next });

    return (
        <div
            data-slot="filter-chip"
            data-active={active || undefined}
            className={cn(
                'flex h-8.5 items-center rounded-lg border text-label',
                active ? 'border-primary bg-primary-muted' : 'border-input bg-card',
            )}
        >
            <DropdownMenu>
                <DropdownMenuTrigger
                    className={cn(
                        'flex h-full items-center gap-1.5 rounded-lg pl-3',
                        showClear ? 'pr-1' : 'pr-2.5',
                        focusRing,
                    )}
                >
                    <span className="font-medium text-muted-foreground">{label}</span>
                    <span className={cn('font-semibold', active ? 'text-primary-strong' : 'text-foreground')}>
                        {selected?.label}
                    </span>
                    {!showClear && <ChevronDownIcon className="size-3.5 text-muted-foreground" />}
                </DropdownMenuTrigger>
                <DropdownMenuContent className="min-w-44">
                    <DropdownMenuRadioGroup value={value} onValueChange={(next: string) => apply(next)}>
                        {options.map((option) => (
                            <DropdownMenuRadioItem key={option.value} value={option.value}>
                                {option.label}
                            </DropdownMenuRadioItem>
                        ))}
                    </DropdownMenuRadioGroup>
                </DropdownMenuContent>
            </DropdownMenu>
            {showClear && (
                <button
                    type="button"
                    aria-label={`Hapus filter ${label}`}
                    onClick={() => apply(defaultValue)}
                    className={cn(
                        'mr-1.5 flex size-5 items-center justify-center rounded-xs text-primary-strong hover:bg-card',
                        focusRing,
                    )}
                >
                    <XIcon className="size-3.5" />
                </button>
            )}
        </div>
    );
}
