export const capitalize = (str) => {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

export const groupTransactionsByCategory = (transactions) => {
    const groupedByCategory = transactions.reduce((acc, transaction) => {
        let { category, amount } = transaction;
        
        if (acc[category])
            acc[category] += parseFloat(amount);
        else
            acc[category] = parseFloat(amount);
        
        return acc;
    }, {});
    
    return Object.entries(groupedByCategory).map(([category, total]) => ({
        name: category,
        total: total
    }));
}

export const divideByDate = (transactions) => {
    const results = {};

    for (const transaction of transactions) {
        const year = transaction.date.getFullYear();
        const month = transaction.date.getMonth();
        const day = transaction.date.getDate();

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
