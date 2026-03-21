export type Locale = 'en' | 'it' | 'es' | 'fr' | 'da';

export const LOCALES: Locale[] = ['en', 'it', 'es', 'fr', 'da'];

export interface LanguageMeta {
    name: string;
    nativeName: string;
    flagCode: string;
}

export const languageMetaMap: Record<Locale, LanguageMeta> = {
    en: { name: 'English',  nativeName: 'English',  flagCode: 'gb' },
    it: { name: 'Italian',  nativeName: 'Italiano',  flagCode: 'it' },
    es: { name: 'Spanish',  nativeName: 'Español',   flagCode: 'es' },
    fr: { name: 'French',   nativeName: 'Français',  flagCode: 'fr' },
    da: { name: 'Danish',   nativeName: 'Dansk',     flagCode: 'dk' },
};

export interface TranslationSchema {
    nav: {
        dashboard: string;
        transactions: string;
        categories: string;
        subscriptions: string;
        budgets: string;
        shared: string;
        settings: string;
    };
    common: {
        save: string;
        cancel: string;
        delete: string;
        search: string;
        filter: string;
        close: string;
        add: string;
        edit: string;
        loading: string;
        noResults: string;
    };
    header: {
        skipToContent: string;
    };
    dashboard: {
        title: string;
        totalWorth: string;
        totalBalance: string;
        recentTransactions: string;
        spendingByCategory: string;
        spendingOverTime: string;
        noTransactions: string;
        income: string;
        expenses: string;
    };
    transactions: {
        title: string;
        addTransaction: string;
        amount: string;
        category: string;
        date: string;
        description: string;
        account: string;
        type: string;
        income: string;
        expense: string;
        noTransactions: string;
        deleteConfirm: string;
    };
    categories: {
        title: string;
        noCategories: string;
        spending: string;
    };
    budgets: {
        title: string;
        addBudget: string;
        noBudgets: string;
        spent: string;
        remaining: string;
        of: string;
        overBudget: string;
    };
    settings: {
        title: string;
        profile: string;
        preferences: string;
        accounts: string;
        currencies: string;
        language: string;
        theme: string;
        darkMode: string;
        lightMode: string;
        saveChanges: string;
        displayName: string;
        email: string;
    };
    shared: {
        title: string;
        comingSoon: string;
    };
    subscriptions: {
        title: string;
        comingSoon: string;
    };
}
