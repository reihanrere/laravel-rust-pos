import type { ReactNode } from 'react';
import { InfiniteScroll } from '@inertiajs/react';
import { Loader2Icon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// For feeds (activity log, cashier history, stock movements), not back-office tables: those keep
// `TablePagination` for bulk select, sort, totals and shareable `?page=` URLs.
// The server sends the prop through `inertia::scroll_with(.. cursor_paginate ..)`; `data` names that prop.
// Manual by default: a "Muat lebih banyak" button is predictable on a tablet and keeps the page footer
// reachable. Opened at `?page=N` (a shared link), "Muat yang lebih baru" on top loads the pages before it.
export function LoadMoreList({
    data,
    children,
    manual = true,
    endText = 'Semua data sudah ditampilkan',
    className,
}: {
    data: string;
    children: ReactNode;
    manual?: boolean;
    endText?: string;
    className?: string;
}) {
    return (
        <InfiniteScroll
            data={data}
            manual={manual}
            className={cn('flex flex-col', className)}
            loading={() => (manual ? null : <Spinner />)}
            previous={({ loading, fetch, hasMore }) =>
                hasMore && manual ? (
                    <div className="flex justify-center pb-3">
                        <Button variant="ghost" size="sm" onClick={fetch} disabled={loading}>
                            {loading && <Loader2Icon className="animate-spin" />}
                            Muat yang lebih baru
                        </Button>
                    </div>
                ) : null
            }
            next={({ loading, fetch, hasMore }) =>
                hasMore ? (
                    manual && (
                        <div className="flex justify-center pt-3">
                            <Button variant="secondary" onClick={fetch} disabled={loading}>
                                {loading && <Loader2Icon className="animate-spin" />}
                                {loading ? 'Memuat…' : 'Muat lebih banyak'}
                            </Button>
                        </div>
                    )
                ) : (
                    <p className="pt-3 text-center text-label text-muted-foreground">{endText}</p>
                )
            }
        >
            {children}
        </InfiniteScroll>
    );
}

function Spinner() {
    return (
        <div className="flex justify-center py-3 text-muted-foreground">
            <Loader2Icon className="size-4 animate-spin" />
        </div>
    );
}
