import React from 'react';
import InvoiceCard from './InvoiceCard';

const InvoiceList = ({
    invoices,
    darkMode,
    onView,
    onEdit,
    onSend,
    onMarkPaid,
    onDelete,
    onDownload
}) => {
    if (invoices.length === 0) {
        return (
            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-sm p-12 text-center`}>
                <p className="text-gray-500">No invoices found</p>
            </div>
        );
    }
    return (
        <div className="grid grid-cols-1 gap-4">
            {invoices.map(invoice => (
                <InvoiceCard
                    key={invoice.id}
                    invoice={invoice}
                    darkMode={darkMode}
                    onView={() => onView(invoice)}
                    onEdit={() => onEdit(invoice)}
                    onSend={() => onSend(invoice.id)}
                    onMarkPaid={() => onMarkPaid(invoice.id)}
                    onDelete={() => onDelete(invoice.id)}
                    onDownload={() => onDownload(invoice)}
                />
            ))}
        </div>
    );
};

export default InvoiceList;
