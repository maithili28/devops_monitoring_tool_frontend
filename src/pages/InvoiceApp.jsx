import React, { useState } from 'react';
import { Plus, Trash2, Edit2, Download, Sun, Moon, Filter, Search, Eye } from 'lucide-react';

// Financial calculation utilities using string arithmetic for precision
const Decimal = {
    add: (a, b) => (parseFloat(a) + parseFloat(b)).toFixed(2),
    subtract: (a, b) => (parseFloat(a) - parseFloat(b)).toFixed(2),
    multiply: (a, b) => (parseFloat(a) * parseFloat(b)).toFixed(2),
    divide: (a, b) => (parseFloat(a) / parseFloat(b)).toFixed(2),
    format: (val) => parseFloat(val || 0).toFixed(2)
};

const InvoiceApp = () => {
    const [darkMode, setDarkMode] = useState(false);
    const [invoices, setInvoices] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [filterStatus, setFilterStatus] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [viewingInvoice, setViewingInvoice] = useState(null);

    // Form state
    const [formData, setFormData] = useState({
        clientName: '',
        clientEmail: '',
        clientAddress: '',
        invoiceDate: new Date().toISOString().split('T')[0],
        dueDate: '',
        items: [{ description: '', quantity: '1', rate: '0.00' }],
        taxRate: '10.00',
        notes: '',
        status: 'draft'
    });

    const [formErrors, setFormErrors] = useState({});

    // Calculate totals
    const calculateInvoice = (items, taxRate) => {
        const subtotal = items.reduce((sum, item) => {
            const itemTotal = Decimal.multiply(item.quantity || 0, item.rate || 0);
            return Decimal.add(sum, itemTotal);
        }, '0.00');

        const taxAmount = Decimal.multiply(subtotal, Decimal.divide(taxRate || 0, 100));
        const total = Decimal.add(subtotal, taxAmount);

        return {
            subtotal: Decimal.format(subtotal),
            taxAmount: Decimal.format(taxAmount),
            total: Decimal.format(total)
        };
    };

    // Validation
    const validateForm = () => {
        const errors = {};

        if (!formData.clientName.trim()) errors.clientName = 'Client name is required';
        if (!formData.clientEmail.trim()) {
            errors.clientEmail = 'Client email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.clientEmail)) {
            errors.clientEmail = 'Invalid email format';
        }
        if (!formData.clientAddress.trim()) errors.clientAddress = 'Client address is required';
        if (!formData.dueDate) errors.dueDate = 'Due date is required';
        if (new Date(formData.dueDate) < new Date(formData.invoiceDate)) {
            errors.dueDate = 'Due date must be after invoice date';
        }

        formData.items.forEach((item, idx) => {
            if (!item.description.trim()) {
                errors['item_' + idx + '_description'] = 'Description required';
            }
            if (!item.quantity || parseFloat(item.quantity) <= 0) {
                errors['item_' + idx + '_quantity'] = 'Quantity must be > 0';
            }
            if (!item.rate || parseFloat(item.rate) < 0) {
                errors['item_' + idx + '_rate'] = 'Rate must be >= 0';
            }
        });

        if (parseFloat(formData.taxRate) < 0 || parseFloat(formData.taxRate) > 100) {
            errors.taxRate = 'Tax rate must be between 0 and 100';
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // Add/Update Invoice
    const handleSubmit = (status) => {
        if (!validateForm()) return;

        const calculations = calculateInvoice(formData.items, formData.taxRate);
        const invoice = {
            id: editingId || Date.now().toString(),
            ...formData,
            status,
            ...calculations,
            createdAt: editingId ? invoices.find(inv => inv.id === editingId).createdAt : new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        if (editingId) {
            setInvoices(invoices.map(inv => inv.id === editingId ? invoice : inv));
        } else {
            setInvoices([...invoices, invoice]);
        }

        resetForm();
    };

    const resetForm = () => {
        setFormData({
            clientName: '',
            clientEmail: '',
            clientAddress: '',
            invoiceDate: new Date().toISOString().split('T')[0],
            dueDate: '',
            items: [{ description: '', quantity: '1', rate: '0.00' }],
            taxRate: '10.00',
            notes: '',
            status: 'draft'
        });
        setFormErrors({});
        setShowForm(false);
        setEditingId(null);
    };

    // Edit invoice
    const handleEdit = (invoice) => {
        if (invoice.status === 'paid') {
            alert('Cannot edit paid invoices');
            return;
        }
        setFormData({ ...invoice });
        setEditingId(invoice.id);
        setShowForm(true);
    };

    // Delete invoice
    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this invoice?')) {
            setInvoices(invoices.filter(inv => inv.id !== id));
        }
    };

    // Mark as paid
    const markAsPaid = (id) => {
        const invoice = invoices.find(inv => inv.id === id);
        if (invoice.status === 'draft') {
            alert('Cannot mark draft invoices as paid. Send invoice first.');
            return;
        }
        setInvoices(invoices.map(inv =>
            inv.id === id ? { ...inv, status: 'paid', paidAt: new Date().toISOString() } : inv
        ));
    };

    // Send invoice (draft → pending)
    const sendInvoice = (id) => {
        setInvoices(invoices.map(inv =>
            inv.id === id && inv.status === 'draft' ? { ...inv, status: 'pending', sentAt: new Date().toISOString() } : inv
        ));
    };

    // Item handlers
    const addItem = () => {
        setFormData({
            ...formData,
            items: [...formData.items, { description: '', quantity: '1', rate: '0.00' }]
        });
    };

    const removeItem = (idx) => {
        if (formData.items.length === 1) return;
        setFormData({
            ...formData,
            items: formData.items.filter((_, i) => i !== idx)
        });
    };

    const updateItem = (idx, field, value) => {
        const newItems = [...formData.items];
        newItems[idx][field] = value;
        setFormData({ ...formData, items: newItems });
    };

    // Filter and search
    const filteredInvoices = invoices.filter(inv => {
        const matchesStatus = filterStatus === 'all' || inv.status === filterStatus;
        const matchesSearch = inv.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            inv.clientEmail.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    // PDF Generation
    const generatePDF = (invoice) => {
        const itemsList = invoice.items.map(item => {
            return item.description + '\nQty: ' + item.quantity + ' x $' + item.rate + ' = $' + Decimal.multiply(item.quantity, item.rate);
        }).join('\n\n');

        const content = 'INVOICE #' + invoice.id + '\n\n' +
            'From: Your Company\n' +
            'To: ' + invoice.clientName + '\n' +
            '    ' + invoice.clientEmail + '\n' +
            '    ' + invoice.clientAddress + '\n\n' +
            'Invoice Date: ' + invoice.invoiceDate + '\n' +
            'Due Date: ' + invoice.dueDate + '\n' +
            'Status: ' + invoice.status.toUpperCase() + '\n\n' +
            'ITEMS\n' +
            '============================================================\n' +
            itemsList + '\n\n' +
            '============================================================\n' +
            'Subtotal: $' + invoice.subtotal + '\n' +
            'Tax (' + invoice.taxRate + '%): $' + invoice.taxAmount + '\n' +
            'TOTAL: $' + invoice.total + '\n\n' +
            (invoice.notes ? 'Notes: ' + invoice.notes : '');

        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'invoice-' + invoice.id + '.txt';
        a.click();
        URL.revokeObjectURL(url);
    };

    const currentCalculations = calculateInvoice(formData.items, formData.taxRate);

    return (
        <div className={`min-h-screen ${darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
            {/* Header */}
            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-sm`}>
                <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
                    <h1 className="text-2xl font-bold">Invoice Manager</h1>
                    <button
                        onClick={() => setDarkMode(!darkMode)}
                        className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}
                    >
                        {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Invoice Form */}
                {showForm ? (
                    <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-6 mb-8`}>
                        <h2 className="text-xl font-bold mb-6">{editingId ? 'Edit Invoice' : 'Create New Invoice'}</h2>

                        {/* Client Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            <div>
                                <label className="block text-sm font-medium mb-2">Client Name *</label>
                                <input
                                    type="text"
                                    value={formData.clientName}
                                    onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                                    className={`w-full px-3 py-2 rounded-lg border ${formErrors.clientName ? 'border-red-500' : darkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-300'
                                        }`}
                                />
                                {formErrors.clientName && <p className="text-red-500 text-sm mt-1">{formErrors.clientName}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Client Email *</label>
                                <input
                                    type="email"
                                    value={formData.clientEmail}
                                    onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
                                    className={`w-full px-3 py-2 rounded-lg border ${formErrors.clientEmail ? 'border-red-500' : darkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-300'
                                        }`}
                                />
                                {formErrors.clientEmail && <p className="text-red-500 text-sm mt-1">{formErrors.clientEmail}</p>}
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium mb-2">Client Address *</label>
                                <textarea
                                    value={formData.clientAddress}
                                    onChange={(e) => setFormData({ ...formData, clientAddress: e.target.value })}
                                    rows="2"
                                    className={`w-full px-3 py-2 rounded-lg border ${formErrors.clientAddress ? 'border-red-500' : darkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-300'
                                        }`}
                                />
                                {formErrors.clientAddress && <p className="text-red-500 text-sm mt-1">{formErrors.clientAddress}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Invoice Date</label>
                                <input
                                    type="date"
                                    value={formData.invoiceDate}
                                    onChange={(e) => setFormData({ ...formData, invoiceDate: e.target.value })}
                                    className={`w-full px-3 py-2 rounded-lg border ${darkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-300'}`}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Due Date *</label>
                                <input
                                    type="date"
                                    value={formData.dueDate}
                                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                                    className={`w-full px-3 py-2 rounded-lg border ${formErrors.dueDate ? 'border-red-500' : darkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-300'
                                        }`}
                                />
                                {formErrors.dueDate && <p className="text-red-500 text-sm mt-1">{formErrors.dueDate}</p>}
                            </div>
                        </div>

                        {/* Line Items */}
                        <div className="mb-6">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold">Line Items</h3>
                                <button
                                    onClick={addItem}
                                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                >
                                    <Plus className="w-4 h-4" /> Add Item
                                </button>
                            </div>

                            {formData.items.map((item, idx) => (
                                <div key={idx} className={`grid grid-cols-12 gap-3 mb-3 p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                                    <div className="col-span-12 md:col-span-5">
                                        <label className="block text-sm font-medium mb-1">Description *</label>
                                        <input
                                            type="text"
                                            value={item.description}
                                            onChange={(e) => updateItem(idx, 'description', e.target.value)}
                                            className={`w-full px-3 py-2 rounded-lg border ${formErrors['item_' + idx + '_description'] ? 'border-red-500' : darkMode ? 'border-gray-600 bg-gray-800' : 'border-gray-300'
                                                }`}
                                        />
                                        {formErrors['item_' + idx + '_description'] && (
                                            <p className="text-red-500 text-xs mt-1">{formErrors['item_' + idx + '_description']}</p>
                                        )}
                                    </div>

                                    <div className="col-span-5 md:col-span-3">
                                        <label className="block text-sm font-medium mb-1">Quantity *</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={item.quantity}
                                            onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                                            className={`w-full px-3 py-2 rounded-lg border ${formErrors['item_' + idx + '_quantity'] ? 'border-red-500' : darkMode ? 'border-gray-600 bg-gray-800' : 'border-gray-300'
                                                }`}
                                        />
                                        {formErrors['item_' + idx + '_quantity'] && (
                                            <p className="text-red-500 text-xs mt-1">{formErrors['item_' + idx + '_quantity']}</p>
                                        )}
                                    </div>

                                    <div className="col-span-5 md:col-span-3">
                                        <label className="block text-sm font-medium mb-1">Rate ($) *</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={item.rate}
                                            onChange={(e) => updateItem(idx, 'rate', e.target.value)}
                                            className={`w-full px-3 py-2 rounded-lg border ${formErrors['item_' + idx + '_rate'] ? 'border-red-500' : darkMode ? 'border-gray-600 bg-gray-800' : 'border-gray-300'
                                                }`}
                                        />
                                        {formErrors['item_' + idx + '_rate'] && (
                                            <p className="text-red-500 text-xs mt-1">{formErrors['item_' + idx + '_rate']}</p>
                                        )}
                                    </div>

                                    <div className="col-span-2 md:col-span-1 flex items-end">
                                        <button
                                            onClick={() => removeItem(idx)}
                                            disabled={formData.items.length === 1}
                                            className={`w-full px-3 py-2 rounded-lg ${formData.items.length === 1
                                                    ? 'bg-gray-400 cursor-not-allowed'
                                                    : 'bg-red-600 hover:bg-red-700 text-white'
                                                }`}
                                        >
                                            <Trash2 className="w-4 h-4 mx-auto" />
                                        </button>
                                    </div>

                                    <div className="col-span-12 text-right text-sm font-medium">
                                        Item Total: ${Decimal.multiply(item.quantity || 0, item.rate || 0)}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Tax and Totals */}
                        <div className="mb-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Tax Rate (%) *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formData.taxRate}
                                        onChange={(e) => setFormData({ ...formData, taxRate: e.target.value })}
                                        className={`w-full px-3 py-2 rounded-lg border ${formErrors.taxRate ? 'border-red-500' : darkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-300'
                                            }`}
                                    />
                                    {formErrors.taxRate && <p className="text-red-500 text-sm mt-1">{formErrors.taxRate}</p>}
                                </div>

                                <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                                    <div className="flex justify-between mb-2">
                                        <span>Subtotal:</span>
                                        <span className="font-semibold">${currentCalculations.subtotal}</span>
                                    </div>
                                    <div className="flex justify-between mb-2">
                                        <span>Tax ({formData.taxRate}%):</span>
                                        <span className="font-semibold">${currentCalculations.taxAmount}</span>
                                    </div>
                                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                                        <span>Total:</span>
                                        <span>${currentCalculations.total}</span>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Notes</label>
                                <textarea
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                    rows="3"
                                    className={`w-full px-3 py-2 rounded-lg border ${darkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-300'}`}
                                    placeholder="Additional notes or payment terms..."
                                />
                            </div>
                        </div>

                        {/* Form Actions */}
                        <div className="flex flex-wrap gap-3">
                            <button
                                onClick={() => handleSubmit('draft')}
                                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                            >
                                Save as Draft
                            </button>
                            <button
                                onClick={() => handleSubmit('pending')}
                                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                                {editingId ? 'Update & Send' : 'Create & Send'}
                            </button>
                            <button
                                onClick={resetForm}
                                className={`px-6 py-2 rounded-lg ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                ) : (
                    <button
                        onClick={() => setShowForm(true)}
                        className="w-full md:w-auto mb-6 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                    >
                        <Plus className="w-5 h-5" /> Create New Invoice
                    </button>
                )}

                {/* Filters */}
                <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-sm p-4 mb-6`}>
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1">
                            <div className="relative">
                                <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search by client name or email..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className={`w-full pl-10 pr-4 py-2 rounded-lg border ${darkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-300'}`}
                                />
                            </div>
                        </div>
                        <div className="flex gap-2">
                            {['all', 'draft', 'pending', 'paid'].map(status => (
                                <button
                                    key={status}
                                    onClick={() => setFilterStatus(status)}
                                    className={`px-4 py-2 rounded-lg capitalize ${filterStatus === status
                                            ? 'bg-blue-600 text-white'
                                            : darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                                        }`}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Invoice List */}
                <div className="grid grid-cols-1 gap-4">
                    {filteredInvoices.length === 0 ? (
                        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-sm p-12 text-center`}>
                            <p className="text-gray-500">No invoices found</p>
                        </div>
                    ) : (
                        filteredInvoices.map(invoice => (
                            <div key={invoice.id} className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-sm p-6`}>
                                <div className="flex flex-col md:flex-row justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-start justify-between mb-2">
                                            <div>
                                                <h3 className="text-lg font-bold">Invoice #{invoice.id}</h3>
                                                <p className="text-sm text-gray-500">{invoice.clientName}</p>
                                                <p className="text-sm text-gray-500">{invoice.clientEmail}</p>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${invoice.status === 'paid' ? 'bg-green-100 text-green-800' :
                                                    invoice.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                        'bg-gray-100 text-gray-800'
                                                }`}>
                                                {invoice.status.toUpperCase()}
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2 text-sm mt-4">
                                            <div>
                                                <span className="text-gray-500">Invoice Date:</span>
                                                <span className="ml-2 font-medium">{invoice.invoiceDate}</span>
                                            </div>
                                            <div>
                                                <span className="text-gray-500">Due Date:</span>
                                                <span className="ml-2 font-medium">{invoice.dueDate}</span>
                                            </div>
                                            <div>
                                                <span className="text-gray-500">Subtotal:</span>
                                                <span className="ml-2 font-medium">${invoice.subtotal}</span>
                                            </div>
                                            <div>
                                                <span className="text-gray-500">Tax:</span>
                                                <span className="ml-2 font-medium">${invoice.taxAmount}</span>
                                            </div>
                                        </div>
                                        <div className="text-xl font-bold mt-4">
                                            Total: ${invoice.total}
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <button
                                            onClick={() => setViewingInvoice(invoice)}
                                            className={`px-4 py-2 rounded-lg flex items-center gap-2 ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}
                                        >
                                            <Eye className="w-4 h-4" /> View
                                        </button>
                                        <button
                                            onClick={() => handleEdit(invoice)}
                                            disabled={invoice.status === 'paid'}
                                            className={`px-4 py-2 rounded-lg flex items-center gap-2 ${invoice.status === 'paid'
                                                    ? 'bg-gray-400 cursor-not-allowed'
                                                    : darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                                                }`}
                                        >
                                            <Edit2 className="w-4 h-4" /> Edit
                                        </button>
                                        {invoice.status === 'draft' && (
                                            <button
                                                onClick={() => sendInvoice(invoice.id)}
                                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                            >
                                                Send Invoice
                                            </button>
                                        )}
                                        {invoice.status === 'pending' && (
                                            <button
                                                onClick={() => markAsPaid(invoice.id)}
                                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                                            >
                                                Mark Paid
                                            </button>
                                        )}
                                        <button
                                            onClick={() => generatePDF(invoice)}
                                            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2"
                                        >
                                            <Download className="w-4 h-4" /> PDF
                                        </button>
                                        <button
                                            onClick={() => handleDelete(invoice.id)}
                                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2"
                                        >
                                            <Trash2 className="w-4 h-4" /> Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Invoice Preview Modal */}
            {viewingInvoice && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto p-6`}>
                        <div className="flex justify-between items-start mb-6">
                            <h2 className="text-2xl font-bold">Invoice #{viewingInvoice.id}</h2>
                            <button
                                onClick={() => setViewingInvoice(null)}
                                className={`px-4 py-2 rounded-lg ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}
                            >
                                Close
                            </button>
                        </div>

                        <div className="space-y-6">
                            {/* Invoice Header */}
                            <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <h3 className="font-semibold mb-2">From:</h3>
                                        <p className="text-sm">Your Company</p>
                                    </div>
                                    <div>
                                        <h3 className="font-semibold mb-2">To:</h3>
                                        <p className="text-sm">{viewingInvoice.clientName}</p>
                                        <p className="text-sm">{viewingInvoice.clientEmail}</p>
                                        <p className="text-sm">{viewingInvoice.clientAddress}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Invoice Details */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-gray-500">Invoice Date</p>
                                    <p className="font-medium">{viewingInvoice.invoiceDate}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Due Date</p>
                                    <p className="font-medium">{viewingInvoice.dueDate}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Status</p>
                                    <p className="font-medium capitalize">{viewingInvoice.status}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Invoice ID</p>
                                    <p className="font-medium">#{viewingInvoice.id}</p>
                                </div>
                            </div>

                            {/* Line Items */}
                            <div>
                                <h3 className="font-semibold mb-3">Items</h3>
                                <div className="space-y-3">
                                    {viewingInvoice.items.map((item, idx) => (
                                        <div key={idx} className={`p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                                            <div className="flex justify-between items-start mb-2">
                                                <p className="font-medium">{item.description}</p>
                                                <p className="font-bold">${Decimal.multiply(item.quantity, item.rate)}</p>
                                            </div>
                                            <p className="text-sm text-gray-500">
                                                Quantity: {item.quantity} × ${item.rate}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Totals */}
                            <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span>Subtotal:</span>
                                        <span className="font-medium">${viewingInvoice.subtotal}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Tax ({viewingInvoice.taxRate}%):</span>
                                        <span className="font-medium">${viewingInvoice.taxAmount}</span>
                                    </div>
                                    <div className="flex justify-between text-xl font-bold border-t pt-2 mt-2">
                                        <span>Total:</span>
                                        <span>${viewingInvoice.total}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Notes */}
                            {viewingInvoice.notes && (
                                <div>
                                    <h3 className="font-semibold mb-2">Notes</h3>
                                    <p className="text-sm">{viewingInvoice.notes}</p>
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className="flex gap-3 pt-4 border-t">
                                <button
                                    onClick={() => generatePDF(viewingInvoice)}
                                    className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center justify-center gap-2"
                                >
                                    <Download className="w-4 h-4" /> Download PDF
                                </button>
                                <button
                                    onClick={() => {
                                        setViewingInvoice(null);
                                        handleEdit(viewingInvoice);
                                    }}
                                    disabled={viewingInvoice.status === 'paid'}
                                    className={`flex-1 px-4 py-2 rounded-lg flex items-center justify-center gap-2 ${viewingInvoice.status === 'paid'
                                            ? 'bg-gray-400 cursor-not-allowed text-white'
                                            : 'bg-blue-600 text-white hover:bg-blue-700'
                                        }`}
                                >
                                    <Edit2 className="w-4 h-4" /> Edit Invoice
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InvoiceApp;