import { Head, Link } from '@inertiajs/react';

import { LoadMoreList } from '@/components/load-more-list';
import { PageHeader } from '@/components/page-header';
import type { Paginator } from '@/types';

interface Activity {
    id: number;
    actor: string;
    action: string;
    at: string;
}

// Served by `preview::activity::index` with `inertia::scroll`: 57 stand-in entries, 15 per page.
export default function LoadMore({ activities }: { activities: Paginator<Activity> }) {
    return (
        <div className="flex max-w-3xl flex-col gap-6">
            <Head title="Preview load more" />
            <PageHeader
                crumbs={[{ label: 'Preview', href: '/_preview' }, { label: 'Load more' }]}
                title="Aktivitas outlet"
                subtitle="Feed dengan tombol “Muat lebih banyak” (InfiniteScroll manual)."
            />
            <LoadMoreList data="activities">
                <ol className="overflow-hidden rounded-xl border border-border bg-card">
                    {activities.data.map((activity) => (
                        <li
                            key={activity.id}
                            className="flex items-center gap-4 border-t border-border px-4 py-3 first:border-t-0"
                        >
                            <span className="w-11 font-mono text-label text-muted-foreground tabular-nums">
                                {activity.at}
                            </span>
                            <span className="w-14 text-label font-semibold">{activity.actor}</span>
                            <span className="flex-1 text-sm">{activity.action}</span>
                            <span className="font-mono text-caption text-faint-foreground tabular-nums">
                                #{activity.id}
                            </span>
                        </li>
                    ))}
                </ol>
            </LoadMoreList>
            <Link href="/_preview" className="text-label text-muted-foreground underline">
                Kembali ke galeri
            </Link>
        </div>
    );
}
