import { TickerData } from "@/types/exchange";
import { NextRequest, NextResponse } from "next/server";

const ccxt = require("ccxt");

export async function GET(request: NextRequest) {
    try {
        // Create Bitget exchange instance (no API keys needed for public data)
        const exchange = new ccxt.bitget({
            options: {
                timeout: 30000,
                defaultType: "spot",
            },
        });

        // Fetch all tickers from Bitget
        const tickers = await exchange.fetchTickers();

        // Convert to array and sort by volume (24h)
        const tickerArray = Object.values(tickers).map((ticker: any) => ({
            symbol: ticker.symbol,
            volume: ticker.quoteVolume || ticker.baseVolume || 0,
            price: ticker.last || ticker.close || 0,
            change: ticker.change || 0,
            percentage: ticker.percentage || 0,
            info: ticker.info,
        }));

        // Sort by volume and get top 10
        const topTickers = tickerArray
            .filter(ticker => ticker.volume > 0 && ticker.price > 0)
            .sort((a, b) => b.volume - a.volume)
            .slice(0, 3);

        // Transform to match our component structure
        const transformedTickers: TickerData[] = await Promise.all(
            topTickers.map(async (ticker, index) => {
                const symbol = ticker.symbol;
                const baseCurrency = symbol.split("/")[0];

                // Generate chart data (mock for now - in production you'd fetch historical data)
                const itemsCharts = generateMockChartData(
                    ticker.price,
                    ticker.percentage
                );

                return {
                    id: index.toString(),
                    symbol: symbol,
                    currencyFull: baseCurrency,
                    currencyShort: baseCurrency,
                    price: `$${formatPrice(ticker.price)}`,
                    percent: ticker.percentage || 0,
                    volume: ticker.volume,
                    icon: `/images/crypto-icon-${(index % 5) + 1}.png`, // Use existing crypto icons
                    itemsCharts: itemsCharts,
                };
            })
        );

        return NextResponse.json({
            tickers: transformedTickers,
            lastUpdated: new Date().toISOString(),
        });
    } catch (error) {
        console.error("Error fetching tickers:", error);
        return NextResponse.json(
            { error: "Failed to fetch ticker data" },
            { status: 500 }
        );
    }
}

// Helper function to format price
function formatPrice(price: number): string {
    if (price >= 1) {
        return price.toFixed(2);
    } else if (price >= 0.01) {
        return price.toFixed(4);
    } else {
        return price.toFixed(8);
    }
}

// Helper function to generate mock chart data
function generateMockChartData(
    price: number,
    percentage: number
): Array<{ name: string; price: number }> {
    const data = [];
    const basePrice = price / (1 + percentage / 100); // Calculate base price

    for (let i = 1; i <= 12; i++) {
        const variation = (Math.random() - 0.5) * 0.1; // ±5% variation
        const currentPrice = basePrice * (1 + variation);
        data.push({
            name: i.toString(),
            price: Math.max(0, currentPrice),
        });
    }

    return data;
}
