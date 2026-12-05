import * as React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { focusRing } from '@/lib/focus';
import { formatThousands } from '@/lib/money';
import { visitWithQuery, withQuery } from '@/lib/url-query';
import { cn } from '@/lib/utils';
import type { Paginator, SimplePaginator } from '@/types';

type PaginatorMeta =
    | Pick<Paginator<unknown>, 'current_page' | 'last_page' | 'per_page' | 'from' | 'to' | 'total' | 'next_page_url'>
    | Pick<SimplePaginator<unknown>, 'current_page' | 'per_page' | 'from' | 'to' | 'next_page_url'>;

const control = 'flex h-8 items-center justify-center rounded-lg border border-input bg-card';

// `UI.pagination` (frames 04.1, 02.1): "Menampilkan 11–20 dari 1.200", a per-page picker, then
// ‹ Hal [2] dari 120 ›. The page input jumps straight to any page. Links are built from the current URL so
// filters, sort and per-page stay applied. A `simple_paginate` paginator has no total: the count and
// "dari N" are hidden and the next arrow follows `next_page_url`.
export function TablePagination({
    paginator,
    perPageOptions = [10, 25, 50],
    className,
}: {
    paginator: PaginatorMeta;
    perPageOptions?: number[];
    className?: string;
}) {
    const { url } = usePage();
    const current = paginator.current_page;
    const last = 'last_page' in paginator ? paginator.last_page : null;
    const total = 'total' in paginator ? paginator.total : null;
    const hasNext = last === null ? paginator.next_page_url !== null : current < last;
    const items = perPageOptions.map((size) => ({ value: String(size), label: `${size} / hal` }));

    return (
        <nav
            aria-label="Pagination"
            data-slot="table-pagination"
            className={cn('flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-1', className)}
        >
            <p className="flex items-center gap-3 text-label text-muted-foreground">
                <span className="max-sm:hidden">Menampilkan</span>
                <span className="font-mono font-semibold text-foreground tabular-nums">
                    {paginator.from ?? 0}–{paginator.to ?? 0}
                </span>
                {total !== null && (
                    <>
                        dari
                        <span className="font-mono font-semibold text-foreground tabular-nums">
                            {formatThousands(total)}
                        </span>
                    </>
                )}
            </p>
            <div className="flex items-center gap-1.5">
                <Select
                    items={items}
                    value={String(paginator.per_page)}
                    onValueChange={(size) => visitWithQuery(url, { per_page: size as string })}
                >
                    <SelectTrigger size="sm" aria-label="Baris per halaman" className="w-auto gap-1.5 font-mono">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {items.map((item) => (
                            <SelectItem key={item.value} value={item.value} className="font-mono">
                                {item.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <span className="w-2 max-sm:hidden" />
                <PageArrow href={current > 1 ? withQuery(url, { page: current - 1 }) : null} label="Halaman sebelumnya">
                    <ChevronLeftIcon className="size-4" />
                </PageArrow>
                <PageJump key={current} current={current} last={last} />
                <PageArrow href={hasNext ? withQuery(url, { page: current + 1 }) : null} label="Halaman berikutnya">
                    <ChevronRightIcon className="size-4" />
                </PageArrow>
            </div>
        </nav>
    );
}

// Enter or blur jumps; the number is clamped to 1..last. Escape puts the current page back.
function PageJump({ current, last }: { current: number; last: number | null }) {
    const { url } = usePage();
    const [draft, setDraft] = React.useState(String(current));
    const digits = String(last ?? current + 1).length;

    const commit = () => {
        const wanted = Number.parseInt(draft, 10);

        if (Number.isNaN(wanted)) {
            setDraft(String(current));
            return;
        }

        const page = Math.min(Math.max(wanted, 1), last ?? wanted);
        setDraft(String(page));
        visitWithQuery(url, { page });
    };

    return (
        <label className="flex items-center gap-1.5 px-1 text-label text-muted-foreground">
            Hal
            <input
                value={draft}
                inputMode="numeric"
                aria-label={last === null ? 'Halaman' : `Halaman, dari ${last}`}
                onChange={(event) => setDraft(event.target.value.replace(/\D/g, ''))}
                onFocus={(event) => event.target.select()}
                onBlur={commit}
                onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                        event.preventDefault();
                        commit();
                    } else if (event.key === 'Escape') {
                        setDraft(String(current));
                    }
                }}
                style={{ width: `calc(${Math.max(digits, 2)}ch + 1.25rem)` }}
                className="h-8 rounded-lg border border-input bg-card text-center font-mono text-label font-semibold text-foreground tabular-nums outline-none focus:border-primary focus:inset-ring-1 focus:inset-ring-primary"
            />
            {last !== null && (
                <>
                    dari
                    <span className="font-mono font-semibold text-foreground tabular-nums">
                        {formatThousands(last)}
                    </span>
                </>
            )}
        </label>
    );
}

function PageArrow({ href, label, children }: { href: string | null; label: string; children: React.ReactNode }) {
    if (href === null) {
        return (
            <span aria-disabled aria-label={label} className={cn(control, 'size-8 text-faint-foreground')}>
                {children}
            </span>
        );
    }

    return (
        <Link
            href={href}
            preserveScroll
            preserveState
            aria-label={label}
            className={cn(control, 'size-8 text-foreground hover:bg-muted', focusRing)}
        >
            {children}
        </Link>
    );
}
