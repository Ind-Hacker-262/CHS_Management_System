import React, { useState, useEffect } from 'react';
import type { StockItem } from '../../types/quotation';
import { quotationService, compressImageFile } from '../../services/quotationService';
import { 
  X, 
  Plus, 
  Search, 
  Image as ImageIcon, 
  Upload, 
  Check 
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelectStockItem: (item: StockItem) => void;
  onDirectImageSelected?: (imageUrl: string) => void;
}

export const StockImagePickerModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSelectStockItem,
  onDirectImageSelected,
}) => {
  const [activeTab, setActiveTab] = useState<'browse' | 'add_stock' | 'custom_upload'>('browse');
  const [stockList, setStockList] = useState<StockItem[]>(() => quotationService.getStockCatalog());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // New stock item form state
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<'CCTV' | 'NETWORKING' | 'HARDWARE' | 'ACCESSORIES' | 'SERVICE'>('CCTV');
  const [newRate, setNewRate] = useState<number>(1000);
  const [newImageUrl, setNewImageUrl] = useState('');

  // Direct upload preview
  const [directUploadPreview, setDirectUploadPreview] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStockList(quotationService.getStockCatalog());
      void quotationService.fetchStockCatalog().then(setStockList);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: 'stock' | 'direct') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const result = await compressImageFile(file, 400);
    if (target === 'stock') {
      setNewImageUrl(result);
    } else {
      setDirectUploadPreview(result);
    }
  };

  const handleCreateStockItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newImageUrl.trim()) return;

    try {
      const added = await quotationService.addStockItem({
        name: newName.trim(),
        category: newCategory,
        defaultRate: Number(newRate) || 0,
        imageUrl: newImageUrl,
      });

      setStockList(quotationService.getStockCatalog());
      setNewName('');
      setNewRate(1000);
      setNewImageUrl('');
      setActiveTab('browse');
      onSelectStockItem(added);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredItems = stockList.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 border border-slate-200 shadow-2xl space-y-6 my-8 animate-fadeIn">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Hardware & Stock Image Catalog</h3>
              <p className="text-xs text-slate-500">Select pre-verified stock products or add new hardware images.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('browse')}
            className={`px-4 py-2 rounded-xl transition-colors ${
              activeTab === 'browse'
                ? 'bg-blue-700 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Browse Stock Hardware ({stockList.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('add_stock')}
            className={`px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5 ${
              activeTab === 'add_stock'
                ? 'bg-blue-700 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Item to Stock</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('custom_upload')}
            className={`px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5 ${
              activeTab === 'custom_upload'
                ? 'bg-blue-700 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Image for This Item</span>
          </button>
        </div>

        {/* TAB 1: BROWSE CATALOG */}
        {activeTab === 'browse' && (
          <div className="space-y-4">
            
            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search cameras, NVRs, routers, cables..."
                  className="w-full pl-9 pr-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
                {['ALL', 'CCTV', 'NETWORKING', 'ACCESSORIES'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors shrink-0 ${
                      selectedCategory === cat
                        ? 'bg-orange-500 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Product Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-96 overflow-y-auto pr-1">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelectStockItem(item);
                    onClose();
                  }}
                  className="p-3 rounded-2xl border border-slate-200 hover:border-orange-500 hover:shadow-md transition-all cursor-pointer group bg-slate-50/50 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="h-28 w-full rounded-xl overflow-hidden bg-white border border-slate-100 flex items-center justify-center p-2">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-contain group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div>
                      <span className="text-[9px] font-bold uppercase tracking-wider text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded">
                        {item.category}
                      </span>
                      <p className="text-xs font-bold text-slate-900 mt-1 line-clamp-2">{item.name}</p>
                    </div>
                  </div>

                  <div className="pt-2 mt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                    <span className="font-extrabold text-blue-700">₹{item.defaultRate.toLocaleString('en-IN')}</span>
                    <span className="text-[11px] font-semibold text-orange-600 group-hover:underline flex items-center gap-1">
                      <span>Insert</span>
                      <Check className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* TAB 2: ADD ITEM TO STOCK CATALOG */}
        {activeTab === 'add_stock' && (
          <form onSubmit={handleCreateStockItem} className="space-y-4">
            <div className="p-4 bg-orange-50 border border-orange-200 rounded-2xl text-xs text-orange-800">
              <p className="font-bold">Permanent Stock Addition</p>
              <p className="mt-0.5 text-[11px]">Items added here are saved in your company catalog for reuse across future quotations.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Product / Description Name *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. CP PLUS 4MP Bullet Camera"
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Category
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl bg-white focus:outline-none focus:border-blue-600"
                >
                  <option value="CCTV">CCTV Surveillance</option>
                  <option value="NETWORKING">Networking & Wi-Fi</option>
                  <option value="HARDWARE">Computer Hardware</option>
                  <option value="ACCESSORIES">Accessories & Memory</option>
                  <option value="SERVICE">Labor & Service</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Default Unit Rate (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={newRate}
                  onChange={(e) => setNewRate(Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Image Upload (or Paste URL)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'stock')}
                  className="w-full text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                />
              </div>
            </div>

            {newImageUrl && (
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <img src={newImageUrl} alt="Preview" className="w-16 h-16 object-contain rounded-lg bg-white border border-slate-200 p-1" />
                <p className="text-xs text-emerald-700 font-semibold">Image loaded successfully.</p>
              </div>
            )}

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('browse')}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl shadow-xs"
              >
                Save to Stock & Use
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: CUSTOM IMAGE UPLOAD FOR ONE-OFF ITEM */}
        {activeTab === 'custom_upload' && (
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-600">
              <p className="font-bold text-slate-900">Single Line-Item Image</p>
              <p className="mt-0.5">Upload a photo specifically for this selected line item without storing it permanently in the stock database.</p>
            </div>

            <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center space-y-3 hover:border-blue-500 transition-colors">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-700 mx-auto flex items-center justify-center">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">Upload Product Photo</p>
                <p className="text-[11px] text-slate-400 mt-0.5">PNG, JPG, or WebP up to 5MB</p>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, 'direct')}
                className="mx-auto block text-xs text-slate-500 file:mr-2 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer"
              />
            </div>

            {directUploadPreview && (
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center gap-3">
                  <img src={directUploadPreview} alt="Preview" className="w-14 h-14 object-contain rounded-lg bg-white border border-slate-200 p-1" />
                  <span className="text-xs font-semibold text-slate-800">Ready to attach to item</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (onDirectImageSelected && directUploadPreview) {
                      onDirectImageSelected(directUploadPreview);
                      onClose();
                    }
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs"
                >
                  Apply Image
                </button>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
