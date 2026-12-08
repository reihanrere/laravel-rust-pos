import { Head, Link, usePage } from '@inertiajs/react';

import { DataTable, type DataTableColumn } from '@/components/data-table';
import { EmptyState } from '@/components/empty-state';
import { MoneyText } from '@/components/money-text';
import { PageHeader } from '@/components/page-header';
import { TablePagination } from '@/components/table-pagination';
import { Badge } from '@/components/ui/badge';
import { formatShortDate, formatTime } from '@/hooks/use-clock';
import { formatOrderNumber } from '@/lib/order-number';
import type { Paginator } from '@/types';
import { readQuery, visitWithQuery } from '@/lib/url-query';
import { FilterBar, FilterChip } from '@/components/filter-bar';
import { Button } from '@/components/ui/button';

interface OrderRow {
    id: string;
    number: number;
    status: 'pending' | 'paid' | 'cancelled';
    total: number;
    created_at: string;
    order_items: { menu_name: string }[];
}

interface Props {
    outlet: { name: string; code: string };
    orders: Paginator<OrderRow>;
}

const statusBadges = {
    paid: { label: 'Lunas', tone: 'ok' },
    pending: { label: 'Menunggu', tone: 'warn' },
    cancelled: { label: 'Dibatalkan', tone: 'muted' },
} as const;

const statusOptions = [
    { value: '', label: 'Semua' },
    { value: 'paid', label: 'Lunas' },
    { value: 'pending', label: 'Menunggu' },
    { value: 'cancelled', label: 'Dibatalkan' },
];

export default function Index({ outlet, orders }: Props) {
    const { url } = usePage();
    const filtered = readQuery(url).has('status');
    const columns: DataTableColumn<OrderRow>[] = [
        {
            key: 'number',
            header: 'No. order',
            width: 130,
            cell: (order) => (
                <Link href={`/orders/${order.id}`} className="font-mono font-semibold hover:underline">
                    {formatOrderNumber(outlet.code, order.number)}
                </Link>
            ),
        },
        {
            key: 'created_at',
            header: 'Waktu',
            width: 160,
            cell: (order) => {
                const date = new Date(order.created_at);

                return `${formatShortDate(date)} · ${formatTime(date)}`;
            },
        },
        { key: 'items', header: 'Item', hideBelow: 'md', cell: (order) => summarizeItems(order.order_items) },
        {
            key: 'status',
            header: 'Status',
            width: 120,
            cell: (order) => <Badge tone={statusBadges[order.status].tone}>{statusBadges[order.status].label}</Badge>,
        },
        {
            key: 'total',
            header: 'Total',
            align: 'right',
            width: 120,
            cell: (order) => <MoneyText value={order.total} prefix={false} />,
        },
    ];

    return (
        <>
            <Head title="Riwayat transaksi" />
            <PageHeader
                title="Riwayat transaksi"
                subtitle={`Semua order ${outlet.name}. Order lunas tidak bisa diubah; struk selalu bisa dibuka ulang.`}
            />
            <FilterBar>
                <FilterChip label="Status" param="status" options={statusOptions} />
            </FilterBar>
            {orders.data.length === 0 ? (
                <EmptyState
                    title={filtered ? 'Tidak ada order yang cocok' : 'Belum ada order'}
                    description={filtered ? 'Coba ganti filter status.' : 'Order muncul di sini setelah checkout.'}
                    action={
                        filtered && (
                            <Button variant="secondary" size="sm" onClick={() => visitWithQuery(url, { status: null })}>
                                Reset filter
                            </Button>
                        )
                    }
                />
            ) : (
                <>
                    <DataTable columns={columns} rows={orders.data} getRowId={(order) => order.id} />
                    <TablePagination paginator={orders} perPageOptions={[10]} />
                </>
            )}
        </>
    );
}

function summarizeItems([first, ...rest]: OrderRow['order_items']): string {
    if (!first) {
        return '-';
    }

    return rest.length > 0 ? `${first.menu_name} +${rest.length}` : first.menu_name;
}

Index.layout = { active: 'orders' };
