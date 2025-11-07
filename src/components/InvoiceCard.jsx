import React from 'react';
import { Eye, Edit2, Download, Trash2 } from 'lucide-react';

const InvoiceCard = ({ invoice, darkMode, onView, onEdit, onSend, onMarkPaid, onDelete, onDownload }) => (
    <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-sm p-6`}>
        <div className="flex flex-col md:flex-row justify-between gap-4">
            <div className="flex-1">
                <div className="flex items-start justify-between mb-2">
                    <div>
                        <h3 className="text-lg font-bold">Invoice #{invoice.id}</h3>
                        <p className="text-sm text-gray-500">{invoice.clientName}</p>
                        <p className="text-sm text-gray-500">{invoice.clientEmail}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${invoice.status === 'paid' ? 'bg-green-100 text-green-800' : invoice.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>{invoice.status.toUpperCase()}</span>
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
                <button onClick={onView} className={`px-4 py-2 rounded-lg flex items-center gap-2 ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}><Eye className="w-4 h-4" /> View</button>
                <button onClick={onEdit} disabled={invoice.status === 'paid'} className={`px-4 py-2 rounded-lg flex items-center gap-2 ${invoice.status === 'paid' ? 'bg-gray-400 cursor-not-allowed' : darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}><Edit2 className="w-4 h-4" /> Edit</button>
                {invoice.status === 'draft' && <button onClick={onSend} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Send Invoice</button>}
                {invoice.status === 'pending' && <button onClick={onMarkPaid} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Mark Paid</button>}
                <button onClick={onDownload} className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2"><Download className="w-4 h-4" /> PDF</button>
                <button onClick={onDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2"><Trash2 className="w-4 h-4" /> Delete</button>
            </div>
        </div>
    </div>
);

export default InvoiceCard;
