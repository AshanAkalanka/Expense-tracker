export const EXPENSE_CATEGORIES = [
    "Food",
    "Groceries",
    "Transport",
    "Rent",
    "Utilities",
    "Bills",
    "Shopping",
    "Health",
    "Education",
    "Entertainment",
    "Travel",
    "Insurance",
    "Subscriptions",
    "Other",
];

export const INCOME_SOURCES = [
    "Salary",
    "Freelance",
    "Business",
    "Investment",
    "Rental income",
    "Gift",
    "Other",
];

const STORAGE_KEY = "expenseTrackerCustomCategories";

const normalize = (value) => value.trim().replace(/\s+/g, " ");

export const getCustomCategories = (type = "expense") => {
    try {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
        return Array.isArray(stored[type]) ? stored[type] : [];
    } catch {
        return [];
    }
};

export const getCategoryOptions = (type = "expense", additional = []) => {
    const defaults = type === "income" ? INCOME_SOURCES : EXPENSE_CATEGORIES;
    return Array.from(new Set([...defaults, ...getCustomCategories(type), ...additional].filter(Boolean)));
};

export const saveCustomCategory = (value, type = "expense") => {
    const category = normalize(value);
    if (!category) return "";

    let stored = {};
    try {
        stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
        stored = {};
    }

    const current = Array.isArray(stored[type]) ? stored[type] : [];
    if (!current.some((item) => item.toLowerCase() === category.toLowerCase())) {
        stored[type] = [...current, category];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
        window.dispatchEvent(new Event("SmartSpend-categories"));
    }
    return category;
};
