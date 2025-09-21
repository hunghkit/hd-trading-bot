import Card from "@/components/Card";
import Icon from "@/components/Icon";
import Image from "@/components/Image";
import Percent from "@/components/Percent";
import { TickerResponse } from "@/types/exchange";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Line, LineChart, ResponsiveContainer } from "recharts";
import { getSymbolLogo } from "../../../lib/common";

type TopTokensProps = {};

const TopTokens = ({}: TopTokensProps) => {
    const [tickerData, setTickerData] = useState<TickerResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchTickers();
    }, []);

    const fetchTickers = async () => {
        try {
            setIsLoading(true);
            setError(null);

            const response = await fetch("/api/tickers");
            if (!response.ok) {
                throw new Error("Failed to fetch tickers");
            }

            const data: TickerResponse = await response.json();
            setTickerData(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
            console.error("Error fetching tickers:", err);
        } finally {
            setIsLoading(false);
        }
    };

    // Use real data if available, otherwise fall back to mock data
    const displayData = tickerData?.tickers;

    return (
        <Card
            className="flex-1"
            title="Top tokens"
            tooltip="Top 10 tokens by volume from Bitget"
            seeAllUrl="/"
            rightContent={
                <button
                    onClick={fetchTickers}
                    disabled={isLoading}
                    className="p-2 hover:bg-theme-surface-1 rounded-lg transition-colors disabled:opacity-50 text-theme-secondary"
                    title="Refresh tickers"
                >
                    <Icon
                        className={`!w-5 !h-5 fill-theme-secondary transition-colors group-hover:fill-theme-primary ${isLoading ? "animate-spin" : ""}`}
                        name="refresh"
                    />
                </button>
            }
        >
            {isLoading && !displayData ? (
                <div className="flex items-center justify-center h-40">
                    <div className="text-theme-secondary">
                        Loading tickers...
                    </div>
                </div>
            ) : error ? (
                <div className="flex items-center justify-center h-40">
                    <div className="text-red-500">Error: {error}</div>
                </div>
            ) : (
                <div className="-mx-3 pt-6 space-y-1 md:-mx-2">
                    {displayData?.map(item => (
                        <Link
                            className="flex items-center h-20 px-3 rounded-2xl border border-transparent transition-colors hover:border-theme-stroke md:px-2"
                            key={item.id}
                            href={`/token/${item.currencyShort}`}
                        >
                            <div className="mr-5 md:mr-2">
                                <Image
                                    className="crypto-logo w-10 scale-[1.02]"
                                    src={getSymbolLogo(item.currencyShort)}
                                    width={40}
                                    height={40}
                                    alt=""
                                />
                            </div>
                            <div className="min-w-[6rem]">
                                <div className="text-base-1s">
                                    {item.currencyShort}
                                </div>
                                <div className="flex items-center text-caption-1 text-theme-secondary opacity-75">
                                    <div className="text-caption-2 text-theme-secondary opacity-75">
                                        KL: $
                                        {(
                                            (item as any).volume / 1000000
                                        ).toFixed(1)}
                                        M
                                    </div>
                                </div>
                            </div>
                            <div className="w-18 h-9 mx-auto md:w-16">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart
                                        width={300}
                                        height={100}
                                        data={item.itemsCharts}
                                        margin={{
                                            top: 0,
                                            right: 0,
                                            left: 0,
                                            bottom: 0,
                                        }}
                                    >
                                        <Line
                                            type="linear"
                                            dataKey="price"
                                            dot={false}
                                            stroke={
                                                item.percent > 0
                                                    ? "#32AE60"
                                                    : "#F04D1A"
                                            }
                                            strokeWidth={2}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="min-w-[5.5rem] -mb-1.5 text-right">
                                <div className="text-base-1s">{item.price}</div>
                                <Percent
                                    className="text-base-2"
                                    value={item.percent}
                                />
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {/* Last updated timestamp */}
            {tickerData && (
                <div className="mt-4 text-caption-2 text-theme-secondary opacity-50 text-center">
                    Last updated:{" "}
                    {new Date(tickerData.lastUpdated).toLocaleTimeString()}
                    <span className="ml-2 text-green-500">
                        • Live data from Bitget
                    </span>
                </div>
            )}

            {/* Mock data indicator */}
            {!tickerData && !isLoading && !error && (
                <div className="mt-4 text-caption-2 text-theme-secondary opacity-50 text-center">
                    <span className="text-yellow-500">• Using sample data</span>
                </div>
            )}
        </Card>
    );
};

export default TopTokens;
