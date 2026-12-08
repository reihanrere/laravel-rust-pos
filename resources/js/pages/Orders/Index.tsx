import { Head, Link } from '@inertiajs/react';

import { DataTable, type DataTableColumn } from '@/components/data-table';
import { EmptyState } from '@/components/empty-state';
import { MoneyText } from '@/components/money-text';
import { PageHeader } from '@/components/page-header';
import { TablePagination } from '@/components/table-pagination';
import { Badge } from '@/components/ui/badge';
import { formatShortDate, formatTime } from '@/hooks/use-clock';
import { formatOrderNumber } from '@/lib/order-number';
import type { Paginator } from '@/types';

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

export default function Index({ outlet, orders }: Props) {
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
            {orders.data.length === 0 ? (
                <EmptyState title="Belum ada order" description="Order muncul di sini setelah checkout." />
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
