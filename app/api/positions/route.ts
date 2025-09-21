import { authOptions } from "@/lib/auth";
import { encrypter } from "@/lib/encrypter";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
const ccxt = require("ccxt");

// Position data structure for trading positions
export interface Position {
    id: string;
    symbol: string;
    side: "long" | "short";
    size: number;
    entryPrice: number;
    markPrice: number;
    pnl: number;
    pnlPercentage: number;
    margin: number;
    leverage: number;
    exchangeId: string;
    exchangeName: string;
    timestamp: string;
}

export interface PositionsResponse {
    positions: Position[];
    totalPnl: number;
    totalMargin: number;
    lastUpdated: string;
}

// Mock exchange API integration - replace with actual exchange APIs
const fetchPositionsFromExchange = async (
    exchangeId: string,
    apiKey: string,
    secret: string,
    password?: string
): Promise<Position[]> => {
    const exchange = new ccxt.bitget({
        apiKey,
        secret,
        password,
    });

    const data = await exchange.fetchPositions();

    return data.map((position: any) => ({
        id: position.symbol + position.side,
        symbol: position.info.symbol,
        side: position.side,
        leverage: parseFloat(position?.info?.leverage),
        totalFee: parseFloat(position?.info?.totalFee),
        margin: parseFloat(position?.info?.marginSize),
        size: parseFloat(position?.info?.total),
        hedged: position.hedged,
        entryPrice: position.entryPrice,
        markPrice: position.markPrice,
        timestamp: position.timestamp,
        pnlPercentage: position.percentage,
        pnl: position.unrealizedPnl,
        liquidationPrice: position.liquidationPrice,
        exchangeId,
        exchangeName: "Bitget",
    }));
};

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        // Get user's connected exchanges
        const userExchanges = await prisma.exchange.findMany({
            where: {
                userId: session.user.id,
                isActive: true,
            },
        });

        if (userExchanges.length === 0) {
            return NextResponse.json({
                positions: [],
                totalPnl: 0,
                totalMargin: 0,
                lastUpdated: new Date().toISOString(),
            } as PositionsResponse);
        }

        const allPositions: Position[] = [];
        let totalPnl = 0;
        let totalMargin = 0;

        // Fetch positions from each connected exchange
        for (const exchange of userExchanges) {
            try {
                const decryptedApiKey = encrypter.decrypt(exchange.apiKey);
                const decryptedApiSecret = encrypter.decrypt(
                    exchange.apiSecret
                );
                const decryptedPassword = exchange.password
                    ? encrypter.decrypt(exchange.password)
                    : undefined;

                const positions = await fetchPositionsFromExchange(
                    exchange.exchangeId,
                    decryptedApiKey,
                    decryptedApiSecret,
                    decryptedPassword
                );

                allPositions.push(...positions);

                // Calculate totals
                totalPnl += positions.reduce((sum, pos) => sum + pos.pnl, 0);
                totalMargin += positions.reduce(
                    (sum, pos) => sum + pos.margin,
                    0
                );
            } catch (error) {
                console.error(
                    `Error fetching positions from ${exchange.name}:`,
                    error
                );
                // Continue with other exchanges even if one fails
            }
        }

        const response: PositionsResponse = {
            positions: allPositions,
            totalPnl,
            totalMargin,
            lastUpdated: new Date().toISOString(),
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error("Error fetching positions:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
