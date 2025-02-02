export const capitalize = (str) => {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

export const groupTransactionsByCategory = (transactions) => {
    const groupedByCategory = transactions.reduce((acc, transaction) => {
        let category_name = transaction.category_name;
        let subcategory_name = transaction.subcategory_name;
        let amount = parseFloat(transaction.amount);
        let hexColor = transaction.hexColor;
        let income = transaction.income;

        if (!acc[category_name]) {
            acc[category_name] = {
                total: 0,
                hexColor: hexColor,
                subcategories: {},
                income: income
            };
        }

        acc[category_name].total += amount;

        if (subcategory_name) {
            if (!acc[category_name].subcategories[subcategory_name]) {
                acc[category_name].subcategories[subcategory_name] = {
                    amount: 0,
                    hexColor: hexColor,
                    income: income
                };
            }
            acc[category_name].subcategories[subcategory_name].amount += amount;
        }
        
        return acc;
    }, {});
    
    return Object.entries(groupedByCategory).map(([name, data]) => ({
        name,
        total: data.total,
        hexColor: data.hexColor,
        income: data.income,
        subcategories: Object.entries(data.subcategories).map(([subName, subData]) => ({
            name: subName,
            amount: subData.amount,
            hexColor: subData.hexColor,
            income: subData.income
        }))
    }));
}

export const divideByDate = (transactions) => {
    const results = {};

    for (const transaction of transactions) {
        transaction.date = new Date(transaction.date);
        let year = transaction.date.getFullYear();
        let month = transaction.date.getMonth();
        let day = transaction.date.getDate();

        if (!results[year]) results[year] = {};
        if (!results[year][month]) results[year][month] = {};
        if (!results[year][month][day]) results[year][month][day] = [];

        results[year][month][day].push(transaction);
    }

    const orderedResults = Object.keys(results)
        .sort((a, b) => a - b)
        .reduce((acc, year) => {
            acc[year] = Object.keys(results[year])
                .sort((a, b) => a - b)
                .reduce((monthAcc, month) => {
                    monthAcc[month] = Object.keys(results[year][month])
                        .sort((a, b) => a - b) 
                        .reduce((dayAcc, day) => {
                            dayAcc[day] = results[year][month][day];
                            return dayAcc;
                        }, {});
                    return monthAcc;
                }, {});
            return acc;
        }, {});

    return orderedResults;
};
