import { Head, useForm } from '@inertiajs/react';
import { TriangleAlert } from 'lucide-react';

import { Field } from '@/components/field';
import { Note } from '@/components/note';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { type ChangeEvent, type FormEvent, useRef } from 'react';

export default function Login() {
    const form = useForm<{ email: string; password: string; remember: boolean }>({
        email: '',
        password: '',
        remember: false,
    });
    const failed = Boolean(form.errors.email);
    const passwordInput = useRef<HTMLInputElement>(null);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post('/login', {
            onError: () => {
                form.reset('password');
                passwordInput.current?.focus();
            },
        });
    }

    function handleOnChange(event: ChangeEvent<HTMLInputElement>) {
        form.setData(event.target.name as 'email' | 'password', event.target.value);
    }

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
            <form className="flex flex-col gap-4.5" onSubmit={submit}>
                <Field label="Email">
                    <Input
                        type="email"
                        name="email"
                        value={form.data.email}
                        onChange={handleOnChange}
                        placeholder="rani@warungexample.id"
                        autoComplete="username"
                    />
                </Field>
                <Field label="Kata sandi">
                    <Input
                        ref={passwordInput}
                        type="password"
                        name="password"
                        value={form.data.password}
                        onChange={handleOnChange}
                        placeholder="kata-sandi"
                        autoComplete="current-password"
                    />
                </Field>
                <div className="flex items-center justify-between">
                    <Label className="flex items-center gap-2 text-sm font-normal text-subtle-foreground">
                        <Checkbox
                            checked={form.data.remember}
                            onCheckedChange={(checked) => form.setData('remember', checked)}
                        />
                        Ingat saya di perangkat ini
                    </Label>
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={form.processing}>
                    Masuk
                </Button>
            </form>
            <p className="text-center text-label text-muted-foreground">
                Akses tiap akun dibatasi per outlet dan peran (owner, kasir, dapur).
            </p>
        </>
    );
}
