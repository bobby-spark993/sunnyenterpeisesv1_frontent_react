import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import companyApi from '../../../api/companyApi';
import productApi from '../../../api/productApi';
import StatusBadge from '../../../components/StatusBadge';
import ConfirmDialog from '../../../components/ConfirmDialog';
import ImageUploadPreview from '../../../components/ImageUploadPreview';
import RoleGuard from '../../../components/RoleGuard';
import Pagination from '../../../components/Pagination';

const productSchema = z.object({
  modelName: z.string().min(1, 'Model name is required'),
  hsnCode: z.string().optional().default(''),
  companyId: z.preprocess((v) => Number(v), z.number().positive('Company is required')),
  hp: z.preprocess((v) => (v === '' || v === undefined ? undefined : Number(v)), z.number().positive('HP must be positive').optional()),
  stage: z.preprocess((v) => (v === '' || v === undefined ? undefined : Number(v)), z.number().positive('Stage must be positive').optional()),
  suctionHead: z.preprocess((v) => (v === '' || v === undefined ? undefined : Number(v)), z.number().positive('Suction head must be positive').optional()),
  deliveryHead: z.preprocess((v) => (v === '' || v === undefined ? undefined : Number(v)), z.number().positive('Delivery head must be positive').optional()),
  discharge: z.preprocess((v) => (v === '' || v === undefined ? undefined : Number(v)), z.number().positive('Discharge must be positive').optional()),
  pipeSize: z.preprocess((v) => (v === '' || v === undefined ? undefined : Number(v)), z.number().positive('Pipe size must be positive').optional()),
  voltage: z.preprocess((v) => (v === '' || v === undefined ? undefined : Number(v)), z.number().positive('Voltage must be positive').optional()),
  phase: z.preprocess((v) => (v === '' || v === undefined ? undefined : Number(v)), z.number().positive('Phase must be positive').optional()),
  motorType: z.string().optional().default(''),
  material: z.string().optional().default(''),
  warrantyMonths: z.preprocess((v) => (v === '' || v === undefined ? undefined : Number(v)), z.number().positive('Warranty months must be positive').optional()),
  price: z.preprocess((v) => (v === '' || v === undefined ? undefined : Number(v)), z.number().positive('Price must be positive').optional()),
  description: z.string().optional(),
  status: z.boolean(),
});

const IMAGE_BASE = 'http://localhost:8080/uploads/products/';

function ProductDetailModal({ product, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-8">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-4xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-white/10">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{product.modelName}</h2>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-white/70 transition">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-6 text-sm">
          {product.imageUrl && (
            <div className="flex justify-center mb-6">
              <img src={`${IMAGE_BASE}${product.imageUrl}`} alt={product.modelName} className="h-40 object-contain rounded-lg" />
            </div>
          )}
          <div className="grid grid-cols-2 gap-x-6 gap-y-3">
          {[
            ['Company', product.companyName || product.companyId],
            ['Model Name', product.modelName],
            ['HSN Code', product.hsnCode],
            ['HP', product.hp],
            ['Stage', product.stage],
            ['Suction Head', product.suctionHead],
            ['Delivery Head', product.deliveryHead],
            ['Discharge', product.discharge],
            ['Pipe Size', product.pipeSize],
            ['Voltage', product.voltage],
            ['Phase', product.phase],
            ['Motor Type', product.motorType],
            ['Material', product.material],
            ['Warranty (months)', product.warrantyMonths],
            ['Price', product.price != null ? `$${Number(product.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}` : null],
            ['Description', product.description],
            ['Status', product.status ? 'Active' : 'Inactive'],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between border-b border-gray-100 dark:border-white/5 pb-2">
              <span className="text-gray-500 dark:text-white/60">{label}</span>
              <span className="font-medium text-gray-900 dark:text-white text-right ml-4">{value ?? '—'}</span>
            </div>
          ))}
          </div>
          <button
            onClick={onClose}
            className="w-full mt-3 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function ProductFormModal({ product, onClose }) {
  const isEdit = !!product;
  const [imageFile, setImageFile] = useState(null);

  const queryClient = useQueryClient();

  const { data: companiesData } = useQuery({
    queryKey: ['companies'],
    queryFn: () => companyApi.getAllActive().then((r) => r.data),
  });
  const companies = Array.isArray(companiesData) ? companiesData : [];

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: product
      ? {
          modelName: product.modelName,
          hsnCode: product.hsnCode ?? '',
          companyId: product.companyId,
          hp: product.hp ?? '',
          stage: product.stage ?? '',
          suctionHead: product.suctionHead ?? '',
          deliveryHead: product.deliveryHead ?? '',
          discharge: product.discharge ?? '',
          pipeSize: product.pipeSize ?? '',
          voltage: product.voltage ?? '',
          phase: product.phase ?? '',
          motorType: product.motorType ?? '',
          material: product.material ?? '',
          warrantyMonths: product.warrantyMonths ?? '',
          price: product.price ?? '',
          description: product.description || '',
          status: product.status,
        }
      : {
          modelName: '',
          hsnCode: '',
          companyId: '',
          hp: '',
          stage: '',
          suctionHead: '',
          deliveryHead: '',
          discharge: '',
          pipeSize: '',
          voltage: '',
          phase: '',
          motorType: '',
          material: '',
          warrantyMonths: '',
          price: '',
          description: '',
          status: true,
        },
  });

  const createMutation = useMutation({
    mutationFn: (data) => productApi.create(data, imageFile),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product created');
      onClose();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to create'),
  });

  const updateMutation = useMutation({
    mutationFn: (data) => productApi.update(product.id, data, imageFile),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product updated');
      setImageFile(null);
      onClose();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update'),
  });

  const numericFields = ['hp', 'stage', 'suctionHead', 'deliveryHead', 'discharge', 'pipeSize', 'voltage', 'phase', 'warrantyMonths', 'price'];

  const onSubmit = (data) => {
    const cleaned = { ...data };
    numericFields.forEach((f) => {
      if (cleaned[f] === '' || cleaned[f] === undefined) delete cleaned[f];
    });
    if (isEdit) {
      updateMutation.mutate(cleaned);
    } else {
      createMutation.mutate(cleaned);
    }
  };

  const saving = isSubmitting || createMutation.isPending || updateMutation.isPending || (isEdit && !!imageFile && updateMutation.isPending);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-8">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-5xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-white/10">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {isEdit ? 'Edit Product' : 'Create Product'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-white/70 transition"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6">
          <div className="grid grid-cols-4 gap-x-4 gap-y-3">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Model Name</label>
              <input
                type="text"
                {...register('modelName')}
                className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 ${errors.modelName ? 'border-red-400' : 'border-gray-300'}`}
              />
              {errors.modelName && <p className="text-red-500 text-xs mt-1">{errors.modelName.message}</p>}
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Company</label>
              <select
                {...register('companyId')}
                className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition bg-white dark:bg-gray-800 dark:border-white/20 dark:text-white/90 ${errors.companyId ? 'border-red-400' : 'border-gray-300'}`}
              >
                <option value="" className="dark:bg-gray-800 dark:text-white/70">Select company</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id} className="dark:bg-gray-800 dark:text-white/90">{c.name}</option>
                ))}
              </select>
              {errors.companyId && <p className="text-red-500 text-xs mt-1">{errors.companyId.message}</p>}
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">HSN Code</label>
              <input
                type="text"
                {...register('hsnCode')}
                className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 ${errors.hsnCode ? 'border-red-400' : 'border-gray-300'}`}
              />
              {errors.hsnCode && <p className="text-red-500 text-xs mt-1">{errors.hsnCode.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">HP</label>
              <input
                type="number" step="any" {...register('hp')}
                className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 ${errors.hp ? 'border-red-400' : 'border-gray-300'}`}
              />
              {errors.hp && <p className="text-red-500 text-xs mt-1">{errors.hp.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Price</label>
              <input
                type="number" step="any" {...register('price')}
                className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 ${errors.price ? 'border-red-400' : 'border-gray-300'}`}
              />
              {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Stage</label>
              <input type="number" step="any" {...register('stage')}
                className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 ${errors.stage ? 'border-red-400' : 'border-gray-300'}`} />
              {errors.stage && <p className="text-red-500 text-xs mt-1">{errors.stage.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Suction Head</label>
              <input type="number" step="any" {...register('suctionHead')}
                className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 ${errors.suctionHead ? 'border-red-400' : 'border-gray-300'}`} />
              {errors.suctionHead && <p className="text-red-500 text-xs mt-1">{errors.suctionHead.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Delivery Head</label>
              <input type="number" step="any" {...register('deliveryHead')}
                className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 ${errors.deliveryHead ? 'border-red-400' : 'border-gray-300'}`} />
              {errors.deliveryHead && <p className="text-red-500 text-xs mt-1">{errors.deliveryHead.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Discharge</label>
              <input type="number" step="any" {...register('discharge')}
                className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 ${errors.discharge ? 'border-red-400' : 'border-gray-300'}`} />
              {errors.discharge && <p className="text-red-500 text-xs mt-1">{errors.discharge.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Pipe Size</label>
              <input type="number" step="any" {...register('pipeSize')}
                className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 ${errors.pipeSize ? 'border-red-400' : 'border-gray-300'}`} />
              {errors.pipeSize && <p className="text-red-500 text-xs mt-1">{errors.pipeSize.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Voltage</label>
              <input type="number" step="any" {...register('voltage')}
                className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 ${errors.voltage ? 'border-red-400' : 'border-gray-300'}`} />
              {errors.voltage && <p className="text-red-500 text-xs mt-1">{errors.voltage.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Phase</label>
              <input type="number" step="any" {...register('phase')}
                className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 ${errors.phase ? 'border-red-400' : 'border-gray-300'}`} />
              {errors.phase && <p className="text-red-500 text-xs mt-1">{errors.phase.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Warranty (months)</label>
              <input type="number" step="any" {...register('warrantyMonths')}
                className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 ${errors.warrantyMonths ? 'border-red-400' : 'border-gray-300'}`} />
              {errors.warrantyMonths && <p className="text-red-500 text-xs mt-1">{errors.warrantyMonths.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Motor Type</label>
              <input type="text" {...register('motorType')}
                className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 ${errors.motorType ? 'border-red-400' : 'border-gray-300'}`} />
              {errors.motorType && <p className="text-red-500 text-xs mt-1">{errors.motorType.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Material</label>
              <input type="text" {...register('material')}
                className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 ${errors.material ? 'border-red-400' : 'border-gray-300'}`} />
              {errors.material && <p className="text-red-500 text-xs mt-1">{errors.material.message}</p>}
            </div>

            <div className="col-span-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Description</label>
              <textarea
                rows={2}
                {...register('description')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 resize-none"
              />
            </div>

            <div className="col-span-4 flex items-center gap-3">
              <label className="text-sm font-medium text-gray-700 dark:text-white/70">Status</label>
              <input
                type="checkbox"
                {...register('status')}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
            </div>

            <div className="col-span-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-2">
                Image {isEdit ? '' : '(optional)'}
              </label>
              <ImageUploadPreview
                currentImageUrl={isEdit && product.imageUrl ? `${IMAGE_BASE}${product.imageUrl}` : null}
                onFileSelect={setImageFile}
              />
              {isEdit && imageFile && (
                <p className="text-xs text-blue-500 mt-1">New image will be saved on update</p>
              )}
            </div>

            <div className="col-span-4 flex gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition"
              >
                {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 dark:text-white/70 dark:bg-white/10 dark:hover:bg-white/20 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function TableActions({ product, onEdit, onToggleStatus, onSoftDelete, onRestore, onHardDelete }) {
  const isDeleted = !!product.deletedAt;

  return (
    <div className="flex items-center justify-end gap-1">
      <RoleGuard allowedRoles={['ADMIN', 'MANAGER']}>
        {!isDeleted ? (
          <>
            <button
              onClick={() => onEdit(product)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:text-blue-400 dark:hover:bg-blue-500/10 transition"
              title="Edit"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </button>
            <button
              onClick={() => onToggleStatus(product.id)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:text-amber-400 dark:hover:bg-amber-500/10 transition"
              title="Toggle Status"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </button>
            <button
              onClick={() => onSoftDelete(product)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition"
              title="Delete"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => onRestore(product)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:text-emerald-400 dark:hover:bg-emerald-500/10 transition"
              title="Restore"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
            <RoleGuard allowedRoles={['ADMIN', 'MANAGER']}>
              <button
                onClick={() => onHardDelete(product)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition"
                title="Delete permanently"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </RoleGuard>
          </>
        )}
      </RoleGuard>
    </div>
  );
}

export default function ProductManagement() {
  const queryClient = useQueryClient();
  const PAGE_SIZE = 100;
  const [page, setPage] = useState(0);
  const [showDeleted, setShowDeleted] = useState(false);

  const [keyword, setKeyword] = useState('');
  const [hpMin, setHpMin] = useState('');
  const [hpMax, setHpMax] = useState('');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [companyFilterId, setCompanyFilterId] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [detailProduct, setDetailProduct] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const { data: companiesData } = useQuery({
    queryKey: ['companies'],
    queryFn: () => companyApi.getAllActive().then((r) => r.data),
  });
  const companies = Array.isArray(companiesData) ? companiesData : [];

  const queryKey = ['products', showDeleted, keyword, hpMin, hpMax, priceMin, priceMax, companyFilterId];

  const { data: products, isLoading } = useQuery({
    queryKey,
    queryFn: async () => {
      if (keyword) {
        const res = await productApi.search(keyword);
        return Array.isArray(res.data) ? res.data : [];
      }
      if (hpMin || hpMax) {
        const res = await productApi.filterByHp(hpMin || undefined, hpMax || undefined);
        return Array.isArray(res.data) ? res.data : [];
      }
      if (priceMin || priceMax) {
        const res = await productApi.filterByPrice(priceMin || undefined, priceMax || undefined);
        return Array.isArray(res.data) ? res.data : [];
      }
      if (companyFilterId) {
        const res = await productApi.getByCompany(companyFilterId);
        return Array.isArray(res.data) ? res.data : [];
      }
      const res = showDeleted ? await productApi.getAllIncludingDeleted() : await productApi.getAll();
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const productsList = Array.isArray(products) ? products : [];
  const totalPages = Math.ceil(productsList.length / PAGE_SIZE);
  const paginatedProducts = productsList.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const toggleStatusMutation = useMutation({
    mutationFn: (id) => productApi.toggleStatus(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Status toggled');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to toggle status'),
  });

  const softDeleteMutation = useMutation({
    mutationFn: (id) => productApi.softDelete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product deactivated');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete'),
  });

  const hardDeleteMutation = useMutation({
    mutationFn: (id) => productApi.hardDelete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product permanently deleted');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to permanently delete'),
  });

  const restoreMutation = useMutation({
    mutationFn: (id) => productApi.restore(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product restored');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to restore'),
  });

  const clearFilters = () => {
    setKeyword('');
    setHpMin('');
    setHpMax('');
    setPriceMin('');
    setPriceMax('');
    setCompanyFilterId('');
    setPage(0);
  };

  const handleToggleStatus = (id) => toggleStatusMutation.mutate(id);

  const handleSoftDelete = (product) => {
    setConfirm({
      title: 'Deactivate Product',
      message: `Are you sure you want to deactivate "${product.modelName}"?`,
      action: () => { softDeleteMutation.mutate(product.id); setConfirm(null); },
      danger: false,
    });
  };

  const handleHardDelete = (product) => {
    setConfirm({
      title: 'Permanently Delete Product',
      message: `This will permanently delete "${product.modelName}". This cannot be undone!`,
      action: () => { hardDeleteMutation.mutate(product.id); setConfirm(null); },
      danger: true,
    });
  };

  const handleRestore = (product) => {
    setConfirm({
      title: 'Restore Product',
      message: `Restore "${product.modelName}"?`,
      action: () => { restoreMutation.mutate(product.id); setConfirm(null); },
      danger: false,
    });
  };

  const openEdit = (product) => {
    setEditProduct(product);
    setShowForm(true);
  };

  const formatPrice = (v) => {
    if (v === null || v === undefined) return '—';
    return `$${Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const getCompanyName = (companyId) => {
    const c = companies.find((c) => c.id === companyId);
    return c ? c.name : `ID: ${companyId}`;
  };

  const hasAnyFilter = keyword || hpMin || hpMax || priceMin || priceMax || companyFilterId;

  return (
    <div className="space-y-6">
      {confirm && (
        <ConfirmDialog
          title={confirm.title}
          message={confirm.message}
          danger={confirm.danger}
          loading={false}
          onConfirm={confirm.action}
          onCancel={() => setConfirm(null)}
        />
      )}

      {showForm && (
        <ProductFormModal
          product={editProduct}
          onClose={() => { setShowForm(false); setEditProduct(null); }}
        />
      )}

      {detailProduct && (
        <ProductDetailModal
          product={detailProduct}
          onClose={() => setDetailProduct(null)}
        />
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Product Management</h1>
          <p className="text-gray-500 dark:text-white/60 text-sm mt-1">
            Manage products
          </p>
        </div>
        <RoleGuard allowedRoles={['ADMIN', 'MANAGER']}>
          <button
            onClick={() => { setEditProduct(null); setShowForm(true); }}
            className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-lg shadow-blue-500/25 dark:shadow-blue-500/20 transition flex items-center gap-2 self-start"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Product
          </button>
        </RoleGuard>
      </div>

      <div className="bg-white dark:bg-white/[0.06] dark:backdrop-blur-md dark:border dark:border-white/10 rounded-xl shadow-sm p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            placeholder="Search by model name..."
            value={keyword}
            onChange={(e) => { setKeyword(e.target.value); setCompanyFilterId(''); setPage(0); }}
            className="px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition bg-white dark:bg-gray-800 dark:text-white/90 dark:placeholder-white/40"
          />
          <div className="flex gap-2 items-center">
            <input
              type="number"
              placeholder="HP min"
              value={hpMin}
               onChange={(e) => { setHpMin(e.target.value); setKeyword(''); setCompanyFilterId(''); setPage(0); }}
              className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition bg-white dark:bg-gray-800 dark:text-white/90 dark:placeholder-white/40"
            />
            <span className="text-gray-400 text-xs">-</span>
            <input
              type="number"
              placeholder="HP max"
              value={hpMax}
               onChange={(e) => { setHpMax(e.target.value); setKeyword(''); setCompanyFilterId(''); setPage(0); }}
              className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition bg-white dark:bg-gray-800 dark:text-white/90 dark:placeholder-white/40"
            />
          </div>
          <div className="flex gap-2 items-center">
            <input
              type="number"
              placeholder="Price min"
              value={priceMin}
               onChange={(e) => { setPriceMin(e.target.value); setKeyword(''); setCompanyFilterId(''); setPage(0); }}
              className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition bg-white dark:bg-gray-800 dark:text-white/90 dark:placeholder-white/40"
            />
            <span className="text-gray-400 text-xs">-</span>
            <input
              type="number"
              placeholder="Price max"
              value={priceMax}
               onChange={(e) => { setPriceMax(e.target.value); setKeyword(''); setCompanyFilterId(''); setPage(0); }}
              className="w-full px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition bg-white dark:bg-gray-800 dark:text-white/90 dark:placeholder-white/40"
            />
          </div>
          <select
            value={companyFilterId}
            onChange={(e) => { setCompanyFilterId(e.target.value); setKeyword(''); setPage(0); }}
            className="px-3 py-2 border border-gray-200 dark:border-white/10 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition bg-white dark:bg-gray-800 dark:text-white/90"
          >
            <option value="" className="dark:bg-gray-800 dark:text-white/70">All companies</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id} className="dark:bg-gray-800 dark:text-white/90">{c.name}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-3">
          {hasAnyFilter && (
            <button
              onClick={clearFilters}
              className="text-sm text-gray-500 hover:text-gray-700 dark:text-white/60 dark:hover:text-white/90 underline transition"
            >
              Clear filters
            </button>
          )}
          <RoleGuard allowedRoles={['ADMIN', 'MANAGER']}>
            <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-white/60 cursor-pointer ml-auto">
              <span>Show Deleted</span>
              <input
                type="checkbox"
                checked={showDeleted}
                onChange={(e) => setShowDeleted(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
            </label>
          </RoleGuard>
        </div>
      </div>

      <div className="bg-white dark:bg-white/[0.06] dark:backdrop-blur-md dark:border dark:border-white/10 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-white/10 bg-gray-50/50 dark:bg-white/[0.02]">
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider w-10">#</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Image</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Model</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">HSN Code</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Company</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">HP</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Stage</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Suction Head</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Delivery Head</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Discharge</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Pipe Size</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Voltage</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Phase</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Motor Type</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Material</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Warranty (mo)</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Price</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Status</th>
                <th className="text-right px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5">
              {isLoading ? (
                <tr>
                  <td colSpan={19} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-white/40">
                    <div className="flex items-center justify-center gap-2">
                      <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Loading products...
                    </div>
                  </td>
                </tr>
              ) : !products || products.length === 0 ? (
                <tr>
                  <td colSpan={19} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-white/40">
                    {hasAnyFilter ? 'No products match your filters.' : 'No products found.'}
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((p, idx) => {
                  const isDeleted = !!p.deletedAt;
                  return (
                    <tr key={p.id} className={`hover:bg-gray-50 dark:hover:bg-white/[0.02] transition ${isDeleted ? 'opacity-60' : ''}`}>
                      <td className="px-4 py-3 text-xs text-gray-400 dark:text-white/40">{page * PAGE_SIZE + idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-gray-800 flex items-center justify-center cursor-pointer"
                          onClick={() => setDetailProduct(p)} title="View details">
                          {p.imageUrl ? (
                            <img
                              src={`${IMAGE_BASE}${p.imageUrl}`}
                              alt={p.modelName}
                              className="w-full h-full object-contain"
                              onError={(e) => { e.target.style.display = 'none'; }}
                            />
                          ) : (
                            <div onClick={() => setDetailProduct(p)} title="View details">
                              <svg className="w-5 h-5 text-gray-300 dark:text-white/20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className={`px-4 py-3 font-medium ${isDeleted ? 'line-through text-gray-400 dark:text-white/40' : 'text-gray-900 dark:text-white'}`}>
                        {p.modelName}
                      </td>
                      <td className="px-4 py-3 font-mono text-sm text-gray-500 dark:text-white/60">{p.hsnCode || '—'}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-white/60">
                        {p.companyName || getCompanyName(p.companyId)}
                      </td>
                      <td className="px-4 py-3 text-gray-500 dark:text-white/60">{p.hp ?? '—'}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-white/60">{p.stage ?? '—'}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-white/60">{p.suctionHead ?? '—'}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-white/60">{p.deliveryHead ?? '—'}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-white/60">{p.discharge ?? '—'}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-white/60">{p.pipeSize ?? '—'}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-white/60">{p.voltage ?? '—'}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-white/60">{p.phase ?? '—'}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-white/60">{p.motorType || '—'}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-white/60">{p.material || '—'}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-white/60">{p.warrantyMonths ?? '—'}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-white/60 font-mono">{formatPrice(p.price)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={isDeleted ? 'DELETED' : p.status ? 'ACTIVE' : 'INACTIVE'} />
                      </td>
                      <td className="px-4 py-3">
                        <TableActions
                          product={p}
                          onEdit={openEdit}
                          onToggleStatus={handleToggleStatus}
                          onSoftDelete={handleSoftDelete}
                          onRestore={handleRestore}
                          onHardDelete={handleHardDelete}
                        />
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
          totalLabel={`${productsList.length} product${productsList.length !== 1 ? 's' : ''}`}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
