// Doughnut chart showing expense/income totals grouped by category.
// Data comes from GET /api/dashboard/categories via the parent page.
import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const PALETTE = [
  '#ec4899','#a855f7','#6366f1','#3b82f6','#10b981',
  '#f59e0b','#ef4444','#14b8a6','#f97316','#8b5cf6',
];

export default function CategoryChart({ categories }) {
  if (!categories || categories.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
        No category data yet.
      </div>
    );
  }

  const labels = categories.map((c) => c.category || 'Uncategorised');
  const values = categories.map((c) => Number(c.total || 0));

  const data = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: PALETTE.slice(0, labels.length),
        borderWidth: 2,
        borderColor: '#fff',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { font: { size: 11 }, padding: 12, boxWidth: 12 },
      },
      tooltip: {
        callbacks: {
          label: (ctx) =>
            ` ${ctx.label}: ₹${Number(ctx.raw).toLocaleString('en-IN')}`,
        },
      },
    },
    cutout: '60%',
  };

  return (
    <div className="relative h-64">
      <Doughnut data={data} options={options} />
    </div>
  );
}
