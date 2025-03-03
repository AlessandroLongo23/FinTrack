export const formatAmount = (amount, currency, showCurrency = true) => {
    let [whole, decimal] = amount.toFixed(2).split('.');
    whole = Number(whole).toLocaleString();
    let formattedAmount = showCurrency 
        ? `${currency} ${whole}${`<span class="text-[0.8em] opacity-75">.${decimal}</span>`}`
        : `${whole}${`<span class="text-[0.8em] opacity-75">.${decimal}</span>`}`;
    return formattedAmount;
};