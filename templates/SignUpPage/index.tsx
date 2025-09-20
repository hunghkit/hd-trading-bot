"use client";

import { useState } from "react";
import { useColorMode } from "@chakra-ui/react";
import Link from "next/link";
import Login from "@/components/Login";
import Field from "@/components/Field";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

const SignUpPage = () => {
    const { colorMode, setColorMode } = useColorMode();
    const router = useRouter();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        // Validate form
        if (password !== confirmPassword) {
            setError("Passwords do not match");
            setIsLoading(false);
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters");
            setIsLoading(false);
            return;
        }

        try {
            // Register user
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name,
                    email,
                    password,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Registration failed");
            }

            // Sign in the user after successful registration
            const result = await signIn("credentials", {
                email,
                password,
                redirect: false,
            });

            if (result?.error) {
                setError("Registration successful but sign in failed");
            } else {
                router.push("/");
                router.refresh();
            }
        } catch (error) {
            setError(
                error instanceof Error ? error.message : "Registration failed"
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Login
            title="Future of crypto trading"
            description="Gain an edge in crypto trading with AI-powered predictive analytics."
            image="/images/login-pic-1.png"
        >
            <form onSubmit={handleSubmit}>
                <Field
                    className="mb-3"
                    placeholder="Enter your name"
                    icon="info"
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                />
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
                <Field
                    className="mb-3"
                    placeholder="Confirm your password"
                    icon="password"
                    type="password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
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
                    {isLoading ? "Creating Account..." : "Continue"}
                </button>
            </form>
            <div className="text-caption-1 text-theme-secondary">
                By signing up, you agree to the{" "}
                <Link
                    className="text-theme-primary transition-colors hover:text-primary-1"
                    href="/"
                >
                    Terms of Use
                </Link>
                ,{" "}
                <Link
                    className="text-theme-primary transition-colors hover:text-primary-1"
                    href="/"
                >
                    Privacy Notice
                </Link>
                , and{" "}
                <Link
                    className="text-theme-primary transition-colors hover:text-primary-1"
                    href="/"
                >
                    Cookie Notice
                </Link>
                .
            </div>
        </Login>
    );
};

export default SignUpPage;
