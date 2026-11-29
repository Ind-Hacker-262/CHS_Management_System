import React, { useState, useEffect } from 'react';
import type { StockItem } from '../types/quotation';
import { quotationService, compressImageFile } from '../services/quotationService';
import { useAuth } from '../context/AuthContext';
import { ConfirmModal } from '../components/common/ConfirmModal';
import {
  Server,
  Plus,
  Pencil,
  Trash2,
  Search,
  Upload,
  CheckCircle2,
  AlertCircle,
  X,
  Lock,
} from 'lucide-react';

const CATEGORIES: StockItem['category'][] = [
  'CCTV',
  'NETWORKING',
  'HARDWARE',
  'ACCESSORIES',
  'SERVICE',
];

export const StockCatalogPage: React.FC = () => {
  const { user } = useAuth();
  const [stockList, setStockList] = useState<StockItem[]>(() => quotationService.getStockCatalog());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<StockItem | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    void quotationService
      .fetchStockCatalog()
      .then(setStockList)
      .catch((err) => showToast(err instanceof Error ? err.message : 'Failed to load stock catalog.', 'error'));
  }, []);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<StockItem['category']>('CCTV');
  const [defaultRate, setDefaultRate] = useState<string>('1000');
  const [imageUrl, setImageUrl] = useState('');

  const isAdmin =
    user?.role === 'SUPER_ADMIN' ||
    user?.role === 'DIRECTOR' ||
    user?.username.toLowerCase() === 'darshan262' ||
    user?.assignedModules?.includes('inventory');

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), type === 'error' ? 5000 : 2500);
  };

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCategory('CCTV');
    setDefaultRate('1000');
    setImageUrl('');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 400);
      setImageUrl(compressed);
    } catch {
      showToast('Could not process uploaded image.', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const payload = {
      name: name.trim(),
      category,
      defaultRate: Math.max(0, Number(defaultRate) || 0),
      imageUrl: imageUrl.trim(),
    };

    try {
      if (editingId) {
        await quotationService.updateStockItem(editingId, payload);
        showToast('Stock item updated.');
      } else {
        await quotationService.addStockItem(payload);
        showToast('Stock item added to catalog.');
      }
      setStockList(quotationService.getStockCatalog());
      resetForm();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save stock item.';
      showToast(msg, 'error');
    }
  };

  const handleEdit = (item: StockItem) => {
    setEditingId(item.id);
    setName(item.name);
    setCategory(item.category);
    setDefaultRate(String(item.defaultRate));
    setImageUrl(item.imageUrl || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (item: StockItem) => {
    setPendingDelete(item);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await quotationService.deleteStockItem(pendingDelete.id);
      setStockList(quotationService.getStockCatalog());
      if (editingId === pendingDelete.id) resetForm();
      setPendingDelete(null);
      showToast('Stock item removed.');
    } catch (err) {
      setPendingDelete(null);
      showToast(err instanceof Error ? err.message : 'Failed to delete stock item.', 'error');
    }
  };

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto mt-16 bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3 shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-900">Admin Access Required</h2>
        <p className="text-xs text-slate-500">
          Only administrators can add or update hardware stock and pricing.
        </p>
      </div>
    );
  }

  const filteredItems = stockList.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {feedback && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-xs font-semibold border ${
            feedback.type === 'error'
              ? 'bg-red-950 text-red-100 border-red-700'
              : 'bg-slate-900 text-white border-slate-700'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">
              Hardware Stock & Pricing
            </h1>
            <p className="text-xs text-slate-500">
              Admin catalog used in Quotation Generator stock picker ({stockList.length} items)
            </p>
          </div>
        </div>
      </div>

      {/* Add / Edit Stock Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            {editingId ? 'Edit Stock Item & Price' : 'Add New Stock Item & Price'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              <X className="w-3.5 h-3.5" />
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end text-xs">
          <div className="md:col-span-4">
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Product / Hardware Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Hikvision 4MP ColorVu Camera"
              className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as StockItem['category'])}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white focus:outline-none focus:border-blue-600"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Unit Price (₹) *
            </label>
            <input
              type="number"
              required
              min="0"
              step="any"
              value={defaultRate}
              onChange={(e) => setDefaultRate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="md:col-span-4">
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Product Image (URL or Upload)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... or upload ->"
                className="flex-1 min-w-0 px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:border-blue-600"
              />
              <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 font-semibold text-slate-700 shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              {imageUrl && (
                <img
                  src={imageUrl}
                  alt="Preview"
                  className="w-9 h-9 rounded-lg object-contain border border-slate-200 bg-white shrink-0"
                />
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{editingId ? 'Save Changes' : 'Add Stock Item'}</span>
          </button>
        </div>
      </form>

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search stock items..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-600"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['ALL', ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                selectedCategory === cat
                  ? 'bg-orange-500 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Stock Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3 shadow-2xs hover:border-blue-300 transition-colors"
          >
            <div className="flex items-start gap-3">
              <div className="w-16 h-16 rounded-xl border border-slate-200 bg-slate-50 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <Server className="w-6 h-6 text-slate-300" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-orange-700 bg-orange-50 px-2 py-0.5 rounded border border-orange-200 mb-1">
                  {item.category}
                </span>
                <h3 className="text-xs font-bold text-slate-900 leading-snug line-clamp-2">
                  {item.name}
                </h3>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-sm font-black text-blue-700 font-mono">
                ₹{Number(item.defaultRate).toLocaleString('en-IN')}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleEdit(item)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                >
                  <Pencil className="w-3 h-3" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  title="Delete Stock Item"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        isOpen={!!pendingDelete}
        title="Remove Stock Item"
        message={`Are you sure you want to remove "${pendingDelete?.name}" from the stock catalog?`}
        confirmLabel="Remove"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
};

