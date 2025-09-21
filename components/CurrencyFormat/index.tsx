type CurrencyFormatProps = {
    className?: string;
    value: number;
    currency?: string;
    sameColor?: boolean;
};

const CurrencyFormat = ({
    className,
    value,
    currency,
    sameColor,
}: CurrencyFormatProps) => {
    const parts = value.toFixed(2).toString().split(".");
    const integerPart = parseFloat(
        parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",")
    );
    const decimalPart = parts[1];
    const prefix = integerPart > 0 ? "" : "-";

    return (
        <div className={className || ""}>
            {prefix}
            {currency}
            {""}
            {Math.abs(integerPart)}
            <span
                className={`${sameColor ? "" : "text-theme-tertiary"}`}
            >{`.${decimalPart}`}</span>
        </div>
    );
};

export default CurrencyFormat;
