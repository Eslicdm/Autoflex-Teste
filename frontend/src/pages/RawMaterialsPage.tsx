import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRawMaterials, addRawMaterial, removeRawMaterial, updateRawMaterial } from '../features/RawMaterialsSlice';
import { fetchProducts } from '../features/ProductsSlice';
import { Trash2, Plus, Box, Pencil } from 'lucide-react';
import { RootState, AppDispatch } from '../store';
import { RawMaterial } from '../services/ProductApiService';

const RawMaterialsPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { items } = useSelector((state: RootState) => state.rawMaterials);
  const products = useSelector((state: RootState) => state.products.items);
  const [formData, setFormData] = useState({ code: '', name: '', stockQuantity: '' });
  const [editingItem, setEditingItem] = useState<RawMaterial | null>(null);

  useEffect(() => {
    dispatch(fetchRawMaterials());
    dispatch(fetchProducts());
  }, [dispatch]);

  useEffect(() => {
    if (editingItem) {
      setFormData({
        code: editingItem.code,
        name: editingItem.name,
        stockQuantity: editingItem.stockQuantity.toString(),
      });
    } else {
      setFormData({ code: '', name: '', stockQuantity: '' });
    }
  }, [editingItem]);

  const handleEditClick = (item: RawMaterial) => {
    setEditingItem(item);
  };

  const handleCancelEdit = () => {
    setEditingItem(null);
  };

  const handleDeleteClick = (id: number) => {
    const isUsed = products.some(p => 
      p.composition && p.composition.some(c => c.rawMaterial?.id === id)
    );

    if (isUsed) {
      alert('Cannot delete raw material because it is used in a product composition.');
      return;
    }

    if (window.confirm('Are you sure you want to delete this raw material?')) {
      dispatch(removeRawMaterial(id));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code || !formData.name || !formData.stockQuantity) return;
    
    const materialData = {
      code: formData.code,
      name: formData.name,
      stockQuantity: parseFloat(formData.stockQuantity)
    };

    if (editingItem && editingItem.id) {
      dispatch(updateRawMaterial({ id: editingItem.id, ...materialData }));
    } else {
      dispatch(addRawMaterial(materialData));
    }
    setEditingItem(null);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 flex items-center">
        <Box className="mr-2" /> Raw Materials Inventory
      </h1>

      {/* Create/Edit Form */}
      <div className="bg-white p-6 shadow rounded-lg mb-8">
        <h2 className="text-lg
        font-semibold mb-4">{editingItem ? 'Edit Material' : 'Add New Material'}</h2>
        <form onSubmit={handleSubmit} className="flex flex-wrap gap-4 items-end">
          <div className="w-48">
            <label className="block text-sm font-medium text-gray-700 mb-1">Code</label>
            <input 
              className="w-full border p-2 rounded" 
              placeholder="e.g. MAT001"
              value={formData.code}
              onChange={(e) => setFormData({...formData, code: e.target.value})}
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Material</label>
            <input 
              className="w-full border p-2 rounded" 
              placeholder="e.g. Steel, Plastic"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
          </div>
          <div className="w-48">
            <label className="block text-sm font-medium
            text-gray-700 mb-1">Stock Quantity</label>
            <input 
              type="number" 
              className="w-full border p-2 rounded" 
              placeholder="0"
              value={formData.stockQuantity}
              onChange={(e) => setFormData({...formData, stockQuantity: e.target.value})}
            />
          </div>
          <div className="flex items-center gap-2">
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded
             hover:bg-blue-700 flex items-center">
              {editingItem ? 'Update' : <><Plus size={18} className="mr-1" /> Add</>}
            </button>
            {editingItem && (
              <button type="button" onClick={handleCancelEdit} className="bg-gray-200
               text-gray-800 px-4 py-2 rounded hover:bg-gray-300">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* List */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full leading-normal">
          <thead>
            <tr className="bg-gray-100 text-left text-xs font-semibold
            text-gray-600 uppercase">
              <th className="px-5 py-3">Code / ID</th>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Stock Quantity</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b border-gray-200 hover:bg-gray-50">
                <td className="px-5 py-4 text-sm text-gray-500">{item.code}</td>
                <td className="px-5 py-4 text-sm font-medium">{item.name}</td>
                <td className="px-5 py-4 text-sm">{item.stockQuantity}</td>
                <td className="px-5 py-4 text-sm">
                  <div className="flex justify-end items-center gap-3">
                    <button 
                      onClick={() => handleEditClick(item)}
                      className="text-blue-500 hover:text-blue-700"
                    >
                      <Pencil size={18} />
                    </button>
                    <button 
                      onClick={() => handleDeleteClick(item.id!)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-8 text-center text-gray-500">
                  No raw materials found. Add one above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RawMaterialsPage;
