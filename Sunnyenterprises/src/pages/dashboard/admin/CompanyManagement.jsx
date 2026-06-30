import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import companyApi from '../../../api/companyApi';
import { useAuth } from '../../../context/AuthContext';
import StatusBadge from '../../../components/StatusBadge';
import ConfirmDialog from '../../../components/ConfirmDialog';
import ImageUploadPreview from '../../../components/ImageUploadPreview';
import RoleGuard from '../../../components/RoleGuard';
import Pagination from '../../../components/Pagination';

const companySchema = z.object({
  name: z.string().min(1, 'Company name is required'),
  code: z.string().min(1, 'Code is required').transform((v) => v.toUpperCase()),
  gstNo: z.string().optional().default(''),
  contactPerson: z.string().optional().default(''),
  contactNo: z.string().optional().default(''),
  active: z.boolean(),
});

const IMAGE_BASE = 'http://localhost:8080/uploads/company/';

function CompanyDetailModal({ company, onClose }) {
  const statusText = company.status ? 'Active' : 'Inactive';
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-8">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-white/10">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{company.name}</h2>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-white/70 transition">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-6 text-sm">
          {company.imageUrl && (
            <div className="flex justify-center mb-6">
              <img src={`${IMAGE_BASE}${company.imageUrl}`} alt={company.name} className="h-32 object-contain rounded-lg" />
            </div>
          )}
          <div className="grid grid-cols-2 gap-x-6 gap-y-3">
            {[
              ['Name', company.name],
              ['Code', company.code],
              ['GST No', company.gstNo],
              ['Contact Person', company.contactPerson],
              ['Contact No', company.contactNo],
              ['Status', statusText],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between border-b border-gray-100 dark:border-white/5 pb-2">
                <span className="text-gray-500 dark:text-white/60">{label}</span>
                <span className="font-medium text-gray-900 dark:text-white text-right ml-4">{value ?? '—'}</span>
              </div>
            ))}
          </div>
          <button
            onClick={onClose}
            className="w-full mt-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function CompanyFormModal({ company, companies, onClose }) {
  const isEdit = !!company;
  const [imageFile, setImageFile] = useState(null);
  const [imageLoading, setImageLoading] = useState(false);

  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(companySchema),
    defaultValues: company
      ? {
          name: company.name,
          code: company.code,
          gstNo: company.gstNo ?? '',
          contactPerson: company.contactPerson ?? '',
          contactNo: company.contactNo ?? '',
          active: company.status,
        }
      : { name: '', code: '', gstNo: '', contactPerson: '', contactNo: '', active: true },
  });

  const createMutation = useMutation({
    mutationFn: (data) => companyApi.create(data, imageFile),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast.success('Company created');
      onClose();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to create'),
  });

  const updateMutation = useMutation({
    mutationFn: (data) => companyApi.update(company.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast.success('Company updated');
      onClose();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update'),
  });

  const updateImageMutation = useMutation({
    mutationFn: () => companyApi.updateImage(company.id, imageFile),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast.success('Logo updated');
      setImageFile(null);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update logo'),
  });

  const onSubmit = (data) => {
    if (isEdit) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const handleImageChange = async () => {
    if (!imageFile || !company) return;
    setImageLoading(true);
    await updateImageMutation.mutateAsync();
    setImageLoading(false);
  };

  const saving = isSubmitting || createMutation.isPending || updateMutation.isPending;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-8">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-white/10">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {isEdit ? 'Edit Company' : 'Create Company'}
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

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Company Name</label>
            <input
              type="text"
              {...register('name')}
              className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 ${errors.name ? 'border-red-400' : 'border-gray-300'}`}
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Code</label>
            <input
              type="text"
              {...register('code')}
              className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 uppercase ${errors.code ? 'border-red-400' : 'border-gray-300'}`}
            />
            {errors.code && <p className="text-red-500 text-xs mt-1">{errors.code.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">GST No</label>
            <input
              type="text"
              {...register('gstNo')}
              className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 ${errors.gstNo ? 'border-red-400' : 'border-gray-300'}`}
            />
            {errors.gstNo && <p className="text-red-500 text-xs mt-1">{errors.gstNo.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Contact Person</label>
            <input
              type="text"
              {...register('contactPerson')}
              className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 ${errors.contactPerson ? 'border-red-400' : 'border-gray-300'}`}
            />
            {errors.contactPerson && <p className="text-red-500 text-xs mt-1">{errors.contactPerson.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Contact No</label>
            <input
              type="text"
              {...register('contactNo')}
              className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-gray-800 dark:border-white/20 dark:text-white/90 ${errors.contactNo ? 'border-red-400' : 'border-gray-300'}`}
            />
            {errors.contactNo && <p className="text-red-500 text-xs mt-1">{errors.contactNo.message}</p>}
          </div>

          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-gray-700 dark:text-white/70">Active</label>
            <input
              type="checkbox"
              {...register('active')}
              className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
          </div>

          {isEdit && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-2">Logo</label>
              <ImageUploadPreview
                currentImageUrl={company.imageUrl ? `${IMAGE_BASE}${company.imageUrl}` : null}
                onFileSelect={setImageFile}
              />
              {imageFile && (
                <button
                  type="button"
                  onClick={handleImageChange}
                  disabled={imageLoading}
                  className="mt-2 px-4 py-1.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition disabled:opacity-50"
                >
                  {imageLoading ? 'Uploading...' : 'Save Logo'}
                </button>
              )}
            </div>
          )}

          {!isEdit && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-2">Logo (optional)</label>
              <ImageUploadPreview
                currentImageUrl={null}
                onFileSelect={setImageFile}
              />
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition"
            >
              {saving ? 'Saving...' : isEdit ? 'Update Company' : 'Create Company'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 dark:text-white/70 dark:bg-white/10 dark:hover:bg-white/20 transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TableActions({ company, onEdit, onToggleStatus, onSoftDelete, onRestore, onHardDelete }) {
  const isDeleted = !!company.deletedAt;

  return (
    <div className="flex items-center justify-end gap-1">
      <RoleGuard allowedRoles={['ADMIN']}>
        {!isDeleted ? (
          <>
            <button
              onClick={() => onEdit(company)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:text-blue-400 dark:hover:bg-blue-500/10 transition"
              title="Edit"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </button>
            <button
              onClick={() => onToggleStatus(company.id)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:text-amber-400 dark:hover:bg-amber-500/10 transition"
              title="Toggle Status"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </button>
            <button
              onClick={() => onSoftDelete(company)}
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
              onClick={() => onRestore(company)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:text-emerald-400 dark:hover:bg-emerald-500/10 transition"
              title="Restore"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
            <button
              onClick={() => onHardDelete(company)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition"
              title="Delete permanently"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </>
        )}
      </RoleGuard>
    </div>
  );
}

export default function CompanyManagement() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const PAGE_SIZE = 100;
  const [page, setPage] = useState(0);
  const [showDeleted, setShowDeleted] = useState(false);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editCompany, setEditCompany] = useState(null);
  const [detailCompany, setDetailCompany] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const { data: companies, isLoading } = useQuery({
    queryKey: ['companies', showDeleted],
    queryFn: () => {
      const res = showDeleted ? companyApi.getAllIncludingDeleted() : companyApi.getAllActive();
      return res.then((r) => r.data);
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: (id) => companyApi.toggleStatus(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast.success('Status toggled');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to toggle status'),
  });

  const softDeleteMutation = useMutation({
    mutationFn: (id) => companyApi.softDelete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast.success('Company deactivated');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete'),
  });

  const hardDeleteMutation = useMutation({
    mutationFn: (id) => companyApi.hardDelete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast.success('Company permanently deleted');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to permanently delete'),
  });

  const restoreMutation = useMutation({
    mutationFn: (id) => companyApi.restore(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast.success('Company restored');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to restore'),
  });

  const filtered = (Array.isArray(companies) ? companies : [])
    .filter((c) => `${c.name} ${c.code}`.toLowerCase().includes(search.toLowerCase()));
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginatedCompanies = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const handleToggleStatus = (id) => {
    toggleStatusMutation.mutate(id);
  };

  const handleSoftDelete = (company) => {
    setConfirm({
      title: 'Deactivate Company',
      message: `Are you sure you want to deactivate "${company.name}"?`,
      action: () => {
        softDeleteMutation.mutate(company.id);
        setConfirm(null);
      },
      danger: false,
    });
  };

  const handleHardDelete = (company) => {
    setConfirm({
      title: 'Permanently Delete Company',
      message: `This will permanently delete "${company.name}". This cannot be undone!`,
      action: () => {
        hardDeleteMutation.mutate(company.id);
        setConfirm(null);
      },
      danger: true,
    });
  };

  const handleRestore = (company) => {
    setConfirm({
      title: 'Restore Company',
      message: `Restore "${company.name}"?`,
      action: () => {
        restoreMutation.mutate(company.id);
        setConfirm(null);
      },
      danger: false,
    });
  };

  const openEdit = (company) => {
    setEditCompany(company);
    setShowForm(true);
  };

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
        <CompanyFormModal
          company={editCompany}
          onClose={() => { setShowForm(false); setEditCompany(null); }}
        />
      )}

      {detailCompany && (
        <CompanyDetailModal
          company={detailCompany}
          onClose={() => setDetailCompany(null)}
        />
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Company Management</h1>
          <p className="text-gray-500 dark:text-white/60 text-sm mt-1">
            Manage companies
          </p>
        </div>
        <RoleGuard allowedRoles={['ADMIN']}>
          <button
            onClick={() => { setEditCompany(null); setShowForm(true); }}
            className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-lg shadow-blue-500/25 dark:shadow-blue-500/20 transition flex items-center gap-2 self-start"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Company
          </button>
        </RoleGuard>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="relative max-w-md flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by name or code..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-white/10 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition bg-white dark:bg-white/[0.06] dark:text-white/90 dark:placeholder-white/40"
          />
        </div>
        <RoleGuard allowedRoles={['ADMIN']}>
          <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-white/60 cursor-pointer">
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

      <div className="bg-white dark:bg-white/[0.06] dark:backdrop-blur-md dark:border dark:border-white/10 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-white/10 bg-gray-50/50 dark:bg-white/[0.02]">
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider w-10">#</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Logo</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Name</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Code</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">GST No</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Contact Person</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Contact No</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Status</th>
                <th className="text-right px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5">
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-white/40">
                    <div className="flex items-center justify-center gap-2">
                      <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Loading companies...
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-white/40">
                    {search ? 'No companies match your search.' : 'No companies found.'}
                  </td>
                </tr>
              ) : (
                paginatedCompanies.map((c, idx) => {
                  const isDeleted = !!c.deletedAt;
                  return (
                    <tr key={c.id} className={`hover:bg-gray-50 dark:hover:bg-white/[0.02] transition ${isDeleted ? 'opacity-60' : ''}`}>
                      <td className="px-4 py-3 text-xs text-gray-400 dark:text-white/40">{page * PAGE_SIZE + idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-gray-800 flex items-center justify-center cursor-pointer"
                          onClick={() => setDetailCompany(c)} title="View details">
                          {c.imageUrl ? (
                            <img
                              src={`${IMAGE_BASE}${c.imageUrl}`}
                              alt={c.name}
                              className="w-full h-full object-contain"
                              onError={(e) => { e.target.style.display = 'none'; }}
                            />
                          ) : (
                            <div onClick={() => setDetailCompany(c)} title="View details">
                              <svg className="w-5 h-5 text-gray-300 dark:text-white/20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className={`px-4 py-3 font-medium ${isDeleted ? 'line-through text-gray-400 dark:text-white/40' : 'text-gray-900 dark:text-white'}`}>
                        {c.name}
                      </td>
                      <td className="px-4 py-3 font-mono text-sm text-gray-500 dark:text-white/60">{c.code}</td>
                      <td className="px-4 py-3 text-sm text-gray-500 dark:text-white/60">{c.gstNo || '—'}</td>
                      <td className="px-4 py-3 text-sm text-gray-500 dark:text-white/60">{c.contactPerson || '—'}</td>
                      <td className="px-4 py-3 text-sm text-gray-500 dark:text-white/60">{c.contactNo || '—'}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={isDeleted ? 'DELETED' : c.status ? 'ACTIVE' : 'INACTIVE'} />
                      </td>
                      <td className="px-4 py-3">
                        <TableActions
                          company={c}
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
          totalLabel={`${filtered.length} compan${filtered.length !== 1 ? 'ies' : 'y'}`}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
