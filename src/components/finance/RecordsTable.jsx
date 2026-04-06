// Full CRUD table for financial records (ADMIN/ANALYST).
// Supports filtering by type/category/date range and pagination.
import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { api } from '../../utils/financeApi';
import RecordModal from './RecordModal';
import { useFinanceAuth } from '../../context/FinanceAuthContext';

function fmt(n) {
  return Number(n || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
}

export default function RecordsTable() {
  const { user } = useFinanceAuth();
  const isAdmin  = user?.role === 'ADMIN';

  const [records, setRecords]     = useState([]);
  const [total, setTotal]         = useState(0);
  const [page, setPage]           = useState(1);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');
  const [modalRecord, setModal]   = useState(null); // null = closed, {} = new, {...} = edit
  const [showModal, setShowModal] = useState(false);

  // Filters
  const [filters, setFilters] = useState({
    type: '', category: '', startDate: '', endDate: '', minAmount: '', maxAmount: '', search: '',
  });

  const LIMIT = 10;

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ page, limit: LIMIT });
      Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
      const res = await api.get(`/records?${params}`);
      setRecords(res.data?.records || res.data || []);
      setTotal(res.data?.total || res.total || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => { load(); }, [load]);

  function openNew()    { setModal({});     setShowModal(true); }
  function openEdit(r)  { setModal(r);      setShowModal(true); }
  function closeModal() { setShowModal(false); setModal(null); }
  function onSaved()    { closeModal(); load(); }

  async function deleteRecord(id) {
    if (!window.confirm('Delete this record?')) return;
    try {
      await api.delete(`/records/${id}`);
      load();
    } catch (err) {
      alert(err.message);
    }
  }

  function filterChange(e) {
    setFilters((f) => ({ ...f, [e.target.name]: e.target.value }));
    setPage(1);
  }

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  return (
    <div>
      {/* Filters */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2 mb-4">
        <div className="relative col-span-2 sm:col-span-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input name="search" placeholder="Search category or notes..." value={filters.search} onChange={filterChange}
            className="w-full border border-gray-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-300" />
        </div>
        <select name="type" value={filters.type} onChange={filterChange}
          className="border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-300">
          <option value="">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <input name="category" placeholder="Category" value={filters.category} onChange={filterChange}
          className="border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-300" />
        <input name="startDate" type="date" value={filters.startDate} onChange={filterChange}
          className="border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-300" />
        <input name="endDate" type="date" value={filters.endDate} onChange={filterChange}
          className="border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-300" />
        <input name="minAmount" type="number" placeholder="Min ₹" value={filters.minAmount} onChange={filterChange}
          className="border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-300" />
        <input name="maxAmount" type="number" placeholder="Max ₹" value={filters.maxAmount} onChange={filterChange}
          className="border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-300" />
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-gray-500">{total} record{total !== 1 ? 's' : ''} found</p>
        {isAdmin && (
          <button onClick={openNew}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-pink-600 to-purple-600 text-white text-xs font-semibold rounded-xl hover:opacity-90 transition-opacity min-h-[44px]">
            <Plus className="w-4 h-4" /> New Record
          </button>
        )}
      </div>

      {error && <p className="text-rose-600 text-sm mb-3">{error}</p>}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-100">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
            <tr>
              <th className="px-4 py-3 text-left">Date</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Type</th>
              <th className="px-4 py-3 text-right">Amount</th>
              <th className="px-4 py-3 text-left hidden md:table-cell">Notes</th>
              {isAdmin && <th className="px-4 py-3 text-center">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={isAdmin ? 6 : 5} className="text-center py-10 text-gray-400">Loading…</td></tr>
            ) : records.length === 0 ? (
              <tr><td colSpan={isAdmin ? 6 : 5} className="text-center py-10 text-gray-400">No records found.</td></tr>
            ) : records.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{r.date?.slice(0, 10)}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{r.category}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                    r.type === 'income'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-rose-100 text-rose-700'
                  }`}>
                    {r.type}
                  </span>
                </td>
                <td className={`px-4 py-3 text-right font-semibold ${
                  r.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                }`}>
                  {r.type === 'income' ? '+' : '-'}{fmt(r.amount)}
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs hidden md:table-cell max-w-[160px] truncate">{r.notes || '—'}</td>
                {isAdmin && (
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => openEdit(r)}
                        className="p-1.5 rounded-lg text-purple-500 hover:bg-purple-50 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                        aria-label="Edit record">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => deleteRecord(r.id)}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                        aria-label="Delete record">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-4">
        <p className="text-xs text-gray-400">Page {page} of {totalPages}</p>
        <div className="flex gap-2">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
            className="p-2 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 min-h-[44px] min-w-[44px] flex items-center justify-center">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
            className="p-2 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 min-h-[44px] min-w-[44px] flex items-center justify-center">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showModal && (
        <RecordModal record={modalRecord} onClose={closeModal} onSaved={onSaved} />
      )}
    </div>
  );
}
