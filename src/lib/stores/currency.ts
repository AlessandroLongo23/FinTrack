import { writable } from 'svelte/store';
import { browser } from '$app/environment';
import { Currency } from '$lib/types';

export const currenciesNameMap: Record<Currency, string> = {
    // Defaults
    [Currency.EUR]: 'Euro',
    [Currency.USD]: 'United States Dollar',
    [Currency.GBP]: 'British Pound',
    [Currency.JPY]: 'Japanese Yen',
    // Major global
    [Currency.AUD]: 'Australian Dollar',
    [Currency.CAD]: 'Canadian Dollar',
    [Currency.CHF]: 'Swiss Franc',
    [Currency.CNY]: 'Chinese Yuan',
    [Currency.HKD]: 'Hong Kong Dollar',
    [Currency.NZD]: 'New Zealand Dollar',
    [Currency.SGD]: 'Singapore Dollar',
    // Europe
    [Currency.DKK]: 'Danish Krone',
    [Currency.NOK]: 'Norwegian Krone',
    [Currency.SEK]: 'Swedish Krona',
    [Currency.ISK]: 'Icelandic Krona',
    [Currency.PLN]: 'Polish Zloty',
    [Currency.CZK]: 'Czech Koruna',
    [Currency.HUF]: 'Hungarian Forint',
    [Currency.RON]: 'Romanian Leu',
    [Currency.BGN]: 'Bulgarian Lev',
    [Currency.RSD]: 'Serbian Dinar',
    [Currency.HRK]: 'Croatian Kuna',
    // Asia
    [Currency.INR]: 'Indian Rupee',
    [Currency.KRW]: 'South Korean Won',
    [Currency.THB]: 'Thai Baht',
    [Currency.IDR]: 'Indonesian Rupiah',
    [Currency.MYR]: 'Malaysian Ringgit',
    [Currency.PHP]: 'Philippine Peso',
    [Currency.VND]: 'Vietnamese Dong',
    [Currency.TWD]: 'Taiwan Dollar',
    [Currency.PKR]: 'Pakistani Rupee',
    [Currency.BDT]: 'Bangladeshi Taka',
    // Middle East
    [Currency.AED]: 'UAE Dirham',
    [Currency.SAR]: 'Saudi Riyal',
    [Currency.QAR]: 'Qatari Riyal',
    [Currency.KWD]: 'Kuwaiti Dinar',
    [Currency.ILS]: 'Israeli Shekel',
    // Africa
    [Currency.ZAR]: 'South African Rand',
    [Currency.NGN]: 'Nigerian Naira',
    [Currency.EGP]: 'Egyptian Pound',
    [Currency.KES]: 'Kenyan Shilling',
    [Currency.GHS]: 'Ghanaian Cedi',
    [Currency.MAD]: 'Moroccan Dirham',
    [Currency.ETB]: 'Ethiopian Birr',
    [Currency.TZS]: 'Tanzanian Shilling',
    // South America
    [Currency.BRL]: 'Brazilian Real',
    [Currency.MXN]: 'Mexican Peso',
    [Currency.ARS]: 'Argentine Peso',
    [Currency.CLP]: 'Chilean Peso',
    [Currency.COP]: 'Colombian Peso',
    [Currency.PEN]: 'Peruvian Sol',
    [Currency.UYU]: 'Uruguayan Peso',
};

export const currencySymbolsMap: Record<Currency, string> = {
    [Currency.EUR]: '€',
    [Currency.USD]: '$',
    [Currency.GBP]: '£',
    [Currency.JPY]: '¥',
    [Currency.AUD]: 'A$',
    [Currency.CAD]: 'C$',
    [Currency.CHF]: 'CHF',
    [Currency.CNY]: '¥',
    [Currency.HKD]: 'HK$',
    [Currency.NZD]: 'NZ$',
    [Currency.SGD]: 'S$',
    [Currency.DKK]: 'kr',
    [Currency.NOK]: 'kr',
    [Currency.SEK]: 'kr',
    [Currency.ISK]: 'kr',
    [Currency.PLN]: 'zł',
    [Currency.CZK]: 'Kč',
    [Currency.HUF]: 'Ft',
    [Currency.RON]: 'lei',
    [Currency.BGN]: 'лв',
    [Currency.RSD]: 'din',
    [Currency.HRK]: 'kn',
    [Currency.INR]: '₹',
    [Currency.KRW]: '₩',
    [Currency.THB]: '฿',
    [Currency.IDR]: 'Rp',
    [Currency.MYR]: 'RM',
    [Currency.PHP]: '₱',
    [Currency.VND]: '₫',
    [Currency.TWD]: 'NT$',
    [Currency.PKR]: '₨',
    [Currency.BDT]: '৳',
    [Currency.AED]: 'AED',
    [Currency.SAR]: 'SAR',
    [Currency.QAR]: 'QAR',
    [Currency.KWD]: 'KD',
    [Currency.ILS]: '₪',
    [Currency.ZAR]: 'R',
    [Currency.NGN]: '₦',
    [Currency.EGP]: 'E£',
    [Currency.KES]: 'KSh',
    [Currency.GHS]: 'GH₵',
    [Currency.MAD]: 'MAD',
    [Currency.ETB]: 'Br',
    [Currency.TZS]: 'TSh',
    [Currency.BRL]: 'R$',
    [Currency.MXN]: 'MX$',
    [Currency.ARS]: '$',
    [Currency.CLP]: 'CLP$',
    [Currency.COP]: 'COP$',
    [Currency.PEN]: 'S/',
    [Currency.UYU]: '$U',
};

export const currencyFlagCodesMap: Record<Currency, string> = {
    [Currency.EUR]: 'eu',
    [Currency.USD]: 'us',
    [Currency.GBP]: 'gb',
    [Currency.JPY]: 'jp',
    [Currency.AUD]: 'au',
    [Currency.CAD]: 'ca',
    [Currency.CHF]: 'ch',
    [Currency.CNY]: 'cn',
    [Currency.HKD]: 'hk',
    [Currency.NZD]: 'nz',
    [Currency.SGD]: 'sg',
    [Currency.DKK]: 'dk',
    [Currency.NOK]: 'no',
    [Currency.SEK]: 'se',
    [Currency.ISK]: 'is',
    [Currency.PLN]: 'pl',
    [Currency.CZK]: 'cz',
    [Currency.HUF]: 'hu',
    [Currency.RON]: 'ro',
    [Currency.BGN]: 'bg',
    [Currency.RSD]: 'rs',
    [Currency.HRK]: 'hr',
    [Currency.INR]: 'in',
    [Currency.KRW]: 'kr',
    [Currency.THB]: 'th',
    [Currency.IDR]: 'id',
    [Currency.MYR]: 'my',
    [Currency.PHP]: 'ph',
    [Currency.VND]: 'vn',
    [Currency.TWD]: 'tw',
    [Currency.PKR]: 'pk',
    [Currency.BDT]: 'bd',
    [Currency.AED]: 'ae',
    [Currency.SAR]: 'sa',
    [Currency.QAR]: 'qa',
    [Currency.KWD]: 'kw',
    [Currency.ILS]: 'il',
    [Currency.ZAR]: 'za',
    [Currency.NGN]: 'ng',
    [Currency.EGP]: 'eg',
    [Currency.KES]: 'ke',
    [Currency.GHS]: 'gh',
    [Currency.MAD]: 'ma',
    [Currency.ETB]: 'et',
    [Currency.TZS]: 'tz',
    [Currency.BRL]: 'br',
    [Currency.MXN]: 'mx',
    [Currency.ARS]: 'ar',
    [Currency.CLP]: 'cl',
    [Currency.COP]: 'co',
    [Currency.PEN]: 'pe',
    [Currency.UYU]: 'uy',
};

// ─── Default Currency (persistent, set from Settings only) ─────────────────

const DEFAULT_CURRENCY_KEY = 'defaultCurrency';

function getInitialDefaultCurrency(): Currency {
    if (!browser) return Currency.EUR;
    try {
        const stored = localStorage.getItem(DEFAULT_CURRENCY_KEY);
        if (stored && Object.values(Currency).includes(stored as Currency)) return stored as Currency;
    } catch { /* ignore */ }
    return Currency.EUR;
}

const _defaultCurrency = writable<Currency>(getInitialDefaultCurrency());
// Display currency (used for conversions; set by the dropdown, session-only)
const _baseCurrency = writable<Currency>(getInitialDefaultCurrency());

export const defaultCurrency = {
    subscribe: _defaultCurrency.subscribe,
    set: (currency: Currency) => {
        _defaultCurrency.set(currency);
        _baseCurrency.set(currency); // sync display to new default
        if (browser) localStorage.setItem(DEFAULT_CURRENCY_KEY, currency);
    },
};

export const baseCurrency = {
    subscribe: _baseCurrency.subscribe,
    set: (currency: Currency) => {
        _baseCurrency.set(currency); // session-only, not persisted
    },
};

// ─── Enabled Currencies ────────────────────────────────────────────────────

const DEFAULT_CURRENCIES: Currency[] = [Currency.EUR, Currency.USD, Currency.GBP, Currency.JPY];
const STORAGE_KEY = 'enabledCurrencies';

function getInitialCurrencies(): Currency[] {
    if (!browser) return DEFAULT_CURRENCIES;
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            const parsed = JSON.parse(stored) as string[];
            const allValues = Object.values(Currency) as string[];
            const valid = parsed.filter(c => allValues.includes(c)) as Currency[];
            if (valid.length > 0) return valid;
        }
    } catch { /* ignore */ }
    return DEFAULT_CURRENCIES;
}

const _enabledCurrencies = writable<Currency[]>(getInitialCurrencies());

export const enabledCurrencies = {
    subscribe: _enabledCurrencies.subscribe,
    toggle: (currency: Currency) => {
        _enabledCurrencies.update(list => {
            const next = list.includes(currency)
                ? list.filter(c => c !== currency)
                : [...list, currency];
            if (browser) localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            // If the disabled currency was in use, reassign to first remaining
            if (!next.includes(currency)) {
                const fallback = next[0] ?? Currency.EUR;
                _baseCurrency.update(base => base === currency ? fallback : base);
                _defaultCurrency.update(def => {
                    if (def === currency) {
                        if (browser) localStorage.setItem(DEFAULT_CURRENCY_KEY, fallback);
                        return fallback;
                    }
                    return def;
                });
            }
            return next;
        });
    },
};
