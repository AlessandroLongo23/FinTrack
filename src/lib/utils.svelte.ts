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
        subcategories: Record<string, { amount: number; hex_color: string; icon?: string; income: boolean }>;
        income: boolean;
    }>>((acc, transaction) => {
        let category = categoriesArray.find(category => category.id === transaction.category_id);

        if (!category && transaction.category) {
            category = transaction.category as Category;
        }

        const category_name = category?.name || 'Uncategorized';
        const subcategory_name = category?.subcategory_name;
        const hex_color = normalizeColor(category?.hex_color);
        const icon = category?.icon;
        const amount = parseFloat(String(transaction.amount));
        const income = transaction.income;

        if (!acc[category_name]) {
            acc[category_name] = {
                total: 0,
                hex_color,
                icon,
                subcategories: {},
                income
            };
        }

        acc[category_name].total += amount;

        if (subcategory_name) {
            if (!acc[category_name].subcategories[subcategory_name]) {
                acc[category_name].subcategories[subcategory_name] = {
                    amount: 0,
                    hex_color,
                    icon,
                    income
                };
            }
            acc[category_name].subcategories[subcategory_name].amount += amount;
        }

        return acc;
    }, {});

    return Object.entries(groupedByCategory).map(([name, data]) => ({
        name,
        total: data.total,
        hex_color: data.hex_color,
        icon: data.icon,
        income: data.income,
        subcategories: Object.entries(data.subcategories).map(([subName, subData]) => ({
            name: subName,
            amount: subData.amount,
            hex_color: subData.hex_color,
            icon: subData.icon,
            income: subData.income
        }))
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
