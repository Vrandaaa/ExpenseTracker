import { useContext } from "react";
import { TransactionContext } from "../Context/TransactionContext";

export function useChartData() {

    const { transactions = [] } = useContext(TransactionContext);
    const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec"
    ];
    const monthlyTotals = {};
    const expenseTotals = {};
    const incomeTotals = {};
    const yearlyTotals = {};
    const categoryTotalsYearly = {};
    const categoryTotalsMonthly = {};
    // -------- Monthly income/expense --------

    transactions.forEach(transaction => {

        const amount = Number(transaction.amount);

        const transactionDate = new Date(transaction.date);
        const month = transactionDate.getMonth();
        const year = transactionDate.getFullYear();

        const monthYear = `${year}-${month}`;

        if (!monthlyTotals[monthYear]) {
            monthlyTotals[monthYear] = {
                income: 0,
                expense: 0
            };
        }

        if (transaction.type === "income") {
            monthlyTotals[monthYear].income += amount;
        }
        else {
            monthlyTotals[monthYear].expense += amount;
        }

    });

    const currentYear = new Date().getFullYear();
    const monthlyData = months.map((month, index) => {
        const currentYearMonth = `${currentYear}-${index}`;

        return {
            month,
            income: monthlyTotals[currentYearMonth]?.income || 0,
            expense: monthlyTotals[currentYearMonth]?.expense || 0
        }
    });


    // -------- Monthly trend for selected year --------

    const getMonthlyTrendData = (year, type) => {

        return months.map((month, index) => {

            const monthYear = `${year}-${index}`;

            return {
                month,
                [type]: monthlyTotals[monthYear]?.[type] || 0
            };

        });

    };


    // -------- Yearly aggregation --------


    transactions.forEach(transaction => {
        const amount = Number(transaction.amount);
        const transactionDate = new Date(transaction.date);
        const year = transactionDate.getFullYear();

        if (!yearlyTotals[year]) {
            yearlyTotals[year] = {
                income: 0,
                expense: 0
            };
        }

        if (transaction.type === "income") {
            yearlyTotals[year].income += amount;
        }
        else {
            yearlyTotals[year].expense += amount;
        }

    })

    const yearlyData = Object.keys(yearlyTotals).sort((a, b) => (Number(a) - Number(b))).map((year) => {
        return {
            year,
            income: yearlyTotals[year]?.income || 0,
            expense: yearlyTotals[year]?.expense || 0
        }
    });


    // -------- Category-wise expense aggregation --------


    transactions.forEach(transaction => {
        if (transaction.type === "expense") {

            const amount = Number(transaction.amount);
            const transactionDate = new Date(transaction.date);
            const year = transactionDate.getFullYear();
            const category = transaction.category;
            const month = transactionDate.getMonth();
            const monthYear = `${year}-${month}`;


            //yearly
            if (!categoryTotalsYearly[year]) {
                categoryTotalsYearly[year] = {};
            }
            if (!categoryTotalsYearly[year][category]) {
                categoryTotalsYearly[year][category] = 0;
            }
            categoryTotalsYearly[year][category] += amount;

            //monthly
            if (!categoryTotalsMonthly[monthYear]) {
                categoryTotalsMonthly[monthYear] = {};
            }
            if (!categoryTotalsMonthly[monthYear][category]) {
                categoryTotalsMonthly[monthYear][category] = 0;
            }
            categoryTotalsMonthly[monthYear][category] += amount;
        }
    })



    // -------- Daily trends --------


    transactions.forEach(transaction => {

        const amount = Number(transaction.amount);
        const date = transaction.date;


        const target =
            transaction.type === "income"
                ? incomeTotals
                : expenseTotals;



        if (!target[date]) {
            target[date] = {
                total: 0,
                breakdown: []
            };
        }


        target[date].total += amount;


        target[date].breakdown.push({
            title: transaction.title,
            amount
        });


    });

    const expenseTrendData = Object.keys(expenseTotals)
        .map(date => ({
            date,
            expense: expenseTotals[date].total,
            breakdown: expenseTotals[date].breakdown
        }))
        .sort(
            (a, b) => new Date(a.date) - new Date(b.date)
        );

    const incomeTrendData = Object.keys(incomeTotals)
        .map(date => ({
            date,
            income: incomeTotals[date].total,
            breakdown: incomeTotals[date].breakdown
        }))
        .sort(
            (a, b) => new Date(a.date) - new Date(b.date)
        );


    return {
        monthlyData,
        expenseTrendData,
        incomeTrendData,
        yearlyData,
        categoryTotalsYearly,
        categoryTotalsMonthly,
        getMonthlyTrendData,
    };
}