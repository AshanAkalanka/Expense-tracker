import React, { useEffect, useState } from "react";
import { Check, Plus, X } from "lucide-react";
import { getCategoryOptions, saveCustomCategory } from "../utils/categories";

const CategorySelect = ({
    type = "expense",
    value,
    onChange,
    additionalCategories = [],
    label,
    required = false,
    className = "",
}) => {
    const [creating, setCreating] = useState(false);
    const [newCategory, setNewCategory] = useState("");
    const [, setVersion] = useState(0);

    useEffect(() => {
        const refresh = () => setVersion((current) => current + 1);
        window.addEventListener("expense-tracker-categories", refresh);
        return () => window.removeEventListener("expense-tracker-categories", refresh);
    }, []);

    const options = getCategoryOptions(type, value ? [...additionalCategories, value] : additionalCategories);

    const createCategory = () => {
        const created = saveCustomCategory(newCategory, type);
        if (!created) return;
        onChange(created);
        setNewCategory("");
        setCreating(false);
        setVersion((current) => current + 1);
    };

    return (
        <div className={className}>
            {label && <label className="mb-2 block text-xs font-bold text-slate-500">{label}</label>}
            {!creating ? (
                <div className="flex gap-2">
                    <select
                        value={value}
                        onChange={(event) => onChange(event.target.value)}
                        required={required}
                        className="h-11 min-w-0 flex-1 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                    >
                        <option value="">Select category</option>
                        {options.map((option) => <option key={option} value={option}>{option}</option>)}
                    </select>
                    <button
                        type="button"
                        onClick={() => setCreating(true)}
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100 transition-colors"
                        title="Create a new category"
                    >
                        <Plus className="h-5 w-5" />
                    </button>
                </div>
            ) : (
                <div className="flex gap-2">
                    <input
                        autoFocus
                        value={newCategory}
                        onChange={(event) => setNewCategory(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === "Enter") {
                                event.preventDefault();
                                createCategory();
                            }
                            if (event.key === "Escape") setCreating(false);
                        }}
                        placeholder="New category name"
                        className="h-11 min-w-0 flex-1 rounded-full border border-purple-300 bg-white px-4 text-sm font-semibold text-slate-800 outline-none ring-4 ring-purple-100"
                    />
                    <button type="button" onClick={createCategory} className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-600 text-white hover:bg-purple-700" title="Save category">
                        <Check className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => { setCreating(false); setNewCategory(""); }} className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-50" title="Cancel">
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default CategorySelect;
