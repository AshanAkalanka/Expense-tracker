import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    AtSign,
    Camera,
    CheckCircle2,
    Eye,
    EyeOff,
    KeyRound,
    LockKeyhole,
    Mail,
    Save,
    Upload,
    UserRound,
} from "lucide-react";

const tabs = [
    { id: "profile", icon: UserRound, title: "Personal details" },
    { id: "username", icon: AtSign, title: "Username" },
    { id: "password", icon: LockKeyhole, title: "Password" },
    { id: "picture", icon: Camera, title: "Profile photo" },
];

const AccountSettings = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const initialTab = tabs.some((tab) => `#${tab.id}` === location.hash) ? location.hash.slice(1) : "profile";
    const [activeTab, setActiveTab] = useState(initialTab);
    const [user, setUser] = useState({
        username: "", email: "", firstName: "", lastName: "",
        profilePictureUrl: "", phone: "", currency: "USD",
    });
    const [forms, setForms] = useState({
        profile: { firstName: "", lastName: "", email: "", phone: "", currency: "USD" },
        username: { newUsername: "" },
        password: { currentPassword: "", newPassword: "" },
        profilePicture: null,
    });
    const [messages, setMessages] = useState({ success: "", error: "" });
    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);
    const [previewUrl, setPreviewUrl] = useState("");
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await axios.get("/api/users/me", {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = response.data || {};
                const nextUser = {
                    username: data.username || "",
                    email: data.email || "",
                    firstName: data.firstName || "",
                    lastName: data.lastName || "",
                    profilePictureUrl: data.profilePictureUrl || data.avatarUrl || "",
                    phone: data.phone || "",
                    currency: data.currency || "USD",
                };
                setUser(nextUser);
                setForms((previous) => ({
                    ...previous,
                    profile: {
                        firstName: nextUser.firstName,
                        lastName: nextUser.lastName,
                        email: nextUser.email,
                        phone: nextUser.phone,
                        currency: nextUser.currency,
                    },
                }));
                setPreviewUrl(nextUser.profilePictureUrl);
                if (data.currency) localStorage.setItem("currency", data.currency);
            } catch {
                setMessages({ success: "", error: "Failed to load user information" });
            } finally {
                setPageLoading(false);
            }
        };

        fetchUser();
    }, [token]);

    useEffect(() => {
        const hashTab = location.hash.slice(1);
        if (tabs.some((tab) => tab.id === hashTab)) setActiveTab(hashTab);
    }, [location.hash]);

    const openTab = (tabId) => {
        setActiveTab(tabId);
        setMessages({ success: "", error: "" });
        navigate(`/account-settings#${tabId}`, { replace: true });
    };

    const handleProfileUpdate = async (event) => {
        event.preventDefault();
        setLoading(true);
        setMessages({ success: "", error: "" });
        try {
            const response = await axios.put("/api/users/me", forms.profile, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const updated = response.data || {};
            setUser((previous) => ({ ...previous, ...forms.profile, ...updated }));
            localStorage.setItem("currency", updated.currency ?? forms.profile.currency);
            window.dispatchEvent(new Event("storage"));
            setMessages({ success: updated.message || "Profile updated successfully", error: "" });
        } catch (requestError) {
            setMessages({ success: "", error: requestError.response?.data?.message || "Failed to update profile" });
        } finally {
            setLoading(false);
        }
    };

    const handleUsernameChange = async (event) => {
        event.preventDefault();
        setLoading(true);
        setMessages({ success: "", error: "" });
        try {
            const response = await axios.put("/api/users/username", forms.username, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.data.token) {
                if (localStorage.getItem("token")) localStorage.setItem("token", response.data.token);
                if (sessionStorage.getItem("token")) sessionStorage.setItem("token", response.data.token);
            }
            setUser((previous) => ({ ...previous, username: forms.username.newUsername }));
            setForms((previous) => ({ ...previous, username: { newUsername: "" } }));
            setMessages({ success: response.data.message || "Username updated", error: "" });
        } catch (requestError) {
            setMessages({ success: "", error: requestError.response?.data?.message || "Failed to update username" });
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = async (event) => {
        event.preventDefault();
        setLoading(true);
        setMessages({ success: "", error: "" });
        try {
            const response = await axios.put("/api/users/password", forms.password, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setForms((previous) => ({ ...previous, password: { currentPassword: "", newPassword: "" } }));
            setMessages({ success: response.data.message || "Password changed", error: "" });
        } catch (requestError) {
            setMessages({ success: "", error: requestError.response?.data?.message || "Failed to change password" });
        } finally {
            setLoading(false);
        }
    };

    const handleProfilePictureUpload = async (event) => {
        event.preventDefault();
        if (!forms.profilePicture) {
            setMessages({ success: "", error: "Please select an image" });
            return;
        }
        setLoading(true);
        setMessages({ success: "", error: "" });
        const formData = new FormData();
        formData.append("file", forms.profilePicture);
        try {
            const response = await axios.post("/api/users/profile-picture", formData, {
                headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
            });
            const profilePictureUrl = response.data.profilePictureUrl;
            setUser((previous) => ({ ...previous, profilePictureUrl }));
            setPreviewUrl(profilePictureUrl);
            setForms((previous) => ({ ...previous, profilePicture: null }));
            setMessages({ success: response.data.message || "Profile photo updated", error: "" });
        } catch (requestError) {
            setMessages({ success: "", error: requestError.response?.data?.message || "Failed to upload profile photo" });
        } finally {
            setLoading(false);
        }
    };

    const onFileChange = (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        setForms((previous) => ({ ...previous, profilePicture: file }));
        const reader = new FileReader();
        reader.onloadend = () => setPreviewUrl(String(reader.result || ""));
        reader.readAsDataURL(file);
    };

    const setProfileField = (field, value) => {
        setForms((previous) => ({
            ...previous,
            profile: { ...previous.profile, [field]: value },
        }));
    };

    const inputClass = "h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-800 outline-none transition focus:border-purple-500 focus:ring-4 focus:ring-purple-100 placeholder:text-slate-400";
    const labelClass = "mb-2 block text-xs font-bold text-slate-500";
    const displayName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.username || "Your account";
    const initial = displayName.charAt(0).toUpperCase();

    if (pageLoading) {
        return (
            <div className="flex min-h-[65vh] items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-purple-100 border-t-purple-600" />
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-5xl pb-10">
            <button type="button" onClick={() => navigate("/profile")} className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-purple-700">
                <ArrowLeft className="h-4 w-4" />
                Profile
            </button>

            <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-3xl font-semibold text-slate-950">Profile settings</h1>
                    <p className="mt-1 text-sm font-medium text-slate-500">Manage your personal details, sign-in information, and photo.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-purple-600 font-black text-white ring-4 ring-purple-100">
                        {previewUrl ? <img src={previewUrl} alt={displayName} className="h-full w-full object-cover" /> : initial}
                    </div>
                    <div className="min-w-0">
                        <p className="max-w-44 truncate text-sm font-black text-slate-900">{displayName}</p>
                        <p className="max-w-44 truncate text-xs font-medium text-slate-400">@{user.username || "user"}</p>
                    </div>
                </div>
            </div>

            <div className="mb-6 flex gap-2 overflow-x-auto border-b border-slate-200 pb-3">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => openTab(tab.id)}
                            className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-lg px-3.5 text-sm font-bold transition-colors ${active ? "bg-purple-600 text-white shadow-sm shadow-purple-200" : "text-slate-500 hover:bg-purple-50 hover:text-purple-700"}`}
                        >
                            <Icon className="h-4 w-4" />
                            {tab.title}
                        </button>
                    );
                })}
            </div>

            {messages.success && (
                <div className="mb-5 flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700">
                    <CheckCircle2 className="h-5 w-5" /> {messages.success}
                </div>
            )}
            {messages.error && (
                <div className="mb-5 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
                    <span className="material-symbols-rounded text-[20px]">error</span> {messages.error}
                </div>
            )}

            {activeTab === "profile" && (
                <form onSubmit={handleProfileUpdate}>
                    <div className="mb-3 flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-black text-slate-900">Personal information</h2>
                            <p className="mt-1 text-xs font-medium text-slate-400">Fields marked with * are required.</p>
                        </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label className={labelClass}>First name</label>
                                <input className={inputClass} value={forms.profile.firstName} onChange={(event) => setProfileField("firstName", event.target.value)} autoComplete="given-name" />
                            </div>
                            <div>
                                <label className={labelClass}>Last name</label>
                                <input className={inputClass} value={forms.profile.lastName} onChange={(event) => setProfileField("lastName", event.target.value)} autoComplete="family-name" />
                            </div>
                            <div>
                                <label className={labelClass}>Email address *</label>
                                <div className="relative">
                                    <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <input type="email" required className={`${inputClass} pl-10`} value={forms.profile.email} onChange={(event) => setProfileField("email", event.target.value)} autoComplete="email" />
                                </div>
                            </div>
                            <div>
                                <label className={labelClass}>Phone number</label>
                                <input className={inputClass} value={forms.profile.phone} onChange={(event) => setProfileField("phone", event.target.value)} placeholder="+94 7X XXX XXXX" autoComplete="tel" />
                            </div>
                            <div>
                                <label className={labelClass}>Username</label>
                                <input className={`${inputClass} cursor-not-allowed bg-slate-50 text-slate-400`} value={user.username} readOnly />
                            </div>
                            <div>
                                <label className={labelClass}>Preferred currency</label>
                                <select className={inputClass} value={forms.profile.currency} onChange={(event) => setProfileField("currency", event.target.value)}>
                                    <option value="USD">USD ($)</option>
                                    <option value="LKR">LKR (Rs)</option>
                                    <option value="EUR">EUR</option>
                                    <option value="GBP">GBP</option>
                                </select>
                            </div>
                        </div>
                        <div className="mt-7 flex justify-end border-t border-slate-100 pt-5">
                            <button type="submit" disabled={loading} className="inline-flex h-10 items-center gap-2 rounded-lg bg-purple-600 px-4 text-sm font-bold text-white shadow-sm shadow-purple-200 hover:bg-purple-700 disabled:opacity-60">
                                <Save className="h-4 w-4" /> {loading ? "Saving..." : "Save details"}
                            </button>
                        </div>
                    </div>
                </form>
            )}

            {activeTab === "username" && (
                <form onSubmit={handleUsernameChange}>
                    <h2 className="mb-3 text-base font-black text-slate-900">Username</h2>
                    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label className={labelClass}>Current username</label>
                                <input className={`${inputClass} cursor-not-allowed bg-slate-50 text-slate-400`} value={user.username} readOnly />
                            </div>
                            <div>
                                <label className={labelClass}>New username *</label>
                                <input required className={inputClass} value={forms.username.newUsername} onChange={(event) => setForms((previous) => ({ ...previous, username: { newUsername: event.target.value } }))} placeholder="Enter a unique username" autoComplete="username" />
                            </div>
                        </div>
                        <div className="mt-7 flex justify-end border-t border-slate-100 pt-5">
                            <button type="submit" disabled={loading} className="inline-flex h-10 items-center gap-2 rounded-lg bg-purple-600 px-4 text-sm font-bold text-white hover:bg-purple-700 disabled:opacity-60">
                                <AtSign className="h-4 w-4" /> {loading ? "Updating..." : "Update username"}
                            </button>
                        </div>
                    </div>
                </form>
            )}

            {activeTab === "password" && (
                <form onSubmit={handlePasswordChange}>
                    <h2 className="mb-3 text-base font-black text-slate-900">Password and security</h2>
                    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label className={labelClass}>Current password *</label>
                                <div className="relative">
                                    <input type={showCurrent ? "text" : "password"} required className={`${inputClass} pr-11`} value={forms.password.currentPassword} onChange={(event) => setForms((previous) => ({ ...previous, password: { ...previous.password, currentPassword: event.target.value } }))} autoComplete="current-password" />
                                    <button type="button" onClick={() => setShowCurrent((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-purple-700" aria-label={showCurrent ? "Hide current password" : "Show current password"}>
                                        {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className={labelClass}>New password *</label>
                                <div className="relative">
                                    <input type={showNew ? "text" : "password"} required minLength={8} className={`${inputClass} pr-11`} value={forms.password.newPassword} onChange={(event) => setForms((previous) => ({ ...previous, password: { ...previous.password, newPassword: event.target.value } }))} autoComplete="new-password" />
                                    <button type="button" onClick={() => setShowNew((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-purple-700" aria-label={showNew ? "Hide new password" : "Show new password"}>
                                        {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                                <p className="mt-2 text-xs font-medium text-slate-400">Use at least 8 characters.</p>
                            </div>
                        </div>
                        <div className="mt-7 flex justify-end border-t border-slate-100 pt-5">
                            <button type="submit" disabled={loading} className="inline-flex h-10 items-center gap-2 rounded-lg bg-purple-600 px-4 text-sm font-bold text-white hover:bg-purple-700 disabled:opacity-60">
                                <KeyRound className="h-4 w-4" /> {loading ? "Updating..." : "Change password"}
                            </button>
                        </div>
                    </div>
                </form>
            )}

            {activeTab === "picture" && (
                <form onSubmit={handleProfilePictureUpload}>
                    <h2 className="mb-3 text-base font-black text-slate-900">Profile photo</h2>
                    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                            <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full bg-purple-600 text-3xl font-black text-white ring-4 ring-purple-100">
                                {previewUrl ? <img src={previewUrl} alt="Profile preview" className="h-full w-full object-cover" /> : initial}
                            </div>
                            <div className="flex-1">
                                <p className="font-black text-slate-900">Choose a new account photo</p>
                                <p className="mt-1 text-sm font-medium text-slate-500">Use a JPG or PNG image with a square crop for the best result.</p>
                                <label className="mt-4 inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-purple-200 bg-purple-50 px-4 text-sm font-bold text-purple-700 hover:bg-purple-100">
                                    <Camera className="h-4 w-4" />
                                    Select image
                                    <input type="file" accept="image/png,image/jpeg" onChange={onFileChange} className="sr-only" />
                                </label>
                                {forms.profilePicture && <p className="mt-2 text-xs font-semibold text-slate-500">{forms.profilePicture.name}</p>}
                            </div>
                        </div>
                        <div className="mt-7 flex justify-end border-t border-slate-100 pt-5">
                            <button type="submit" disabled={loading || !forms.profilePicture} className="inline-flex h-10 items-center gap-2 rounded-lg bg-purple-600 px-4 text-sm font-bold text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50">
                                <Upload className="h-4 w-4" /> {loading ? "Uploading..." : "Upload photo"}
                            </button>
                        </div>
                    </div>
                </form>
            )}
        </div>
    );
};

export default AccountSettings;
