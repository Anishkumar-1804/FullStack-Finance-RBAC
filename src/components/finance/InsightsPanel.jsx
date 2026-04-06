// Shows the Financial Health Score and Top Spending Category from the insights endpoints.
import React from 'react';
import { Activity, Tag } from 'lucide-react';

function ScoreBar({ score }) {
  const pct = Math.min(100, Math.max(0, score));
  const color =
    pct >= 70 ? 'bg-emerald-500' :
    pct >= 40 ? 'bg-amber-400' :
    'bg-rose-500';

  return (
    <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
      <div
        className={`${color} h-3 rounded-full transition-all duration-700`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export default function InsightsPanel({ health, topCategory }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {/* Health Score */}
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-5 border border-purple-100">
        <div className="flex items-center gap-2 mb-3">
          <Activity className="w-5 h-5 text-purple-600" />
          <h4 className="font-semibold text-gray-800 text-sm">Financial Health</h4>
        </div>
        {health ? (
          <>
            <p className="text-3xl font-bold text-purple-700 mb-1">{health.score ?? '—'}<span className="text-base font-normal text-gray-400">/100</span></p>
            <ScoreBar score={health.score ?? 0} />
            <p className="text-xs text-gray-500 mt-2">{health.message || ''}</p>
            {health.savingsRate != null && (
              <p className="text-xs text-gray-400 mt-1">Savings rate: {(health.savingsRate * 100).toFixed(1)}%</p>
            )}
          </>
        ) : (
          <p className="text-gray-400 text-sm">No data yet.</p>
        )}
      </div>

      {/* Top Category */}
      <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-2xl p-5 border border-pink-100">
        <div className="flex items-center gap-2 mb-3">
          <Tag className="w-5 h-5 text-pink-600" />
          <h4 className="font-semibold text-gray-800 text-sm">Top Spending Category</h4>
        </div>
        {topCategory ? (
          <>
            <p className="text-2xl font-bold text-pink-700 truncate">{topCategory.category || '—'}</p>
            <p className="text-sm text-gray-500 mt-1">
              ₹{Number(topCategory.total || 0).toLocaleString('en-IN')} total expenses
            </p>
          </>
        ) : (
          <p className="text-gray-400 text-sm">No expense data yet.</p>
        )}
      </div>
    </div>
  );
}
