export interface SolarIconEntry {
    id: string;      // Base Solar icon id without style suffix, e.g. "solar:ladle"
    label: string;   // human-readable label shown in picker
    tags: string[];  // search tags
}

export const SOLAR_ICONS: SolarIconEntry[] = [
    // ── Food & Drink ────────────────────────────────────────────────
    { id: 'solar:ladle',                   label: 'Bowl / Dining',  tags: ['food', 'dining', 'eat', 'meal', 'restaurant'] },
    { id: 'solar:cup-hot',                 label: 'Hot Drink',      tags: ['coffee', 'tea', 'cafe', 'drink'] },
    { id: 'solar:bottle',                  label: 'Bottle',         tags: ['drink', 'water', 'beverage'] },
    { id: 'solar:chef-hat',                label: 'Cooking',        tags: ['food', 'cook', 'kitchen', 'recipe'] },
    { id: 'solar:wineglass',               label: 'Wine',           tags: ['wine', 'drink', 'bar', 'alcohol', 'dining'] },
    { id: 'solar:wineglass-triangle',      label: 'Cocktail',       tags: ['cocktail', 'drink', 'bar', 'alcohol', 'nightlife'] },
    // ── Groceries & Shopping ────────────────────────────────────────
    { id: 'solar:cart-large-2',            label: 'Cart',           tags: ['groceries', 'shopping', 'store', 'supermarket'] },
    { id: 'solar:bag-3',                   label: 'Shopping Bag',   tags: ['shopping', 'clothes', 'retail', 'fashion'] },
    { id: 'solar:tag-price',               label: 'Price Tag',      tags: ['shopping', 'sale', 'discount', 'price'] },
    { id: 'solar:hanger',                  label: 'Hanger',         tags: ['shopping', 'clothes', 'fashion', 'wardrobe', 'clothing'] },
    { id: 'solar:t-shirt',                 label: 'T-Shirt',        tags: ['shopping', 'clothes', 'fashion', 'clothing', 'apparel'] },
    // ── Home & Utilities ────────────────────────────────────────────
    { id: 'solar:home-2',                  label: 'Home',           tags: ['housing', 'rent', 'house', 'apartment'] },
    { id: 'solar:lightning',               label: 'Electricity',    tags: ['utilities', 'power', 'energy', 'electricity'] },
    { id: 'solar:fire',                    label: 'Gas / Fire',     tags: ['utilities', 'gas', 'heating', 'fire'] },
    { id: 'solar:wi-fi-router',            label: 'Wi-Fi',          tags: ['internet', 'broadband', 'utilities', 'wifi'] },
    { id: 'solar:waterdrop',               label: 'Water',          tags: ['utilities', 'water', 'plumbing'] },
    { id: 'solar:sofa',                    label: 'Furniture',      tags: ['home', 'furniture', 'interior', 'decoration'] },
    { id: 'solar:key',                     label: 'Key',            tags: ['housing', 'rent', 'mortgage', 'property'] },
    // ── Transport ───────────────────────────────────────────────────
    { id: 'solar:scooter',                 label: 'Car / Vehicle',  tags: ['transport', 'driving', 'vehicle', 'auto', 'car'] },
    { id: 'solar:bus',                     label: 'Bus',            tags: ['transport', 'public', 'transit', 'commute'] },
    { id: 'solar:plain-3',                 label: 'Plane',          tags: ['travel', 'flight', 'airline', 'airport'] },
    { id: 'solar:kick-scooter',            label: 'Scooter',        tags: ['transport', 'bike', 'moped', 'scooter'] },
    { id: 'solar:gas-station',             label: 'Fuel',           tags: ['fuel', 'petrol', 'gas', 'car'] },
    // ── Health & Wellness ───────────────────────────────────────────
    { id: 'solar:heart-pulse',             label: 'Health',         tags: ['health', 'medical', 'gym', 'fitness', 'wellness'] },
    { id: 'solar:pill',                    label: 'Medicine',       tags: ['health', 'pharmacy', 'drugs', 'medicine'] },
    { id: 'solar:hospital',                label: 'Hospital',       tags: ['health', 'doctor', 'medical', 'hospital'] },
    { id: 'solar:dumbbell',                label: 'Gym',            tags: ['gym', 'fitness', 'sport', 'exercise', 'workout'] },
    // ── Finance & Money ─────────────────────────────────────────────
    { id: 'solar:bill',                    label: 'Bill',           tags: ['bill', 'invoice', 'receipt', 'finance', 'payment'] },
    { id: 'solar:wallet',                  label: 'Wallet',         tags: ['finance', 'money', 'cash', 'wallet'] },
    { id: 'solar:transfer-horizontal',     label: 'Transfer',       tags: ['transfer', 'send', 'move', 'wire'] },
    { id: 'solar:banknote',                label: 'Cash',           tags: ['income', 'salary', 'money', 'cash', 'banknote'] },
    { id: 'solar:card',                    label: 'Card',           tags: ['payment', 'credit', 'debit', 'card'] },
    { id: 'solar:refresh-circle',          label: 'Recurring',      tags: ['subscription', 'recurring', 'repeat', 'auto'] },
    { id: 'solar:chart-square',            label: 'Investments',    tags: ['invest', 'stocks', 'finance', 'portfolio'] },
    { id: 'solar:hand-money',              label: 'Payment',        tags: ['payment', 'pay', 'salary', 'income'] },
    // ── Entertainment & Leisure ─────────────────────────────────────
    { id: 'solar:clapperboard-play',       label: 'Movies',         tags: ['entertainment', 'cinema', 'film', 'netflix', 'streaming'] },
    { id: 'solar:gamepad',                 label: 'Gaming',         tags: ['entertainment', 'games', 'gaming', 'hobby'] },
    { id: 'solar:music-note',              label: 'Music',          tags: ['entertainment', 'spotify', 'music', 'concert'] },
    { id: 'solar:headphones-round',        label: 'Headphones',     tags: ['entertainment', 'audio', 'music', 'podcast'] },
    { id: 'solar:book',                    label: 'Book',           tags: ['education', 'reading', 'books', 'learning'] },
    // ── Travel ──────────────────────────────────────────────────────
    { id: 'solar:planet',                  label: 'Travel',         tags: ['travel', 'world', 'holiday', 'vacation'] },
    { id: 'solar:suitcase',                label: 'Suitcase',       tags: ['travel', 'luggage', 'trip', 'holiday'] },
    { id: 'solar:map',                     label: 'Map',            tags: ['travel', 'navigation', 'trip', 'directions'] },
    // ── Education ───────────────────────────────────────────────────
    { id: 'solar:diploma',                 label: 'Diploma',        tags: ['education', 'school', 'university', 'degree'] },
    { id: 'solar:pen',                     label: 'Pen',            tags: ['education', 'school', 'writing', 'study'] },
    // ── Personal Care ───────────────────────────────────────────────
    { id: 'solar:mirror',                  label: 'Personal Care',  tags: ['personal', 'hygiene', 'beauty', 'grooming'] },
    { id: 'solar:scissors',                label: 'Haircut',        tags: ['personal', 'haircut', 'grooming', 'barber'] },
    // ── Work & Business ─────────────────────────────────────────────
    { id: 'solar:case-round',              label: 'Work',           tags: ['work', 'business', 'office', 'job'] },
    { id: 'solar:laptop',                  label: 'Laptop',         tags: ['work', 'computer', 'tech', 'freelance'] },
    // ── Social & Gifts ──────────────────────────────────────────────
    { id: 'solar:hand-heart',              label: 'Charity',        tags: ['charity', 'donate', 'gift', 'giving'] },
    { id: 'solar:gift',                    label: 'Gift',           tags: ['gift', 'present', 'birthday', 'shopping'] },
    { id: 'solar:users-group-rounded',     label: 'Friends',        tags: ['social', 'friends', 'group', 'outing', 'dining'] },
    // ── Pets ────────────────────────────────────────────────────────
    { id: 'solar:cat',                     label: 'Pet',            tags: ['pet', 'cat', 'dog', 'animal', 'vet'] },
    // ── Other ───────────────────────────────────────────────────────
    { id: 'solar:widget-5',                label: 'Other',          tags: ['other', 'misc', 'general', 'uncategorized'] },
];

// ─── Default icon + OKLCH hue for known category names ───────────────

export const DEFAULT_CATEGORY_IDENTITY: Record<string, { icon: string; hue: number }> = {
    'food & dining':  { icon: 'solar:ladle',               hue: 38  },
    'food':           { icon: 'solar:ladle',               hue: 38  },
    'dining':         { icon: 'solar:ladle',               hue: 38  },
    'groceries':      { icon: 'solar:cart-large-2',        hue: 90  },
    'transport':      { icon: 'solar:scooter',             hue: 200 },
    'transportation': { icon: 'solar:scooter',             hue: 200 },
    'housing':        { icon: 'solar:home-2',              hue: 240 },
    'rent':           { icon: 'solar:key',                 hue: 240 },
    'utilities':      { icon: 'solar:lightning',           hue: 55  },
    'health':         { icon: 'solar:heart-pulse',         hue: 355 },
    'healthcare':     { icon: 'solar:heart-pulse',         hue: 355 },
    'shopping':       { icon: 'solar:bag-3',               hue: 280 },
    'entertainment':  { icon: 'solar:clapperboard-play',   hue: 310 },
    'travel':         { icon: 'solar:planet',              hue: 185 },
    'education':      { icon: 'solar:book',                hue: 220 },
    'personal care':  { icon: 'solar:mirror',              hue: 320 },
    'personal':       { icon: 'solar:mirror',              hue: 320 },
    'subscriptions':  { icon: 'solar:refresh-circle',      hue: 170 },
    'subscription':   { icon: 'solar:refresh-circle',      hue: 170 },
    'transfers':      { icon: 'solar:transfer-horizontal', hue: 0   },
    'transfer':       { icon: 'solar:transfer-horizontal', hue: 0   },
    'salary':         { icon: 'solar:banknote',            hue: 142 },
    'income':         { icon: 'solar:hand-money',          hue: 142 },
    'fitness':        { icon: 'solar:dumbbell',            hue: 170 },
    'gym':            { icon: 'solar:dumbbell',            hue: 170 },
    'sport':          { icon: 'solar:dumbbell',            hue: 170 },
    'pets':           { icon: 'solar:cat',                 hue: 50  },
    'gifts':          { icon: 'solar:gift',                hue: 330 },
    'charity':        { icon: 'solar:hand-heart',          hue: 330 },
    'work':           { icon: 'solar:case-round',          hue: 220 },
    'business':       { icon: 'solar:case-round',          hue: 220 },
    'other':          { icon: 'solar:widget-5',            hue: 0   },
};

// ─── Utilities ───────────────────────────────────────────────────────

export function makeOklchColor(hue: number, lightness = 0.65, chroma = 0.15): string {
    return `oklch(${lightness} ${chroma} ${hue})`;
}

/** Returns a default icon + oklch color for a category name.
 *  Falls back to a deterministic hue derived from the name hash. */
export function getDefaultIdentity(name: string): { icon: string; color: string } {
    const key = name.toLowerCase().trim();
    const match = DEFAULT_CATEGORY_IDENTITY[key];
    if (match) return { icon: match.icon, color: makeOklchColor(match.hue) };

    // Hash the name to a repeatable hue in 0-359
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) % 360;
    return { icon: 'solar:widget-5', color: makeOklchColor(Math.abs(hash)) };
}
