import { authOptions } from "@/lib/auth";
import { encrypter } from "@/lib/encrypter";
import { prisma } from "@/lib/prisma";
import { ConnectExchangeRequest } from "@/types/exchange";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const body: ConnectExchangeRequest = await request.json();
        const { exchangeId, apiKey, apiSecret, password } = body;

        // Validate required fields
        if (!exchangeId || !apiKey || !apiSecret) {
            return NextResponse.json(
                { error: "Exchange ID, API Key, and API Secret are required" },
                { status: 400 }
            );
        }

        // Get exchange info from available exchanges
        const exchangeInfo = await getExchangeInfo(exchangeId);
        if (!exchangeInfo) {
            return NextResponse.json(
                { error: "Invalid exchange ID" },
                { status: 400 }
            );
        }

        // Encrypt sensitive data
        const encryptedApiKey = encrypter.encrypt(apiKey);
        const encryptedApiSecret = encrypter.encrypt(apiSecret);
        const encryptedPassword = password ? encrypter.encrypt(password) : null;

        // Check if user already has this exchange connected
        const existingExchange = await prisma.exchange.findUnique({
            where: {
                userId_exchangeId_apiKey: {
                    userId: session.user.id,
                    apiKey: apiKey,
                    exchangeId: exchangeId,
                },
            },
        });

        if (existingExchange) {
            // Update existing exchange
            const updatedExchange = await prisma.exchange.update({
                where: {
                    id: existingExchange.id,
                },
                data: {
                    apiKey: encryptedApiKey,
                    apiSecret: encryptedApiSecret,
                    password: encryptedPassword,
                    isActive: true,
                    updatedAt: new Date(),
                },
            });

            return NextResponse.json({
                message: "Exchange updated successfully",
                exchange: {
                    id: updatedExchange.id,
                    apiKey: encrypter.decrypt(updatedExchange.apiKey),
                    exchangeId: updatedExchange.exchangeId,
                    name: updatedExchange.name,
                    logo: updatedExchange.logo,
                    isActive: updatedExchange.isActive,
                },
            });
        } else {
            // Create new exchange connection
            const newExchange = await prisma.exchange.create({
                data: {
                    userId: session.user.id,
                    exchangeId: exchangeId,
                    name: exchangeInfo.name,
                    logo: exchangeInfo.logo,
                    apiKey: encryptedApiKey,
                    apiSecret: encryptedApiSecret,
                    password: encryptedPassword,
                    isActive: true,
                },
            });

            return NextResponse.json({
                message: "Exchange connected successfully",
                exchange: {
                    id: newExchange.id,
                    exchangeId: newExchange.exchangeId,
                    apiKey: encrypter.decrypt(newExchange.apiKey),
                    name: newExchange.name,
                    logo: newExchange.logo,
                    isActive: newExchange.isActive,
                },
            });
        }
    } catch (error) {
        console.error("Error connecting exchange:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

// Helper function to get exchange info
async function getExchangeInfo(exchangeId: string) {
    // This would typically come from a database or config file
    // For now, we'll use a simple mapping
    const exchanges = {
        bitget: {
            name: "Bitget",
            logo: "/images/exchanges/bitget.png",
        },
        binance: {
            name: "Binance",
            logo: "/images/exchanges/binance.png",
        },
        coinbase: {
            name: "Coinbase",
            logo: "/images/exchanges/coinbase.png",
        },
    };

    return exchanges[exchangeId as keyof typeof exchanges] || null;
}
