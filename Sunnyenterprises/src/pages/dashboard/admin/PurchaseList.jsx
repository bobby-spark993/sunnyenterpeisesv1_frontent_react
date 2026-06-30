import { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import purchaseApi from '../../../api/purchaseApi';
import companyApi from '../../../api/companyApi';
import ConfirmDialog from '../../../components/ConfirmDialog';
import Pagination from '../../../components/Pagination';

const STATUS_STYLES = {
  PENDING: 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
  RECEIVED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
  CANCELLED: 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400',
};

const formatDate = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
};

const formatCurrency = (v) => {
  if (v == null) return '—';
  return `₹${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export default function PurchaseList() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const PAGE_SIZE = 100;
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: companies } = useQuery({
    queryKey: ['companies'],
    queryFn: () => companyApi.getAllActive().then((r) => r.data),
  });
  const companiesList = Array.isArray(companies) ? companies : [];

  const queryKey = ['purchases', companyFilter];
  const { data: purchases, isLoading } = useQuery({
    queryKey,
    queryFn: () => {
      if (companyFilter) return purchaseApi.getPurchasesByCompany(companyFilter).then((r) => r.data);
      return purchaseApi.getAllPurchases().then((r) => r.data);
    },
  });
  const purchasesList = Array.isArray(purchases) ? purchases : [];
  const filteredList = search
    ? purchasesList.filter((p) => {
        const c = companyMap[p.companyId];
        const name = (c?.name || p.companyName || '').toLowerCase();
        const code = (c?.code || '').toLowerCase();
        const q = search.toLowerCase();
        return name.includes(q) || code.includes(q);
      })
    : purchasesList;
  const totalPages = Math.ceil(filteredList.length / PAGE_SIZE);
  const paginatedPurchases = filteredList.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const companyMap = useMemo(() => {
    const map = {};
    companiesList.forEach((c) => { map[c.id] = c; });
    return map;
  }, [companiesList]);

  const deleteMutation = useMutation({
    mutationFn: (id) => purchaseApi.deletePurchase(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchases'] });
      toast.success('Purchase deleted');
      setDeleteTarget(null);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete purchase'),
  });

  const handleDownloadAll = useCallback(async () => {
    try {
      const res = await purchaseApi.downloadExcel(companyFilter || undefined);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'purchases.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Excel downloaded');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Download failed');
    }
  }, [companyFilter]);

  const handleDelete = useCallback((purchase) => {
    setDeleteTarget(purchase);
  }, []);

  const confirmDelete = useCallback(() => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id);
  }, [deleteTarget, deleteMutation]);

  return (
    <div className="space-y-6">
      {deleteTarget && (
        <ConfirmDialog
          title="Delete Purchase"
          message={`Are you sure you want to delete purchase "${deleteTarget.invoiceNo}"?`}
          danger
          loading={deleteMutation.isPending}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Purchase Management</h1>
          <p className="text-gray-500 dark:text-white/60 text-sm mt-1">Manage purchase orders</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleDownloadAll}
            className="px-4 py-2.5 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 dark:text-white/70 dark:bg-white/[0.06] dark:border-white/10 dark:hover:bg-white/[0.1] transition flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Download Excel
          </button>
          <button
            onClick={() => navigate('/admin/purchase/new')}
            className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-lg shadow-blue-500/25 dark:shadow-blue-500/20 transition flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Purchase
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-white/[0.06] dark:backdrop-blur-md dark:border dark:border-white/10 rounded-xl shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-md">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search by company name or code..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-white/10 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition bg-white dark:bg-gray-800 dark:text-white/90 dark:placeholder-white/40"
            />
          </div>
          <select
            value={companyFilter}
            onChange={(e) => { setCompanyFilter(e.target.value); setPage(0); }}
            className="w-full sm:w-56 px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition bg-white dark:bg-gray-800 dark:text-white/90"
          >
            <option value="">All companies</option>
            {companiesList.map((c) => (
              <option key={c.id} value={c.id} className="dark:bg-gray-800 dark:text-white/90">{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-white/[0.06] dark:backdrop-blur-md dark:border dark:border-white/10 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-white/10 bg-gray-50/50 dark:bg-white/[0.02]">
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">#</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Company</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Code</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">GST No</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Contact</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Invoice No</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Invoice Date</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Status</th>
                <th className="text-right px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Total Amount</th>
                <th className="text-right px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5">
              {isLoading ? (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-white/40">
                    <div className="flex items-center justify-center gap-2">
                      <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Loading purchases...
                    </div>
                  </td>
                </tr>
              ) : purchasesList.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-white/40">
                    {search ? 'No purchases match your search.' : companyFilter ? 'No purchases found for this company.' : 'No purchases found.'}
                  </td>
                </tr>
              ) : (
                paginatedPurchases.map((p, idx) => {
                  const c = companyMap[p.companyId];
                  return (
                  <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition">
                    <td className="px-4 py-3 text-xs text-gray-400 dark:text-white/60">{page * PAGE_SIZE + idx + 1}</td>
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{p.companyName || `Company #${p.companyId}`}</td>
                    <td className="px-4 py-3 font-mono text-sm text-gray-500 dark:text-white/60">{c?.code || '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-500 dark:text-white/60">{c?.gstNo || '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-500 dark:text-white/60">{c?.contactNo || c?.contactPerson || '—'}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-white/80">{p.invoiceNo}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-white/60">{formatDate(p.invoiceDate)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_STYLES[p.status] || STATUS_STYLES.PENDING}`}>
                        {p.status || 'PENDING'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-medium text-gray-900 dark:text-white">{formatCurrency(p.totalAmount)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => navigate(`/admin/purchase/${p.id}`)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:text-blue-400 dark:hover:bg-blue-500/10 transition"
                          title="View"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => navigate(`/admin/purchase/${p.id}/edit`)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:text-blue-400 dark:hover:bg-blue-500/10 transition"
                          title="Edit"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(p)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition"
                          title="Delete"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          page={page}
          totalPages={totalPages}
          totalLabel={`${filteredList.length} purchase${filteredList.length !== 1 ? 's' : ''}`}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
