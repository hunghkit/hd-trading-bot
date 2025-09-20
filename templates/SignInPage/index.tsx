"use client";

import { useState } from "react";
import { useColorMode } from "@chakra-ui/react";
import Link from "next/link";
import Login from "@/components/Login";
import Field from "@/components/Field";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

const SignInPage = () => {
    const { colorMode } = useColorMode();
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const result = await signIn("credentials", {
                email,
                password,
                redirect: false,
            });

            if (result?.error) {
                setError("Invalid email or password");
            } else {
                router.push("/");
                router.refresh();
            }
        } catch (error) {
            setError("Sign in failed. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Login title="Sign in" image="/images/login-pic-1.png" signIn>
            <form onSubmit={handleSubmit}>
                <Field
                    className="mb-3"
                    placeholder="Enter your email"
                    icon="envelope"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                />
                <Field
                    className="mb-3"
                    placeholder="Enter your password"
                    icon="password"
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                />
                {error && (
                    <div className="text-red-500 text-sm mb-3 text-center">
                        {error}
                    </div>
                )}
                <button
                    type="submit"
                    disabled={isLoading}
                    className="btn-primary w-full mb-3 mt-3"
                >
                    {isLoading ? "Signing In..." : "Start trading"}
                </button>
            </form>
        </Login>
    );
};

export default SignInPage;
