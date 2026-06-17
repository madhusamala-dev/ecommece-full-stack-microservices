import { CreditCard } from 'lucide-react';

const dummyPayments = [
  { id: 1, ref: 'PAY-001', order: 'ORD-001', amount: '$299.99', method: 'RAZORPAY', status: 'COMPLETED', date: '2026-06-15' },
  { id: 2, ref: 'PAY-002', order: 'ORD-002', amount: '$149.50', method: 'RAZORPAY', status: 'COMPLETED', date: '2026-06-14' },
  { id: 3, ref: 'PAY-003', order: 'ORD-003', amount: '$599.99', method: 'RAZORPAY', status: 'PENDING', date: '2026-06-14' },
  { id: 4, ref: 'PAY-004', order: 'ORD-004', amount: '$89.99', method: 'RAZORPAY', status: 'REFUNDED', date: '2026-06-13' },
];

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PROCESSING: 'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-purple-100 text-purple-800',
};

export default function AdminPayments() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Payments</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="text-left text-sm text-gray-500 border-b border-gray-100 bg-gray-50">
              <th className="px-6 py-3 font-medium">Reference</th>
              <th className="px-6 py-3 font-medium">Order</th>
              <th className="px-6 py-3 font-medium">Amount</th>
              <th className="px-6 py-3 font-medium">Method</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 font-medium">Date</th>
            </tr>
          </thead>
          <tbody>
            {dummyPayments.map((payment) => (
              <tr key={payment.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-4 h-4 text-gray-400" />
                    <span className="font-medium text-gray-900">{payment.ref}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">{payment.order}</td>
                <td className="px-6 py-4 text-sm font-medium">{payment.amount}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{payment.method}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                    statusColors[payment.status] || 'bg-gray-100'
                  }`}>{payment.status}</span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{payment.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
