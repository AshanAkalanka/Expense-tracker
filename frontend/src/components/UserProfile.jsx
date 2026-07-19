import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const UserProfile = () => {
    const [user, setUser] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const token = localStorage.getItem("token") || sessionStorage.getItem("token");

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await axios.get("/api/users/me", {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setUser(res.data);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to load profile");
            } finally {
                setLoading(false);
            }
        };
        fetchUser();
    }, [token]);

    const fullName =
        `${user?.firstName || ""} ${user?.lastName || ""}`.trim() ||
        user?.username;

    const avatarUrl = user?.profilePictureUrl || user?.avatarUrl || "";

    if (loading) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <p className="text-gray-400 text-sm">Loading profile…</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <p className="text-red-400 text-sm">{error}</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[radial-gradient(1200px_650px_at_top,#111827,#000)] flex items-center justify-center px-4">
            <div className="w-full max-w-xl text-white text-center">

                {/* Title */}
                <h1 className="mt-6 text-4xl font-extrabold">
                    My Profile
                </h1>
                <p className="mt-2 text-gray-300 text-sm">
                    Account information
                </p>

                {/* Avatar */}
                <div className="mt-10 flex flex-col items-center">
                    <div className="w-24 h-24 rounded-full bg-green-500 text-black flex items-center justify-center overflow-hidden">
                        {avatarUrl ? (
                            <img
                                src={avatarUrl}
                                alt="Profile"
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <span className="text-3xl font-extrabold">
                {(fullName || "U").charAt(0).toUpperCase()}
              </span>
                        )}
                    </div>

                    <p className="mt-4 text-xl font-bold">{fullName}</p>
                    <p className="text-gray-400 text-sm">@{user?.username}</p>
                </div>

                {/* Details (NO BOXES) */}
                <div className="mt-10 space-y-4 text-left max-w-sm mx-auto">

                    <div>
                        <p className="text-xs text-gray-400 uppercase tracking-wide">
                            Email
                        </p>
                        <p className="text-gray-200">{user?.email || "-"}</p>
                    </div>

                    <div className="flex justify-between gap-6">
                        <div>
                            <p className="text-xs text-gray-400 uppercase tracking-wide">
                                First name
                            </p>
                            <p className="text-gray-200">{user?.firstName || "-"}</p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-400 uppercase tracking-wide">
                                Last name
                            </p>
                            <p className="text-gray-200">{user?.lastName || "-"}</p>
                        </div>
                    </div>

                    <div>
                        <p className="text-xs text-gray-400 uppercase tracking-wide">
                            Phone
                        </p>
                        <p className="text-gray-200">{user?.phone || "-"}</p>
                    </div>

                </div>

                {/* Small buttons */}
                <div className="mt-10 flex justify-center gap-4">
                    <button
                        onClick={() => navigate("/account-settings")}
                        className="px-5 py-2 rounded-full bg-green-500 text-black text-sm font-semibold hover:brightness-110"
                    >
                        Edit
                    </button>

                    <button
                        onClick={() => navigate("/dashboard")}
                        className="px-5 py-2 rounded-full bg-white/10 text-gray-200 text-sm hover:bg-white/20"
                    >
                        Back
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UserProfile;
