export const formatDate = (date) => {
    if (!(date instanceof Date)) {
        throw new Error('Invalid date object');
    }
    return {
        year: date.getFullYear(),
        month: date.getMonth(),
        day: date.getDate(),
        weekDay: date.getDay()
    };
};

export const getOrdinalSuffix = (day) => {
    if (day === 1) return 'st';
    if (day === 2) return 'nd';
    if (day === 3) return 'rd';
    return 'th';
};

export const divideByDate = (transactions) => {
    if (!Array.isArray(transactions)) {
        throw new Error('Transactions must be an array');
    }

    return transactions.reduce((acc, transaction) => {
        const { year, month, day } = formatDate(transaction.date);
        
        acc[year] = acc[year] || {};
        acc[year][month] = acc[year][month] || {};
        acc[year][month][day] = acc[year][month][day] || [];
        
        acc[year][month][day].push(transaction);
        return acc;
    }, {});
}; 