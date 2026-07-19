import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowLeft, FiDownload, FiFileText } from "react-icons/fi";

const ReportsPage = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    const [downloading, setDownloading] = useState("");

    const downloadPdf = async (period) => {
        setDownloading(period);
        try {
            const res = await axios.get(`/api/expenses/pdf/${period}`, { 
                headers: { Authorization: `Bearer ${token}` }, 
                responseType: "blob" 
            });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement("a"); 
            link.href = url;
            link.setAttribute("download", `expenses_${period}.pdf`);
            document.body.appendChild(link); 
            link.click(); 
            link.remove();
        } catch (err) { 
            console.error(err); 
            alert("Failed to download report");
        } finally {
            setDownloading("");
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40">
                <div className="max-w-5xl mx-auto px-6 h-16 flex items-center gap-4">
                    <button onClick={() => navigate("/dashboard")} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
                        <FiArrowLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <span className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                        <FiFileText className="text-indigo-500" /> Financial Reports
                    </span>
                </div>
            </nav>

            <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 space-y-8">
                <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm text-center">
                    <div className="w-16 h-16 mx-auto bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-4">
                        <FiFileText className="w-8 h-8" />
                    </div>
                    <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Download Your Financial Reports</h2>
                    <p className="text-gray-500 mb-8 max-w-lg mx-auto">Generate comprehensive PDF reports of your spending and income to help you analyze your financial health and prepare for tax season.</p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto">
                        {[{ label: "This Month", val: "month", desc: "Current month's transactions" }, 
                          { label: "This Year", val: "year", desc: "Full year overview" }, 
                          { label: "All Time", val: "all", desc: "Complete transaction history" }].map(t => (
                            <div key={t.val} className="border border-gray-200 rounded-xl p-6 hover:border-indigo-300 hover:shadow-md transition-all">
                                <h3 className="font-bold text-gray-900 mb-1">{t.label}</h3>
                                <p className="text-xs text-gray-500 mb-4">{t.desc}</p>
                                <button 
                                    onClick={() => downloadPdf(t.val)} 
                                    disabled={downloading !== ""}
                                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
                                >
                                    {downloading === t.val ? "Generating..." : <><FiDownload /> Download</>}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportsPage;
