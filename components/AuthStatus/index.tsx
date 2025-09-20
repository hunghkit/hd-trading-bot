"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";

export function AuthStatus() {
    const { data: session, status } = useSession();

    if (status === "loading") {
        return <div className="text-sm text-gray-500">Loading...</div>;
    }

    if (session) {
        return (
            <div className="flex items-center space-x-4">
                <div className="text-sm">
                    <span className="text-gray-600">Welcome, </span>
                    <span className="font-medium">
                        {session.user?.name || session.user?.email}
                    </span>
                </div>
                <button
                    onClick={() => signOut()}
                    className="text-sm text-blue-600 hover:text-blue-800"
                >
                    Sign out
                </button>
            </div>
        );
    }

    return (
        <div className="flex items-center space-x-4">
            <Link
                href="/sign-in"
                className="text-sm text-blue-600 hover:text-blue-800"
            >
                Sign in
            </Link>
            <Link
                href="/sign-up"
                className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
            >
                Sign up
            </Link>
        </div>
    );
}
