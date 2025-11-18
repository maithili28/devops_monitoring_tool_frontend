import React, { useState, useEffect } from 'react';
import { Plus, Sun, Moon, Search } from 'lucide-react';
import Decimal from '../utils/decimal';
import InvoiceForm from '../components/InvoiceForm';
import InvoiceList from '../components/InvoiceList';
import InvoiceModal from '../components/InvoiceModal';
import { getInvoices, createInvoice, updateInvoice, deleteInvoice, updateInvoiceStatus } from '../utils/api';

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

    // Add/Update Invoice (API)
    const handleSubmit = async (status) => {
        if (!validateForm()) return;

        const calculations = calculateInvoice(formData.items, formData.taxRate);
        const invoicePayload = {
            ...formData,
            status,
            ...calculations
        };

        try {
            if (editingId) {
                const updated = await updateInvoice(editingId, invoicePayload);
                setInvoices(invoices.map(inv => inv.id === editingId ? updated.invoice : inv));
            } else {
                const created = await createInvoice(invoicePayload);
                setInvoices([...invoices, created.invoice]);
            }
            resetForm();
        } catch (err) {
            alert(err.message || 'Failed to save invoice');
        }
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

    // Delete invoice (API)
    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this invoice?')) {
            try {
                await deleteInvoice(id);
                setInvoices(invoices.filter(inv => inv.id !== id));
            } catch (err) {
                alert(err.message || 'Failed to delete invoice');
            }
        }
    };

    // Mark as paid (API)
    const markAsPaid = async (id) => {
        const invoice = invoices.find(inv => inv.id === id);
        if (invoice.status === 'draft') {
            alert('Cannot mark draft invoices as paid. Send invoice first.');
            return;
        }
        try {
            const updated = await updateInvoiceStatus(id, 'paid');
            setInvoices(invoices.map(inv =>
                inv.id === id ? updated.invoice : inv
            ));
        } catch (err) {
            alert(err.message || 'Failed to mark as paid');
        }
    };

    // Send invoice (draft → pending) (API)
    const sendInvoice = async (id) => {
        const invoice = invoices.find(inv => inv.id === id);
        if (invoice.status !== 'draft') return;
        try {
            const updated = await updateInvoiceStatus(id, 'pending');
            setInvoices(invoices.map(inv =>
                inv.id === id ? updated.invoice : inv
            ));
        } catch (err) {
            alert(err.message || 'Failed to send invoice');
        }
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

    // Filter and search (handled by backend)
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

    useEffect(() => {
        getInvoices({ status: filterStatus, search: searchTerm })
            .then(data => setInvoices(data.invoices))
            .catch(err => alert(err.message));
    }, [filterStatus, searchTerm]);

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
                    <InvoiceForm
                        formData={formData}
                        formErrors={formErrors}
                        darkMode={darkMode}
                        editingId={editingId}
                        onChange={setFormData}
                        onItemAdd={addItem}
                        onItemRemove={removeItem}
                        onItemUpdate={updateItem}
                        onSubmit={handleSubmit}
                        onCancel={resetForm}
                        currentCalculations={currentCalculations}
                    />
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
                <InvoiceList
                    invoices={invoices}
                    darkMode={darkMode}
                    onView={setViewingInvoice}
                    onEdit={handleEdit}
                    onSend={sendInvoice}
                    onMarkPaid={markAsPaid}
                    onDelete={handleDelete}
                    onDownload={generatePDF}
                />
            </div>
            {/* Invoice Preview Modal */}
            {viewingInvoice && (
                <InvoiceModal
                    invoice={viewingInvoice}
                    darkMode={darkMode}
                    onClose={() => setViewingInvoice(null)}
                    onEdit={() => {
                        setViewingInvoice(null);
                        handleEdit(viewingInvoice);
                    }}
                    onDownload={() => generatePDF(viewingInvoice)}
                />
            )}
        </div>
    );
};

export default InvoiceApp;