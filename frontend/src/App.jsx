import React, { useState, useEffect } from 'react';
import { Package, Users, ShoppingCart, TrendingUp, Plus, RefreshCw } from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000';

export default function App() {
  // State Management
  const [summary, setSummary] = useState({ total_products: 0, total_customers: 0, total_orders: 0, total_revenue: 0 });
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form States
  const [productForm, setProductForm] = useState({ name: '', sku: '', price: '', quantity_in_stock: '' });
  const [customerForm, setCustomerForm] = useState({ full_name: '', email: '', phone_number: '' });
  const [orderForm, setOrderForm] = useState({ customer_id: '', product_id: '', quantity: 1 });

  // Fetch data from FastAPI backend
  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [sumRes, prodRes, custRes] = await Promise.all([
        fetch(`${API_BASE}/dashboard/summary`).then(res => res.json()),
        fetch(`${API_BASE}/products`).then(res => res.json()),
        fetch(`${API_BASE}/customers`).then(res => res.json())
      ]);
      setSummary(sumRes);
      setProducts(prodRes);
      setCustomers(custRes);
    } catch (err) {
      setError('Could not connect to FastAPI Backend. Make sure it is running on port 8000!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Form Submission Handlers
  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...productForm,
          price: parseFloat(productForm.price),
          quantity_in_stock: parseInt(productForm.quantity_in_stock)
        })
      });
      if (res.ok) {
        setProductForm({ name: '', sku: '', price: '', quantity_in_stock: '' });
        fetchData();
      }
    } catch (err) { setError('Failed to add product'); }
  };

  const handleAddCustomer = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/customers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customerForm)
      });
      if (res.ok) {
        setCustomerForm({ full_name: '', email: '', phone_number: '' });
        fetchData();
      }
    } catch (err) { setError('Failed to add customer'); }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_id: parseInt(orderForm.customer_id),
          items: [{ product_id: parseInt(orderForm.product_id), quantity: parseInt(orderForm.quantity) }]
        })
      });
      if (res.ok) {
        setOrderForm({ customer_id: '', product_id: '', quantity: 1 });
        fetchData();
      } else {
        const errData = await res.json();
        alert(errData.detail || 'Failed to place order');
      }
    } catch (err) { setError('Failed to place order'); }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto flex justify-between items-center mb-8 border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Inventory & Orders Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Live Management Console connected to FastAPI</p>
        </div>
        <button 
          onClick={fetchData} 
          className="flex items-center gap-2 bg-white border px-4 py-2 rounded-lg shadow-sm hover:bg-gray-50 transition"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh Data
        </button>
      </div>

      {error && (
        <div className="max-w-7xl mx-auto mb-6 bg-red-50 border-l-4 border-red-500 p-4 text-red-700 rounded shadow-sm">
          {error}
        </div>
      )}

      {/* Metric Cards Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-400 uppercase">Total Products</p>
            <p className="text-2xl font-bold mt-1 text-gray-900">{summary.total_products}</p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><Package className="w-6 h-6" /></div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-400 uppercase">Total Customers</p>
            <p className="text-2xl font-bold mt-1 text-gray-900">{summary.total_customers}</p>
          </div>
          <div className="p-3 bg-green-50 text-green-600 rounded-lg"><Users className="w-6 h-6" /></div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-400 uppercase">Total Orders placed</p>
            <p className="text-2xl font-bold mt-1 text-gray-900">{summary.total_orders}</p>
          </div>
          <div className="p-3 bg-purple-50 text-purple-600 rounded-lg"><ShoppingCart className="w-6 h-6" /></div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-400 uppercase">Total Revenue Generated</p>
            <p className="text-2xl font-bold mt-1 text-gray-900">${summary.total_revenue?.toFixed(2) || '0.00'}</p>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg"><TrendingUp className="w-6 h-6" /></div>
        </div>
      </div>

      {/* Main Forms Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        
        {/* Form: Add Product */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-900"><Package className="w-5 h-5 text-blue-500" /> New Inventory Product</h3>
          <form onSubmit={handleAddProduct} className="space-y-3">
            <input type="text" placeholder="Product Name (e.g. Mechanical Keyboard)" required value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} className="w-full border p-2 rounded-md bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
            <input type="text" placeholder="SKU (Unique identifier code)" required value={productForm.sku} onChange={e => setProductForm({...productForm, sku: e.target.value})} className="w-full border p-2 rounded-md bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" step="0.01" placeholder="Price ($)" required value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} className="w-full border p-2 rounded-md bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
              <input type="number" placeholder="Stock Qty" required value={productForm.quantity_in_stock} onChange={e => setProductForm({...productForm, quantity_in_stock: e.target.value})} className="w-full border p-2 rounded-md bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
            </div>
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium p-2 rounded-md text-sm transition flex items-center justify-center gap-1"><Plus className="w-4 h-4" /> Save Product</button>
          </form>
        </div>

        {/* Form: Add Customer */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-900"><Users className="w-5 h-5 text-green-500" /> Register Customer</h3>
          <form onSubmit={handleAddCustomer} className="space-y-3">
            <input type="text" placeholder="Customer Full Name" required value={customerForm.full_name} onChange={e => setCustomerForm({...customerForm, full_name: e.target.value})} className="w-full border p-2 rounded-md bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-green-500 text-sm" />
            <input type="email" placeholder="Email Address" required value={customerForm.email} onChange={e => setCustomerForm({...customerForm, email: e.target.value})} className="w-full border p-2 rounded-md bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-green-500 text-sm" />
            <input type="text" placeholder="Phone Number" value={customerForm.phone_number} onChange={e => setCustomerForm({...customerForm, phone_number: e.target.value})} className="w-full border p-2 rounded-md bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-green-500 text-sm" />
            <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-medium p-2 rounded-md text-sm transition flex items-center justify-center gap-1"><Plus className="w-4 h-4" /> Save Customer</button>
          </form>
        </div>

        {/* Form: Place Order */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-900"><ShoppingCart className="w-5 h-5 text-purple-500" /> Process Checkout Order</h3>
          <form onSubmit={handlePlaceOrder} className="space-y-3">
            <select required value={orderForm.customer_id} onChange={e => setOrderForm({...orderForm, customer_id: e.target.value})} className="w-full border p-2 rounded-md bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-purple-500 text-sm">
              <option value="">-- Choose Buying Customer --</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.full_name} ({c.email})</option>)}
            </select>
            <select required value={orderForm.product_id} onChange={e => setOrderForm({...orderForm, product_id: e.target.value})} className="w-full border p-2 rounded-md bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-purple-500 text-sm">
              <option value="">-- Choose Purchasing Product --</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name} - ${p.price} ({p.quantity_in_stock} left)</option>)}
            </select>
            <input type="number" min="1" placeholder="Quantity to Order" required value={orderForm.quantity} onChange={e => setOrderForm({...orderForm, quantity: e.target.value})} className="w-full border p-2 rounded-md bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-purple-500 text-sm" />
            <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium p-2 rounded-md text-sm transition flex items-center justify-center gap-1"><ShoppingCart className="w-4 h-4" /> Checkout Transaction</button>
          </form>
        </div>

      </div>

      {/* Stock Tracking Table Section */}
      <div className="max-w-7xl mx-auto bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b bg-gray-50">
          <h3 className="font-bold text-lg text-gray-900">Real-time Stock Monitoring Table</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-500">
            <thead className="bg-gray-100 text-gray-700 font-medium uppercase text-xs">
              <tr>
                <th className="p-4">Product Name</th>
                <th className="p-4">SKU Code</th>
                <th className="p-4">Unit Price</th>
                <th className="p-4">Available Inventory Stock</th>
                <th className="p-4">Status Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {products.length === 0 ? (
                <tr><td colSpan="5" className="p-8 text-center text-gray-400">No products inside the catalog yet. Populate items above!</td></tr>
              ) : (
                products.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50 transition">
                    <td className="p-4 font-semibold text-gray-900">{p.name}</td>
                    <td className="p-4 font-mono text-xs">{p.sku}</td>
                    <td className="p-4 text-gray-900">${p.price.toFixed(2)}</td>
                    <td className="p-4 font-bold text-gray-900">{p.quantity_in_stock} units</td>
                    <td className="p-4">
                      {p.quantity_in_stock > 20 ? (
                        <span className="bg-green-100 text-green-800 text-xs px-2.5 py-1 rounded-full font-medium">Healthy Stock</span>
                      ) : p.quantity_in_stock > 0 ? (
                        <span className="bg-amber-100 text-amber-800 text-xs px-2.5 py-1 rounded-full font-medium">Low Stock Warning</span>
                      ) : (
                        <span className="bg-red-100 text-red-800 text-xs px-2.5 py-1 rounded-full font-medium">Out of Stock</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}