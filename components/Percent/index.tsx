import Icon from "@/components/Icon";

type PercentProps = {
    className?: string;
    value: number;
    size?: number;
    prefix?: boolean;
};

const Percent = ({ className, value, size, prefix = true }: PercentProps) => (
    <div className={`inline-flex items-center ${className || ""}`}>
        {prefix && (
            <Icon
                className={`${
                    value > 0 ? "fill-theme-green" : "fill-theme-red rotate-180"
                } ${size && size > 0 ? `!w-${size} !h-${size}` : ""}`}
                name="triangle-up"
            />
        )}
        <div
            className={`${prefix ? "ml" : "mr"}-1 ${
                value > 0 ? "text-theme-green" : "text-theme-red"
            }`}
        >
            {value > 0 ? value : value.toString().slice(1)}%
        </div>
        {!prefix && (
            <Icon
                className={`${
                    value > 0 ? "fill-theme-green" : "fill-theme-red rotate-180"
                } ${size && size > 0 ? `!w-${size} !h-${size}` : ""}`}
                name="triangle-up"
            />
        )}
    </div>
);

export default Percent;
