import React from 'react';
import InvoiceItemRow from './InvoiceItemRow';

const InvoiceForm = ({
    formData,
    formErrors,
    darkMode,
    editingId,
    onChange,
    onItemAdd,
    onItemRemove,
    onItemUpdate,
    onSubmit,
    onCancel,
    currentCalculations
}) => (
    <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-6 mb-8`}>
        <h2 className="text-xl font-bold mb-6">{editingId ? 'Edit Invoice' : 'Create New Invoice'}</h2>
        {/* Client Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
                <label className="block text-sm font-medium mb-2">Client Name *</label>
                <input
                    type="text"
                    value={formData.clientName}
                    onChange={e => onChange({ ...formData, clientName: e.target.value })}
                    className={`w-full px-3 py-2 rounded-lg border ${formErrors.clientName ? 'border-red-500' : darkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-300'}`}
                />
                {formErrors.clientName && <p className="text-red-500 text-sm mt-1">{formErrors.clientName}</p>}
            </div>
            <div>
                <label className="block text-sm font-medium mb-2">Client Email *</label>
                <input
                    type="email"
                    value={formData.clientEmail}
                    onChange={e => onChange({ ...formData, clientEmail: e.target.value })}
                    className={`w-full px-3 py-2 rounded-lg border ${formErrors.clientEmail ? 'border-red-500' : darkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-300'}`}
                />
                {formErrors.clientEmail && <p className="text-red-500 text-sm mt-1">{formErrors.clientEmail}</p>}
            </div>
            <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Client Address *</label>
                <textarea
                    value={formData.clientAddress}
                    onChange={e => onChange({ ...formData, clientAddress: e.target.value })}
                    rows="2"
                    className={`w-full px-3 py-2 rounded-lg border ${formErrors.clientAddress ? 'border-red-500' : darkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-300'}`}
                />
                {formErrors.clientAddress && <p className="text-red-500 text-sm mt-1">{formErrors.clientAddress}</p>}
            </div>
            <div>
                <label className="block text-sm font-medium mb-2">Invoice Date</label>
                <input
                    type="date"
                    value={formData.invoiceDate}
                    onChange={e => onChange({ ...formData, invoiceDate: e.target.value })}
                    className={`w-full px-3 py-2 rounded-lg border ${darkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-300'}`}
                />
            </div>
            <div>
                <label className="block text-sm font-medium mb-2">Due Date *</label>
                <input
                    type="date"
                    value={formData.dueDate}
                    onChange={e => onChange({ ...formData, dueDate: e.target.value })}
                    className={`w-full px-3 py-2 rounded-lg border ${formErrors.dueDate ? 'border-red-500' : darkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-300'}`}
                />
                {formErrors.dueDate && <p className="text-red-500 text-sm mt-1">{formErrors.dueDate}</p>}
            </div>
        </div>
        {/* Line Items */}
        <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Line Items</h3>
                <button
                    onClick={onItemAdd}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                    Add Item
                </button>
            </div>
            {formData.items.map((item, idx) => (
                <InvoiceItemRow
                    key={idx}
                    item={item}
                    idx={idx}
                    darkMode={darkMode}
                    formErrors={formErrors}
                    updateItem={onItemUpdate}
                    removeItem={onItemRemove}
                    disableRemove={formData.items.length === 1}
                />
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
                        onChange={e => onChange({ ...formData, taxRate: e.target.value })}
                        className={`w-full px-3 py-2 rounded-lg border ${formErrors.taxRate ? 'border-red-500' : darkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-300'}`}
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
                    onChange={e => onChange({ ...formData, notes: e.target.value })}
                    rows="3"
                    className={`w-full px-3 py-2 rounded-lg border ${darkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-300'}`}
                    placeholder="Additional notes or payment terms..."
                />
            </div>
        </div>
        {/* Form Actions */}
        <div className="flex flex-wrap gap-3">
            <button
                onClick={() => onSubmit('draft')}
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
                Save as Draft
            </button>
            <button
                onClick={() => onSubmit('pending')}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
                {editingId ? 'Update & Send' : 'Create & Send'}
            </button>
            <button
                onClick={onCancel}
                className={`px-6 py-2 rounded-lg ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}
            >
                Cancel
            </button>
        </div>
    </div>
);

export default InvoiceForm;
