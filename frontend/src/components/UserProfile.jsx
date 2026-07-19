import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiEdit2 } from "react-icons/fi";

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

    const fullName = `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || user?.username;
    const avatarUrl = user?.profilePictureUrl || user?.avatarUrl || "";

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <p className="text-red-500 font-bold">{error}</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 font-sans pb-12">
            <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40 mb-8">
                <div className="max-w-3xl mx-auto px-6 h-16 flex items-center gap-4">
                    <button onClick={() => navigate("/dashboard")} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
                        <FiArrowLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <span className="text-xl font-extrabold text-gray-900">
                        My Profile
                    </span>
                </div>
            </nav>

            <div className="max-w-3xl mx-auto px-4">
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    {/* Header Background */}
                    <div className="h-32 bg-gradient-to-r from-indigo-500 to-purple-500 relative"></div>
                    
                    <div className="px-8 pb-8 relative">
                        {/* Avatar */}
                        <div className="absolute -top-16 left-8">
                            <div className="w-32 h-32 rounded-3xl bg-white p-2 shadow-sm">
                                <div className="w-full h-full rounded-2xl bg-indigo-600 flex items-center justify-center overflow-hidden">
                                    {avatarUrl ? (
                                        <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-4xl font-extrabold text-white">
                                            {(fullName || "U").charAt(0).toUpperCase()}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end pt-4">
                            <button
                                onClick={() => navigate("/account-settings")}
                                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold rounded-xl transition-colors shadow-sm text-sm"
                            >
                                <FiEdit2 /> Edit Profile
                            </button>
                        </div>

                        <div className="mt-8">
                            <h1 className="text-3xl font-extrabold text-gray-900">{fullName}</h1>
                            <p className="text-gray-500 font-medium mt-1">@{user?.username}</p>
                        </div>

                        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Email Address</p>
                                <p className="font-semibold text-gray-900">{user?.email || "Not set"}</p>
                            </div>
                            
                            <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Phone Number</p>
                                <p className="font-semibold text-gray-900">{user?.phone || "Not set"}</p>
                            </div>
                            
                            <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">First Name</p>
                                <p className="font-semibold text-gray-900">{user?.firstName || "Not set"}</p>
                            </div>
                            
                            <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Last Name</p>
                                <p className="font-semibold text-gray-900">{user?.lastName || "Not set"}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserProfile;
