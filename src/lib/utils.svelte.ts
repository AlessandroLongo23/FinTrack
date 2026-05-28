import { categories } from '$lib/stores/categories';
import type { Transaction, TransactionWithCategory, Category, CategoryGroup, DateGroupedTransactions } from '$lib/types';
import { normalizeColor } from '$lib/utils/color';

export const capitalize = (str: string): string => {
    return str.charAt(0).toUpperCase() + str.slice(1);
};

export const forStats = <T extends { excluded?: boolean }>(txns: T[]): T[] => {
    return txns.filter(t => !t.excluded);
};

export const groupTransactionsByCategory = (transactions: TransactionWithCategory[]): CategoryGroup[] => {
    let categoriesArray: Category[] = [];

    const unsubscribe = categories.subscribe(value => {
        categoriesArray = value;
    });
    unsubscribe();

    const groupedByCategory = forStats(transactions).reduce<Record<string, {
        total: number;
        hex_color: string;
        icon?: string;
        income: boolean;
    }>>((acc, transaction) => {
        let category = categoriesArray.find(category => category.id === transaction.category_id);

        if (!category && transaction.category) {
            category = transaction.category as Category;
        }

        // Roll subcategories up under their parent so dashboard slices aggregate by top-level category.
        const rollupTarget = category?.parent_id
            ? (categoriesArray.find(c => c.id === category!.parent_id) ?? category)
            : category;

        const category_name = rollupTarget?.name || 'Uncategorized';
        const hex_color = normalizeColor(rollupTarget?.hex_color);
        const icon = rollupTarget?.icon;
        const amount = parseFloat(String(transaction.amount));
        const income = transaction.income;

        if (!acc[category_name]) {
            acc[category_name] = {
                total: 0,
                hex_color,
                icon,
                income
            };
        }

        acc[category_name].total += amount;

        return acc;
    }, {});

    return Object.entries(groupedByCategory).map(([name, data]) => ({
        name,
        total: data.total,
        hex_color: data.hex_color,
        icon: data.icon,
        income: data.income
    }));
};

export const divideByDate = (transactions: TransactionWithCategory[]): DateGroupedTransactions => {
    const results: Record<string, Record<string, Record<string, TransactionWithCategory[]>>> = {};

    for (const transaction of transactions) {
        const dateObj = new Date(transaction.date);
        const year = String(dateObj.getFullYear());
        const month = String(dateObj.getMonth());
        const day = String(dateObj.getDate());

        if (!results[year]) results[year] = {};
        if (!results[year][month]) results[year][month] = {};
        if (!results[year][month][day]) results[year][month][day] = [];

        results[year][month][day].push({ ...transaction });
    }

    const orderedResults: DateGroupedTransactions = Object.keys(results)
        .sort((a, b) => Number(a) - Number(b))
        .reduce<DateGroupedTransactions>((acc, year) => {
            acc[year] = Object.keys(results[year])
                .sort((a, b) => Number(a) - Number(b))
                .reduce<Record<string, Record<string, TransactionWithCategory[]>>>((monthAcc, month) => {
                    monthAcc[month] = Object.keys(results[year][month])
                        .sort((a, b) => Number(a) - Number(b))
                        .reduce<Record<string, TransactionWithCategory[]>>((dayAcc, day) => {
                            dayAcc[day] = results[year][month][day];
                            return dayAcc;
                        }, {});
                    return monthAcc;
                }, {});
            return acc;
        }, {});

    return orderedResults;
};
