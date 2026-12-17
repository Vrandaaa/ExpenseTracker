import { useState } from "react";
import { useChartData } from "../../hooks/useChartData";

import {
    AreaChart,
    Area,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer
} from "recharts";

import "./IncomeTrend.css";

const IncomeTrend = () => {

    const {
        incomeTrendData,
        yearlyData,
        getMonthlyTrendData
    } = useChartData();

    // Period selection
    const [period, setPeriod] = useState("daily");

    // Selected year
    const [selectedYear, setSelectedYear] = useState(
        String(new Date().getFullYear())
    );

    const currentDate = new Date();

    const years = [
        ...new Set([
            ...yearlyData.map(item => String(item.year)),
            String(currentDate.getFullYear())
        ])
    ].sort((a, b) => Number(b) - Number(a));

    // Format daily dates
    const formatDate = (dateString) => {
        const date = new Date(dateString);

        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short"
        });
    };

    // Last 30 days
    const last30Days = new Date();
    last30Days.setHours(0, 0, 0, 0);
    last30Days.setDate(last30Days.getDate() - 29);

    // Select chart data
    let chartData = [];
    let xKey = "date";

    if (period === "daily") {

        chartData = incomeTrendData.filter(item =>
            new Date(item.date) >= last30Days &&
            new Date(item.date) <= currentDate
        );

    } else if (period === "monthly") {

        chartData = getMonthlyTrendData(selectedYear, "income")
            .filter(item => item.income > 0);
        xKey = "month";

    } else {

        chartData = yearlyData
            .filter(item => item.income > 0)
            .map(item => ({
                year: item.year,
                income: item.income
            }));

        xKey = "year";
    }

    // Custom Tooltip
    const CustomTooltip = ({ active, payload, label }) => {

        if (!active || !payload?.length) return null;

        const data = payload[0].payload;

        return (
            <div className="customChartTooltip">

                <p>
                    {period === "daily"
                        ? formatDate(data.date)
                        : label}
                </p>

                {data.breakdown?.map((item, index) => (
                    <p key={index}>
                        {item.title} : ₹
                        {item.amount.toLocaleString("en-IN")}
                    </p>
                ))}

                <hr />

                <strong>
                    Total: ₹
                    {Number(data.income).toLocaleString("en-IN")}
                </strong>

            </div>
        );
    };

    return (

        <div className="incomeTrendCard">

            <h3 className="incomeTrendTitle">
                Income Trend
            </h3>
            <hr></hr>
            {/* Period Controls */}
                <div className="trendControls">
                <div className="periodToggle">

                    {["daily", "monthly", "yearly"].map(option => (

                        <button
                            key={option}
                            className={period === option ? "active" : ""}
                            onClick={() => setPeriod(option)}
                        >
                            {option.charAt(0).toUpperCase() + option.slice(1)}
                        </button>

                    ))}

                </div>

                {period === "monthly" && (

                    <select
                        value={selectedYear}
                        onChange={e => setSelectedYear(e.target.value)}
                    >
                        {years.map(year => (
                            <option key={year} value={year}>
                                {year}
                            </option>
                        ))}
                    </select>

                )}

            </div>

            {/* Chart */}
            {chartData.some(item => item.income > 0) ? (
                <div className="trendScrollWrapper">
                    <div className={`trendScrollContent ${period === "daily" ? "dailyChart" : "periodChart"}`}>
                        <ResponsiveContainer width="100%" height={280}>

                            <AreaChart
                                data={chartData}
                                margin={{
                                    top: 10,
                                    right: 10,
                                    left: 5,
                                    bottom: 5
                                }}
                            >

                                <defs>
                                    <linearGradient
                                        id="incomeGradient"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="0%"
                                            stopColor="#6dec9c"
                                            stopOpacity={0.35}
                                        />

                                        <stop
                                            offset="95%"
                                            stopColor="#6dec9c"
                                            stopOpacity={0.02}
                                        />
                                    </linearGradient>
                                </defs>

                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="#E9EDF2"
                                />

                                <XAxis
                                    dataKey={xKey}
                                    tickFormatter={
                                        period === "daily"
                                            ? formatDate
                                            : undefined
                                    }
                                />

                                <YAxis
                                    tickFormatter={value =>
                                        `₹${Number(value).toLocaleString("en-IN")}`
                                    }
                                />

                                <Tooltip content={<CustomTooltip />} />

                                <Area
                                    type="monotone"
                                    dataKey="income"
                                    stroke="#42c982"
                                    strokeWidth={3}
                                    fill="url(#incomeGradient)"
                                    dot={false}
                                    activeDot={{
                                        r: 5,
                                        strokeWidth: 2
                                    }}
                                    isAnimationActive={false}
                                />

                            </AreaChart>

                        </ResponsiveContainer>
                    </div>
                </div>

            ) : (

                <p className="empty">
                    No income data available for this period.
                </p>

            )}

        </div>
    );
};

export default IncomeTrend;