import { Head, usePage } from '@inertiajs/react';
import { TriangleAlert } from 'lucide-react';

import { Field } from '@/components/field';
import { Note } from '@/components/note';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';
import { focusRing } from '@/lib/focus';
import { readQuery } from '@/lib/url-query';
import { cn } from '@/lib/utils';

// Replica of frames 03.1 and 03.2 (`?error=1`).
export default function Login() {
    const failed = readQuery(usePage().url).get('error') === '1';

    return (
        <>
            <Head title="Masuk" />
            <div className="flex flex-col gap-1.5">
                <h1 className="text-display font-bold">Masuk</h1>
                <p className="text-ui text-muted-foreground">Pakai email yang didaftarkan pemilik outlet.</p>
            </div>
            {failed && (
                <Note tone="bad" icon={<TriangleAlert />}>
                    Email atau kata sandi salah. Periksa lagi, atau minta pemilik mengatur ulang kata sandi.
                </Note>
            )}
            <Field label="Email">
                <Input type="email" defaultValue="rani@warungdago.id" autoComplete="username" />
            </Field>
            <Field label="Kata sandi">
                <Input type="password" defaultValue="kata-sandi" autoComplete="current-password" autoFocus={failed} />
            </Field>
            <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2 text-sm font-normal text-subtle-foreground">
                    <Checkbox defaultChecked />
                    Ingat saya di perangkat ini
                </Label>
                <a href="#" className={cn('rounded-xs text-sm font-semibold text-primary-strong', focusRing)}>
                    Lupa kata sandi?
                </a>
            </div>
            <Button size="lg" className="w-full">
                Masuk
            </Button>
            <p className="text-center text-label text-muted-foreground">
                Akses tiap akun dibatasi per outlet dan peran (owner, kasir, dapur).
            </p>
        </>
    );
}

Login.layout = AuthLayout;
