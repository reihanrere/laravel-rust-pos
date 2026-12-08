import { Link, router } from '@inertiajs/react';
import { ArrowRightIcon, PrinterIcon } from 'lucide-react';

import { MoneyText } from '@/components/money-text';
import { Note } from '@/components/note';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetBody,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { formatTime } from '@/hooks/use-clock';
import { formatRupiah } from '@/lib/money';
import { formatOrderNumber } from '@/lib/order-number';
import { orderStatusBadges, type OrderStatus } from '@/lib/order-status';

export interface OrderDetail {
    id: string;
    number: number;
    status: OrderStatus;
    total: number;
    created_at: string;
    order_items: { id: string; menu_name: string; unit_price: number; quantity: number; subtotal: number }[];
    payments: {
        status: 'pending' | 'succeeded' | 'failed';
        cash_received: number | null;
        change_amount: number | null;
        paid_at: string | null;
    }[];
}

const paymentStatusLabels = { pending: 'Menunggu', succeeded: 'Berhasil', failed: 'Gagal' };

const formatDate = (value: string) =>
    new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(
        new Date(value),
    );

const formatDateTime = (value: string) => `${formatDate(value)} · ${formatTime(new Date(value))}`;

// Frame 02.2 in p_riwayat.py.
export function OrderDetailSheet({
    order,
    outletCode,
    onClose,
}: {
    order: OrderDetail | null;
    outletCode: string;
    onClose: () => void;
}) {
    return (
        <Sheet open={order !== null} onOpenChange={(open) => !open && onClose()}>
            <SheetContent>{order && <Detail order={order} outletCode={outletCode} />}</SheetContent>
        </Sheet>
    );
}

function Detail({ order, outletCode }: { order: OrderDetail; outletCode: string }) {
    const payment = order.payments.find((each) => each.status === 'succeeded') ?? order.payments[0];
    const paid = order.status === 'paid';
    const receiptUrl = `/orders/${order.id}`;
    const print = () => router.visit(receiptUrl, { onSuccess: () => void setTimeout(() => window.print(), 100) });

    return (
        <>
            <SheetHeader>
                <SheetTitle>Order {formatOrderNumber(outletCode, order.number)}</SheetTitle>
                <SheetDescription>{formatDateTime(order.created_at)}</SheetDescription>
            </SheetHeader>
            <SheetBody>
                <div className="flex flex-wrap gap-2">
                    <Badge tone={orderStatusBadges[order.status].tone} dot>
                        {orderStatusBadges[order.status].label}
                    </Badge>
                    {payment && <Badge tone="muted">Tunai</Badge>}
                </div>

                <ul className="shrink-0 divide-y divide-border overflow-hidden rounded-lg border border-border">
                    {order.order_items.map((item) => (
                        <li key={item.id} className="flex items-center gap-3 px-3.5 py-3">
                            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                                <span className="text-sm font-semibold">{item.menu_name}</span>
                                <span className="font-mono text-xs text-muted-foreground">
                                    {item.quantity} × {formatRupiah(item.unit_price)} (harga saat checkout)
                                </span>
                            </div>
                            <MoneyText value={item.subtotal} prefix={false} className="font-medium" />
                        </li>
                    ))}
                </ul>

                <div className="flex items-center justify-between gap-3">
                    <span>Total</span>
                    <MoneyText value={order.total} className="text-lg font-bold" />
                </div>

                {payment && (
                    <>
                        <h3 className="text-micro font-bold tracking-group text-muted-foreground uppercase">
                            Pembayaran
                        </h3>
                        <dl className="flex flex-col gap-2 rounded-lg bg-background p-3.5 text-label">
                            <Row label="Metode" value="Tunai" />
                            <Row label="Status" value={paymentStatusLabels[payment.status]} />
                            {payment.cash_received !== null && (
                                <Row label="Uang diterima" value={formatRupiah(payment.cash_received)} />
                            )}
                            {payment.change_amount !== null && (
                                <Row label="Kembalian" value={formatRupiah(payment.change_amount)} />
                            )}
                            {payment.paid_at && <Row label="Dibayar" value={formatDateTime(payment.paid_at)} />}
                        </dl>
                    </>
                )}

                {paid && (
                    <Note>
                        Order lunas bersifat final. Kalau ada salah input, catat lewat order baru; pembatalan hanya
                        untuk order yang masih menunggu pembayaran.
                    </Note>
                )}
            </SheetBody>
            {paid && (
                <SheetFooter>
                    <Button variant="secondary" onClick={print}>
                        <PrinterIcon />
                        Cetak
                    </Button>
                    <Button nativeButton={false} render={<Link href={receiptUrl} />}>
                        <ArrowRightIcon />
                        Buka struk
                    </Button>
                </SheetFooter>
            )}
        </>
    );
}

function Row({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-mono font-medium">{value}</dd>
        </div>
    );
}
