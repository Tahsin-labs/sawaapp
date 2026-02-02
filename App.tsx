
import React, { useState, useMemo, useEffect } from 'react';
import { BillPreview } from './components/BillPreview';
import { BillData, BillItem } from './types';
import { generatePDF } from './services/pdfService';
import { FileText, Download, PlusCircle, Trash2, RotateCcw, Printer, Save } from 'lucide-react';

const App: React.FC = () => {
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  
  // Initialize from localStorage or defaults
  const [billData, setBillData] = useState<BillData>(() => {
    const saved = localStorage.getItem('sawa_bill_draft');
    return saved ? JSON.parse(saved) : {
      customerName: '',
      trnNumber: '',
      items: [
        { id: '1', date: new Date().toISOString().split('T')[0], refNumber: '', amount: 0 }
      ]
    };
  });

  // Auto-save to localStorage
  useEffect(() => {
    setIsAutoSaving(true);
    const timer = setTimeout(() => {
      localStorage.setItem('sawa_bill_draft', JSON.stringify(billData));
      setIsAutoSaving(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, [billData]);

  const totalAmount = useMemo(() => {
    return billData.items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  }, [billData.items]);

  const handleUpdateItem = (id: string, field: keyof BillItem, value: string | number) => {
    setBillData(prev => ({
      ...prev,
      items: prev.items.map(item => item.id === id ? { ...item, [field]: value } : item)
    }));
  };

  const handleAddItem = () => {
    const newItem: BillItem = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString().split('T')[0],
      refNumber: '',
      amount: 0
    };
    setBillData(prev => ({
      ...prev,
      items: [...prev.items, newItem]
    }));
  };

  const handleRemoveItem = (id: string) => {
    if (billData.items.length === 1) {
      handleUpdateItem(id, 'refNumber', '');
      handleUpdateItem(id, 'amount', 0);
      return;
    }
    setBillData(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== id)
    }));
  };

  const handleClearAll = () => {
    if (window.confirm('Clear all fields and start a fresh bill?')) {
      const resetData = {
        customerName: '',
        trnNumber: '',
        items: [
          { id: '1', date: new Date().toISOString().split('T')[0], refNumber: '', amount: 0 }
        ]
      };
      setBillData(resetData);
      localStorage.removeItem('sawa_bill_draft');
    }
  };

  const handleDownload = () => {
    generatePDF(billData, totalAmount);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12 print:bg-white print:pb-0">
      {/* Header - Hidden on Print */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <FileText className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 leading-tight">SAWA Billing</h1>
              <div className="flex items-center space-x-2">
                <span className={`h-1.5 w-1.5 rounded-full ${isAutoSaving ? 'bg-amber-400 animate-pulse' : 'bg-emerald-500'}`}></span>
                <span className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">
                  {isAutoSaving ? 'Saving...' : 'Draft Saved'}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleClearAll}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              title="Reset Form"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
            <button
              onClick={handlePrint}
              className="hidden md:inline-flex items-center px-4 py-2 text-slate-600 border border-slate-300 hover:bg-slate-50 font-semibold rounded-lg transition-colors"
            >
              <Printer className="w-4 h-4 mr-2" />
              Print
            </button>
            <button
              onClick={handleDownload}
              className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors shadow-md shadow-blue-200"
            >
              <Download className="w-4 h-4 mr-2" />
              Get PDF
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Form Column - Hidden on Print */}
          <section className="lg:col-span-7 space-y-6 print:hidden">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Customer Details</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Company Name</label>
                  <input
                    type="text"
                    value={billData.customerName}
                    onChange={(e) => setBillData(prev => ({ ...prev, customerName: e.target.value }))}
                    placeholder="Enter Customer Name..."
                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all font-semibold text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tax Registration Number (TRN)</label>
                  <input
                    type="text"
                    value={billData.trnNumber}
                    onChange={(e) => setBillData(prev => ({ ...prev, trnNumber: e.target.value }))}
                    placeholder="15-digit TRN..."
                    className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Invoices / Ref</h2>
                <button
                  onClick={handleAddItem}
                  className="bg-blue-600 text-white hover:bg-blue-700 px-4 py-2 rounded-lg font-bold flex items-center text-xs transition-shadow shadow-lg shadow-blue-100"
                >
                  <PlusCircle className="w-4 h-4 mr-2" />
                  ADD ROW
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="pb-3 text-[10px] font-black text-slate-400 uppercase">Date</th>
                      <th className="pb-3 px-4 text-[10px] font-black text-slate-400 uppercase">Ref No.</th>
                      <th className="pb-3 text-right text-[10px] font-black text-slate-400 uppercase">Amount (AED)</th>
                      <th className="pb-3 w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {billData.items.map((item) => (
                      <tr key={item.id} className="group">
                        <td className="py-3">
                          <input
                            type="date"
                            value={item.date}
                            onChange={(e) => handleUpdateItem(item.id, 'date', e.target.value)}
                            className="w-full text-sm border-0 focus:ring-0 p-0 bg-transparent text-slate-600"
                          />
                        </td>
                        <td className="py-3 px-4">
                          <input
                            type="text"
                            value={item.refNumber}
                            placeholder="INV-XXX"
                            onChange={(e) => handleUpdateItem(item.id, 'refNumber', e.target.value)}
                            className="w-full text-sm border-0 focus:ring-0 p-0 bg-transparent font-bold text-slate-800"
                          />
                        </td>
                        <td className="py-3 text-right">
                          <input
                            type="number"
                            value={item.amount || ''}
                            placeholder="0.00"
                            onChange={(e) => handleUpdateItem(item.id, 'amount', parseFloat(e.target.value))}
                            className="w-full text-right text-sm border-0 focus:ring-0 p-0 bg-transparent font-mono font-bold text-blue-600"
                          />
                        </td>
                        <td className="py-3 pl-4 text-right">
                          <button
                            onClick={() => handleRemoveItem(item.id)}
                            className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={2} className="pt-8 text-right font-black text-slate-900 uppercase text-xs">Total Due</td>
                      <td className="pt-8 text-right font-black text-blue-600 font-mono text-2xl">
                        {totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </section>

          {/* Preview Column - Full Width on Print */}
          <section className="lg:col-span-5 sticky top-24 h-fit print:static print:col-span-12">
            <div className="bg-white p-8 rounded-xl shadow-2xl border border-slate-200 min-h-[700px] print:shadow-none print:border-none print:p-0">
              <BillPreview billData={billData} totalAmount={totalAmount} />
            </div>
            <p className="mt-4 text-center text-[10px] text-slate-400 font-medium uppercase tracking-widest print:hidden">
              Statement Preview
            </p>
          </section>
        </div>
      </main>
    </div>
  );
};

export default App;
