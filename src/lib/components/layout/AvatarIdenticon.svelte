<script lang="ts">
    let { email = '', size = 36 }: { email: string; size?: number } = $props();

    // djb2-variant hash → deterministic 32-bit integer
    function hashCode(str: string): number {
        let h = 0;
        for (let i = 0; i < str.length; i++) {
            h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
        }
        return Math.abs(h);
    }

    // 12 curated palette entries — each handpicked to look premium at small sizes.
    // Format: [bgL, bgC, bgH, accentL, accentC, accentH]
    // bgL: 0.24–0.28 (deep, not muddy), bgC: 0.12–0.20 (saturated)
    // accentL: 0.68  (clearly lighter than bg), accentC: 0.16–0.22
    const PALETTE: readonly [number, number, number, number, number, number][] = [
        [0.25, 0.17, 265,  0.68, 0.18, 196],  //  0 navy blue    → teal
        [0.27, 0.17, 27,   0.68, 0.14, 258],  //  1 crimson      → periwinkle
        [0.26, 0.14, 196,  0.68, 0.17, 312],  //  2 deep teal    → violet
        [0.25, 0.17, 288,  0.68, 0.19, 52],   //  3 indigo       → amber
        [0.26, 0.12, 162,  0.68, 0.16, 340],  //  4 forest green → blush
        [0.24, 0.15, 312,  0.68, 0.14, 193],  //  5 plum         → aqua
        [0.27, 0.13, 50,   0.68, 0.17, 238],  //  6 deep bronze  → slate blue
        [0.26, 0.19, 242,  0.68, 0.21, 50],   //  7 cobalt       → gold
        [0.26, 0.11, 172,  0.68, 0.17, 307],  //  8 jade         → mauve
        [0.25, 0.13, 18,   0.68, 0.14, 200],  //  9 burgundy     → sky
        [0.25, 0.16, 298,  0.68, 0.18, 162],  // 10 violet       → sage
        [0.26, 0.14, 340,  0.68, 0.19, 170],  // 11 deep rose    → mint
    ] as const;

    const h = $derived(hashCode(email || 'default'));

    // Select palette entry, then nudge bg lightness slightly per user
    const entry   = $derived(PALETTE[h % 12]);
    const bgL     = $derived(entry[0] + ((h >> 16) % 6) / 100);  // ±0.05 variation
    const bgC     = $derived(entry[1]);
    const bgH     = $derived(entry[2]);
    const dimL    = $derived(entry[3]);
    const dimC    = $derived(entry[4]);
    const dimH    = $derived(entry[5]);

    // Bright cells: near-white, faintly tinted with background hue
    const brightColor = $derived(`oklch(0.95 0.025 ${bgH})`);
    const dimColor    = $derived(`oklch(${dimL} ${dimC} ${dimH})`);
    const bgColor     = $derived(`oklch(${bgL} ${bgC} ${bgH})`);

    // 5×3 cell matrix (symmetric: col 3 = mirror col 1, col 4 = mirror col 0)
    // 2 bits per cell → 3 states: 0=empty, 1=dim, 2=bright  (0b11 → bright)
    type Cell = { row: number; col: number; state: 0 | 1 | 2 };

    const halfCells = $derived(
        Array.from({ length: 15 }, (_, idx): Cell => {
            const row  = Math.floor(idx / 3);
            const col  = idx % 3;
            const bits = (h >>> (idx * 2)) & 0b11;
            const state = (bits === 3 ? 2 : bits) as 0 | 1 | 2;
            return { row, col, state };
        })
    );

    // Expand to full 5×5 via left–right mirror
    const fullGrid = $derived(
        Array.from({ length: 25 }, (_, idx): Cell => {
            const row    = Math.floor(idx / 5);
            const col    = idx % 5;
            const srcCol = col <= 2 ? col : 4 - col;
            const cell   = halfCells.find(c => c.row === row && c.col === srcCol)!;
            return { row, col, state: cell.state };
        })
    );

    // Layout — viewBox 0 0 100 100
    const PAD      = 8;
    const GAP      = 3.5;
    const CELL     = (100 - PAD * 2 - GAP * 4) / 5;  // ≈ 14
    const CORNER_R = 2.5;

    function cellX(col: number) { return PAD + col * (CELL + GAP); }
    function cellY(row: number) { return PAD + row * (CELL + GAP); }
</script>

<!--
    overflow: hidden + border-radius: 50% clips the grid to the circle
    without needing a SVG clipPath (avoids duplicate-id issues on the page).
-->
<svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    xmlns="http://www.w3.org/2000/svg"
    style="border-radius: 50%; display: block; flex-shrink: 0; overflow: hidden;"
    aria-hidden="true"
>
    <!-- Background -->
    <rect width="100" height="100" fill={bgColor} />

    <!-- Grid cells -->
    {#each fullGrid as cell (cell.row * 5 + cell.col)}
        {#if cell.state !== 0}
            <rect
                x={cellX(cell.col)}
                y={cellY(cell.row)}
                width={CELL}
                height={CELL}
                rx={CORNER_R}
                ry={CORNER_R}
                fill={cell.state === 2 ? brightColor : dimColor}
                opacity={cell.state === 2 ? 1 : 0.9}
            />
        {/if}
    {/each}
</svg>
