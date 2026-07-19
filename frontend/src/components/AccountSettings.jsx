import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const tabs = [
    { id: "profile",  icon: "person",         title: "Profile",   desc: "Personal details" },
    { id: "username", icon: "badge",           title: "Username",  desc: "Update your username" },
    { id: "password", icon: "lock",            title: "Password",  desc: "Change your password" },
    { id: "picture",  icon: "add_a_photo",     title: "Photo",     desc: "Upload avatar" },
];

const AccountSettings = () => {
    const [activeTab, setActiveTab] = useState("profile");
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
    const [previewUrl, setPreviewUrl] = useState("");
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);

    const navigate = useNavigate();
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");

    useEffect(() => { fetchUser(); }, []);

    const fetchUser = async () => {
        try {
            const res = await axios.get("/api/users/me", { headers: { Authorization: `Bearer ${token}` } });
            const data = res.data || {};
            setUser({
                username: data.username || "",
                email: data.email || "",
                firstName: data.firstName || "",
                lastName: data.lastName || "",
                profilePictureUrl: data.profilePictureUrl || data.avatarUrl || "",
                phone: data.phone || "",
                currency: data.currency || "USD",
            });
            setForms((prev) => ({
                ...prev,
                profile: {
                    firstName: data.firstName || "",
                    lastName: data.lastName || "",
                    email: data.email || "",
                    phone: data.phone || "",
                    currency: data.currency || "USD",
                },
            }));
            if (data.currency) localStorage.setItem("currency", data.currency);
            setPreviewUrl(data.profilePictureUrl || data.avatarUrl || "");
        } catch {
            setMessages((p) => ({ ...p, error: "Failed to load user info" }));
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessages({ success: "", error: "" });
        try {
            const res = await axios.put("/api/users/me", {
                firstName: forms.profile.firstName,
                lastName: forms.profile.lastName,
                email: forms.profile.email,
                phone: forms.profile.phone,
                currency: forms.profile.currency,
            }, { headers: { Authorization: `Bearer ${token}` } });
            const updated = res.data || {};
            setUser((prev) => ({
                ...prev,
                firstName: updated.firstName ?? forms.profile.firstName,
                lastName: updated.lastName ?? forms.profile.lastName,
                email: updated.email ?? forms.profile.email,
                phone: updated.phone ?? forms.profile.phone,
                currency: updated.currency ?? forms.profile.currency,
            }));
            localStorage.setItem("currency", updated.currency ?? forms.profile.currency);
            window.dispatchEvent(new Event("storage"));
            setMessages({ success: updated.message || "Profile updated successfully", error: "" });
        } catch (err) {
            setMessages({ success: "", error: err.response?.data?.message || "Failed to update profile" });
        } finally { setLoading(false); }
    };

    const handleUsernameChange = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessages({ success: "", error: "" });
        try {
            const res = await axios.put("/api/users/username", forms.username, { headers: { Authorization: `Bearer ${token}` } });
            localStorage.setItem("token", res.data.token);
            sessionStorage.setItem("token", res.data.token);
            setUser((p) => ({ ...p, username: forms.username.newUsername }));
            setMessages({ success: res.data.message || "Username updated", error: "" });
            setForms((p) => ({ ...p, username: { newUsername: "" } }));
        } catch (err) {
            setMessages({ success: "", error: err.response?.data?.message || "Failed to update username" });
        } finally { setLoading(false); }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessages({ success: "", error: "" });
        try {
            const res = await axios.put("/api/users/password", forms.password, { headers: { Authorization: `Bearer ${token}` } });
            setMessages({ success: res.data.message || "Password changed", error: "" });
            setForms((p) => ({ ...p, password: { currentPassword: "", newPassword: "" } }));
        } catch (err) {
            setMessages({ success: "", error: err.response?.data?.message || "Failed to change password" });
        } finally { setLoading(false); }
    };

    const handleProfilePictureUpload = async (e) => {
        e.preventDefault();
        if (!forms.profilePicture) {
            setMessages((p) => ({ ...p, error: "Please select an image" }));
            return;
        }
        setLoading(true);
        setMessages({ success: "", error: "" });
        const formData = new FormData();
        formData.append("file", forms.profilePicture);
        try {
            const res = await axios.post("/api/users/profile-picture", formData, {
                headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
            });
            setUser((p) => ({ ...p, profilePictureUrl: res.data.profilePictureUrl }));
            setPreviewUrl(res.data.profilePictureUrl);
            setMessages({ success: res.data.message || "Uploaded", error: "" });
            setForms((p) => ({ ...p, profilePicture: null }));
        } catch (err) {
            setMessages({ success: "", error: err.response?.data?.message || "Failed to upload profile picture" });
        } finally { setLoading(false); }
    };

    const onFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setForms((p) => ({ ...p, profilePicture: file }));
        const reader = new FileReader();
        reader.onloadend = () => setPreviewUrl(String(reader.result || ""));
        reader.readAsDataURL(file);
    };

    const inputCls = "w-full px-4 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder:text-gray-400";
    const readOnlyCls = "w-full px-4 py-3 border border-gray-100 rounded-xl text-sm font-medium text-gray-400 bg-gray-50 cursor-not-allowed";
    const labelCls = "block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2";

    const displayName = user.firstName || user.lastName
        ? `${user.firstName} ${user.lastName}`.trim()
        : user.username || "Your account";

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">

                {/* Page Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-extrabold text-gray-900">Account Settings</h1>
                        <p className="text-gray-500 text-sm mt-1 font-medium">Manage your profile and security</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => navigate("/dashboard")}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors shadow-sm"
                    >
                        <span className="material-symbols-rounded text-[18px]">arrow_back</span>
                        Back to Dashboard
                    </button>
                </div>

                {/* Global messages */}
                {messages.success && (
                    <div className="flex items-center gap-3 bg-green-50 border border-green-100 text-green-700 px-4 py-3 rounded-xl text-sm font-semibold">
                        <span className="material-symbols-rounded text-[20px]">check_circle</span>
                        {messages.success}
                    </div>
                )}
                {messages.error && (
                    <div className="flex items-center gap-3 bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl text-sm font-semibold">
                        <span className="material-symbols-rounded text-[20px]">error</span>
                        {messages.error}
                    </div>
                )}

                {/* Two-column layout */}
                <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 items-start">

                    {/* ── SIDEBAR ── */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 lg:sticky lg:top-8">
                        {/* Avatar */}
                        <div className="flex flex-col items-center text-center mb-6">
                            {previewUrl ? (
                                <img src={previewUrl} alt="Profile" className="w-20 h-20 rounded-2xl object-cover shadow-sm mb-3" />
                            ) : (
                                <div className="w-20 h-20 rounded-2xl bg-indigo-600 flex items-center justify-center text-white text-3xl font-extrabold mb-3 shadow-sm">
                                    {(user.firstName || user.username || "U").charAt(0).toUpperCase()}
                                </div>
                            )}
                            <p className="font-extrabold text-gray-900 text-base">{displayName}</p>
                            <p className="text-sm text-gray-400 font-medium mt-0.5">@{user.username || "user"}</p>
                        </div>

                        <div className="h-px bg-gray-100 mb-5" />

                        {/* Nav */}
                        <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Settings</p>
                        <div className="space-y-1">
                            {tabs.map((tab) => {
                                const isActive = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => { setActiveTab(tab.id); setMessages({ success: "", error: "" }); }}
                                        className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-all ${isActive ? "bg-indigo-50 text-indigo-700 border border-indigo-100" : "text-gray-600 hover:bg-gray-50"}`}
                                    >
                                        <span className={`material-symbols-rounded text-[20px] ${isActive ? "text-indigo-600" : "text-gray-400"}`}>{tab.icon}</span>
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-sm font-bold ${isActive ? "text-indigo-700" : "text-gray-700"}`}>{tab.title}</p>
                                            <p className="text-xs text-gray-400 font-medium">{tab.desc}</p>
                                        </div>
                                        {isActive && <span className="material-symbols-rounded text-indigo-400 text-[16px]">chevron_right</span>}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="h-px bg-gray-100 mt-5 mb-4" />
                        <p className="text-xs text-gray-400 font-medium">
                            Tip: Use a strong password and keep your email updated.
                        </p>
                    </div>

                    {/* ── MAIN PANEL ── */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">

                        {/* PROFILE */}
                        {activeTab === "profile" && (
                            <form onSubmit={handleProfileUpdate} className="space-y-5">
                                <h2 className="text-lg font-extrabold text-gray-900 mb-6">Profile Information</h2>

                                <div>
                                    <label className={labelCls}>Username</label>
                                    <input type="text" value={user.username} readOnly className={readOnlyCls} />
                                </div>

                                <div>
                                    <label className={labelCls}>Email *</label>
                                    <input
                                        type="email"
                                        value={forms.profile.email}
                                        onChange={(e) => setForms((p) => ({ ...p, profile: { ...p.profile, email: e.target.value } }))}
                                        className={inputCls}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className={labelCls}>First Name</label>
                                        <input
                                            type="text"
                                            value={forms.profile.firstName}
                                            onChange={(e) => setForms((p) => ({ ...p, profile: { ...p.profile, firstName: e.target.value } }))}
                                            className={inputCls}
                                        />
                                    </div>
                                    <div>
                                        <label className={labelCls}>Last Name</label>
                                        <input
                                            type="text"
                                            value={forms.profile.lastName}
                                            onChange={(e) => setForms((p) => ({ ...p, profile: { ...p.profile, lastName: e.target.value } }))}
                                            className={inputCls}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className={labelCls}>Phone</label>
                                    <input
                                        type="text"
                                        value={forms.profile.phone}
                                        onChange={(e) => setForms((p) => ({ ...p, profile: { ...p.profile, phone: e.target.value } }))}
                                        className={inputCls}
                                        placeholder="+94 7X XXX XXXX"
                                    />
                                </div>

                                <div>
                                    <label className={labelCls}>Currency Preference</label>
                                    <select
                                        value={forms.profile.currency}
                                        onChange={(e) => setForms((p) => ({ ...p, profile: { ...p.profile, currency: e.target.value } }))}
                                        className={inputCls}
                                    >
                                        <option value="USD">USD ($)</option>
                                        <option value="LKR">LKR (Rs)</option>
                                        <option value="EUR">EUR (€)</option>
                                        <option value="GBP">GBP (£)</option>
                                    </select>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                                >
                                    <span className="material-symbols-rounded text-[20px]">save</span>
                                    {loading ? "Saving..." : "Save Profile"}
                                </button>
                            </form>
                        )}

                        {/* USERNAME */}
                        {activeTab === "username" && (
                            <form onSubmit={handleUsernameChange} className="space-y-5">
                                <h2 className="text-lg font-extrabold text-gray-900 mb-6">Change Username</h2>

                                <div>
                                    <label className={labelCls}>Current Username</label>
                                    <input type="text" value={user.username} readOnly className={readOnlyCls} />
                                </div>

                                <div>
                                    <label className={labelCls}>New Username *</label>
                                    <input
                                        type="text"
                                        value={forms.username.newUsername}
                                        onChange={(e) => setForms((p) => ({ ...p, username: { ...p.username, newUsername: e.target.value } }))}
                                        placeholder="Enter new username"
                                        required
                                        className={inputCls}
                                    />
                                    <p className="mt-2 text-xs text-gray-400 font-medium">Choose a unique username. It may be shown publicly.</p>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                                >
                                    <span className="material-symbols-rounded text-[20px]">badge</span>
                                    {loading ? "Updating..." : "Update Username"}
                                </button>
                            </form>
                        )}

                        {/* PASSWORD */}
                        {activeTab === "password" && (
                            <form onSubmit={handlePasswordChange} className="space-y-5">
                                <h2 className="text-lg font-extrabold text-gray-900 mb-6">Change Password</h2>

                                <div>
                                    <label className={labelCls}>Current Password *</label>
                                    <div className="relative">
                                        <input
                                            type={showCurrent ? "text" : "password"}
                                            value={forms.password.currentPassword}
                                            onChange={(e) => setForms((p) => ({ ...p, password: { ...p.password, currentPassword: e.target.value } }))}
                                            placeholder="Enter current password"
                                            required
                                            className={inputCls + " pr-12"}
                                        />
                                        <button type="button" onClick={() => setShowCurrent(s => !s)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                                            <span className="material-symbols-rounded text-[20px]">{showCurrent ? "visibility_off" : "visibility"}</span>
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <label className={labelCls}>New Password *</label>
                                    <div className="relative">
                                        <input
                                            type={showNew ? "text" : "password"}
                                            value={forms.password.newPassword}
                                            onChange={(e) => setForms((p) => ({ ...p, password: { ...p.password, newPassword: e.target.value } }))}
                                            placeholder="Enter new password"
                                            required
                                            className={inputCls + " pr-12"}
                                        />
                                        <button type="button" onClick={() => setShowNew(s => !s)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                                            <span className="material-symbols-rounded text-[20px]">{showNew ? "visibility_off" : "visibility"}</span>
                                        </button>
                                    </div>
                                    <p className="mt-2 text-xs text-gray-400 font-medium">Use at least 8 characters, with a mix of letters and numbers.</p>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                                >
                                    <span className="material-symbols-rounded text-[20px]">lock_reset</span>
                                    {loading ? "Updating..." : "Change Password"}
                                </button>
                            </form>
                        )}

                        {/* PHOTO */}
                        {activeTab === "picture" && (
                            <form onSubmit={handleProfilePictureUpload} className="space-y-5">
                                <h2 className="text-lg font-extrabold text-gray-900 mb-6">Profile Picture</h2>

                                {/* Preview area */}
                                <div className="flex items-center gap-5 p-5 bg-gray-50 border border-dashed border-gray-200 rounded-2xl">
                                    {previewUrl ? (
                                        <img src={previewUrl} alt="Profile" className="w-20 h-20 rounded-2xl object-cover shadow-sm shrink-0" />
                                    ) : (
                                        <div className="w-20 h-20 rounded-2xl bg-indigo-600 flex items-center justify-center text-white text-3xl font-extrabold shadow-sm shrink-0">
                                            {(user.firstName || user.username || "U").charAt(0).toUpperCase()}
                                        </div>
                                    )}
                                    <div>
                                        <p className="font-bold text-gray-800 mb-1">Upload a new photo</p>
                                        <p className="text-sm text-gray-400 font-medium">PNG or JPG. Recommended size 400×400.</p>
                                    </div>
                                </div>

                                <div>
                                    <label className={labelCls}>Choose Image</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={onFileChange}
                                        className="w-full text-sm text-gray-500 font-medium file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 transition-all cursor-pointer"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                                >
                                    <span className="material-symbols-rounded text-[20px]">upload</span>
                                    {loading ? "Uploading..." : "Upload Picture"}
                                </button>
                            </form>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
};

export default AccountSettings;
