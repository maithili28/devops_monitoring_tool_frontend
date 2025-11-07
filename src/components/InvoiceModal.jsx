import React from 'react';
import Decimal from '../utils/decimal';

const InvoiceModal = ({ invoice, darkMode, onClose, onEdit, onDownload }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto p-6`}>
            <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold">Invoice #{invoice.id}</h2>
                <button
                    onClick={onClose}
                    className={`px-4 py-2 rounded-lg ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}
                >
                    Close
                </button>
            </div>
            <div className="space-y-6">
                {/* Header */}
                <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <h3 className="font-semibold mb-2">From:</h3>
                            <p className="text-sm">Your Company</p>
                        </div>
                        <div>
                            <h3 className="font-semibold mb-2">To:</h3>
                            <p className="text-sm">{invoice.clientName}</p>
                            <p className="text-sm">{invoice.clientEmail}</p>
                            <p className="text-sm">{invoice.clientAddress}</p>
                        </div>
                    </div>
                </div>
                {/* Details */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <p className="text-sm text-gray-500">Invoice Date</p>
                        <p className="font-medium">{invoice.invoiceDate}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Due Date</p>
                        <p className="font-medium">{invoice.dueDate}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Status</p>
                        <p className="font-medium capitalize">{invoice.status}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Invoice ID</p>
                        <p className="font-medium">#{invoice.id}</p>
                    </div>
                </div>
                {/* Items */}
                <div>
                    <h3 className="font-semibold mb-3">Items</h3>
                    <div className="space-y-3">
                        {invoice.items.map((item, idx) => (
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
                            <span className="font-medium">${invoice.subtotal}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Tax ({invoice.taxRate}%):</span>
                            <span className="font-medium">${invoice.taxAmount}</span>
                        </div>
                        <div className="flex justify-between text-xl font-bold border-t pt-2 mt-2">
                            <span>Total:</span>
                            <span>${invoice.total}</span>
                        </div>
                    </div>
                </div>
                {/* Notes */}
                {invoice.notes && (
                    <div>
                        <h3 className="font-semibold mb-2">Notes</h3>
                        <p className="text-sm">{invoice.notes}</p>
                    </div>
                )}
                {/* Actions */}
                <div className="flex gap-3 pt-4 border-t">
                    <button
                        onClick={onDownload}
                        className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center justify-center gap-2"
                    >
                        Download PDF
                    </button>
                    <button
                        onClick={onEdit}
                        disabled={invoice.status === 'paid'}
                        className={`flex-1 px-4 py-2 rounded-lg flex items-center justify-center gap-2 ${invoice.status === 'paid' ? 'bg-gray-400 cursor-not-allowed text-white' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                    >
                        Edit Invoice
                    </button>
                </div>
            </div>
        </div>
    </div>
);

export default InvoiceModal;
