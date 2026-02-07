import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const AccountSettings = () => {
    const [activeTab, setActiveTab] = useState("profile");
    const [user, setUser] = useState({
        username: "",
        email: "",
        firstName: "",
        lastName: "",
        profilePictureUrl: "",
        phone: "",
    });
    const [forms, setForms] = useState({
        profile: { firstName: "", lastName: "", email: "", phone: "" },
        username: { newUsername: "" },
        password: { currentPassword: "", newPassword: "" },
        profilePicture: null,
    });
    const [messages, setMessages] = useState({ success: "", error: "" });
    const [loading, setLoading] = useState(false);
    const [previewUrl, setPreviewUrl] = useState("");

    const navigate = useNavigate();
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");

    useEffect(() => {
        fetchUser();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const fetchUser = async () => {
        try {
            const res = await axios.get("/api/users/me", {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = res.data || {};
            setUser({
                username: data.username || "",
                email: data.email || "",
                firstName: data.firstName || "",
                lastName: data.lastName || "",
                profilePictureUrl: data.profilePictureUrl || data.avatarUrl || "",
                phone: data.phone || "",
            });
            setForms((prev) => ({
                ...prev,
                profile: {
                    firstName: data.firstName || "",
                    lastName: data.lastName || "",
                    email: data.email || "",
                    phone: data.phone || "",
                },
            }));
            setPreviewUrl(data.profilePictureUrl || data.avatarUrl || "");
        } catch (err) {
            setMessages((p) => ({ ...p, error: "Failed to load user info" }));
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessages({ success: "", error: "" });
        try {
            const payload = {
                firstName: forms.profile.firstName,
                lastName: forms.profile.lastName,
                email: forms.profile.email,
                phone: forms.profile.phone,
            };
            const res = await axios.put("/api/users/me", payload, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const updated = res.data || payload;
            setUser((prev) => ({
                ...prev,
                firstName: updated.firstName ?? forms.profile.firstName,
                lastName: updated.lastName ?? forms.profile.lastName,
                email: updated.email ?? forms.profile.email,
                phone: updated.phone ?? forms.profile.phone,
            }));
            setMessages({
                success: updated.message || "Profile updated successfully",
                error: "",
            });
        } catch (err) {
            setMessages({
                success: "",
                error: err.response?.data?.message || "Failed to update profile",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleUsernameChange = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessages({ success: "", error: "" });
        try {
            const res = await axios.put("/api/users/username", forms.username, {
                headers: { Authorization: `Bearer ${token}` },
            });
            localStorage.setItem("token", res.data.token);
            sessionStorage.setItem("token", res.data.token);

            setUser((p) => ({ ...p, username: forms.username.newUsername }));
            setMessages({
                success: res.data.message || "Username updated",
                error: "",
            });
            setForms((p) => ({ ...p, username: { newUsername: "" } }));
        } catch (err) {
            setMessages({
                success: "",
                error: err.response?.data?.message || "Failed to update username",
            });
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessages({ success: "", error: "" });
        try {
            const res = await axios.put("/api/users/password", forms.password, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setMessages({
                success: res.data.message || "Password changed",
                error: "",
            });
            setForms((p) => ({
                ...p,
                password: { currentPassword: "", newPassword: "" },
            }));
        } catch (err) {
            setMessages({
                success: "",
                error: err.response?.data?.message || "Failed to change password",
            });
        } finally {
            setLoading(false);
        }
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
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "multipart/form-data",
                },
            });
            setUser((p) => ({
                ...p,
                profilePictureUrl: res.data.profilePictureUrl,
            }));
            setPreviewUrl(res.data.profilePictureUrl);
            setMessages({ success: res.data.message || "Uploaded", error: "" });
            setForms((p) => ({ ...p, profilePicture: null }));
        } catch (err) {
            setMessages({
                success: "",
                error: err.response?.data?.message || "Failed to upload profile picture",
            });
        } finally {
            setLoading(false);
        }
    };

    const onFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setForms((p) => ({ ...p, profilePicture: file }));
        const reader = new FileReader();
        reader.onloadend = () => setPreviewUrl(String(reader.result || ""));
        reader.readAsDataURL(file);
    };

    // --- UI Styles (DARK MODE + BETTER TYPOGRAPHY) ---
    const ui = useMemo(() => {
        const c = {
            bg1: "#0b0f19",
            bg2: "#000000",
            card: "rgba(0,0,0,0.35)",
            panel: "rgba(255,255,255,0.04)",
            text: "#ffffff",
            sub: "rgba(255,255,255,0.68)",
            sub2: "rgba(255,255,255,0.55)",
            border: "rgba(255,255,255,0.10)",
            border2: "rgba(255,255,255,0.08)",
            inputBg: "rgba(255,255,255,0.06)",
            inputBg2: "rgba(255,255,255,0.08)",
            primary: "#22c55e",
            primarySoft: "rgba(34, 197, 94, 0.14)",
            danger: "#ef4444",
            dangerSoft: "rgba(239, 68, 68, 0.14)",
            success: "#22c55e",
            successSoft: "rgba(34, 197, 94, 0.14)",
            shadow: "0 18px 55px rgba(0,0,0,0.55)",
            shadow2: "0 10px 30px rgba(0,0,0,0.40)",
            focus: "0 0 0 4px rgba(34,197,94,0.18)",
        };

        const containerStyle = {
            minHeight: "100vh",
            padding: "34px 18px",
            color: c.text,
            background: "radial-gradient(1200px 650px at top, #111827, #000000)",
            fontFamily:
                'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, "Noto Sans", "Apple Color Emoji", "Segoe UI Emoji"',
        };

        const shell = {
            maxWidth: 980,
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "320px 1fr",
            gap: 18,
            alignItems: "start",
        };

        const cardStyle = {
            background: c.card,
            border: `1px solid ${c.border}`,
            borderRadius: 18,
            boxShadow: c.shadow,
            overflow: "hidden",
            backdropFilter: "blur(10px)",
        };

        const sideStyle = {
            ...cardStyle,
            padding: 18,
            position: "sticky",
            top: 18,
        };

        const mainStyle = {
            ...cardStyle,
            padding: 22,
        };

        const headerRow = {
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: 18,
            borderBottom: `1px solid ${c.border2}`,
            background: "rgba(0,0,0,0.25)",
        };

        const title = {
            margin: 0,
            fontSize: 20,
            fontWeight: 900,
            letterSpacing: "-0.4px",
            lineHeight: 1.15,
        };

        const subtitle = {
            margin: "6px 0 0",
            fontSize: 13,
            color: c.sub,
            fontWeight: 600,
            lineHeight: 1.4,
        };

        // Smaller buttons (as you requested earlier)
        const pillBtn = (variant = "primary") => ({
            border: `1px solid ${
                variant === "primary" ? "rgba(34,197,94,0.35)" : c.border
            }`,
            background: variant === "primary" ? c.primary : "rgba(255,255,255,0.06)",
            color: variant === "primary" ? "#000" : c.text,
            borderRadius: 999,
            padding: "8px 12px",
            fontWeight: 800,
            cursor: "pointer",
            fontSize: 12.5,
            boxShadow:
                variant === "primary"
                    ? "0 10px 18px rgba(34,197,94,0.20)"
                    : "none",
            transition: "transform .12s ease, filter .12s ease, background .12s ease",
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            userSelect: "none",
        });

        const navTitle = {
            fontSize: 11,
            color: c.sub2,
            fontWeight: 900,
            margin: "6px 0 10px",
            textTransform: "uppercase",
            letterSpacing: "0.8px",
        };

        const tabBtn = (isActive) => ({
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "11px 12px",
            borderRadius: 14,
            border: `1px solid ${
                isActive ? "rgba(34,197,94,0.24)" : "transparent"
            }`,
            background: isActive ? "rgba(34,197,94,0.10)" : "transparent",
            cursor: "pointer",
            textAlign: "left",
            transition: "background .12s ease, border .12s ease, transform .12s ease",
            fontWeight: 900,
            color: c.text,
            fontSize: 13.5,
        });

        const tabMeta = {
            fontSize: 12,
            color: c.sub,
            fontWeight: 650,
            marginTop: 2,
            lineHeight: 1.35,
        };

        const badge = {
            fontSize: 10.5,
            fontWeight: 900,
            padding: "3px 8px",
            borderRadius: 999,
            border: `1px solid rgba(34,197,94,0.30)`,
            background: "rgba(34,197,94,0.10)",
            color: "#b7f7cd",
        };

        const messageStyle = (type) => ({
            padding: "11px 12px",
            borderRadius: 14,
            marginBottom: 14,
            fontSize: 12.8,
            fontWeight: 800,
            border: `1px solid ${
                type === "success"
                    ? "rgba(34,197,94,0.25)"
                    : "rgba(239,68,68,0.25)"
            }`,
            background: type === "success" ? c.successSoft : c.dangerSoft,
            color: type === "success" ? "#bbf7d0" : "#fecaca",
            display: "flex",
            alignItems: "center",
            gap: 10,
            lineHeight: 1.35,
        });

        const sectionTitle = {
            margin: "0 0 14px",
            fontSize: 16,
            fontWeight: 900,
            letterSpacing: "-0.2px",
            lineHeight: 1.2,
        };

        const formGrid2 = {
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
        };

        const formGroupStyle = { marginBottom: 12 };

        const labelStyle = {
            display: "block",
            marginBottom: 8,
            fontSize: 12,
            fontWeight: 900,
            color: c.sub2,
            letterSpacing: "0.3px",
        };

        const inputStyle = {
            width: "100%",
            padding: "12px 12px",
            border: `1px solid ${c.border}`,
            borderRadius: 14,
            fontSize: 13.5,
            boxSizing: "border-box",
            outline: "none",
            transition: "box-shadow .12s ease, border-color .12s ease, background .12s ease",
            background: c.inputBg,
            color: c.text,
        };

        const readOnlyStyle = {
            ...inputStyle,
            background: "rgba(255,255,255,0.04)",
            color: "rgba(255,255,255,0.72)",
        };

        const primaryButton = {
            width: "100%",
            background: c.primary,
            color: "#000",
            border: "none",
            borderRadius: 999,
            padding: "11px 14px",
            fontSize: 13.5,
            fontWeight: 900,
            cursor: "pointer",
            boxShadow: "0 12px 24px rgba(34,197,94,0.18)",
            transition: "transform .12s ease, filter .12s ease",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            userSelect: "none",
        };

        const helpText = {
            marginTop: 8,
            color: c.sub,
            fontSize: 12,
            fontWeight: 650,
            lineHeight: 1.4,
        };

        const avatarWrap = {
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: 14,
            borderRadius: 16,
            border: `1px solid ${c.border2}`,
            background: "rgba(255,255,255,0.04)",
            boxShadow: c.shadow2,
        };

        const avatar = {
            width: 56,
            height: 56,
            borderRadius: 999,
            objectFit: "cover",
            border: `1px solid ${c.border}`,
            background: "rgba(255,255,255,0.07)",
        };

        const userName = { margin: 0, fontWeight: 900, fontSize: 13.5, color: c.text };
        const userSub = { margin: "4px 0 0", fontWeight: 650, fontSize: 12, color: c.sub };

        const divider = {
            height: 1,
            background: c.border2,
            margin: "14px 0",
        };

        return {
            c,
            containerStyle,
            shell,
            cardStyle,
            sideStyle,
            mainStyle,
            headerRow,
            title,
            subtitle,
            pillBtn,
            navTitle,
            tabBtn,
            tabMeta,
            badge,
            messageStyle,
            sectionTitle,
            formGrid2,
            formGroupStyle,
            labelStyle,
            inputStyle,
            readOnlyStyle,
            primaryButton,
            helpText,
            avatarWrap,
            avatar,
            userName,
            userSub,
            divider,
            focusRing: c.focus,
        };
    }, []);

    const TabItem = ({ id, title, desc }) => (
        <button
            style={ui.tabBtn(activeTab === id)}
            onClick={() => setActiveTab(id)}
            type="button"
        >
            <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span>{title}</span>
                    {activeTab === id && <span style={ui.badge}>Active</span>}
                </div>
                <div style={ui.tabMeta}>{desc}</div>
            </div>
            <span style={{ color: "rgba(255,255,255,0.45)", fontWeight: 900 }}>›</span>
        </button>
    );

    // Focus styles for inputs without changing your structure
    const focusHandlers = {
        onFocus: (e) => {
            e.target.style.boxShadow = ui.focusRing;
            e.target.style.borderColor = "rgba(34,197,94,0.35)";
            e.target.style.background = "rgba(255,255,255,0.08)";
        },
        onBlur: (e) => {
            e.target.style.boxShadow = "none";
            e.target.style.borderColor = "rgba(255,255,255,0.10)";
            e.target.style.background = "rgba(255,255,255,0.06)";
        },
    };

    return (
        <div style={ui.containerStyle}>
            {/* Top header bar */}
            <div style={{ ...ui.cardStyle, maxWidth: 980, margin: "0 auto 18px" }}>
                <div style={ui.headerRow}>
                    <div>
                        <h1 style={ui.title}>Account Settings</h1>
                        <p style={ui.subtitle}>Manage your profile and security</p>
                    </div>

                    <div style={{ display: "flex", gap: 10 }}>
                        <button
                            type="button"
                            style={ui.pillBtn("primary")}
                            onClick={() => navigate("/")}
                        >
                            Back to Dashboard
                        </button>
                    </div>
                </div>
            </div>

            {/* Main layout */}
            <div style={ui.shell}>
                {/* Left side nav */}
                <aside style={ui.sideStyle}>
                    <div style={ui.avatarWrap}>
                        {previewUrl ? (
                            <img src={previewUrl} alt="Profile" style={ui.avatar} />
                        ) : (
                            <div
                                style={{
                                    ...ui.avatar,
                                    display: "grid",
                                    placeItems: "center",
                                    fontSize: 20,
                                    fontWeight: 900,
                                    color: "rgba(255,255,255,0.55)",
                                }}
                            >
                                👤
                            </div>
                        )}
                        <div>
                            <p style={ui.userName}>
                                {user.firstName || user.lastName
                                    ? `${user.firstName} ${user.lastName}`.trim()
                                    : user.username || "Your account"}
                            </p>
                            <p style={ui.userSub}>{user.email || " "}</p>
                        </div>
                    </div>

                    <div style={ui.divider} />

                    <div style={ui.navTitle}>Settings</div>
                    <div style={{ display: "grid", gap: 8 }}>
                        <TabItem id="profile" title="Profile" desc="Personal details" />
                        <TabItem id="username" title="Username" desc="Update your username" />
                        <TabItem id="password" title="Password" desc="Change your password" />
                        <TabItem id="picture" title="Photo" desc="Upload avatar" />
                    </div>

                    <div style={ui.divider} />

                    <p style={ui.helpText}>
                        Tip: Use a strong password and keep your email updated.
                    </p>
                </aside>

                {/* Right side content */}
                <main style={ui.mainStyle}>
                    {messages.success && (
                        <div style={ui.messageStyle("success")}>✅ {messages.success}</div>
                    )}
                    {messages.error && (
                        <div style={ui.messageStyle("error")}>⚠️ {messages.error}</div>
                    )}

                    {/* PROFILE */}
                    {activeTab === "profile" && (
                        <form onSubmit={handleProfileUpdate}>
                            <h2 style={ui.sectionTitle}>Profile Information</h2>

                            <div style={ui.formGroupStyle}>
                                <label style={ui.labelStyle}>Username</label>
                                <input type="text" value={user.username} readOnly style={ui.readOnlyStyle} />
                            </div>

                            <div style={ui.formGroupStyle}>
                                <label style={ui.labelStyle}>Email</label>
                                <input
                                    type="email"
                                    value={forms.profile.email}
                                    onChange={(e) =>
                                        setForms((p) => ({
                                            ...p,
                                            profile: { ...p.profile, email: e.target.value },
                                        }))
                                    }
                                    style={ui.inputStyle}
                                    required
                                    {...focusHandlers}
                                />
                            </div>

                            <div style={ui.formGrid2}>
                                <div style={ui.formGroupStyle}>
                                    <label style={ui.labelStyle}>First Name</label>
                                    <input
                                        type="text"
                                        value={forms.profile.firstName}
                                        onChange={(e) =>
                                            setForms((p) => ({
                                                ...p,
                                                profile: { ...p.profile, firstName: e.target.value },
                                            }))
                                        }
                                        style={ui.inputStyle}
                                        {...focusHandlers}
                                    />
                                </div>

                                <div style={ui.formGroupStyle}>
                                    <label style={ui.labelStyle}>Last Name</label>
                                    <input
                                        type="text"
                                        value={forms.profile.lastName}
                                        onChange={(e) =>
                                            setForms((p) => ({
                                                ...p,
                                                profile: { ...p.profile, lastName: e.target.value },
                                            }))
                                        }
                                        style={ui.inputStyle}
                                        {...focusHandlers}
                                    />
                                </div>
                            </div>

                            <div style={ui.formGroupStyle}>
                                <label style={ui.labelStyle}>Phone</label>
                                <input
                                    type="text"
                                    value={forms.profile.phone}
                                    onChange={(e) =>
                                        setForms((p) => ({
                                            ...p,
                                            profile: { ...p.profile, phone: e.target.value },
                                        }))
                                    }
                                    style={ui.inputStyle}
                                    placeholder="+94 7X XXX XXXX"
                                    {...focusHandlers}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    ...ui.primaryButton,
                                    opacity: loading ? 0.7 : 1,
                                }}
                            >
                                {loading ? "Saving..." : "Save Profile"}
                            </button>
                        </form>
                    )}

                    {/* USERNAME */}
                    {activeTab === "username" && (
                        <form onSubmit={handleUsernameChange}>
                            <h2 style={ui.sectionTitle}>Change Username</h2>

                            <div style={ui.formGroupStyle}>
                                <label style={ui.labelStyle}>New Username</label>
                                <input
                                    type="text"
                                    value={forms.username.newUsername}
                                    onChange={(e) =>
                                        setForms((p) => ({
                                            ...p,
                                            username: { ...p.username, newUsername: e.target.value },
                                        }))
                                    }
                                    placeholder="Enter new username"
                                    required
                                    style={ui.inputStyle}
                                    {...focusHandlers}
                                />
                                <div style={ui.helpText}>
                                    Choose a unique username. It may be shown publicly.
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                style={{ ...ui.primaryButton, opacity: loading ? 0.7 : 1 }}
                            >
                                {loading ? "Updating..." : "Update Username"}
                            </button>
                        </form>
                    )}

                    {/* PASSWORD */}
                    {activeTab === "password" && (
                        <form onSubmit={handlePasswordChange}>
                            <h2 style={ui.sectionTitle}>Change Password</h2>

                            <div style={ui.formGroupStyle}>
                                <label style={ui.labelStyle}>Current Password</label>
                                <input
                                    type="password"
                                    value={forms.password.currentPassword}
                                    onChange={(e) =>
                                        setForms((p) => ({
                                            ...p,
                                            password: {
                                                ...p.password,
                                                currentPassword: e.target.value,
                                            },
                                        }))
                                    }
                                    placeholder="Enter current password"
                                    required
                                    style={ui.inputStyle}
                                    {...focusHandlers}
                                />
                            </div>

                            <div style={ui.formGroupStyle}>
                                <label style={ui.labelStyle}>New Password</label>
                                <input
                                    type="password"
                                    value={forms.password.newPassword}
                                    onChange={(e) =>
                                        setForms((p) => ({
                                            ...p,
                                            password: { ...p.password, newPassword: e.target.value },
                                        }))
                                    }
                                    placeholder="Enter new password"
                                    required
                                    style={ui.inputStyle}
                                    {...focusHandlers}
                                />
                                <div style={ui.helpText}>
                                    Use at least 8 characters, with a mix of letters and numbers.
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                style={{ ...ui.primaryButton, opacity: loading ? 0.7 : 1 }}
                            >
                                {loading ? "Updating..." : "Change Password"}
                            </button>
                        </form>
                    )}

                    {/* PHOTO */}
                    {activeTab === "picture" && (
                        <form onSubmit={handleProfilePictureUpload}>
                            <h2 style={ui.sectionTitle}>Profile Picture</h2>

                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 14,
                                    padding: 14,
                                    borderRadius: 16,
                                    border: `1px dashed rgba(255,255,255,0.18)`,
                                    background: "rgba(255,255,255,0.04)",
                                    marginBottom: 12,
                                }}
                            >
                                {previewUrl ? (
                                    <img
                                        src={previewUrl}
                                        alt="Profile"
                                        style={{ ...ui.avatar, width: 72, height: 72 }}
                                    />
                                ) : (
                                    <div
                                        style={{
                                            ...ui.avatar,
                                            width: 72,
                                            height: 72,
                                            display: "grid",
                                            placeItems: "center",
                                            fontSize: 26,
                                            fontWeight: 900,
                                            color: "rgba(255,255,255,0.55)",
                                        }}
                                    >
                                        👤
                                    </div>
                                )}

                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 900, color: ui.c.text, marginBottom: 6 }}>
                                        Upload a new photo
                                    </div>
                                    <div style={{ fontSize: 12, fontWeight: 650, color: ui.c.sub }}>
                                        PNG or JPG. Recommended size 400×400.
                                    </div>
                                </div>
                            </div>

                            <div style={ui.formGroupStyle}>
                                <label style={ui.labelStyle}>Choose Image</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={onFileChange}
                                    style={{
                                        ...ui.inputStyle,
                                        padding: "10px 12px",
                                    }}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                style={{ ...ui.primaryButton, opacity: loading ? 0.7 : 1 }}
                            >
                                {loading ? "Uploading..." : "Upload Picture"}
                            </button>
                        </form>
                    )}
                </main>
            </div>

            {/* Responsive */}
            <style>{`
        @media (max-width: 900px) {
          /* Keep your structure, just stack */
          div[style*="grid-template-columns: 320px 1fr"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
        </div>
    );
};

export default AccountSettings;

