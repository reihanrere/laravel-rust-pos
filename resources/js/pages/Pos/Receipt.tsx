import { Head, Link, usePage } from '@inertiajs/react';
import { CheckIcon, CopyIcon, LinkIcon, PlusIcon, PrinterIcon } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { MoneyText } from '@/components/money-text';
import { ReceiptPaper } from '@/components/receipt-paper';
import { Kbd } from '@/components/ui/kbd';
import { useEffect, useRef } from 'react';
import { formatOrderNumber } from '@/lib/order-number';

interface Props {
    order: {
        id: string;
        outlet_id: string;
        total: number;
        status: 'pending' | 'paid' | 'cancelled';
        number: number;
        outlet: { name: string; code: string };
        order_items: { id: string; menu_name: string; unit_price: number; quantity: number; subtotal: number }[];
        payments: {
            status: 'pending' | 'succeeded' | 'failed';
            cash_received: number | null;
            change_amount: number | null;
            paid_at: string | null;
        }[];
    };
}

export default function Receipt({ order }: Props) {
    const { url } = usePage();
    const orderNewButton = useRef<HTMLButtonElement>(null);
    const payment = order.payments.find((p) => p.status === 'succeeded');

    async function copyLink() {
        try {
            await navigator.clipboard.writeText(window.location.origin + url);
            toast.success('Tautan struk disalin');
        } catch {
            toast.error('Gagal menyalin tautan');
        }
    }

    useEffect(() => {
        function openNewOrder(event: KeyboardEvent) {
            if (event.key === 'F9') {
                event.preventDefault();
                // A disabled button ignores click(), so F9 does nothing while the cart is empty...
                orderNewButton.current?.click();
            }
        }

        window.addEventListener('keydown', openNewOrder);

        return () => window.removeEventListener('keydown', openNewOrder);
    }, []);

    return (
        <>
            <Head title="Struk" />
            <div className="flex min-h-0 flex-1 items-center-safe justify-center gap-18 overflow-y-auto p-10 max-md:flex-col print:block print:overflow-visible print:p-0">
                <div className="flex w-110 flex-col gap-5 print:hidden">
                    <span
                        aria-hidden
                        className="flex size-12 items-center justify-center rounded-full bg-success text-card"
                    >
                        <CheckIcon className="size-6" strokeWidth={2.4} />
                    </span>
                    <h1 className="text-display font-bold">Pembayaran berhasil</h1>
                    <p className="text-ui leading-[1.55] text-subtle-foreground">
                        Order {formatOrderNumber(order.outlet.code, order.number)} tersimpan bersama detail dan
                        pembayarannya. Struk ini punya alamat tetap: reload atau buka ulang tetap menampilkan struk yang
                        sama.
                    </p>
                    <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-subtle-foreground">Total</span>
                            <MoneyText value={order.total} className="font-medium" />
                        </div>
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-subtle-foreground">Tunai diterima</span>
                            <MoneyText value={payment?.cash_received ?? 0} className="font-medium" />
                        </div>
                        <hr className="border-border" />
                        <div className="flex items-center justify-between text-sm">
                            <span className="font-medium">Kembalian</span>
                            <MoneyText value={payment?.change_amount ?? 0} className="font-bold text-lg text-success" />
                        </div>
                    </div>
                    <div className="flex h-10 items-center gap-2 rounded-lg bg-muted pr-1.5 pl-3">
                        <LinkIcon aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
                        <span className="min-w-0 flex-1 truncate font-mono text-label font-medium text-subtle-foreground">
                            {url}
                        </span>
                        <Button type="button" variant="ghost" size="sm" onClick={copyLink}>
                            <CopyIcon />
                            Salin
                        </Button>
                    </div>
                    <div className="flex gap-2.5">
                        <Button
                            ref={orderNewButton}
                            size="lg"
                            className="flex-1"
                            nativeButton={false}
                            render={<Link href={`/outlets/${order.outlet_id}/menu-items`} />}
                        >
                            <PlusIcon />
                            Order baru
                            <Kbd inverse>N</Kbd>
                        </Button>
                        <Button type="button" size="lg" variant="secondary" onClick={() => window.print()}>
                            <PrinterIcon />
                            Cetak struk
                        </Button>
                    </div>
                </div>
                <ReceiptPaper
                    code={order.outlet.code}
                    number={order.number}
                    outletName={order.outlet.name}
                    paidAt={payment?.paid_at ?? null}
                    items={order.order_items}
                    total={order.total}
                    cashReceived={payment?.cash_received ?? 0}
                    changeAmount={payment?.change_amount ?? 0}
                />
            </div>
        </>
    );
}
