// Shows the latest N transactions from GET /api/dashboard/recent.
import React from 'react';
import { ArrowUpCircle, ArrowDownCircle } from 'lucide-react';

function fmt(n) {
  return Number(n || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
}

export default function RecentTransactions({ records }) {
  if (!records || records.length === 0) {
    return (
      <p className="text-gray-400 text-sm text-center py-6">No recent transactions.</p>
    );
  }

  return (
    <ul className="divide-y divide-gray-100">
      {records.map((r) => (
        <li key={r.id} className="flex items-center justify-between py-3 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {r.type === 'income' ? (
              <ArrowUpCircle className="w-8 h-8 text-emerald-500 flex-shrink-0" />
            ) : (
              <ArrowDownCircle className="w-8 h-8 text-rose-500 flex-shrink-0" />
            )}
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-800 truncate">{r.category || '—'}</p>
              <p className="text-xs text-gray-400 truncate">{r.notes || r.date}</p>
            </div>
          </div>
          <span
            className={`text-sm font-bold flex-shrink-0 ${
              r.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {r.type === 'income' ? '+' : '-'}{fmt(r.amount)}
          </span>
        </li>
      ))}
    </ul>
  );
}
