import Card from "@/components/Card";
import CurrencyFormat from "@/components/CurrencyFormat";
import { BalanceResponse } from "@/types/exchange";
import { useColorMode } from "@chakra-ui/color-mode";
import { useEffect, useState } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";

import { chartBalanceHome } from "@/mocks/charts";
import Icon from "../../../components/Icon";

const duration = [
    {
        id: "0",
        title: "All time",
    },
    {
        id: "1",
        title: "Month",
    },
    {
        id: "2",
        title: "Year",
    },
];

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="p-5 bg-theme-on-surface-1 border border-theme-stroke rounded-xl shadow-depth-1 md:p-3">
                <div className="mb-0.5 text-caption-2m text-theme-secondary opacity-75 dark:opacity-100">
                    {label}
                </div>
                <CurrencyFormat
                    className="text-h5 md:text-title-1s"
                    currency="$"
                    value={payload[0].value}
                />
            </div>
        );
    }

    return null;
};

type BalanceProps = {};

const Balance = ({}: BalanceProps) => {
    const [time, setTime] = useState(duration[0]);
    const [balanceData, setBalanceData] = useState<BalanceResponse | null>(
        null
    );
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { colorMode } = useColorMode();
    const isDarkMode = colorMode === "dark";

    useEffect(() => {
        fetchBalance();
    }, []);

    const fetchBalance = async () => {
        try {
            setIsLoading(true);
            setError(null);

            const response = await fetch("/api/balance");
            if (!response.ok) {
                throw new Error("Failed to fetch balance");
            }

            const data: BalanceResponse = await response.json();
            setBalanceData(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
            console.error("Error fetching balance:", err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card
            title="Balance"
            arrowTitle
            option={time}
            setOption={setTime}
            options={duration}
            rightContent={
                <button
                    onClick={fetchBalance}
                    disabled={isLoading}
                    className="p-2 hover:bg-theme-surface-1 rounded-lg transition-colors disabled:opacity-50 text-theme-secondary"
                    title="Refresh balance"
                >
                    <Icon
                        className={`!w-5 !h-5 fill-theme-secondary transition-colors group-hover:fill-theme-primary ${isLoading ? "animate-spin" : ""}`}
                        name="refresh"
                    />
                </button>
            }
        >
            <div className="flex items-end md:mt-4">
                {isLoading && !balanceData ? (
                    <div className="text-h1 md:text-h3 text-theme-secondary">
                        Loading...
                    </div>
                ) : error ? (
                    <div className="text-h1 md:text-h3 text-red-500">
                        Error: {error}
                    </div>
                ) : (
                    <>
                        <CurrencyFormat
                            className="text-h1 md:text-h3"
                            value={balanceData?.totalBalance || 0}
                            currency="$"
                        />
                    </>
                )}
            </div>

            {/* Exchange breakdown */}
            {balanceData && balanceData.exchanges.length > 0 && (
                <div className="mt-4 space-y-2">
                    <div className="space-y-1">
                        {balanceData.exchanges.map(exchange => (
                            <div
                                key={exchange.exchangeId}
                                className="flex justify-between items-center text-caption-1"
                            >
                                <div className="flex items-center space-x-2">
                                    <div className="w-4 h-4 bg-theme-surface-1 rounded-full flex items-center justify-center">
                                        <div className="w-2 h-2 bg-theme-primary rounded-full"></div>
                                    </div>
                                    <span className="text-theme-secondary">
                                        {exchange.exchangeName}
                                    </span>
                                    {exchange.error && (
                                        <span className="text-red-500 text-xs">
                                            (Error)
                                        </span>
                                    )}
                                </div>
                                <CurrencyFormat
                                    className="text-caption-1"
                                    value={exchange.totalBalance}
                                    currency="$"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* No exchanges connected message */}
            {balanceData && balanceData.exchanges.length === 0 && (
                <div className="mt-4 p-3 bg-theme-surface-1 rounded-lg">
                    <div className="text-caption-1 text-theme-secondary text-center">
                        No exchanges connected. Connect an exchange in Settings
                        to view your balance.
                    </div>
                </div>
            )}

            {/* Last updated timestamp */}
            {balanceData && (
                <div className="mt-2 text-caption-2 text-theme-secondary opacity-50 text-center">
                    Last updated:{" "}
                    {new Date(balanceData.lastUpdated).toLocaleTimeString()}
                </div>
            )}

            <div className="h-[14rem] -mb-2">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                        width={730}
                        height={250}
                        data={chartBalanceHome}
                        margin={{ top: 0, right: 6, left: 6, bottom: 0 }}
                    >
                        <defs>
                            <linearGradient
                                id="color"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                            >
                                <stop
                                    offset="5%"
                                    stopColor="#9CC5FF"
                                    stopOpacity={0.13}
                                />
                                <stop
                                    offset="95%"
                                    stopColor="#B9D6FF"
                                    stopOpacity={0}
                                />
                            </linearGradient>
                        </defs>
                        <XAxis
                            dataKey="name"
                            tickLine={false}
                            stroke={isDarkMode ? "#272B30" : "#EFEFEF"}
                            tick={{
                                fontSize: 12,
                                fontWeight: "500",
                                opacity: 0.75,
                                fill: "#6F767E",
                            }}
                            dy={4}
                        />
                        <Tooltip
                            content={<CustomTooltip />}
                            cursor={{
                                stroke: isDarkMode ? "#272B30" : "#EFEFEF",
                                strokeWidth: 1,
                                fill: "transparent",
                            }}
                            wrapperStyle={{ outline: "none" }}
                        />
                        <Area
                            type="monotone"
                            dataKey="price"
                            stroke="#0C68E9"
                            fillOpacity={1}
                            fill="url(#color)"
                            activeDot={{
                                r: 6,
                                stroke: isDarkMode ? "#1A1D1F" : "#FCFCFC",
                                strokeWidth: 3,
                            }}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </Card>
    );
};

export default Balance;
