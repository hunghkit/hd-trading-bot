import { authOptions } from "@/lib/auth";
import { encrypter } from "@/lib/encrypter";
import { prisma } from "@/lib/prisma";
import { ExchangeBalance } from "@/types/exchange";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

const ccxt = require("ccxt");

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        // Get all active exchanges for the user
        const exchanges = await prisma.exchange.findMany({
            where: {
                userId: session.user.id,
                isActive: true,
            },
            select: {
                id: true,
                exchangeId: true,
                name: true,
                apiKey: true,
                apiSecret: true,
                password: true,
            },
        });

        if (exchanges.length === 0) {
            return NextResponse.json({
                totalBalance: 0,
                exchanges: [],
                lastUpdated: new Date().toISOString(),
            });
        }

        // Fetch balance from each exchange
        const balancePromises = exchanges.map(async (exchange: any) => {
            try {
                const decryptedApiKey = encrypter.decrypt(exchange.apiKey);
                const decryptedApiSecret = encrypter.decrypt(
                    exchange.apiSecret
                );
                const decryptedPassword = exchange.password
                    ? encrypter.decrypt(exchange.password)
                    : undefined;

                const balanceData = await fetchExchangeBalance(
                    exchange.exchangeId,
                    decryptedApiKey,
                    decryptedApiSecret,
                    decryptedPassword
                );

                return {
                    exchangeId: exchange.exchangeId,
                    exchangeName: exchange.name,
                    ...balanceData,
                };
            } catch (error) {
                console.error(
                    `Error fetching balance for ${exchange.exchangeId}:`,
                    error
                );
                return {
                    exchangeId: exchange.exchangeId,
                    exchangeName: exchange.name,
                    totalBalance: 0,
                    assets: [],
                    error:
                        error instanceof Error
                            ? error.message
                            : "Unknown error",
                };
            }
        });

        const exchangeBalances = await Promise.all(balancePromises);

        // Calculate total balance across all exchanges
        const totalBalance = exchangeBalances.reduce(
            (sum: number, exchange: any) => sum + exchange.totalBalance,
            0
        );

        return NextResponse.json({
            totalBalance,
            exchanges: exchangeBalances,
            lastUpdated: new Date().toISOString(),
        });
    } catch (error) {
        console.error("Error fetching balance:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

// Exchange-specific balance fetching functions
async function fetchExchangeBalance(
    exchangeId: string,
    apiKey: string,
    apiSecret: string,
    password?: string
): Promise<Omit<ExchangeBalance, "exchangeId" | "exchangeName">> {
    switch (exchangeId) {
        case "bitget":
            return await fetchBitgetBalance(apiKey, apiSecret, password);
        default:
            throw new Error(`Unsupported exchange: ${exchangeId}`);
    }
}

// Bitget API integration
async function fetchBitgetBalance(
    apiKey: string,
    secret: string,
    password?: string
) {
    let totalBalance = 0;
    const exchange = new ccxt.bitget({
        apiKey,
        secret,
        password,
        options: {
            timeout: 30000,
            defaultType: "swap",
        },
    });

    const [balanceSwap, balanceSpot] = await Promise.all([
        exchange.fetchBalance({
            defaultType: "swap",
        }),
        exchange.fetchBalance({
            defaultType: "spot",
        }),
    ]);

    totalBalance = balanceSwap.USDT.total + balanceSpot.USDT.total;

    return {
        totalBalance,
        swap: {
            totalBalance: balanceSwap.USDT.total,
            assets: [
                {
                    symbol: "USDT",
                    free: balanceSwap.USDT?.free,
                    total: balanceSwap.USDT?.total,
                    used: balanceSwap.USDT?.used,
                },
            ],
        },
        spot: {
            totalBalance: balanceSpot.USDT.total,
            assets: balanceSpot.info.map((item: any) => ({
                symbol: item.coin,
                free: item.available,
                total: item.total,
                used: item.locked + item.frozen,
            })),
        },
    } as any;
}
