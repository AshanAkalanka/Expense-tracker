// Helper utility to get the symbol for the user's preferred currency
export const getCurrencySymbol = () => {
    const currencyCode = localStorage.getItem("currency") || "USD";
    switch (currencyCode) {
        case "USD":
            return "$";
        case "LKR":
            return "Rs ";
        case "EUR":
            return "€";
        case "GBP":
            return "£";
        default:
            return "$";
    }
};
