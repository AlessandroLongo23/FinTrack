export const formatAmount = (amount, currency) => {
    let [whole, decimal] = amount.toLocaleString().split('.');
    decimal = decimal?.padEnd(2, '0') || '00';
    let formattedAmount = `${currency} ${whole}${`<span class="text-[0.8em] opacity-75">.${decimal}</span>`}`;
    return formattedAmount;

}; 