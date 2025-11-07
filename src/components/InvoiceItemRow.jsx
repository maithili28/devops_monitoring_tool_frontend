import React from 'react';
import { Trash2 } from 'lucide-react';
import Decimal from '../utils/decimal';

const InvoiceItemRow = ({
    item,
    idx,
    darkMode,
    formErrors,
    updateItem,
    removeItem,
    disableRemove
}) => (
    <div className={`grid grid-cols-12 gap-3 mb-3 p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
        <div className="col-span-12 md:col-span-5">
            <label className="block text-sm font-medium mb-1">Description *</label>
            <input
                type="text"
                value={item.description}
                onChange={e => updateItem(idx, 'description', e.target.value)}
                className={`w-full px-3 py-2 rounded-lg border ${formErrors['item_' + idx + '_description'] ? 'border-red-500' : darkMode ? 'border-gray-600 bg-gray-800' : 'border-gray-300'}`}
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
                onChange={e => updateItem(idx, 'quantity', e.target.value)}
                className={`w-full px-3 py-2 rounded-lg border ${formErrors['item_' + idx + '_quantity'] ? 'border-red-500' : darkMode ? 'border-gray-600 bg-gray-800' : 'border-gray-300'}`}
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
                onChange={e => updateItem(idx, 'rate', e.target.value)}
                className={`w-full px-3 py-2 rounded-lg border ${formErrors['item_' + idx + '_rate'] ? 'border-red-500' : darkMode ? 'border-gray-600 bg-gray-800' : 'border-gray-300'}`}
            />
            {formErrors['item_' + idx + '_rate'] && (
                <p className="text-red-500 text-xs mt-1">{formErrors['item_' + idx + '_rate']}</p>
            )}
        </div>
        <div className="col-span-2 md:col-span-1 flex items-end">
            <button
                onClick={() => removeItem(idx)}
                disabled={disableRemove}
                className={`w-full px-3 py-2 rounded-lg ${disableRemove ? 'bg-gray-400 cursor-not-allowed' : 'bg-red-600 hover:bg-red-700 text-white'}`}
            >
                <Trash2 className="w-4 h-4 mx-auto" />
            </button>
        </div>
        <div className="col-span-12 text-right text-sm font-medium">
            Item Total: ${Decimal.multiply(item.quantity || 0, item.rate || 0)}
        </div>
    </div>
);

export default InvoiceItemRow;
