import { useState } from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";
import { useChartData } from "../../hooks/useChartData";
import "./IncomeExpenseBarChart.css";

const IncomeExpenseBarChart = () => {

    const { monthlyData, yearlyData } = useChartData();

    const [period, setPeriod] = useState("monthly");
    // Only show months where there is actually some data
    const filteredData = period === "monthly"
        ? monthlyData.filter(
            item => item.income > 0 || item.expense > 0
        )
        : yearlyData.filter(
            item => item.income > 0 || item.expense > 0
        );

    if (filteredData.length === 0) {
        return (
            <div className="monthlyBarChart emptyChart">
                <div className="chartHeader">
                    <div>
                        <h3>Monthly Overview</h3>
                        <p>Your income and expenses will appear here.</p>
                    </div>
                </div>

                <div className="barChartControls">
                    {["monthly", "yearly"].map(option => (
                        <button
                            key={option}
                            className={period === option ? "active" : ""}
                            onClick={() => setPeriod(option)}
                        >
                            {option.charAt(0).toUpperCase() + option.slice(1)}
                        </button>
                    ))}
                </div>

                <div className="emptyChartMessage">
                    <span>📊</span>
                    <p>No transaction data yet</p>
                </div>
            </div>
        );
    }

    return (
        <div className="monthlyBarChart">

            <div className="chartHeader">
                <div>
                    <h3>{period === "monthly" ? "Monthly Overview" : "Yearly Overview"}</h3>
                    <p>Income vs expenses</p>
                </div>

                <div className="chartCount">
                    {filteredData.length}{" "}
                    {period === "monthly"
                        ? (filteredData.length === 1 ? "month" : "months")
                        : (filteredData.length === 1 ? "year" : "years")}
                </div>
            </div>

            <div className="barChartControls">
                {["monthly", "yearly"].map(option => (
                    <button
                        key={option}
                        className={period === option ? "active" : ""}
                        onClick={() => setPeriod(option)}
                    >
                        {option.charAt(0).toUpperCase() + option.slice(1)}
                    </button>
                ))}
            </div>

            <div className="monthlyChartWrapper">
                <div className="monthlyChartInner">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={filteredData}
                            margin={{
                                top: 10,
                                right: 2,
                                left: -2,
                                bottom: 5
                            }}
                            barGap={0.5}
                            barCategoryGap="20%"
                        >

                            <XAxis
                                dataKey={period === "monthly" ? "month" : "year"}
                                axisLine={false}
                                tickLine={false}
                                tickMargin={10}
                            />

                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tickMargin={8}
                            />

                            <Tooltip
                                cursor={{ fill: "rgba(120, 140, 170, 0.06)" }}
                                contentStyle={{
                                    border: "none",
                                    borderRadius: "14px",
                                    boxShadow: "0 8px 25px rgba(0,0,0,0.10)",
                                    padding: "10px 14px"
                                }}
                            />

                            <Legend
                                verticalAlign="top"
                                align="right"
                                iconType="circle"
                                iconSize={8}
                                wrapperStyle={{
                                    paddingBottom: "20px"
                                }}
                            />

                            <Bar
                                dataKey="income"
                                name="Income"
                                fill="#82C99A"
                                radius={[8, 8, 3, 3]}
                                maxBarSize={42}
                            />

                            <Bar
                                dataKey="expense"
                                name="Expense"
                                fill="#E98B8B"
                                radius={[8, 8, 3, 3]}
                                maxBarSize={42}
                            />

                        </BarChart>
                    </ResponsiveContainer>
                </div>

            </div>

        </div>
    );
};

export default IncomeExpenseBarChart;