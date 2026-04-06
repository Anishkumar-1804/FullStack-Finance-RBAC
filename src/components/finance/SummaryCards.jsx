// Renders the three top-level KPI cards: Total Income, Total Expense, Net Balance.
// Data comes from GET /api/dashboard/summary via the parent page.
import React from 'react';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

function fmt(n) {
  return Number(n || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
}

export default function SummaryCards({ summary }) {
  const { totalIncome = 0, totalExpense = 0, netBalance = 0 } = summary || {};

  const cards = [
    {
      label: 'Total Income',
      value: fmt(totalIncome),
      icon: <TrendingUp className="w-6 h-6" />,
      bg: 'bg-emerald-50',
      iconBg: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
      valueColor: 'text-emerald-700',
    },
    {
      label: 'Total Expense',
      value: fmt(totalExpense),
      icon: <TrendingDown className="w-6 h-6" />,
      bg: 'bg-rose-50',
      iconBg: 'bg-rose-100',
      iconColor: 'text-rose-600',
      valueColor: 'text-rose-700',
    },
    {
      label: 'Net Balance',
      value: fmt(netBalance),
      icon: <DollarSign className="w-6 h-6" />,
      bg: netBalance >= 0 ? 'bg-blue-50' : 'bg-orange-50',
      iconBg: netBalance >= 0 ? 'bg-blue-100' : 'bg-orange-100',
      iconColor: netBalance >= 0 ? 'text-blue-600' : 'text-orange-600',
      valueColor: netBalance >= 0 ? 'text-blue-700' : 'text-orange-700',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((c) => (
        <div key={c.label} className={`${c.bg} rounded-2xl p-5 flex items-center gap-4 shadow-sm border border-white`}>
          <div className={`${c.iconBg} ${c.iconColor} p-3 rounded-xl flex-shrink-0`}>
            {c.icon}
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{c.label}</p>
            <p className={`text-xl font-bold ${c.valueColor} mt-0.5`}>{c.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
