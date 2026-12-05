import { useEffect, useState } from 'react';

// The current time, ticking every 10s. `null` until mounted, so server and first client render agree.
export function useClock(): Date | null {
    const [now, setNow] = useState<Date | null>(null);

    useEffect(() => {
        setNow(new Date());
        const timer = setInterval(() => setNow(new Date()), 10_000);

        return () => clearInterval(timer);
    }, []);

    return now;
}

const pad = (value: number) => String(value).padStart(2, '0');

// "12:41". id-ID's own time format uses a dot ("12.41"); the design shows a colon.
export function formatTime(date: Date): string {
    return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// "Sab, 6 Des" (POS top bar).
export function formatShortDate(date: Date): string {
    const weekday = new Intl.DateTimeFormat('id-ID', { weekday: 'short' }).format(date);
    const month = new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(date);

    return `${weekday}, ${date.getDate()} ${month}`;
}

// "Sabtu, 6 Desember 2026" (login panel).
export function formatLongDate(date: Date): string {
    return new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(
        date,
    );
}
