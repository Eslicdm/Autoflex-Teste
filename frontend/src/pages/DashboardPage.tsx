import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchProductionData } from '../features/ProductionSlice';
import { LayoutDashboard, AlertCircle } from 'lucide-react';
import { RootState, AppDispatch } from '../store';

const DashboardPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { items, totalValue, loading } = useSelector((state: RootState) => state.production);

  useEffect(() => {
    dispatch(fetchProductionData());
  }, [dispatch]);

  if (loading) {
    return <div className="p-6 text-center">Loading suggestions...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center">
          <LayoutDashboard className="mr-2" /> Production Suggestions
        </h1>
        <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
          <span className="text-sm text-blue-600
          font-semibold uppercase tracking-wider">Potential Revenue</span>
          <div className="text-2xl font-bold text-blue-900">${totalValue?.toFixed(2)}</div>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full leading-normal">
          <thead>
            <tr className="bg-gray-100 text-left
            text-xs font-semibold text-gray-600 uppercase tracking-wider">
              <th className="px-5 py-3 border-b-2 border-gray-200">Code</th>
              <th className="px-5 py-3 border-b-2 border-gray-200">Product Name</th>
              <th className="px-5 py-3 border-b-2 border-gray-200">Unit Value</th>
              <th className="px-5 py-3 border-b-2 border-gray-200">Producible Qty</th>
              <th className="px-5 py-3 border-b-2 border-gray-200">Potential Total</th>
            </tr>
          </thead>
          <tbody>
            {items && items.length > 0 ? (
              items.map((item) => (
                <tr key={item.code} className="border-b
                border-gray-200 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-5 text-sm">
                    <span className="text-gray-500 font-mono">{item.code}</span>
                  </td>
                  <td className="px-5 py-5 text-sm">
                    <p className="text-gray-900 font-semibold">{item.product}</p>
                  </td>
                  <td className="px-5 py-5 text-sm">
                    <p className="text-gray-900">${item.unitValue?.toFixed(2)}</p>
                  </td>
                  <td className="px-5 py-5 text-sm">
                    <span className={`px-3 py-1 rounded-full font-bold
                     ${item.producibleQuantity > 0 ? 'bg-green-100 text-green-800' : 
                        'bg-red-100 text-red-800'}`}>
                      {item.producibleQuantity}
                    </span>
                  </td>
                  <td className="px-5 py-5 text-sm font-bold text-gray-900">
                    ${item.totalValue?.toFixed(2)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-gray-500">
                  <AlertCircle className="mx-auto mb-2 text-gray-400" size={48} />
                  <p>No production suggestions available. Check your products and raw materials stock.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      <div className="mt-6 text-sm text-gray-500
      italic bg-gray-50 p-4 rounded border border-gray-200">
        * Suggestions are prioritized by product value to maximize revenue based on available raw materials.
      </div>
    </div>
  );
};

export default DashboardPage;
