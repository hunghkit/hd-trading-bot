"use client";

import Card from "@/components/Card";
import CurrencyFormat from "@/components/CurrencyFormat";
import Icon from "@/components/Icon";
import Image from "@/components/Image";
import Percent from "@/components/Percent";
import { useEffect, useState } from "react";

import { Position, PositionsResponse } from "@/types/exchange";
import { getSymbolLogo } from "../../../lib/common";

type AllPositionsProps = {};

const AllPositions = ({}: AllPositionsProps) => {
    const [positions, setPositions] = useState<Position[]>([]);
    const [totalPnl, setTotalPnl] = useState(0);
    const [totalMargin, setTotalMargin] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const fetchPositions = async () => {
        try {
            setLoading(true);
            const response = await fetch("/api/positions");

            if (!response.ok) {
                throw new Error("Failed to fetch positions");
            }

            const data: PositionsResponse = await response.json();
            setPositions(data.positions);
            setTotalPnl(data.totalPnl);
            setTotalMargin(data.totalMargin);
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPositions();
    }, []);

    const getSideColor = (side: "long" | "short") => {
        return side === "long" ? "text-green-500" : "text-red-500";
    };

    if (error) {
        return (
            <Card
                className="grow"
                title="All Positions"
                tooltip="Your trading positions across all connected exchanges"
            >
                <div className="mt-5 flex items-center justify-center py-8">
                    <div className="text-center">
                        <Icon
                            name="alert-circle"
                            className="w-12 h-12 text-red-500 mx-auto mb-3"
                        />
                        <p className="text-red-500 mb-2">
                            Error loading positions
                        </p>
                        <p className="text-theme-secondary text-sm">{error}</p>
                    </div>
                </div>
            </Card>
        );
    }

    return (
        <Card
            className="grow"
            title="All Positions"
            tooltip="Your trading positions across all connected exchanges"
            rightContent={
                <button
                    className="group w-9 h-9 border-2 border-theme-stroke rounded-xl text-0 transition-colors hover:bg-theme-stroke"
                    onClick={() => fetchPositions()}
                >
                    <Icon
                        className={`!w-5 !h-5 fill-theme-secondary transition-colors group-hover:fill-theme-primary ${loading ? "animate-spin" : ""}`}
                        name="refresh"
                    />
                </button>
            }
        >
            {/* Summary Stats */}
            <div className="mt-5 mb-6 grid grid-cols-2 gap-4">
                <div className="bg-theme-surface rounded-lg p-4">
                    <div className="text-caption-2m text-theme-secondary mb-1">
                        Total P&L
                    </div>
                    <div
                        className={`text-lg font-semibold ${totalPnl >= 0 ? "text-green-500" : "text-red-500"}`}
                    >
                        <CurrencyFormat value={totalPnl} currency="$" />
                    </div>
                </div>
                <div className="bg-theme-surface rounded-lg p-4">
                    <div className="text-caption-2m text-theme-secondary mb-1">
                        Total Margin
                    </div>
                    <div className="text-lg font-semibold text-theme-primary">
                        <CurrencyFormat value={totalMargin} currency="$" />
                    </div>
                </div>
            </div>

            {positions.length === 0 ? (
                loading ? (
                    <div className="mt-5 flex items-center justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-theme-primary"></div>
                        <span className="ml-3 text-theme-secondary">
                            Loading positions...
                        </span>
                    </div>
                ) : (
                    <div className="mt-5 flex items-center justify-center py-8">
                        <div className="text-center">
                            <Icon
                                name="trending-up"
                                className="w-12 h-12 text-theme-secondary mx-auto mb-3"
                            />
                            <p className="text-theme-secondary mb-2">
                                No active positions
                            </p>
                            <p className="text-theme-secondary text-sm">
                                Connect exchanges to view your trading positions
                            </p>
                        </div>
                    </div>
                )
            ) : (
                <div className="-mx-6 md:-mx-4">
                    <table className="w-full">
                        <thead>
                            <tr>
                                <th className="pl-6 py-3 text-left text-caption-2m text-theme-secondary md:pl-4">
                                    Symbol
                                </th>
                                <th className="pl-4 py-3 text-left text-caption-2m text-theme-secondary">
                                    Side
                                </th>
                                <th className="pl-4 py-3 text-left text-caption-2m text-theme-secondary">
                                    Size
                                </th>
                                <th className="pl-4 py-3 text-left text-caption-2m text-theme-secondary md:hidden">
                                    Entry Price
                                </th>
                                <th className="pl-4 py-3 text-left text-caption-2m text-theme-secondary md:hidden">
                                    Mark Price
                                </th>
                                <th className="pl-4 py-3 text-left text-caption-2m text-theme-secondary">
                                    P&L
                                </th>
                                <th className="pl-4 py-3 text-left text-caption-2m text-theme-secondary">
                                    Exchange
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {positions.map(position => (
                                <tr
                                    key={position.id}
                                    className="hover:bg-theme-surface/50 transition-colors"
                                >
                                    <td className="border-t border-theme-stroke pl-6 py-3 md:pl-4">
                                        <div className="inline-flex items-center text-base-1s">
                                            <div className="crypto-logo shrink-0 mr-4">
                                                <Image
                                                    className="w-8 opacity-100"
                                                    src={getSymbolLogo(
                                                        position.symbol
                                                    )}
                                                    width={32}
                                                    height={32}
                                                    alt={position.symbol}
                                                />
                                            </div>
                                            <div>
                                                <div className="font-medium">
                                                    {position.symbol}
                                                </div>
                                                <div className="text-xs text-theme-secondary">
                                                    {position.leverage}x
                                                    leverage
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="border-t border-theme-stroke pl-4 py-3">
                                        <div
                                            className={`inline-flex items-center ${getSideColor(position.side)}`}
                                        >
                                            <span className="font-medium capitalize">
                                                {position.side}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="border-t border-theme-stroke pl-4 py-3">
                                        <div className="text-base-1s">
                                            <CurrencyFormat
                                                value={position.size}
                                            />
                                        </div>
                                    </td>
                                    <td className="border-t border-theme-stroke pl-4 py-3 text-base-1s text-theme-secondary md:hidden">
                                        <CurrencyFormat
                                            value={position.entryPrice}
                                            currency="$"
                                        />
                                    </td>
                                    <td className="border-t border-theme-stroke pl-4 py-3 text-base-1s text-theme-secondary md:hidden">
                                        <CurrencyFormat
                                            value={position.markPrice}
                                            currency="$"
                                        />
                                    </td>
                                    <td className="border-t border-theme-stroke pl-4 py-3">
                                        <div className="text-left">
                                            <div
                                                className={`text-base-1s font-medium ${position.pnl >= 0 ? "text-green-500" : "text-red-500"}`}
                                            >
                                                <CurrencyFormat
                                                    value={position.pnl}
                                                    currency="$"
                                                />
                                            </div>
                                            <Percent
                                                className={`text-xs ${position.pnlPercentage >= 0 ? "text-green-500" : "text-red-500"}`}
                                                value={position.pnlPercentage}
                                                size={3}
                                                prefix={false}
                                            />
                                        </div>
                                    </td>
                                    <td className="border-t border-theme-stroke pl-4 py-3">
                                        <div className="text-base-1s text-theme-secondary">
                                            {position.exchangeName}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </Card>
    );
};

export default AllPositions;
