"use client";

import Field from "@/components/Field";
import Image from "@/components/Image";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Details from "../Details";

type ProfileProps = {};

const Profile = ({}: ProfileProps) => {
    const { data: session, update } = useSession();
    const [displayName, setDisplayName] = useState("");
    const [email, setEmail] = useState("");
    const [image, setImage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingProfile, setIsLoadingProfile] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Load user profile data
    useEffect(() => {
        const loadProfile = async () => {
            try {
                const response = await fetch("/api/user/profile");
                if (response.ok) {
                    const data = await response.json();
                    setDisplayName(data.user.name || "");
                    setEmail(data.user.email || "");
                    setImage(data.user.image || "");
                }
            } catch (error) {
                console.error("Failed to load profile:", error);
            } finally {
                setIsLoadingProfile(false);
            }
        };

        loadProfile();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");
        setSuccess("");

        try {
            const response = await fetch("/api/user/profile", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name: displayName,
                    email,
                    image,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to update profile");
            }

            setSuccess("Profile updated successfully!");

            // Update the session with new data
            await update({
                ...session,
                user: {
                    ...session?.user,
                    name: displayName,
                    email,
                    image,
                },
            });
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to update profile"
            );
        } finally {
            setIsLoading(false);
        }
    };

    const handleImageChange = async (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0];
        if (file) {
            setIsLoading(true);
            setError("");

            try {
                const formData = new FormData();
                formData.append("image", file);

                const response = await fetch("/api/user/upload-image", {
                    method: "POST",
                    body: formData,
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "Failed to upload image");
                }

                setImage(data.imageUrl);
                setSuccess("Profile picture updated successfully!");

                // Update the session with new image
                await update({
                    ...session,
                    user: {
                        ...session?.user,
                        image: data.imageUrl,
                    },
                });
            } catch (error) {
                setError(
                    error instanceof Error
                        ? error.message
                        : "Failed to upload image"
                );
            } finally {
                setIsLoading(false);
            }
        }
    };

    if (isLoadingProfile) {
        return (
            <Details title="Profile" image="/images/profile-main.png">
                <div className="flex items-center justify-center py-8">
                    <div className="text-theme-secondary">
                        Loading profile...
                    </div>
                </div>
            </Details>
        );
    }

    return (
        <Details title="Profile">
            <form onSubmit={handleSubmit}>
                <div className="space-y-6">
                    <div className="">
                        <div className="mb-1 text-base-2">Avatar</div>
                        <div className="mb-3 text-body-2s text-theme-secondary">
                            Upload a profile picture
                        </div>
                        <div className="flex items-center">
                            <div className="shrink-0 mr-5">
                                <Image
                                    className="w-20 h-20 rounded-full object-cover"
                                    src={image || "/images/avatar.jpg"}
                                    width={80}
                                    height={80}
                                    alt="Profile"
                                />
                            </div>
                            <div className="flex flex-col">
                                <input
                                    type="file"
                                    id="avatar-upload"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="hidden"
                                />
                                <label
                                    htmlFor="avatar-upload"
                                    className="btn-gray shrink-0 mr-12 cursor-pointer"
                                >
                                    Change avatar
                                </label>
                                <div className="max-w-[calc(50%-0.75rem)] ml-auto text-caption-2m text-theme-tertiary md:hidden">
                                    Update your avatar by clicking the button
                                    above. 288x288 px size recommended in PNG or
                                    JPG format only.
                                </div>
                            </div>
                        </div>
                    </div>

                    <Field
                        className="w-full"
                        label="Display Name"
                        placeholder="Enter your display name"
                        value={displayName}
                        onChange={e => setDisplayName(e.target.value)}
                        required
                    />

                    <Field
                        className="w-full"
                        label="Email"
                        placeholder="Enter your email address"
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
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
                    className="btn-secondary mt-6 md:w-full"
                >
                    {isLoading ? "Saving..." : "Save Changes"}
                </button>
            </form>
        </Details>
    );
};

export default Profile;
