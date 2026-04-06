// Line chart showing income vs expense trends over time.
// Data comes from GET /api/dashboard/trends?period=monthly|weekly via the parent page.
import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

export default function TrendsChart({ trends, period, onPeriodChange }) {
  const labels  = (trends || []).map((t) => t.period || t.label || '');
  const income  = (trends || []).map((t) => Number(t.income  || 0));
  const expense = (trends || []).map((t) => Number(t.expense || 0));

  const data = {
    labels,
    datasets: [
      {
        label: 'Income',
        data: income,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16,185,129,0.08)',
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      {
        label: 'Expense',
        data: expense,
        borderColor: '#ec4899',
        backgroundColor: 'rgba(236,72,153,0.08)',
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { font: { size: 11 }, boxWidth: 12 } },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.dataset.label}: ₹${Number(ctx.raw).toLocaleString('en-IN')}`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (v) => `₹${Number(v).toLocaleString('en-IN')}`,
          font: { size: 10 },
        },
        grid: { color: 'rgba(0,0,0,0.05)' },
      },
      x: { ticks: { font: { size: 10 } }, grid: { display: false } },
    },
  };

  return (
    <div>
      {/* Period toggle */}
      <div className="flex gap-2 mb-4">
        {['monthly', 'weekly'].map((p) => (
          <button
            key={p}
            onClick={() => onPeriodChange(p)}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
              period === p
                ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>
      <div className="relative h-56">
        {labels.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-400 text-sm">
            No trend data yet.
          </div>
        ) : (
          <Line data={data} options={options} />
        )}
      </div>
    </div>
  );
}
