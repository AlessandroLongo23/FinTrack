export const formatAmount = (amount: number, currencySymbol: string, showCurrency: boolean = true): string => {
    let [whole, decimal] = amount.toFixed(2).split('.');
    whole = Number(whole).toLocaleString();
    const formattedAmount = showCurrency
        ? `${currencySymbol} ${whole}${`<span class="text-[0.8em] opacity-75">.${decimal}</span>`}`
        : `${whole}${`<span class="text-[0.8em] opacity-75">.${decimal}</span>`}`;
    return formattedAmount;
};
