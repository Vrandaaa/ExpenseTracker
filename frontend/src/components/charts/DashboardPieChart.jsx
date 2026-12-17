import { useChartData } from '../../hooks/useChartData';
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';
import { useState } from 'react';
import './DashboardPieChart.css';

const DashboardPieChart = () => {

    const { categoryTotalsYearly, categoryTotalsMonthly } = useChartData();
    const currentDate = new Date();

    const [period, setPeriod] = useState("yearly");
    const [selectedMonth, setSelectedMonth] = useState(
        currentDate.getMonth()
    );
    const [selectedYear, setSelectedYear] = useState(
        String(currentDate.getFullYear())
    );

    const months = [
        "Jan", "Feb", "Mar", "Apr",
        "May", "Jun", "Jul", "Aug",
        "Sep", "Oct", "Nov", "Dec"
    ];

    const COLORS = [
        "#7BA7D9",
        "#E98B8B",
        "#A99BCF",
        "#82C9B5",
        "#E9B872",
        "#8D9DB6",
        "#D58CB5",
        "#9BBE75",
        "#D6A58B",
        "#83B9C7"
    ];

    const years = [...new Set([
        ...Object.keys(categoryTotalsYearly),
        String(currentDate.getFullYear())])
    ].sort((a, b) => Number(b) - Number(a));

    // Select category totals based on period
    const monthYear = `${selectedYear}-${selectedMonth}`;

    const selectedCategoryTotals =
        period === "monthly"
            ? categoryTotalsMonthly[monthYear] || {}
            : categoryTotalsYearly[selectedYear] || {};

    const totalExpense = Object.values(selectedCategoryTotals).reduce(
        (sum, amount) => sum + amount,
        0
    );
    const pieData = Object.entries(selectedCategoryTotals).map(
        ([category, amount]) => ({
            name: category,
            value: amount,
            percentage: totalExpense > 0
                ? (amount / totalExpense) * 100
                : 0
        })
    );

    const total = pieData.reduce(
        (sum, item) => sum + item.value,
        0
    );

    return (
        <div className="dashboardPieChart">

            <div className="chartHeading">
                <h3>Expense by Category</h3>
            </div>

            {/* Period selection */}
            <div className="chartControls">

                <div className="periodToggle">
                    <button
                        className={period === "monthly" ? "active" : ""}
                        onClick={() => setPeriod("monthly")}
                    >
                        Monthly
                    </button>

                    <button
                        className={period === "yearly" ? "active" : ""}
                        onClick={() => setPeriod("yearly")}
                    >
                        Yearly
                    </button>
                </div>

                <div className="dateSelectors">

                    {period === "monthly" && (
                        <select
                            value={selectedMonth}
                            onChange={(e) =>
                                setSelectedMonth(Number(e.target.value))
                            }
                        >
                            {months.map((month, index) => (
                                <option key={month} value={index}>
                                    {month}
                                </option>
                            ))}
                        </select>
                    )}

                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                    >
                        {years.map(year => (
                            <option key={year} value={year}>
                                {year}
                            </option>
                        ))}
                    </select>

                </div>

            </div>

            {/* Conditional chart */}
            {total === 0 ? (

                <div className="noChartData">
                    No expense data available for this period.
                </div>

            ) : (

                <div className="chartWrapper">

                    <ResponsiveContainer width="100%" height="100%">

                        <PieChart>

                            <Pie
                                data={pieData}
                                cx="50%"
                                cy="45%"
                                innerRadius="55%"
                                outerRadius="78%"
                                paddingAngle={3}
                                dataKey="value"
                                nameKey="name"
                                stroke="none"
                            >
                                {pieData.map((entry, index) => (
                                    <Cell
                                        key={entry.name}
                                        fill={COLORS[index % COLORS.length]}
                                    />
                                ))}
                            </Pie>

                            <Tooltip
                                formatter={(value) => [
                                    `₹${Number(value).toLocaleString("en-IN")}`,
                                    "Expense"
                                ]}
                            />

                            <Legend
                                content={({ payload }) => (
                                    <div className="customLegend">
                                        {payload?.map(entry => {
                                            const item = entry.payload;

                                            return (
                                                <div
                                                    className="legendItem"
                                                    key={item.name}
                                                >
                                                    <span
                                                        className="legendColor"
                                                        style={{
                                                            backgroundColor: entry.color
                                                        }}
                                                    />

                                                    <span>{item.name}</span>

                                                    <strong>
                                                        {item.percentage.toFixed(1)}%
                                                    </strong>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            />

                        </PieChart>

                    </ResponsiveContainer>

                </div>

            )}

        </div>
    );
};

export default DashboardPieChart;