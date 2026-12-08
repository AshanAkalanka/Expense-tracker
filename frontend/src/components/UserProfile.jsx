import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    AtSign,
    Camera,
    Mail,
    Pencil,
    Phone,
    Settings,
    UserRound,
    WalletCards,
} from "lucide-react";

const Detail = ({ icon: Icon, label, value }) => (
    <div className="min-w-0">
        <div className="mb-1.5 flex items-center gap-2 text-xs font-bold text-slate-400">
            <Icon className="h-3.5 w-3.5 text-purple-500" />
            <span>{label}</span>
        </div>
        <p className="truncate text-sm font-bold text-slate-800">{value || "Not provided"}</p>
    </div>
);

const UserProfile = () => {
    const [user, setUser] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await axios.get("/api/users/me", {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setUser(response.data);
            } catch (requestError) {
                setError(requestError.response?.data?.message || "Failed to load profile");
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, [token]);

    if (loading) {
        return (
            <div className="flex min-h-[65vh] items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-purple-100 border-t-purple-600" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="mx-auto flex min-h-[65vh] max-w-xl items-center justify-center px-4 text-center">
                <div>
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-red-50 text-red-600">
                        <UserRound className="h-5 w-5" />
                    </div>
                    <p className="font-bold text-red-600">{error}</p>
                    <button type="button" onClick={() => navigate("/dashboard")} className="mt-4 text-sm font-bold text-purple-700 hover:text-purple-800">
                        Return to dashboard
                    </button>
                </div>
            </div>
        );
    }

    const fullName = `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || user?.username || "Your account";
    const avatarUrl = user?.profilePictureUrl || user?.avatarUrl || "";
    const initial = fullName.charAt(0).toUpperCase();

    return (
        <div className="mx-auto w-full max-w-5xl pb-10">
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <button
                        type="button"
                        onClick={() => navigate("/dashboard")}
                        className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition-colors hover:text-purple-700"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Dashboard
                    </button>
                    <h1 className="font-light text-3xl text-slate-950">Your details</h1>
                    <p className="mt-1 text-sm font-medium text-slate-500">Review your personal and account information.</p>
                </div>
                <button
                    type="button"
                    onClick={() => navigate("/account-settings")}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-purple-600 px-4 text-sm font-bold text-white shadow-sm shadow-purple-200 transition-colors hover:bg-purple-700"
                >
                    <Pencil className="h-4 w-4" />
                    Edit details
                </button>
            </div>

            <section className="mb-9 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-purple-600 text-2xl font-black text-white ring-4 ring-purple-100">
                        {avatarUrl ? <img src={avatarUrl} alt={fullName} className="h-full w-full object-cover" /> : initial}
                    </div>
                    <div className="min-w-0">
                        <p className="truncate text-lg font-black text-slate-900">{fullName}</p>
                        <p className="truncate text-sm font-medium text-slate-500">@{user?.username || "user"}</p>
                        <button
                            type="button"
                            onClick={() => navigate("/account-settings#picture")}
                            className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-purple-700 underline decoration-purple-200 underline-offset-4 hover:text-purple-800"
                        >
                            <Camera className="h-3.5 w-3.5" />
                            Edit account photo
                        </button>
                    </div>
                </div>
            </section>

            <section className="mb-8">
                <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="text-base font-black text-slate-900">Personal information</h2>
                    <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => navigate("/account-settings")} className="inline-flex h-9 items-center gap-2 rounded-lg border border-purple-200 bg-white px-3 text-xs font-bold text-purple-700 hover:bg-purple-50">
                            <Pencil className="h-3.5 w-3.5" /> Edit details
                        </button>
                        <button type="button" onClick={() => navigate("/account-settings#username")} className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 hover:bg-slate-50">
                            <Settings className="h-3.5 w-3.5" /> Account settings
                        </button>
                    </div>
                </div>
                <div className="grid gap-x-10 gap-y-7 rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-7">
                    <Detail icon={UserRound} label="First name" value={user?.firstName} />
                    <Detail icon={UserRound} label="Last name" value={user?.lastName} />
                    <Detail icon={Mail} label="Email address" value={user?.email} />
                    <Detail icon={Phone} label="Phone number" value={user?.phone} />
                </div>
            </section>

            <section>
                <h2 className="mb-3 text-base font-black text-slate-900">Account preferences</h2>
                <div className="grid gap-x-10 gap-y-7 rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-7">
                    <Detail icon={AtSign} label="Username" value={user?.username} />
                    <Detail icon={WalletCards} label="Preferred currency" value={user?.currency || localStorage.getItem("currency") || "USD"} />
                </div>
            </section>
        </div>
    );
};

export default UserProfile;
