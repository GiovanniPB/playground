import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
    getCompanyProfile,
    getQuote,
    getHistoricalPrice,
    getStockNews,
    checkApiHealth,
    getKeyMetrics,
    getIncomeStatement,
    getBalanceSheet,
    getCashFlow,
    getDividends,
    getFinancialRatios,
    type CompanyProfile
} from "@/services/fmp";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { AlertCircle, CheckCircle2, Search, TrendingUp, Activity, Building2 } from "lucide-react";

export function FMPTestPage() {
    const [symbol, setSymbol] = useState("AAPL");
    const [loading, setLoading] = useState(false);
    const [apiStatus, setApiStatus] = useState<"idle" | "success" | "error">("idle");
    const [data, setData] = useState<{
        profile: CompanyProfile | null;
        quote: any | null;
        history: any[] | null;
        news: any[] | null;
        financials: {
            income: any[] | null;
            balance: any[] | null;
            cash: any[] | null;
        } | null;
        keyMetrics: any[] | null;
        ratios: any[] | null;
        dividends: any[] | null;
    }>({
        profile: null,
        quote: null,
        history: null,
        news: null,
        financials: null,
        keyMetrics: null,
        ratios: null,
        dividends: null,
    });
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    // Check API Connection on mount
    useEffect(() => {
        const checkConnection = async () => {
            const res = await checkApiHealth();
            if (res.status === 'success') {
                setApiStatus("success");
            } else {
                setApiStatus("error");
                setErrorMsg("Failed to connect to FMP API. Check your API Key.");
            }
        };
        checkConnection();
    }, []);

    const handleSearch = async () => {
        if (!symbol) return;
        setLoading(true);
        setErrorMsg(null);
        try {
            const [profileRes, quoteRes, historyRes, newsRes, incomeRes, balanceRes, cashRes, metricsRes, ratiosRes, divRes] = await Promise.all([
                getCompanyProfile(symbol),
                getQuote(symbol),
                getHistoricalPrice(symbol),
                getStockNews(symbol),
                getIncomeStatement(symbol),
                getBalanceSheet(symbol),
                getCashFlow(symbol),
                getKeyMetrics(symbol),
                getFinancialRatios(symbol),
                getDividends(symbol)
            ]);

            if (profileRes && profileRes.length > 0) {
                setData({
                    profile: profileRes[0],
                    quote: quoteRes && quoteRes.length > 0 ? quoteRes[0] : null,
                    history: Array.isArray(historyRes) ? historyRes.slice().reverse() : (historyRes?.historical ? historyRes.historical.slice().reverse() : []),
                    news: newsRes,
                    financials: {
                        income: incomeRes,
                        balance: balanceRes,
                        cash: cashRes
                    },
                    keyMetrics: metricsRes,
                    ratios: ratiosRes,
                    dividends: divRes
                });
            } else {
                setErrorMsg("Symbol not found or API limit reached.");
            }
        } catch (error: any) {
            console.error(error);
            setErrorMsg(error.message || "An error occurred while fetching data.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto p-6 space-y-8 max-w-7xl">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">FMP API Tester</h1>
                    <p className="text-muted-foreground">Test connection and visualize financial data.</p>
                </div>

                <div className="flex items-center gap-2">
                    Status:
                    {apiStatus === 'success' ? (
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 gap-1">
                            <CheckCircle2 className="h-3 w-3" /> Connected
                        </Badge>
                    ) : apiStatus === 'error' ? (
                        <Badge variant="destructive" className="gap-1">
                            <AlertCircle className="h-3 w-3" /> Error
                        </Badge>
                    ) : (
                        <Badge variant="secondary">Checking...</Badge>
                    )}
                </div>
            </div>

            <Card className="p-4 bg-muted/50 border-dashed">
                <div className="flex gap-2 items-center max-w-md">
                    <Input
                        placeholder="Enter Stock Symbol (e.g., AAPL)"
                        value={symbol}
                        onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                        className="bg-background"
                    />
                    <Button onClick={handleSearch} disabled={loading}>
                        {loading ? <Activity className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
                        Test Endpoint
                    </Button>
                </div>
            </Card>

            {errorMsg && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{errorMsg}</AlertDescription>
                </Alert>
            )}

            {loading && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Skeleton className="h-[200px] w-full rounded-xl" />
                    <Skeleton className="h-[200px] w-full rounded-xl" />
                    <Skeleton className="h-[200px] w-full rounded-xl" />
                </div>
            )}

            {!loading && data.profile && (
                <div className="space-y-6">
                    {/* Top Cards */}
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Market Cap</CardTitle>
                                <Building2 className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">
                                    {(data.profile.mktCap / 1e9).toFixed(2)}B
                                </div>
                                <p className="text-xs text-muted-foreground">{data.profile.currency} • {data.profile.exchangeShortName}</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Price</CardTitle>
                                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">${data.profile.price}</div>
                                <p className={`text-xs ${data.profile.changes >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {data.profile.changes >= 0 ? '+' : ''}{data.profile.changes} Today
                                </p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Sector</CardTitle>
                                <Activity className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-wrap truncate text-ellipsis text-[1rem] leading-7">{data.profile.sector}</div>
                                <p className="text-xs text-muted-foreground">{data.profile.industry}</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">CEO</CardTitle>
                                <Activity className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-xl font-bold truncate">{data.profile.ceo}</div>
                                <a href={data.profile.website} target="_blank" rel="noreferrer" className="text-xs text-blue-500 hover:underline">Website</a>
                            </CardContent>
                        </Card>
                    </div>

                    <Tabs defaultValue="overview" className="space-y-4">
                        <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 h-auto">
                            <TabsTrigger value="overview">Overview</TabsTrigger>
                            <TabsTrigger value="financials">Financials</TabsTrigger>
                            <TabsTrigger value="analysis">Analysis</TabsTrigger>
                            <TabsTrigger value="news">News</TabsTrigger>
                            <TabsTrigger value="raw">Raw Data</TabsTrigger>
                        </TabsList>

                        <TabsContent value="overview" className="space-y-4">
                            <Card className="col-span-4">
                                <CardHeader>
                                    <CardTitle>Historical Price (100 Days)</CardTitle>
                                </CardHeader>
                                <CardContent className="pl-2">
                                    <div className="h-[350px] w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={data.history || []}>
                                                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                                                <XAxis
                                                    dataKey="date"
                                                    tickFormatter={(value) => new Date(value).toLocaleDateString()}
                                                    minTickGap={30}
                                                />
                                                <YAxis domain={['auto', 'auto']} />
                                                <Tooltip
                                                    contentStyle={{ borderRadius: '8px' }}
                                                    labelFormatter={(value) => new Date(value).toLocaleDateString()}
                                                />
                                                <Line
                                                    type="monotone"
                                                    dataKey="close"
                                                    stroke="#2563eb"
                                                    strokeWidth={2}
                                                    dot={false}
                                                />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Company Description</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground leading-relaxed">
                                        {data.profile.description}
                                    </p>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="financials" className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-3">
                                <Card>
                                    <CardHeader><CardTitle>Income Statement (Latest)</CardTitle></CardHeader>
                                    <CardContent className="space-y-2">
                                        {data.financials?.income?.[0] ? (
                                            <>
                                                <div className="flex justify-between text-sm"><span>Revenue:</span> <span className="font-mono">{(data.financials.income[0].revenue / 1e9).toFixed(2)}B</span></div>
                                                <div className="flex justify-between text-sm"><span>Gross Profit:</span> <span className="font-mono">{(data.financials.income[0].grossProfit / 1e9).toFixed(2)}B</span></div>
                                                <div className="flex justify-between text-sm"><span>Net Income:</span> <span className="font-mono">{(data.financials.income[0].netIncome / 1e9).toFixed(2)}B</span></div>
                                                <div className="flex justify-between text-sm"><span>EPS:</span> <span className="font-mono">{data.financials.income[0].eps}</span></div>
                                            </>
                                        ) : <p className="text-sm text-muted-foreground">No data available</p>}
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader><CardTitle>Balance Sheet (Latest)</CardTitle></CardHeader>
                                    <CardContent className="space-y-2">
                                        {data.financials?.balance?.[0] ? (
                                            <>
                                                <div className="flex justify-between text-sm"><span>Total Assets:</span> <span className="font-mono">{(data.financials.balance[0].totalAssets / 1e9).toFixed(2)}B</span></div>
                                                <div className="flex justify-between text-sm"><span>Total Liab:</span> <span className="font-mono">{(data.financials.balance[0].totalLiabilities / 1e9).toFixed(2)}B</span></div>
                                                <div className="flex justify-between text-sm"><span>Equity:</span> <span className="font-mono">{(data.financials.balance[0].totalStockholdersEquity / 1e9).toFixed(2)}B</span></div>
                                                <div className="flex justify-between text-sm"><span>Cash:</span> <span className="font-mono">{(data.financials.balance[0].cashAndCashEquivalents / 1e9).toFixed(2)}B</span></div>
                                            </>
                                        ) : <p className="text-sm text-muted-foreground">No data available</p>}
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader><CardTitle>Cash Flow (Latest)</CardTitle></CardHeader>
                                    <CardContent className="space-y-2">
                                        {data.financials?.cash?.[0] ? (
                                            <>
                                                <div className="flex justify-between text-sm"><span>Operating CF:</span> <span className="font-mono">{(data.financials.cash[0].operatingCashFlow / 1e9).toFixed(2)}B</span></div>
                                                <div className="flex justify-between text-sm"><span>Investing CF:</span> <span className="font-mono">{(data.financials.cash[0].netCashUsedForInvestingActivites / 1e9).toFixed(2)}B</span></div>
                                                <div className="flex justify-between text-sm"><span>Financing CF:</span> <span className="font-mono">{(data.financials.cash[0].netCashUsedProvidedByFinancingActivities / 1e9).toFixed(2)}B</span></div>
                                                <div className="flex justify-between text-sm"><span>Free Cash Flow:</span> <span className="font-mono">{(data.financials.cash[0].freeCashFlow / 1e9).toFixed(2)}B</span></div>
                                            </>
                                        ) : <p className="text-sm text-muted-foreground">No data available</p>}
                                    </CardContent>
                                </Card>
                            </div>
                        </TabsContent>

                        <TabsContent value="analysis" className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <Card>
                                    <CardHeader><CardTitle>Key Metrics (TTM/Annual)</CardTitle></CardHeader>
                                    <CardContent className="space-y-2">
                                        {data.keyMetrics?.[0] ? (
                                            <>
                                                <div className="flex justify-between text-sm"><span>PE Ratio:</span> <span className="font-mono">{data.keyMetrics[0].peRatio?.toFixed(2)}</span></div>
                                                <div className="flex justify-between text-sm"><span>PS Ratio:</span> <span className="font-mono">{data.keyMetrics[0].priceToSalesRatio?.toFixed(2)}</span></div>
                                                <div className="flex justify-between text-sm"><span>PB Ratio:</span> <span className="font-mono">{data.keyMetrics[0].pbRatio?.toFixed(2)}</span></div>
                                                <div className="flex justify-between text-sm"><span>Debt to Equity:</span> <span className="font-mono">{data.keyMetrics[0].debtToEquity?.toFixed(2)}</span></div>
                                                <div className="flex justify-between text-sm"><span>ROE:</span> <span className="font-mono">{(data.keyMetrics[0].returnOnEquity * 100).toFixed(2)}%</span></div>
                                            </>
                                        ) : <p className="text-sm text-muted-foreground">No data available</p>}
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader><CardTitle>Dividends</CardTitle></CardHeader>
                                    <CardContent>
                                        {data.dividends && data.dividends.length > 0 ? (
                                            <div className="space-y-2">
                                                {data.dividends.slice(0, 5).map((div: any, i: number) => (
                                                    <div key={i} className="flex justify-between text-sm border-b pb-1 last:border-0">
                                                        <span>{new Date(div.date).toLocaleDateString()}</span>
                                                        <span className="font-mono font-bold text-green-600">${div.adjDividend}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : <p className="text-sm text-muted-foreground">No dividend data available</p>}
                                    </CardContent>
                                </Card>
                            </div>
                        </TabsContent>

                        <TabsContent value="news" className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                {data.news?.map((item: any, i: number) => (
                                    <Card key={i} className="hover:bg-muted/50 transition-colors">
                                        <CardHeader className="space-y-1">
                                            <div className="flex justify-between items-start">
                                                <CardTitle className="text-base line-clamp-2">
                                                    <a href={item.url} target="_blank" rel="noreferrer" className="hover:underline">
                                                        {item.title}
                                                    </a>
                                                </CardTitle>
                                            </div>
                                            <CardDescription>
                                                {item.site} • {new Date(item.publishedDate).toLocaleDateString()}
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="flex gap-4">
                                                {item.image && (
                                                    <img src={item.image} alt={item.symbol} className="h-16 w-16 object-cover rounded-md" />
                                                )}
                                                <p className="text-sm text-muted-foreground line-clamp-3">
                                                    {item.text}
                                                </p>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </TabsContent>

                        <TabsContent value="raw">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Raw Data Inspector</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <h3 className="font-semibold mb-2">Profile</h3>
                                        <pre className="bg-muted p-4 rounded-lg overflow-auto max-h-[300px] text-xs">
                                            {JSON.stringify(data.profile, null, 2)}
                                        </pre>
                                    </div>
                                    <div>
                                        <h3 className="font-semibold mb-2">Metrics</h3>
                                        <pre className="bg-muted p-4 rounded-lg overflow-auto max-h-[300px] text-xs">
                                            {JSON.stringify(data.keyMetrics, null, 2)}
                                        </pre>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </div>
            )}
        </div>
    );
}
