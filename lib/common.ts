export const getSymbolLogo = (symbol: string) => {
    return `/images/coins/${symbol.replace(/USDT$/, "")}.png`;
};
