import type { ReactNode } from 'react';
import { Head } from '@inertiajs/react';
import { Lock, TriangleAlert } from 'lucide-react';

import { Field } from '@/components/field';
import { MoneyInput } from '@/components/money-input';
import { MoneyText } from '@/components/money-text';
import { Note } from '@/components/note';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

// Replica of frame 03.5 (close shift) in the cashier's back-office: open with `?persona=cashier`.
export default function ShiftClose() {
    return (
        <>
            <Head title="Tutup shift #12" />
            <PageHeader
                crumbs={[{ label: 'Shift' }, { label: '#12' }]}
                title="Tutup shift #12"
                subtitle="Rani Pratiwi · dibuka 08:02 · berjalan 9 j 12 m"
                actions={
                    <Badge tone="ok" dot>
                        Shift berjalan
                    </Badge>
                }
            />
            <div className="grid items-start gap-5 lg:grid-cols-2">
                <Card className="gap-0 px-5">
                    <CardHeading>Rekap sistem</CardHeading>
                    <div className="flex flex-col gap-3 pt-3.5 pb-4">
                        <Line label="Kas awal" value={<MoneyText value={500000} prefix={false} />} />
                        <Line
                            label="Penjualan tunai · 98 order"
                            value={<MoneyText value={3420000} prefix={false} sign />}
                        />
                        <Line label="Pembatalan" value={<span className="font-mono tabular-nums">0</span>} />
                    </div>
                    <div className="flex items-center justify-between border-t-2 border-border pt-4 pb-4">
                        <span className="text-sm font-medium">Kas seharusnya di laci</span>
                        <MoneyText value={3920000} className="text-lg font-bold" />
                    </div>
                    <div className="flex flex-col gap-2.5 rounded-lg bg-muted px-3 py-3 text-label text-subtle-foreground">
                        <div className="flex justify-between">
                            <span>QRIS · 21 order (tidak masuk laci)</span>
                            <MoneyText value={865000} className="text-muted-foreground" />
                        </div>
                        <div className="flex justify-between">
                            <span>Order menunggu bayar</span>
                            <span className="font-mono font-medium text-primary tabular-nums">2</span>
                        </div>
                    </div>
                    <Note tone="warn" icon={<TriangleAlert />} className="mt-3">
                        Ada 2 order menunggu pembayaran. Selesaikan atau batalkan dulu supaya rekap final.
                    </Note>
                </Card>

                <Card className="gap-4 px-5">
                    <CardHeading>Hitung kas fisik</CardHeading>
                    <Field label="Uang di laci sekarang">
                        <MoneyInput name="counted_cash" size="lg" defaultValue={3905000} />
                    </Field>
                    <div className="flex items-center justify-between rounded-lg bg-warning-muted px-4 py-3.5 text-warning">
                        <div className="flex flex-col gap-0.5">
                            <span className="text-sm font-bold">Selisih kas</span>
                            <span className="font-mono text-caption">fisik − seharusnya</span>
                        </div>
                        <MoneyText value={-15000} className="text-money font-bold" />
                    </div>
                    <Field
                        label="Catatan selisih"
                        required
                        help="Wajib diisi bila ada selisih. Tersimpan bersama shift."
                    >
                        <Textarea defaultValue="Kembalian kelebihan ke satu pelanggan sekitar 13:10." />
                    </Field>
                    <Label className="flex items-center gap-2 text-sm font-normal text-subtle-foreground">
                        <Checkbox defaultChecked />
                        Saya sudah menghitung ulang uang di laci
                    </Label>
                    <div className="flex gap-2.5">
                        <Button variant="secondary" size="lg">
                            Batal
                        </Button>
                        <Button variant="dark" size="lg" className="flex-1">
                            <Lock />
                            Tutup shift
                        </Button>
                    </div>
                </Card>
            </div>
        </>
    );
}

ShiftClose.layout = { active: 'shifts' };

function CardHeading({ children }: { children: ReactNode }) {
    return <h2 className="text-caption font-bold tracking-caps text-subtle-foreground uppercase">{children}</h2>;
}

function Line({ label, value }: { label: string; value: ReactNode }) {
    return (
        <div className="flex items-center justify-between text-sm">
            <span className="text-subtle-foreground">{label}</span>
            <span className="font-medium">{value}</span>
        </div>
    );
}
