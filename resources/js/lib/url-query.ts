import { router } from '@inertiajs/react';

type QueryChanges = Record<string, string | number | null | undefined>;

export function readQuery(url: string): URLSearchParams {
    return new URL(url, 'http://localhost').searchParams;
}

// The current page URL with `changes` applied. Any change other than `page` sends the list back to its first
// page, because the old page number means nothing under a new filter or sort.
export function withQuery(url: string, changes: QueryChanges): string {
    const next = new URL(url, 'http://localhost');

    for (const [key, value] of Object.entries(changes)) {
        if (value === null || value === undefined || value === '') {
            next.searchParams.delete(key);
        } else {
            next.searchParams.set(key, String(value));
        }
    }

    if (!('page' in changes)) {
        next.searchParams.delete('page');
    }

    if (next.searchParams.get('page') === '1') {
        next.searchParams.delete('page');
    }

    return next.pathname + next.search;
}

// Applies filter/sort/page changes through the address bar, so the list state survives reload, sharing and
// Back. Pass `replace` for keystroke-driven changes (search) so typing doesn't flood the browser history.
export function visitWithQuery(url: string, changes: QueryChanges, { replace = false }: { replace?: boolean } = {}) {
    const target = withQuery(url, changes);
    const current = new URL(url, 'http://localhost');

    if (target === current.pathname + current.search) {
        return;
    }

    router.get(target, {}, { preserveState: true, preserveScroll: true, replace });
}
