import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

export async function DELETE(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { searchParams } = new URL(request.url);
        const exchangeId = searchParams.get("id");

        if (!exchangeId) {
            return NextResponse.json(
                { error: "Exchange ID is required" },
                { status: 400 }
            );
        }

        // Find the exchange
        const exchange = await prisma.exchange.findUnique({
            where: {
                id: exchangeId,
                userId: session.user.id,
            },
        });

        if (!exchange) {
            return NextResponse.json(
                { error: "Exchange not found" },
                { status: 404 }
            );
        }

        // Delete the exchange
        await prisma.exchange.delete({
            where: {
                id: exchange.id,
            },
        });

        return NextResponse.json({
            message: "Exchange disconnected successfully",
        });
    } catch (error) {
        console.error("Error disconnecting exchange:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
