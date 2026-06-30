import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import purchaseApi from '../../../api/purchaseApi';
import companyApi from '../../../api/companyApi';

const STATUS_STYLES = {
  PENDING: 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
  RECEIVED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
  CANCELLED: 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400',
};

const formatDate = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
};

const formatDateTime = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-IN', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

const formatCurrency = (v) => {
  if (v == null) return '—';
  return `₹${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export default function PurchaseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [purchase, setPurchase] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [purchaseRes, compRes] = await Promise.all([
          purchaseApi.getPurchaseById(id),
          companyApi.getAllActive(),
        ]);
        if (cancelled) return;
        setPurchase(purchaseRes.data);
        setCompanies(Array.isArray(compRes.data) ? compRes.data : []);
      } catch (err) {
        if (!cancelled) toast.error(err.response?.data?.message || 'Failed to load purchase');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [id]);

  const handleDownload = useCallback(async () => {
    if (!purchase) return;
    try {
      const res = await purchaseApi.downloadExcel(purchase.companyId);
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
  }, [purchase]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400 dark:text-white/40">
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Loading purchase...
        </div>
      </div>
    );
  }

  if (!purchase) {
    return (
      <div className="text-center py-20 text-gray-400 dark:text-white/40">
        <p>Purchase not found.</p>
        <button
          onClick={() => navigate('/admin/purchase')}
          className="mt-4 px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 dark:text-blue-400 dark:bg-blue-500/10 dark:hover:bg-blue-500/20 transition"
        >
          ← Back to Purchases
        </button>
      </div>
    );
  }

  const items = Array.isArray(purchase.items) ? purchase.items : [];
  const grandTotal = items.reduce((sum, it) => sum + (Number(it.lineTotal) || 0), 0);
  const company = companies.find((c) => c.id === purchase.companyId);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/admin/purchase')}
          className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 dark:text-white/70 dark:bg-white/[0.06] dark:border-white/10 dark:hover:bg-white/[0.1] transition flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back
        </button>
        <button
          onClick={handleDownload}
          className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 dark:text-white/70 dark:bg-white/[0.06] dark:border-white/10 dark:hover:bg-white/[0.1] transition flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Download Excel
        </button>
      </div>

      <div className="bg-white dark:bg-white/[0.06] dark:backdrop-blur-md dark:border dark:border-white/10 rounded-xl shadow-sm p-6">
        <div className="flex items-start justify-between mb-4">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Purchase #{purchase.invoiceNo}</h1>
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${STATUS_STYLES[purchase.status] || STATUS_STYLES.PENDING}`}>
            {purchase.status || 'PENDING'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <span className="text-xs text-gray-400 dark:text-white/40 uppercase tracking-wider">Company</span>
            <p className="text-sm font-medium text-gray-900 dark:text-white mt-0.5">{purchase.companyName || `Company #${purchase.companyId}`}</p>
          </div>
          <div>
            <span className="text-xs text-gray-400 dark:text-white/40 uppercase tracking-wider">Code</span>
            <p className="text-sm font-medium text-gray-900 dark:text-white mt-0.5">{company?.code || '—'}</p>
          </div>
          <div>
            <span className="text-xs text-gray-400 dark:text-white/40 uppercase tracking-wider">GST No</span>
            <p className="text-sm font-medium text-gray-900 dark:text-white mt-0.5">{company?.gstNo || '—'}</p>
          </div>
          <div>
            <span className="text-xs text-gray-400 dark:text-white/40 uppercase tracking-wider">Contact</span>
            <p className="text-sm text-gray-500 dark:text-white/60 mt-0.5">{company?.contactNo || company?.contactPerson || '—'}</p>
          </div>
          <div>
            <span className="text-xs text-gray-400 dark:text-white/40 uppercase tracking-wider">Invoice No</span>
            <p className="text-sm font-medium text-gray-900 dark:text-white mt-0.5">{purchase.invoiceNo}</p>
          </div>
          <div>
            <span className="text-xs text-gray-400 dark:text-white/40 uppercase tracking-wider">Invoice Date</span>
            <p className="text-sm font-medium text-gray-900 dark:text-white mt-0.5">{formatDate(purchase.invoiceDate)}</p>
          </div>
          <div>
            <span className="text-xs text-gray-400 dark:text-white/40 uppercase tracking-wider">Total Amount</span>
            <p className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">{formatCurrency(purchase.totalAmount)}</p>
          </div>
          <div>
            <span className="text-xs text-gray-400 dark:text-white/40 uppercase tracking-wider">Created At</span>
            <p className="text-sm text-gray-500 dark:text-white/60 mt-0.5">{formatDateTime(purchase.createdAt)}</p>
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <span className="text-xs text-gray-400 dark:text-white/40 uppercase tracking-wider">Remarks</span>
            <p className="text-sm text-gray-500 dark:text-white/60 mt-0.5">{purchase.remarks || '—'}</p>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-white/[0.06] dark:backdrop-blur-md dark:border dark:border-white/10 rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-white/10">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Line Items</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-white/10 bg-gray-50/50 dark:bg-white/[0.02]">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">#</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Product</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">HSN Code</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Qty</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Unit Price</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">GST %</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Discount %</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5">
              {items.map((it, idx) => (
                <tr key={it.id || idx} className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition">
                  <td className="px-4 py-3 text-gray-500 dark:text-white/60">{idx + 1}</td>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{it.modelName || `Product #${it.productId}`}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-white/60 font-mono">{it.hsnCode || '—'}</td>
                  <td className="px-4 py-3 text-right text-gray-700 dark:text-white/80">{it.quantity}</td>
                  <td className="px-4 py-3 text-right font-mono text-gray-700 dark:text-white/80">{formatCurrency(it.unitPrice)}</td>
                  <td className="px-4 py-3 text-right text-gray-500 dark:text-white/60">{it.gstPercent != null ? `${it.gstPercent}%` : '—'}</td>
                  <td className="px-4 py-3 text-right text-gray-500 dark:text-white/60">{it.discountPercent != null ? `${it.discountPercent}%` : '—'}</td>
                  <td className="px-4 py-3 text-right font-mono font-medium text-gray-900 dark:text-white">{formatCurrency(it.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-gray-200 dark:border-white/10 bg-gray-50/80 dark:bg-white/[0.02]">
                <td colSpan={7} className="px-4 py-3 text-right text-sm font-semibold text-gray-700 dark:text-white/80">
                  Grand Total
                </td>
                <td className="px-4 py-3 text-right font-mono font-bold text-gray-900 dark:text-white">
                  {formatCurrency(purchase.totalAmount ?? grandTotal)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
