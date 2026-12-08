import type { CSSProperties, ReactNode } from 'react';

import { formatThousands } from '@/lib/money';
import { cn } from '@/lib/utils';
import { formatOrderNumber } from '@/lib/order-number';

export interface ReceiptPaperItem {
    id: string;
    menu_name: string;
    unit_price: number;
    quantity: number;
    subtotal: number;
}

interface ReceiptPaperProps {
    code: string;
    number: number;
    outletName: string;
    paidAt: string | null;
    items: ReceiptPaperItem[];
    total: number;
    cashReceived: number;
    changeAmount: number;
    className?: string;
}

// The printed receipt (`receipt()` in p_kasir.py, frames 01.7 and 02.2).
export function ReceiptPaper({
    code,
    number,
    outletName,
    paidAt,
    items,
    total,
    cashReceived,
    changeAmount,
    className,
}: ReceiptPaperProps) {
    return (
        <div
            className={cn(
                'w-80 shrink-0 font-mono drop-shadow-[0_12px_32px_color-mix(in_srgb,var(--shadow-color)_12%,transparent)] print:mx-auto print:drop-shadow-none',
                className,
            )}
        >
            <div className="flex flex-col gap-2 bg-card px-5.5 pt-6 pb-4.5 text-xs">
                <div className="flex flex-col items-center gap-2 text-center">
                    <span className="text-sm font-bold">RESTAURANT POS</span>
                    <span className="font-medium">{outletName}</span>
                </div>

                <Divider />
                {paidAt && <Row label="Tanggal" value={formatReceiptDate(paidAt)} muted />}

                <Divider />
                {items.map((item) => (
                    <div key={item.id} className="flex flex-col gap-2">
                        <span className="font-semibold">{item.menu_name}</span>
                        <div className="flex items-center justify-between gap-2">
                            <span className="pl-2 text-subtle-foreground">
                                {item.quantity} x {formatThousands(item.unit_price)}
                            </span>
                            <span className="font-medium">{formatThousands(item.subtotal)}</span>
                        </div>
                    </div>
                ))}

                <Divider />
                <div className="flex items-center justify-between gap-2 text-sm font-bold">
                    <span>TOTAL</span>
                    <span>{formatThousands(total)}</span>
                </div>
                <Row label="Tunai" value={formatThousands(cashReceived)} />
                <Row label="Kembalian" value={formatThousands(changeAmount)} />

                <Divider />
                <div className="flex flex-col items-center gap-2 text-center">
                    <span className="font-bold">LUNAS · TUNAI</span>
                    <span className="text-caption text-muted-foreground">Terima kasih, sampai jumpa lagi</span>
                    <span className="text-micro text-faint-foreground">{formatOrderNumber(code, number)}</span>
                </div>
            </div>
            <div aria-hidden className="h-1.5 bg-card print:hidden" style={tearEdge} />
        </div>
    );
}

function Row({ label, value, muted = false }: { label: string; value: ReactNode; muted?: boolean }) {
    return (
        <div className="flex items-center justify-between gap-2">
            <span className={cn(muted && 'text-muted-foreground')}>{label}</span>
            <span className="font-medium">{value}</span>
        </div>
    );
}

function Divider() {
    return <hr className="border-t border-dashed border-input" />;
}

// Downward triangles cut the bottom edge like torn paper; a mask keeps the paper's own colour in any theme.
const tearEdge: CSSProperties = {
    maskImage:
        "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0h10L5 6z'/%3E%3C/svg%3E\")",
    maskSize: '10px 6px',
    maskRepeat: 'repeat-x',
};

const pad = (value: number) => String(value).padStart(2, '0');

// "06/12/2026 12:41", as printed in the design.
function formatReceiptDate(value: string): string {
    const date = new Date(value);

    return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
