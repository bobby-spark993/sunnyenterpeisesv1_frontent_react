import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import purchaseApi from '../../../api/purchaseApi';
import companyApi from '../../../api/companyApi';
import productApi from '../../../api/productApi';

const emptyItem = () => ({
  productId: '',
  quantity: 1,
  unitPrice: 0,
  gstPercent: 0,
  discountPercent: 0,
});

const calcLineTotal = (item) => {
  const qty = Number(item.quantity) || 0;
  const price = Number(item.unitPrice) || 0;
  const disc = Number(item.discountPercent) || 0;
  const gst = Number(item.gstPercent) || 0;
  return qty * price * (1 - disc / 100) * (1 + gst / 100);
};

export default function PurchaseForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    companyId: '',
    invoiceNo: '',
    invoiceDate: '',
    remarks: '',
    gstType: '',
    transportationCharge: '',
    items: [emptyItem()],
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [companies, setCompanies] = useState([]);
  const [products, setProducts] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [compRes, prodRes] = await Promise.all([
          companyApi.getAllActive(),
          productApi.getAll(),
        ]);
        if (cancelled) return;
        setCompanies(Array.isArray(compRes.data) ? compRes.data : []);
        setProducts(Array.isArray(prodRes.data) ? prodRes.data : []);
      } catch (err) {
        if (!cancelled) toast.error('Failed to load form data');
      } finally {
        if (!cancelled) setLoadingData(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!id || !isEdit) return;
    let cancelled = false;
    const loadPurchase = async () => {
      try {
        const res = await purchaseApi.getPurchaseById(id);
        if (cancelled) return;
        const p = res.data;
        setFormData({
          companyId: String(p.companyId || ''),
          invoiceNo: p.invoiceNo || '',
          invoiceDate: p.invoiceDate ? p.invoiceDate.slice(0, 10) : '',
          remarks: p.remarks || '',
          gstType: p.gstType || '',
          transportationCharge: p.transportationCharge ?? '',
          items: Array.isArray(p.items) && p.items.length > 0
            ? p.items.map((it) => ({
                productId: String(it.productId || ''),
                quantity: it.quantity ?? 1,
                unitPrice: it.unitPrice ?? 0,
                gstPercent: it.gstPercent ?? 0,
                discountPercent: it.discountPercent ?? 0,
                _lineId: it.id || undefined,
              }))
            : [emptyItem()],
        });
      } catch (err) {
        if (!cancelled) toast.error(err.response?.data?.message || 'Failed to load purchase');
      }
    };
    loadPurchase();
    return () => { cancelled = true; };
  }, [id, isEdit]);

  const setField = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  }, []);

  const setItemField = useCallback((index, field, value) => {
    setFormData((prev) => {
      let updated = { ...prev.items[index], [field]: value };
      if (field === 'productId') {
        const product = products.find((p) => String(p.id) === String(value));
        if (product && product.price != null) {
          updated.unitPrice = Number(product.price);
        }
      }
      const items = prev.items.map((it, i) => (i === index ? updated : it));
      return { ...prev, items };
    });
  }, [products]);

  const addItem = useCallback(() => {
    setFormData((prev) => ({ ...prev, items: [...prev.items, emptyItem()] }));
  }, []);

  const removeItem = useCallback((index) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  }, []);

  const lineTotals = useMemo(
    () => formData.items.map((it) => calcLineTotal(it)),
    [formData.items]
  );

  const taxSummary = useMemo(() => {
    let subtotal = 0;
    let totalGst = 0;
    formData.items.forEach((it) => {
      const qty = Number(it.quantity) || 0;
      const price = Number(it.unitPrice) || 0;
      const disc = Number(it.discountPercent) || 0;
      const gst = Number(it.gstPercent) || 0;
      const base = qty * price * (1 - disc / 100);
      subtotal += base;
      totalGst += base * (gst / 100);
    });
    const cgst = formData.gstType === 'CGST_SGST' ? totalGst / 2 : 0;
    const sgst = formData.gstType === 'CGST_SGST' ? totalGst / 2 : 0;
    const igst = formData.gstType === 'IGST' ? totalGst : 0;
    const transport = Number(formData.transportationCharge) || 0;
    const totalAmount = subtotal + totalGst;
    const grandTotal = totalAmount + transport;
    return { subtotal, totalGst, cgst, sgst, igst, transport, totalAmount, grandTotal };
  }, [formData.items, formData.gstType, formData.transportationCharge]);

  const validate = useCallback(() => {
    const errs = {};
    if (!formData.companyId) errs.companyId = 'Company is required';
    if (!formData.invoiceNo.trim()) errs.invoiceNo = 'Invoice number is required';
    if (!formData.invoiceDate) errs.invoiceDate = 'Invoice date is required';
    if (!formData.gstType) errs.gstType = 'GST type is required';
    if (Number(formData.transportationCharge) < 0) errs.transportationCharge = 'Cannot be negative';
    const itemErrors = [];
    formData.items.forEach((it, i) => {
      const ie = {};
      if (!it.productId) ie.productId = 'Product is required';
      if (!it.quantity || Number(it.quantity) <= 0) ie.quantity = 'Must be > 0';
      if (Number(it.unitPrice) < 0) ie.unitPrice = 'Cannot be negative';
      itemErrors.push(ie);
    });
    if (itemErrors.some((ie) => Object.keys(ie).length > 0)) errs.items = itemErrors;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [formData]);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (!validate()) return;

      const payload = {
        companyId: Number(formData.companyId),
        invoiceNo: formData.invoiceNo.trim(),
        invoiceDate: formData.invoiceDate,
        remarks: formData.remarks.trim(),
        gstType: formData.gstType,
        transportationCharge: Number(formData.transportationCharge) || 0,
        items: formData.items.map((it) => ({
          ...(it._lineId ? { id: it._lineId } : {}),
          productId: Number(it.productId),
          quantity: Number(it.quantity),
          unitPrice: Number(it.unitPrice),
          gstPercent: Number(it.gstPercent),
          discountPercent: Number(it.discountPercent),
        })),
      };

      setSubmitting(true);
      try {
        if (isEdit) {
          await purchaseApi.updatePurchase(id, payload);
          toast.success('Purchase updated');
        } else {
          await purchaseApi.createPurchase(payload);
          toast.success('Purchase created');
        }
        navigate('/admin/purchase');
      } catch (err) {
        toast.error(err.response?.data?.message || `Failed to ${isEdit ? 'update' : 'create'} purchase`);
      } finally {
        setSubmitting(false);
      }
    },
    [formData, isEdit, id, navigate, validate]
  );

  if (loadingData) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400 dark:text-white/40">
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Loading...
        </div>
      </div>
    );
  }

  const selectedCompany = companies.find((c) => String(c.id) === formData.companyId);

  const inputClass = (field) =>
    `w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 ${
      errors[field] ? 'border-red-400' : 'border-gray-300'
    }`;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {isEdit ? 'Edit Purchase' : 'Create Purchase'}
          </h1>
          <p className="text-gray-500 dark:text-white/60 text-sm mt-1">
            {isEdit ? 'Update purchase order details' : 'Record a new purchase order'}
          </p>
        </div>
        <button
          onClick={() => navigate('/admin/purchase')}
          className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 dark:text-white/70 dark:bg-white/[0.06] dark:border-white/10 dark:hover:bg-white/[0.1] transition"
        >
          ← Back
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white dark:bg-white/[0.06] dark:backdrop-blur-md dark:border dark:border-white/10 rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Purchase Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Company</label>
              <select
                value={formData.companyId}
                onChange={(e) => setField('companyId', e.target.value)}
                className={inputClass('companyId')}
              >
                <option value="">Select company</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id} className="dark:bg-gray-800 dark:text-white/90">{c.name}</option>
                ))}
              </select>
              {errors.companyId && <p className="text-red-500 text-xs mt-1">{errors.companyId}</p>}
              {selectedCompany && (
                <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-xs text-gray-500 dark:text-white/60">
                  <span>Code: <span className="font-medium text-gray-700 dark:text-white/80">{selectedCompany.code}</span></span>
                  <span>GST: <span className="font-medium text-gray-700 dark:text-white/80">{selectedCompany.gstNo || '—'}</span></span>
                  <span>Contact: <span className="font-medium text-gray-700 dark:text-white/80">{selectedCompany.contactNo || selectedCompany.contactPerson || '—'}</span></span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Invoice No</label>
              <input
                type="text"
                value={formData.invoiceNo}
                onChange={(e) => setField('invoiceNo', e.target.value)}
                className={inputClass('invoiceNo')}
                placeholder="INV-2024-001"
              />
              {errors.invoiceNo && <p className="text-red-500 text-xs mt-1">{errors.invoiceNo}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Invoice Date</label>
              <input
                type="date"
                value={formData.invoiceDate}
                onChange={(e) => setField('invoiceDate', e.target.value)}
                className={inputClass('invoiceDate')}
              />
              {errors.invoiceDate && <p className="text-red-500 text-xs mt-1">{errors.invoiceDate}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">GST Type</label>
              <select
                value={formData.gstType}
                onChange={(e) => setField('gstType', e.target.value)}
                className={inputClass('gstType')}
              >
                <option value="">Select GST type</option>
                <option value="CGST_SGST">CGST + SGST</option>
                <option value="IGST">IGST</option>
              </select>
              {errors.gstType && <p className="text-red-500 text-xs mt-1">{errors.gstType}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Transportation Charge</label>
              <input
                type="number"
                min="0"
                step="any"
                value={formData.transportationCharge}
                onChange={(e) => setField('transportationCharge', e.target.value)}
                className={inputClass('transportationCharge')}
                placeholder="0.00"
              />
              {errors.transportationCharge && <p className="text-red-500 text-xs mt-1">{errors.transportationCharge}</p>}
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Remarks</label>
              <textarea
                rows={2}
                value={formData.remarks}
                onChange={(e) => setField('remarks', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 resize-none"
                placeholder="Optional notes..."
              />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-white/[0.06] dark:backdrop-blur-md dark:border dark:border-white/10 rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Line Items</h2>
            <button
              type="button"
              onClick={addItem}
              className="px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 dark:text-blue-400 dark:bg-blue-500/10 dark:hover:bg-blue-500/20 rounded-lg transition flex items-center gap-1.5"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Item
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-white/10 bg-gray-50/50 dark:bg-white/[0.02]">
                  <th className="text-left px-3 py-2.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">#</th>
                  <th className="text-left px-3 py-2.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Product</th>
                  <th className="text-left px-3 py-2.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Qty</th>
                  <th className="text-left px-3 py-2.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Unit Price</th>
                  <th className="text-left px-3 py-2.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">GST %</th>
                  <th className="text-left px-3 py-2.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Discount %</th>
                  <th className="text-right px-3 py-2.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Line Total</th>
                  <th className="text-center px-3 py-2.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                {formData.items.map((item, idx) => {
                  const itemErrs = Array.isArray(errors.items) ? errors.items[idx] || {} : {};
                  const cellInputClass = (field, hasErr) =>
                    `w-full px-2.5 py-1.5 border rounded text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:text-white/90 ${
                      hasErr ? 'border-red-400' : 'border-gray-200 dark:border-white/10'
                    }`;

                  return (
                    <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition">
                      <td className="px-3 py-2.5 text-gray-500 dark:text-white/60">{idx + 1}</td>
                      <td className="px-3 py-2.5 min-w-[180px]">
                        <select
                          value={item.productId}
                          onChange={(e) => setItemField(idx, 'productId', e.target.value)}
                          className={cellInputClass('productId', !!itemErrs.productId)}
                        >
                          <option value="">Select</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id} className="dark:bg-gray-800 dark:text-white/90">{p.modelName}</option>
                          ))}
                        </select>
                        {itemErrs.productId && <p className="text-red-500 text-xs mt-0.5">{itemErrs.productId}</p>}
                      </td>
                      <td className="px-3 py-2.5">
                        <input
                          type="number"
                          min="1"
                          step="1"
                          value={item.quantity}
                          onChange={(e) => setItemField(idx, 'quantity', e.target.value)}
                          className={cellInputClass('quantity', !!itemErrs.quantity)}
                        />
                        {itemErrs.quantity && <p className="text-red-500 text-xs mt-0.5">{itemErrs.quantity}</p>}
                      </td>
                      <td className="px-3 py-2.5">
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={item.unitPrice}
                          onChange={(e) => setItemField(idx, 'unitPrice', e.target.value)}
                          className={cellInputClass('unitPrice', !!itemErrs.unitPrice)}
                        />
                        {itemErrs.unitPrice && <p className="text-red-500 text-xs mt-0.5">{itemErrs.unitPrice}</p>}
                      </td>
                      <td className="px-3 py-2.5">
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={item.gstPercent}
                          onChange={(e) => setItemField(idx, 'gstPercent', e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-gray-200 dark:border-white/10 rounded text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:text-white/90"
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={item.discountPercent}
                          onChange={(e) => setItemField(idx, 'discountPercent', e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-gray-200 dark:border-white/10 rounded text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:text-white/90"
                        />
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono font-medium text-gray-900 dark:text-white whitespace-nowrap">
                        ₹{lineTotals[idx].toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          disabled={formData.items.length === 1}
                          className="p-1 rounded text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition disabled:opacity-30 disabled:cursor-not-allowed"
                          title="Remove item"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end mt-4 pt-4 border-t border-gray-100 dark:border-white/10">
            <div className="w-full max-w-xs space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-500 dark:text-white/60">
                <span>Subtotal</span>
                <span className="font-mono">₹{taxSummary.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              {taxSummary.cgst > 0 && (
                <div className="flex justify-between text-gray-500 dark:text-white/60">
                  <span>CGST (50%)</span>
                  <span className="font-mono">₹{taxSummary.cgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
              )}
              {taxSummary.sgst > 0 && (
                <div className="flex justify-between text-gray-500 dark:text-white/60">
                  <span>SGST (50%)</span>
                  <span className="font-mono">₹{taxSummary.sgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
              )}
              {taxSummary.igst > 0 && (
                <div className="flex justify-between text-gray-500 dark:text-white/60">
                  <span>IGST</span>
                  <span className="font-mono">₹{taxSummary.igst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-500 dark:text-white/60">
                <span>Total Amount</span>
                <span className="font-mono font-medium text-gray-900 dark:text-white">₹{taxSummary.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-gray-500 dark:text-white/60">
                <span>Transportation</span>
                <span className="font-mono">₹{taxSummary.transport.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-200 dark:border-white/10">
                <span className="font-semibold text-gray-900 dark:text-white">Grand Total</span>
                <span className="font-bold text-lg text-gray-900 dark:text-white font-mono">₹{taxSummary.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={() => navigate('/admin/purchase')}
            className="px-6 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 dark:text-white/70 dark:bg-white/10 dark:hover:bg-white/20 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition"
          >
            {submitting ? 'Saving...' : isEdit ? 'Update Purchase' : 'Create Purchase'}
          </button>
        </div>
      </form>
    </div>
  );
}
