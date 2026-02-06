import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Trash2, Package, Pencil } from 'lucide-react';
import { fetchRawMaterials } from '../features/RawMaterialsSlice';
import { fetchProducts, addProduct, removeProduct, updateProduct } from '../features/ProductsSlice';
import { RootState, AppDispatch } from '../store';
import { Product } from '../services/ProductApiService';

interface CompositionItem {
  rawMaterialId: string | number;
  quantity: number;
}

const ProductsPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const rawMaterials = useSelector((state: RootState) => state.rawMaterials.items);
  const products = useSelector((state: RootState) => state.products.items);
  
  const [view, setView] = useState<'list' | 'create'>('list');
  const [formData, setFormData] = useState({ code: '', name: '', value: '' });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [composition, setComposition] = useState<CompositionItem[]>([]);

  useEffect(() => {
    dispatch(fetchRawMaterials());
    dispatch(fetchProducts());
  }, [dispatch]);

  const addRawMaterialRow = () => {
    setComposition([...composition, { rawMaterialId: '', quantity: 1 }]);
  };

  const updateComposition = 
      (index: number, field: keyof CompositionItem, value: string | number) => {
    const newComposition = [...composition];
    // @ts-ignore
    newComposition[index][field] = value;
    setComposition(newComposition);
  };

  const removeCompositionRow = (index: number) => {
    setComposition(composition.filter((_, i) => i !== index));
  };

  const handleEditClick = (product: Product) => {
    setFormData({
      code: product.code,
      name: product.name,
      value: product.value.toString()
    });
    setComposition(product.composition ? product.composition.map(c => ({
      rawMaterialId: c.rawMaterial.id!,
      quantity: c.quantityRequired
    })) : []);
    setEditingId(product.id!);
    setView('create');
  };

  const resetForm = () => {
    setFormData({ code: '', name: '', value: '' });
    setComposition([]);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code || !formData.name || !formData.value) return;

    const productData: Product = {
      code: formData.code,
      name: formData.name,
      value: parseFloat(formData.value),
      composition: composition.map(c => ({
        rawMaterial: { id: parseInt(c.rawMaterialId.toString(), 10), code: '', name: '', stockQuantity: 0 }, // Mocking other fields
        quantityRequired: parseInt(c.quantity.toString(), 10)
      }))
    };

    if (editingId) {
      await dispatch(updateProduct({ id: editingId, ...productData }));
    } else {
      await dispatch(addProduct(productData));
    }
    await dispatch(fetchProducts());
    setView('list');
    resetForm();
  };

  const handleDeleteClick = (product: Product) => {
    if (product.composition && product.composition.length > 0) {
      alert('Cannot delete product because it has raw materials assigned. Please remove the composition first.');
      return;
    }
    if (window.confirm('Are you sure you want to delete this product?')) {
      dispatch(removeProduct(product.id || product.code));
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center">
          <Package className="mr-2" /> Products
        </h1>
        {view === 'list' && (
          <button 
            onClick={() => {
              resetForm();
              setView('create');
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded
            hover:bg-blue-700 flex items-center"
          >
            <Plus size={18} className="mr-1" /> New Product
          </button>
        )}
      </div>

      {view === 'create' ? (
        <form onSubmit={handleSubmit} className="bg-white p-6
         shadow rounded-lg space-y-4 max-w-3xl mx-auto">
          <h2 className="text-xl font-semibold
          mb-4">{editingId ? 'Edit Product' : 'Create New Product'}</h2>
          
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Code</label>
              <input 
                className="w-full border p-2 rounded" 
                placeholder="e.g. PROD001"
                value={formData.code}
                onChange={(e) => setFormData({...formData, code: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium
              text-gray-700 mb-1">Product Name</label>
              <input 
                className="w-full border p-2 rounded" 
                placeholder="Product Name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm
              font-medium text-gray-700 mb-1">Sales Value ($)</label>
              <input 
                className="w-full border p-2 rounded" 
                type="number" 
                placeholder="0.00"
                value={formData.value}
                onChange={(e) => setFormData({...formData, value: e.target.value})}
              />
            </div>
          </div>

          <div className="mt-6 border-t pt-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">Composition</h3>
              <button 
                type="button"
                onClick={addRawMaterialRow}
                className="flex items-center text-sm text-blue-600 hover:text-blue-800"
              >
                <Plus size={16} className="mr-1" /> Add Material
              </button>
            </div>

            {composition.map((item, index) => (
              <div key={index} className="flex gap-4 mb-2
              items-center bg-gray-50 p-2 rounded">
                <select 
                  className="flex-1 border p-2 rounded"
                  value={item.rawMaterialId}
                  onChange={(e) => updateComposition(index, 'rawMaterialId', e.target.value)}
                >
                  <option value="">Select Raw Material...</option>
                  {rawMaterials.map(rm => (
                    <option key={rm.id || rm.code} value={rm.id || rm.code}>
                      {rm.name} (Stock: {rm.stockQuantity})
                    </option>
                  ))}
                </select>
                <input 
                  className="w-24 border p-2 rounded" 
                  type="number" 
                  placeholder="Qty" 
                  min="1"
                  value={item.quantity}
                  onChange={(e) => updateComposition(index, 'quantity', e.target.value)}
                />
                <button type="button" onClick={() => removeCompositionRow(index)}
                        className="text-red-500 hover:text-red-700">
                  <Trash2 size={20} />
                </button>
              </div>
            ))}
            {composition.length === 0 && (
              <p className="text-gray-400
              text-sm italic text-center py-4">No raw materials added yet.</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t mt-4">
            <button 
              type="button" 
              onClick={() => {
                setView('list');
                resetForm();
              }}
              className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              {editingId ? 'Update Product' : 'Save Product'}
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <table className="min-w-full leading-normal">
            <thead>
              <tr className="bg-gray-100 text-left text-xs
              font-semibold text-gray-600 uppercase">
                <th className="px-5 py-3">Code</th>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Value</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <React.Fragment key={product.id || product.code}>
                <tr className="hover:bg-gray-50">
                  <td className="px-5 py-4 text-sm text-gray-500">{product.code}</td>
                  <td className="px-5 py-4 text-sm font-medium">{product.name}</td>
                  <td className="px-5 py-4 text-sm">${product.value}</td>
                  <td className="px-5 py-4 text-sm text-right">
                    <div className="flex justify-end items-center gap-3">
                    <button 
                      onClick={() => handleEditClick(product)}
                      className="text-blue-500 hover:text-blue-700"
                    >
                      <Pencil size={18} />
                    </button>
                    <button 
                      onClick={() => handleDeleteClick(product)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 size={18} />
                    </button>
                    </div>
                  </td>
                </tr>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <td colSpan={4} className="px-5 py-3">
                    <div className="ml-4">
                      <h4 className="text-xs font-semibold
                      text-gray-500 uppercase mb-2">Composition</h4>
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="text-left text-gray-500">
                            <th className="pb-1">Raw Code</th>
                            <th className="pb-1">Raw Material</th>
                            <th className="pb-1">Quantity Required</th>
                          </tr>
                        </thead>
                        <tbody>
                          {product.composition && product.composition.length > 0 ? (
                            product.composition.map((comp, idx) => (
                              <tr key={idx} className="border-b border-gray-200 last:border-0">
                                <td className="py-1 font-mono text-gray-600">{comp.rawMaterial?.code}</td>
                                <td className="py-1">{comp.rawMaterial?.name}</td>
                                <td className="py-1 font-bold">{comp.quantityRequired}</td>
                              </tr>
                            ))
                          ) : (
                            <tr><td colSpan={3} className="py-1 italic
                            text-gray-400">No composition defined</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </td>
                </tr>
                </React.Fragment>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-gray-500">
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ProductsPage;
