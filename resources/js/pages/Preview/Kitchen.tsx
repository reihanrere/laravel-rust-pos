import { Head } from '@inertiajs/react';

import KitchenLayout from '@/layouts/kitchen-layout';
import { cn } from '@/lib/utils';

const columns = [
    { title: 'Antre', count: 4, dot: 'bg-primary' },
    { title: 'Dikerjakan', count: 3, dot: 'bg-warning' },
    { title: 'Siap diambil', count: 2, dot: 'bg-success' },
];

// Replica of the kitchen shell (frame 06.1): compare the dark top bar; the order board is feature work.
export default function Kitchen() {
    return (
        <>
            <Head title="Dapur" />
            <div className="grid flex-1 gap-3.5 md:min-h-0 md:grid-cols-3">
                {columns.map((column) => (
                    <section key={column.title} className="flex min-h-40 flex-col gap-3 rounded-xl bg-muted p-3.5">
                        <h2 className="flex items-center gap-2 text-ui font-bold">
                            <span aria-hidden className={cn('size-2 rounded-full', column.dot)} />
                            {column.title}
                            <span className="font-mono text-muted-foreground tabular-nums">{column.count}</span>
                        </h2>
                        <p className="flex flex-1 items-center justify-center text-label text-faint-foreground">
                            Kartu order (halaman fitur)
                        </p>
                    </section>
                ))}
            </div>
        </>
    );
}

Kitchen.layout = [KitchenLayout, { kitchenStats: { queued: 4, cooking: 3, ready: 2, averageReady: '9:40' } }];
