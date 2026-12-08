import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, FileText, Download } from "lucide-react";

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
        <div className="w-full min-h-screen bg-gray-50 font-sans px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
            <div className="mx-auto w-full max-w-5xl pb-10">
                <div className="mb-8">
                    <button
                        type="button"
                        onClick={() => navigate("/dashboard")}
                        className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition-colors hover:text-purple-700"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Dashboard
                    </button>
                    <h1 className="font-light text-3xl text-slate-950">Financial Reports</h1>
                    <p className="mt-1 text-sm font-medium text-slate-500">Generate comprehensive PDF reports of your spending and income to help you analyze your financial health.</p>
                </div>

                <section>
                    <div className="mb-3 flex items-center gap-2">
                        <FileText className="h-4 w-4 text-purple-600" />
                        <h2 className="text-base font-black text-slate-900">Available Reports</h2>
                    </div>
                    
                    <div className="grid gap-x-10 gap-y-7 rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-3 sm:p-7">
                        {[{ label: "This Month", val: "month", desc: "Current month's detailed transactions and summary" }, 
                          { label: "This Year", val: "year", desc: "Full year overview with categorical breakdowns" }, 
                          { label: "All Time", val: "all", desc: "Complete transaction history since account creation" }].map(t => (
                            <div key={t.val} className="flex flex-col">
                                <h3 className="font-bold text-slate-900 mb-1">{t.label}</h3>
                                <p className="text-xs text-slate-500 mb-4 flex-1">{t.desc}</p>
                                <button 
                                    onClick={() => downloadPdf(t.val)} 
                                    disabled={downloading !== ""}
                                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-purple-600 px-4 text-sm font-bold text-white shadow-sm shadow-purple-200 transition-colors hover:bg-purple-700 disabled:opacity-50"
                                >
                                    {downloading === t.val ? (
                                        <span className="flex items-center gap-2">
                                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                            Generating...
                                        </span>
                                    ) : (
                                        <><Download className="h-4 w-4" /> Download</>
                                    )}
                                </button>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default ReportsPage;
