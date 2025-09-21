import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { encrypter } from "../../../../lib/encrypter";

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const exchanges = await prisma.exchange.findMany({
            where: {
                userId: session.user.id,
            },
            select: {
                id: true,
                apiKey: true,
                exchangeId: true,
                name: true,
                logo: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return NextResponse.json({
            exchanges: exchanges.map(exchange => ({
                ...exchange,
                apiKey: encrypter.decrypt(exchange.apiKey),
                createdAt: exchange.createdAt.toISOString(),
                updatedAt: exchange.updatedAt.toISOString(),
            })),
        });
    } catch (error) {
        console.error("Error fetching exchanges:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
