import { useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import { ChevronRightIcon, RefreshCwIcon, XIcon } from 'lucide-react';

import { DataTable, type DataTableColumn } from '@/components/data-table';
import { EmptyState } from '@/components/empty-state';
import { MoneyText } from '@/components/money-text';
import { PageHeader } from '@/components/page-header';
import { TablePagination } from '@/components/table-pagination';
import { Badge } from '@/components/ui/badge';
import { formatShortDate, formatTime } from '@/hooks/use-clock';
import { formatOrderNumber } from '@/lib/order-number';
import type { Paginator } from '@/types';
import { OrderDetailSheet, type OrderDetail } from '@/components/order-detail-sheet';
import { orderStatusBadges } from '@/lib/order-status';
import { focusRing } from '@/lib/focus';
import { readQuery, visitWithQuery } from '@/lib/url-query';
import { FilterBar, FilterChip } from '@/components/filter-bar';
import { Button } from '@/components/ui/button';
import { formatRupiah } from '@/lib/money';
import { cn } from '@/lib/utils';

interface StatusStat {
    count: number;
    total: number;
}

interface Props {
    outlet: { name: string; code: string };
    orders: Paginator<OrderDetail>;
    stats: {
        paid: StatusStat;
        pending: StatusStat;
        cancelled: StatusStat;
        average_paid: number;
    };
}

const statusOptions = [
    { value: '', label: 'Semua' },
    { value: 'paid', label: 'Lunas' },
    { value: 'pending', label: 'Menunggu' },
    { value: 'cancelled', label: 'Dibatalkan' },
];

export default function Index({ outlet, orders, stats }: Props) {
    const { url } = usePage();
    const [selected, setSelected] = useState<OrderDetail | null>(null);
    const query = readQuery(url);
    const date = query.get('date') ?? '';
    const filtered = ['q', 'date', 'status'].some((param) => query.has(param));
    const resetFilters = () => visitWithQuery(url, { q: null, date: null, status: null });
    const cards = [
        statusCard('Lunas', 'bg-success', stats.paid),
        statusCard('Menunggu', 'bg-warning', stats.pending),
        statusCard('Dibatalkan', 'bg-muted-foreground', stats.cancelled),
        {
            label: 'Rata-rata order lunas',
            color: 'bg-foreground',
            value: formatRupiah(stats.average_paid),
            sub: date ? 'tanggal terpilih' : 'semua waktu',
            mono: false,
        },
    ];
    const columns: DataTableColumn<OrderDetail>[] = [
        {
            key: 'number',
            header: 'No. order',
            width: 130,
            cell: (order) => (
                <button
                    type="button"
                    onClick={() => setSelected(order)}
                    className={cn('rounded-xs font-mono font-semibold hover:underline', focusRing)}
                >
                    {formatOrderNumber(outlet.code, order.number)}
                </button>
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
            cell: (order) => (
                <Badge tone={orderStatusBadges[order.status].tone} dot>
                    {orderStatusBadges[order.status].label}
                </Badge>
            ),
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
            <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-border bg-card lg:grid-cols-4 lg:divide-x lg:divide-border">
                {cards.map((stat) => (
                    <div key={stat.label} className="flex flex-col gap-0.5 px-4.5 py-3.5">
                        <div className="flex items-center gap-1.5">
                            <span className={cn('size-1.75 rounded-full', stat.color)} />
                            <span className="text-label font-medium text-muted-foreground">{stat.label}</span>
                        </div>
                        <div className="flex items-end gap-2">
                            <span className="font-mono text-[22px] font-bold tabular-nums">{stat.value}</span>
                            <span
                                className={cn('text-label text-muted-foreground font-medium', stat.mono && 'font-mono')}
                            >
                                {stat.sub}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
            <FilterBar
                search={{ placeholder: 'Cari no. order' }}
                right={
                    <Button variant="ghost" size="sm" onClick={resetFilters}>
                        <RefreshCwIcon />
                        Reset filter
                    </Button>
                }
            >
                <div
                    className={cn(
                        'flex h-8.5 items-center gap-1.5 rounded-lg border px-3 text-label',
                        date ? 'border-primary bg-primary-muted' : 'border-input bg-card',
                    )}
                >
                    <label htmlFor="order-date" className="font-medium text-muted-foreground">
                        Tanggal
                    </label>
                    <input
                        id="order-date"
                        type="date"
                        value={date}
                        onChange={(event) => visitWithQuery(url, { date: event.target.value })}
                        className={cn(
                            'rounded-xs bg-transparent font-semibold',
                            date && 'text-primary-strong',
                            focusRing,
                        )}
                    />
                    {date && (
                        <button
                            type="button"
                            aria-label="Hapus filter Tanggal"
                            onClick={() => visitWithQuery(url, { date: null })}
                            className={cn('rounded-xs text-primary-strong', focusRing)}
                        >
                            <XIcon className="size-3.5" />
                        </button>
                    )}
                </div>
                <FilterChip label="Status" param="status" options={statusOptions} />
            </FilterBar>
            {orders.data.length === 0 ? (
                <EmptyState
                    title={filtered ? 'Tidak ada order yang cocok' : 'Belum ada order'}
                    description={
                        filtered ? 'Coba ubah nomor, tanggal, atau status.' : 'Order muncul di sini setelah checkout.'
                    }
                    action={
                        filtered && (
                            <Button variant="secondary" size="sm" onClick={resetFilters}>
                                Reset filter
                            </Button>
                        )
                    }
                />
            ) : (
                <>
                    <DataTable
                        columns={columns}
                        rows={orders.data}
                        getRowId={(order) => order.id}
                        rowActions={(order) => (
                            <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`Detail order ${formatOrderNumber(outlet.code, order.number)}`}
                                onClick={() => setSelected(order)}
                            >
                                <ChevronRightIcon />
                            </Button>
                        )}
                    />
                    <TablePagination paginator={orders} perPageOptions={[10]} />
                </>
            )}
            <OrderDetailSheet order={selected} outletCode={outlet.code} onClose={() => setSelected(null)} />
        </>
    );
}

function statusCard(label: string, color: string, { count, total }: StatusStat) {
    return { label, color, value: String(count), sub: formatRupiah(total), mono: true };
}

function summarizeItems([first, ...rest]: OrderDetail['order_items']): string {
    if (!first) {
        return '-';
    }

    return rest.length > 0 ? `${first.menu_name} +${rest.length}` : first.menu_name;
}

Index.layout = { active: 'orders' };
