import '../css/app.css';
import { createInertiaApp, router } from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import KasirLayout from '@/layouts/kasir-layout';
import KitchenLayout from '@/layouts/kitchen-layout';
import { showFlashToast } from '@/lib/flash-toast';

// One place decides each page's persistent layout from its name. A page can still set `Page.layout` to
// use another layout, or `Page.layout = { active: 'Menu' }` to pass props to the one chosen here.
function layoutFor(name: string) {
    if (name === 'Error') {
        return null;
    }

    if (name.startsWith('Kasir/')) {
        return KasirLayout;
    }

    if (name.startsWith('Dapur/')) {
        return KitchenLayout;
    }

    if (name.startsWith('Auth/')) {
        return AuthLayout;
    }

    return AppLayout;
}

void createInertiaApp({
    serverHead: true,
    layout: layoutFor,
    progress: {
        color:
            typeof document === 'undefined'
                ? undefined
                : getComputedStyle(document.documentElement).getPropertyValue('--primary'),
    },
    withApp: (app) => (
        <>
            {app}
            <Toaster />
        </>
    ),
});

if (typeof document !== 'undefined') {
    router.on('flash', (event) => showFlashToast(event.detail.flash));
}

if (import.meta.env.DEV && typeof document !== 'undefined') {
    document.addEventListener('laravel:restarted', (event) => {
        event.preventDefault();
        router.reload();
    });
}
