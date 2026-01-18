import axios from 'axios';

const API_KEY = import.meta.env.VITE_FMP_API_KEY;
const BASE_URL = 'https://financialmodelingprep.com/stable';

// Create an axios instance
const fmp = axios.create({
    baseURL: BASE_URL,
    params: {
        apikey: API_KEY,
    },
});

// Interceptor to handle errors or missing key logging
fmp.interceptors.request.use((config) => {
    if (!API_KEY) {
        console.warn("VITE_FMP_API_KEY is missing from environment variables.");
    }
    return config;
});

export interface CompanyProfile {
    symbol: string;
    price: number;
    beta: number;
    volAvg: number;
    mktCap: number;
    lastDiv: number;
    range: string;
    changes: number;
    companyName: string;
    currency: string;
    cik: string;
    isin: string;
    exchange: string;
    exchangeShortName: string;
    industry: string;
    website: string;
    description: string;
    ceo: string;
    sector: string;
    country: string;
    fullTimeEmployees: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zip: string;
    dcfDiff: number;
    dcf: number;
    image: string;
    ipoDate: string;
    defaultImage: boolean;
    isEtf: boolean;
    isActivelyTrading: boolean;
    isAdr: boolean;
    isFund: boolean;
}

export const getCompanyProfile = async (symbol: string): Promise<CompanyProfile[]> => {
    const response = await fmp.get(`/profile`, {
        params: { symbol }
    });
    return response.data;
};

export const getQuote = async (symbol: string) => {
    const response = await fmp.get(`/quote`, {
        params: { symbol }
    });
    return response.data;
};

export const getHistoricalPrice = async (symbol: string) => {
    const response = await fmp.get(`/historical-price-eod/full`, {
        params: { symbol }
    });
    return response.data;
};

export const getStockNews = async (symbol: string) => {
    const response = await fmp.get(`/news/stock`, {
        params: { symbols: symbol, limit: 10 }
    });
    return response.data;
};

export const getKeyMetrics = async (symbol: string) => {
    const response = await fmp.get(`/key-metrics`, {
        params: { symbol, period: 'annual', limit: 5 }
    });
    return response.data;
};

export const getIncomeStatement = async (symbol: string) => {
    const response = await fmp.get(`/income-statement`, {
        params: { symbol, period: 'annual', limit: 5 }
    });
    return response.data;
};

export const getBalanceSheet = async (symbol: string) => {
    const response = await fmp.get(`/balance-sheet-statement`, {
        params: { symbol, period: 'annual', limit: 5 }
    });
    return response.data;
};

export const getCashFlow = async (symbol: string) => {
    const response = await fmp.get(`/cash-flow-statement`, {
        params: { symbol, period: 'annual', limit: 5 }
    });
    return response.data;
};

export const getFinancialRatios = async (symbol: string) => {
    const response = await fmp.get(`/ratios`, {
        params: { symbol, period: 'annual', limit: 5 }
    });
    return response.data;
};

export const getDividends = async (symbol: string) => {
    const response = await fmp.get(`/dividends`, {
        params: { symbol }
    });
    return response.data;
};

export const checkApiHealth = async () => {
    // Simple call to check if key works
    try {
        const response = await fmp.get('/profile', { params: { symbol: 'AAPL' } });
        if (response.data && Array.isArray(response.data)) {
            return { status: 'success', data: response.data };
        }
        throw new Error("Invalid response format");
    } catch (error) {
        console.error("Health check failed:", error);
        return { status: 'error', error };
    }
}
