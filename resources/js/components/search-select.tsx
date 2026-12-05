import * as React from 'react';

import {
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
} from '@/components/ui/combobox';
import { cn } from '@/lib/utils';

export interface SelectOption {
    value: string;
    label: string;
    description?: string;
}

export type LoadOptions = (query: string, signal: AbortSignal) => Promise<SelectOption[]>;

// A `loadOptions` for a JSON route that answers `?q=` with `SelectOption[]`, e.g. `optionsFrom('/lookups/ingredients')`.
// The request carries the session cookie, so the route may sit behind the web group's auth.
export function optionsFrom(url: string): LoadOptions {
    return async (query, signal) => {
        const target = new URL(url, window.location.origin);
        target.searchParams.set('q', query);

        const response = await fetch(target, { headers: { Accept: 'application/json' }, signal });

        if (!response.ok) {
            throw new Error(`Options request failed with ${response.status}`);
        }

        return (await response.json()) as SelectOption[];
    };
}

interface CommonProps {
    /** A fixed list, filtered in the browser. */
    options?: SelectOption[];
    /** Fetches matches for what the user types (debounced, older requests aborted). Wins over `options`. */
    loadOptions?: LoadOptions;
    /** Submitted as one hidden input per selected value, so `<Form>` and plain forms both work. */
    name?: string;
    placeholder?: string;
    emptyText?: string;
    disabled?: boolean;
    required?: boolean;
    id?: string;
    className?: string;
    'aria-invalid'?: boolean;
    'aria-describedby'?: string;
}

interface SingleProps extends CommonProps {
    multiple?: false;
    value?: SelectOption | null;
    defaultValue?: SelectOption | null;
    onValueChange?: (value: SelectOption | null) => void;
}

interface MultipleProps extends CommonProps {
    multiple: true;
    value?: SelectOption[];
    defaultValue?: SelectOption[];
    onValueChange?: (value: SelectOption[]) => void;
}

const sameOption = (item: SelectOption, value: SelectOption) => item.value === value.value;

// A searchable select over static or server-side options, single or multiple (chips). Values are whole
// `{ value, label }` options rather than bare ids, so an edit form shows its saved selection before any fetch.
export function SearchSelect(props: SingleProps | MultipleProps) {
    const {
        options = [],
        loadOptions,
        name,
        placeholder = 'Cari…',
        emptyText = 'Tidak ada hasil',
        disabled,
        required,
        id,
        className,
        'aria-invalid': invalid,
        'aria-describedby': describedBy,
    } = props;
    const fieldRef = React.useRef<HTMLDivElement>(null);
    const { open, setOpen, setQuery, results, status } = useRemoteOptions(loadOptions);
    const items = loadOptions ? results : options;

    const input = (
        <ComboboxInput id={id} placeholder={placeholder} aria-invalid={invalid} aria-describedby={describedBy} />
    );

    const root = {
        items,
        name,
        disabled,
        required,
        open,
        onOpenChange: setOpen,
        isItemEqualToValue: sameOption,
        // The server already filtered by the query; don't filter its answer again.
        ...(loadOptions ? { filter: null, onInputValueChange: setQuery } : {}),
    };

    const popup = (
        <ComboboxContent anchor={fieldRef}>
            <ComboboxStatus>
                {status === 'loading' && items.length === 0 ? 'Memuat…' : null}
                {status === 'error' ? 'Gagal memuat pilihan. Coba ketik lagi.' : null}
            </ComboboxStatus>
            <ComboboxEmpty>{status === 'idle' ? emptyText : null}</ComboboxEmpty>
            <ComboboxList className={cn(status === 'loading' && 'opacity-60')}>
                {(item: SelectOption) => (
                    <ComboboxItem key={item.value} value={item}>
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        {item.description && (
                            <span className="shrink-0 text-label font-normal text-muted-foreground">
                                {item.description}
                            </span>
                        )}
                    </ComboboxItem>
                )}
            </ComboboxList>
        </ComboboxContent>
    );

    if (props.multiple) {
        return (
            <Combobox
                {...root}
                multiple
                value={props.value}
                defaultValue={props.defaultValue}
                onValueChange={(value) => props.onValueChange?.(value)}
            >
                <ComboboxField ref={fieldRef} className={className}>
                    <ComboboxChips>
                        <ComboboxValue>
                            {(selected: SelectOption[]) =>
                                selected.map((option) => (
                                    <ComboboxChip key={option.value} aria-label={option.label}>
                                        {option.label}
                                    </ComboboxChip>
                                ))
                            }
                        </ComboboxValue>
                        {input}
                    </ComboboxChips>
                    <ComboboxTrigger />
                </ComboboxField>
                {popup}
            </Combobox>
        );
    }

    return (
        <Combobox
            {...root}
            value={props.value}
            defaultValue={props.defaultValue}
            onValueChange={(value) => props.onValueChange?.(value)}
        >
            <ComboboxField ref={fieldRef} className={className}>
                {input}
                <ComboboxClear />
                <ComboboxTrigger />
            </ComboboxField>
            {popup}
        </Combobox>
    );
}

type Status = 'idle' | 'loading' | 'error';

// Fetches while the popup is open: once on open (empty query lists the first matches), then 250ms after the
// user stops typing. Only typing changes the query; the input filling in a picked label does not.
function useRemoteOptions(loadOptions: LoadOptions | undefined) {
    const [open, setOpenState] = React.useState(false);
    const [query, setQueryState] = React.useState('');
    const [results, setResults] = React.useState<SelectOption[]>([]);
    const [status, setStatus] = React.useState<Status>('idle');
    // Callers may pass `optionsFrom(url)` inline; a fresh function each render must not refetch.
    const loadRef = React.useRef(loadOptions);
    const remote = loadOptions !== undefined;

    React.useLayoutEffect(() => {
        loadRef.current = loadOptions;
    });

    React.useEffect(() => {
        const load = loadRef.current;

        if (!remote || !load || !open) {
            return;
        }

        const controller = new AbortController();
        const timer = setTimeout(() => {
            setStatus('loading');
            load(query, controller.signal)
                .then((options) => {
                    setResults(options);
                    setStatus('idle');
                })
                .catch((error: unknown) => {
                    if (!controller.signal.aborted) {
                        console.error(error);
                        setStatus('error');
                    }
                });
        }, 250);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [remote, open, query]);

    const setOpen = (next: boolean) => {
        setOpenState(next);

        if (next) {
            setQueryState('');
        }
    };

    const setQuery = (value: string, details: { reason: string }) => {
        if (details.reason === 'input-change' || details.reason === 'input-clear') {
            setQueryState(value);
        }
    };

    return { open, setOpen, setQuery, results, status };
}
