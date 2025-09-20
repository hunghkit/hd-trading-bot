"use client";

import Field from "@/components/Field";
import Switch from "@/components/Switch";
import { useState } from "react";
import Details from "../Details";

type SecurityProps = {};

const Security = ({}: SecurityProps) => {
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [googleAuthenticator, setGoogleAuthenticator] = useState(true);
    const [addressVerification, setAddressVerification] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const items = [
        {
            title: "Google Authenticator (2FA)",
            content:
                "Use the Authenticator to get verification codes for better security.",
            value: googleAuthenticator,
            setValue: setGoogleAuthenticator,
        },
        {
            title: "E-mail address verification (2FA)",
            content:
                "Use the Authenticator to get verification codes for better security.",
            value: addressVerification,
            setValue: setAddressVerification,
        },
    ];

    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");
        setSuccess("");

        // Validate form
        if (newPassword !== confirmPassword) {
            setError("New passwords do not match");
            setIsLoading(false);
            return;
        }

        if (newPassword.length < 6) {
            setError("New password must be at least 6 characters");
            setIsLoading(false);
            return;
        }

        try {
            const response = await fetch("/api/user/password", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    currentPassword,
                    newPassword,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to update password");
            }

            setSuccess("Password updated successfully!");
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to update password"
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Details
            title="Password"
            desciption="Remember not to store your password in your email or cloud and don't share it with anyone."
            colorImage="bg-theme-yellow-100"
        >
            <form onSubmit={handlePasswordChange}>
                <div className="space-y-6">
                    <Field
                        label="Current password"
                        placeholder="Current password"
                        type="password"
                        value={currentPassword}
                        onChange={e => setCurrentPassword(e.target.value)}
                        required
                    />
                    <Field
                        label="New password"
                        placeholder="New password"
                        type="password"
                        note="Minimum 6 characters"
                        value={newPassword}
                        onChange={e => setNewPassword(e.target.value)}
                        required
                    />
                    <Field
                        label="Confirm new password"
                        placeholder="Confirm new password"
                        type="password"
                        note="Minimum 6 characters"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        required
                    />

                    {error && (
                        <div className="text-red-500 text-sm">{error}</div>
                    )}

                    {success && (
                        <div className="text-green-500 text-sm">{success}</div>
                    )}
                </div>
                <button
                    type="submit"
                    disabled={isLoading}
                    className="btn-secondary mt-8"
                >
                    {isLoading ? "Updating..." : "Update password"}
                </button>
            </form>

            <div className="mt-10 space-y-6">
                {items.map((item, index) => (
                    <div className="flex items-center" key={index}>
                        <div className="grow pr-6">
                            <div className="text-base-2">{item.title}</div>
                            <div className="text-caption-2m text-theme-tertiary">
                                {item.content}
                            </div>
                        </div>
                        <Switch
                            value={item.value}
                            setValue={() => item.setValue(!item.value)}
                        />
                    </div>
                ))}
            </div>
        </Details>
    );
};

export default Security;
