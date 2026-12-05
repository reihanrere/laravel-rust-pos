import type { FlashData } from '@inertiajs/core';
import { toast } from 'sonner';

// Shows `inertia::flash("toast", { type, title, description })` from a handler as a Sonner toast.
export function showFlashToast(flash: FlashData) {
    const message = flash.toast;

    if (!message || typeof message.title !== 'string') {
        return;
    }

    toast[message.type](message.title, { description: message.description });
}
