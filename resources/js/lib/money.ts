// Same output as `money()` in personal-docs/design/generator/lib.py: "Rp28.000", "−Rp5.000", "+Rp2.000".
// Formatted by hand so server and client renders match regardless of the runtime's ICU data.
export function formatThousands(value: number): string {
    return Math.trunc(Math.abs(value))
        .toString()
        .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatRupiah(value: number, { prefix = true, sign = false } = {}): string {
    let lead = '';

    if (value < 0) {
        lead = '−';
    } else if (sign && value > 0) {
        lead = '+';
    }

    return lead + (prefix ? 'Rp' : '') + formatThousands(value);
}

export function parseRupiah(text: string): number | null {
    const digits = text.replace(/\D/g, '');

    return digits === '' ? null : Number(digits);
}
