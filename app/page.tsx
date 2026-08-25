'use client';

'use client';
import React, { useState } from 'react';

export default function SmartSuppliersPOS() {
  // --- STATE MANAGEMENT ---
  const [currentUser, setCurrentUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [adminView, setAdminView] = useState('pos'); 
  
  // Forgot Password State
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  // Databases 
  const [users, setUsers] = useState([
    { id: 1, username: 'admin', password: '123', role: 'admin', name: 'Admin Manager', status: 'active', email: 'admin@smartsuppliers.com' },
    { id: 2, username: 'brian', password: '123', role: 'user', name: 'Brian', status: 'active', email: 'brian@smartsuppliers.com' },
  ]);

  const [inventory, setInventory] = useState([
    { id: 1, name: 'Premium Cement', price: 850, stock: 50 },
    { id: 2, name: 'Roofing Nails (1kg)', price: 200, stock: 5 }, 
    { id: 3, name: 'Iron Sheet 3M', price: 1200, stock: 150 },
    { id: 4, name: 'White Paint (20L)', price: 4500, stock: 12 },
  ]);

  const [salesReport, setSalesReport] = useState([]);

  // Cart State
  const [cart, setCart] = useState([]);
  const [amountPaid, setAmountPaid] = useState('');
  const [receiptData, setReceiptData] = useState(null);

  // --- AUTH LOGIC ---
  const handleLogin = (e) => {
    e.preventDefault();
    const user = users.find(
      (u) => u.username === loginForm.username.toLowerCase() && u.password === loginForm.password
    );
    if (!user) return alert("Invalid login details.");
    if (user.status !== 'active') return alert("Account suspended. Contact Admin.");
    
    setCurrentUser(user);
    setLoginForm({ username: '', password: '' });
    setAdminView('pos');
  };

  const handlePasswordResetRequest = (e) => {
    e.preventDefault();
    // Check if the email exists in our users database
    const userExists = users.find(u => u.email.toLowerCase() === resetEmail.toLowerCase());
    
    if (userExists) {
      alert(`Success! A secure password reset link has been sent to ${userExists.email}.`);
      setIsResettingPassword(false);
      setResetEmail('');
    } else {
      alert("Error: That email is not registered in our system. Please contact the Administrator.");
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCart([]);
    setAmountPaid('');
    setReceiptData(null);
  };

  // --- CART & SALES LOGIC ---
  const addToCart = (product) => {
    if (product.stock <= 0) return alert("Out of stock!");
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      if (existing.qty >= product.stock) return alert("Cannot add more than available stock!");
      setCart(cart.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item));
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
  };

  const removeFromCart = (productId) => {
    const existing = cart.find(item => item.id === productId);
    if (existing.qty > 1) {
      setCart(cart.map(item => item.id === productId ? { ...item, qty: item.qty - 1 } : item));
    } else {
      setCart(cart.filter(item => item.id !== productId));
    }
  };

  const cartTotal = cart.reduce((total, item) => total + (item.price * item.qty), 0);
  const changeDue = amountPaid ? parseFloat(amountPaid) - cartTotal : 0;

  const handleCompleteSale = () => {
    if (cart.length === 0 || !amountPaid || changeDue < 0) return;
    const time = new Date().toLocaleString();
    const newSale = { id: Date.now(), time, cashier: currentUser.name, items: [...cart], total: cartTotal, paid: amountPaid, change: changeDue };
    
    setSalesReport([...salesReport, newSale]);

    const updatedInventory = inventory.map(item => {
      const soldItem = cart.find(c => c.id === item.id);
      return soldItem ? { ...item, stock: item.stock - soldItem.qty } : item;
    });
    
    setInventory(updatedInventory);
    setReceiptData(newSale);
    
    setTimeout(() => {
      window.print();
      setCart([]); 
      setAmountPaid('');
    }, 100);
  };

  // --- ADMIN LOGIC ---
  const [newUser, setNewUser] = useState({ username: '', password: '', role: 'user', name: '', email: '' });
  const [newProduct, setNewProduct] = useState({ name: '', price: '', stock: '' });

  // User Management
  const handleAddUser = (e) => {
    e.preventDefault();
    // Prevent duplicate emails
    if (users.find(u => u.email.toLowerCase() === newUser.email.toLowerCase())) {
      return alert("That email is already registered to another staff member.");
    }
    setUsers([...users, { ...newUser, id: Date.now(), status: 'active' }]);
    setNewUser({ username: '', password: '', role: 'user', name: '', email: '' });
  };

  const toggleUserStatus = (id) => {
    setUsers(users.map(u => {
      if (u.id === id && u.role !== 'admin') {
        return { ...u, status: u.status === 'active' ? 'suspended' : 'active' };
      }
      return u;
    }));
  };

  const deleteUser = (id) => {
    setUsers(users.filter(u => u.id !== id || u.role === 'admin'));
  };

  // Inventory Updates
  const handleUpdateStock = (id, amountToAdd) => {
    if (!amountToAdd || isNaN(amountToAdd)) return;
    setInventory(inventory.map(item => item.id === id ? { ...item, stock: item.stock + parseInt(amountToAdd) } : item));
  };

  const handleUpdatePrice = (id, newPrice) => {
    if (!newPrice || isNaN(newPrice)) return;
    setInventory(inventory.map(item => item.id === id ? { ...item, price: parseFloat(newPrice) } : item));
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    setInventory([...inventory, { id: Date.now(), name: newProduct.name, price: parseFloat(newProduct.price), stock: parseInt(newProduct.stock) }]);
    setNewProduct({ name: '', price: '', stock: '' });
  };

  // Automated Email Simulation
  const manuallyTriggerDailyEmail = () => {
    alert("Compiling today's sales data... \n\nSuccess! The daily Z-report has been securely emailed to clausiasmark@gmail.com");
  };

  // --- VIEWS ---
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md border-t-8 border-orange-500">
          <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">Smart Suppliers</h1>
          <p className="text-center text-gray-500 mb-6">{isResettingPassword ? "Reset Password" : "Point of Sale Login"}</p>
          
          {!isResettingPassword ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <input type="text" placeholder="Username" className="w-full p-2 border border-gray-300 rounded focus:border-orange-500" value={loginForm.username} onChange={(e) => setLoginForm({...loginForm, username: e.target.value})} required />
              <input type="password" placeholder="Password" className="w-full p-2 border border-gray-300 rounded focus:border-orange-500" value={loginForm.password} onChange={(e) => setLoginForm({...loginForm, password: e.target.value})} required />
              <button type="submit" className="w-full bg-orange-600 text-white font-bold py-3 rounded hover:bg-orange-700 transition">Login</button>
              <div className="text-center mt-4">
                <button type="button" onClick={() => setIsResettingPassword(true)} className="text-sm text-orange-600 hover:underline">Forgot Password?</button>
              </div>
            </form>
          ) : (
            <form onSubmit={handlePasswordResetRequest} className="space-y-4">
              <p className="text-sm text-gray-600 mb-4">Enter your registered email address. If it matches our records, we will send a reset link.</p>
              <input type="email" placeholder="Registered Email Address" className="w-full p-2 border border-gray-300 rounded focus:border-orange-500" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} required />
              <button type="submit" className="w-full bg-orange-600 text-white font-bold py-3 rounded hover:bg-orange-700 transition">Send Reset Link</button>
              <div className="text-center mt-4">
                <button type="button" onClick={() => setIsResettingPassword(false)} className="text-sm text-gray-500 hover:underline">Back to Login</button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800">
      {/* Header */}
      <header className="bg-orange-600 text-white p-4 shadow-md flex justify-between items-center print:hidden">
        <div><h1 className="text-2xl font-bold">Smart Suppliers POS</h1></div>
        <div className="flex items-center gap-6">
          {currentUser.role === 'admin' && (
            <div className="flex bg-orange-700 rounded-lg overflow-hidden">
              <button onClick={() => setAdminView('pos')} className={`px-4 py-2 ${adminView === 'pos' ? 'bg-orange-800 font-bold' : 'hover:bg-orange-500'}`}>Sales Desk</button>
              <button onClick={() => setAdminView('inventory')} className={`px-4 py-2 ${adminView === 'inventory' ? 'bg-orange-800 font-bold' : 'hover:bg-orange-500'}`}>Inventory</button>
              <button onClick={() => setAdminView('staff')} className={`px-4 py-2 ${adminView === 'staff' ? 'bg-orange-800 font-bold' : 'hover:bg-orange-500'}`}>Staff</button>
              <button onClick={() => setAdminView('reports')} className={`px-4 py-2 ${adminView === 'reports' ? 'bg-orange-800 font-bold' : 'hover:bg-orange-500'}`}>Reports</button>
            </div>
          )}
          <div className="text-right">
            <p className="font-bold">{currentUser.name}</p>
            <p className="text-xs uppercase text-orange-200">{currentUser.role}</p>
          </div>
          <button onClick={handleLogout} className="bg-white text-orange-600 px-4 py-2 rounded font-bold hover:bg-gray-100">Logout</button>
        </div>
      </header>

      <div className="p-4 max-w-7xl mx-auto print:hidden">
        
        {/* --- SALES DESK VIEW --- */}
        {adminView === 'pos' && (
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-2 w-full md:w-2/3">
              <h2 className="text-xl font-bold mb-4">Products</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {inventory.map(item => (
                  <button key={item.id} onClick={() => addToCart(item)} disabled={item.stock <= 0} className={`border-2 p-4 rounded-lg shadow text-left h-32 flex flex-col justify-between ${item.stock <= 0 ? 'bg-gray-200 border-gray-300 opacity-60' : 'bg-white border-orange-200 hover:bg-orange-50'}`}>
                    <div>
                      <span className="font-semibold block">{item.name}</span>
                      <span className={`text-xs font-bold ${item.stock < 10 ? 'text-red-500' : 'text-green-600'}`}>Stock: {item.stock}</span>
                    </div>
                    <span className="text-orange-600 font-bold text-lg">KSh {item.price}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 w-full md:w-1/3 bg-white flex flex-col rounded-lg shadow border border-gray-200 h-[calc(100vh-120px)]">
              <div className="p-4 border-b bg-gray-50 flex justify-between items-center"><h2 className="text-xl font-bold">Current Order</h2><button onClick={() => setCart([])} className="text-red-500 text-sm">Clear</button></div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {cart.map(item => (
                  <div key={item.id} className="flex justify-between items-center border-b pb-2">
                    <div className="flex-1"><p className="font-semibold">{item.name}</p><p className="text-sm text-gray-500">KSh {item.price} x {item.qty}</p></div>
                    <div className="flex gap-2 items-center">
                      <button onClick={() => removeFromCart(item.id)} className="w-8 h-8 bg-gray-200 rounded-full font-bold">-</button>
                      <span className="font-bold">{item.qty}</span>
                      <button onClick={() => addToCart(item)} className="w-8 h-8 bg-orange-100 text-orange-700 rounded-full font-bold">+</button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-4 bg-gray-50 border-t rounded-b-lg">
                <div className="flex justify-between font-bold text-xl mb-4"><span>Total:</span><span>KSh {cartTotal.toLocaleString()}</span></div>
                <input type="number" value={amountPaid} onChange={(e) => setAmountPaid(e.target.value)} className="w-full p-3 border rounded mb-4" placeholder="Amount Paid (KSh)" />
                {amountPaid && <div className={`flex justify-between font-bold mb-4 ${changeDue < 0 ? 'text-red-500' : 'text-green-600'}`}><span>Change:</span><span>KSh {changeDue >= 0 ? changeDue.toLocaleString() : 'Insufficient'}</span></div>}
                <button onClick={handleCompleteSale} disabled={cart.length === 0 || !amountPaid || changeDue < 0} className="w-full bg-orange-600 disabled:bg-gray-400 text-white py-4 rounded font-bold hover:bg-orange-700">Complete Sale & Print</button>
              </div>
            </div>
          </div>
        )}

        {/* --- ADMIN: INVENTORY VIEW --- */}
        {adminView === 'inventory' && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-2xl font-bold mb-4">Inventory Management</h2>
            <form onSubmit={handleAddProduct} className="flex gap-4 mb-8 bg-gray-50 p-4 rounded border">
              <input type="text" placeholder="New Product Name" required className="flex-1 p-2 border rounded" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
              <input type="number" placeholder="Price (KSh)" required className="w-32 p-2 border rounded" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} />
              <input type="number" placeholder="Initial Stock" required className="w-32 p-2 border rounded" value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: e.target.value})} />
              <button type="submit" className="bg-orange-600 text-white px-6 rounded font-bold hover:bg-orange-700">Add New Product</button>
            </form>
            <table className="w-full text-left">
              <thead><tr className="bg-gray-100"><th className="p-3">Product Name</th><th className="p-3">Current Price</th><th className="p-3">Current Stock</th><th className="p-3">Quick Actions</th></tr></thead>
              <tbody>
                {inventory.map(item => (
                  <tr key={item.id} className="border-b">
                    <td className="p-3 font-semibold">{item.name}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <span>KSh {item.price}</span>
                        <button onClick={() => {
                          const newP = prompt(`Enter new price for ${item.name} (Current: KSh ${item.price}):`);
                          handleUpdatePrice(item.id, newP);
                        }} className="text-xs bg-gray-200 px-2 py-1 rounded hover:bg-gray-300">Edit Price</button>
                      </div>
                    </td>
                    <td className={`p-3 font-bold ${item.stock < 10 ? 'text-red-500' : 'text-gray-800'}`}>
                      {item.stock} {item.stock < 10 && <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded ml-2">Depleting</span>}
                    </td>
                    <td className="p-3">
                       <button onClick={() => {
                          const amt = prompt(`How many units of ${item.name} are you adding to stock?`);
                          handleUpdateStock(item.id, amt);
                        }} className="bg-orange-100 text-orange-700 text-xs font-bold px-3 py-2 rounded hover:bg-orange-200">
                          + Restock Item
                        </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* --- ADMIN: STAFF VIEW --- */}
        {adminView === 'staff' && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-2xl font-bold mb-4">Staff Accounts</h2>
            <form onSubmit={handleAddUser} className="flex gap-4 mb-8 bg-gray-50 p-4 rounded border flex-wrap">
              <input type="text" placeholder="Full Name" required className="flex-1 p-2 border rounded min-w-[200px]" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} />
              <input type="email" placeholder="Email Address" required className="flex-1 p-2 border rounded min-w-[200px]" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} />
              <input type="text" placeholder="Username" required className="w-32 p-2 border rounded" value={newUser.username} onChange={e => setNewUser({...newUser, username: e.target.value})} />
              <input type="text" placeholder="Password" required className="w-32 p-2 border rounded" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} />
              <button type="submit" className="bg-orange-600 text-white px-6 py-2 rounded font-bold hover:bg-orange-700">Create Staff</button>
            </form>
            <table className="w-full text-left">
              <thead><tr className="bg-gray-100"><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Username</th><th className="p-3">Role</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-b">
                    <td className="p-3 font-semibold">{u.name}</td>
                    <td className="p-3 text-sm text-gray-600">{u.email}</td>
                    <td className="p-3">{u.username}</td>
                    <td className="p-3 uppercase text-xs">{u.role}</td>
                    <td className="p-3"><span className={`px-2 py-1 rounded text-xs font-bold ${u.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{u.status}</span></td>
                    <td className="p-3 flex gap-2">
                      {u.role !== 'admin' && (
                        <>
                          <button onClick={() => toggleUserStatus(u.id)} className="bg-gray-200 px-3 py-1 rounded text-sm hover:bg-gray-300">{u.status === 'active' ? 'Suspend' : 'Reactivate'}</button>
                          <button onClick={() => deleteUser(u.id)} className="bg-red-100 text-red-600 px-3 py-1 rounded text-sm hover:bg-red-200">Remove</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* --- ADMIN: REPORTS VIEW --- */}
        {adminView === 'reports' && (
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Daily Sales Report</h2>
              <button onClick={manuallyTriggerDailyEmail} className="bg-orange-600 text-white px-4 py-2 rounded font-bold hover:bg-orange-700 shadow flex items-center gap-2">
                ✉️ Send Report to clausiasmark@gmail.com
              </button>
            </div>
            
            {salesReport.length === 0 ? <p className="text-gray-500">No sales recorded today.</p> : (
              <table className="w-full text-left border">
                <thead><tr className="bg-gray-100"><th className="p-3">Time</th><th className="p-3">Cashier</th><th className="p-3">Items Sold</th><th className="p-3">Total (KSh)</th></tr></thead>
                <tbody>
                  {salesReport.map(sale => (
                    <tr key={sale.id} className="border-b">
                      <td className="p-3 text-sm">{sale.time}</td>
                      <td className="p-3 font-semibold">{sale.cashier}</td>
                      <td className="p-3 text-sm">{sale.items.map(i => `${i.qty}x ${i.name}`).join(', ')}</td>
                      <td className="p-3 font-bold text-orange-600">{sale.total.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <p className="text-xs text-gray-400 mt-4">* Note: In the final deployed app, this report is automatically emailed at 11:59 PM every day.</p>
          </div>
        )}
      </div>

      {/* --- PRINTABLE THERMAL RECEIPT --- */}
      {receiptData && (
        <div className="hidden print:block w-[80mm] bg-white text-black p-4 text-sm mx-auto font-mono">
          <div className="text-center border-b border-black pb-2 mb-2">
            <h1 className="text-xl font-bold uppercase">Smart Suppliers</h1>
            <p>Tel: 0707700950</p>
            <p className="text-xs mt-1">Receipt / Tax Invoice</p>
          </div>
          
          <div className="mb-4 text-xs border-b border-black pb-2">
            <p><strong>Date/Time:</strong> {receiptData.time}</p>
            <p><strong>Served By:</strong> {receiptData.cashier}</p>
          </div>

          <table className="w-full mb-4 text-xs">
            <thead>
              <tr className="border-b border-black text-left">
                <th className="py-1">Item</th>
                <th className="text-center">Qty</th>
                <th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {receiptData.items.map((item, index) => (
                <tr key={index}>
                  <td className="py-1 pr-2">{item.name}</td>
                  <td className="text-center">{item.qty}</td>
                  <td className="text-right">{(item.price * item.qty).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t border-black pt-2 mb-4">
            <div className="flex justify-between font-bold text-base"><span>TOTAL:</span><span>KSh {receiptData.total.toLocaleString()}</span></div>
            <div className="flex justify-between mt-1"><span>Amount Paid:</span><span>KSh {parseFloat(receiptData.paid).toLocaleString()}</span></div>
            <div className="flex justify-between font-bold mt-1"><span>CHANGE:</span><span>KSh {receiptData.change > 0 ? receiptData.change.toLocaleString() : '0'}</span></div>
          </div>

          <div className="text-center text-xs mt-6">
            <p>Thank you for shopping with us!</p>
            <p>Goods once sold are not returnable.</p>
            <div className="mt-4 pt-2 border-t border-black text-[10px]">
              <p>Built by CA Creative solution</p>
              <p>0790774517</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}