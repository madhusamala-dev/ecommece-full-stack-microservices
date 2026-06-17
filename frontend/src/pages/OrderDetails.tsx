import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { orderApi } from '../api/orders';
import { ArrowLeft, Package } from 'lucide-react';

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  PROCESSING: 'bg-indigo-100 text-indigo-800',
  SHIPPED: 'bg-purple-100 text-purple-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

const paymentStatusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  COMPLETED: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-blue-100 text-blue-800',
};

export default function OrderDetails() {
  const { id } = useParams<{ id: string }>();

  const { data: orderData, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => orderApi.getOrder(Number(id)),
    enabled: !!id,
  });

  const order = orderData?.data?.data;

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 animate-pulse">
        <div className="space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="h-40 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Order not found</h2>
        <Link to="/orders" className="btn-primary">View Orders</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/orders" className="inline-flex items-center gap-2 text-gray-600 hover:text-primary-600 mb-6">
        <ArrowLeft className="w-5 h-5" /> Back to Orders
      </Link>

      <div className="space-y-6">
        {/* Order Header */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold">Order #{order.orderNumber}</h1>
            <div className="flex gap-2">
              <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                statusColors[order.orderStatus] || 'bg-gray-100 text-gray-800'
              }`}>
                {order.orderStatus}
              </span>
              <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                paymentStatusColors[order.paymentStatus] || 'bg-gray-100 text-gray-800'
              }`}>
                {order.paymentStatus}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Order Date</p>
              <p className="font-medium">
                {new Date(order.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric', month: 'long', day: 'numeric'
                })}
              </p>
            </div>
            <div>
              <p className="text-gray-500">Total Amount</p>
              <p className="font-medium text-lg text-primary-600">${order.totalAmount.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-gray-500">Payment</p>
              <p className="font-medium">{order.paymentStatus}</p>
            </div>
            <div>
              <p className="text-gray-500">Items</p>
              <p className="font-medium">{order.orderItems.length} items</p>
            </div>
          </div>
        </div>

        {/* Order Items */}
        <div className="card">
          <h3 className="font-semibold text-lg mb-4">Order Items</h3>
          <div className="divide-y">
            {order.orderItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between py-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                    <Package className="w-6 h-6 text-gray-400" />
                  </div>
                  <div>
                    <p className="font-medium">{item.productName}</p>
                    <p className="text-sm text-gray-500">Qty: {item.quantity} × ${item.price.toFixed(2)}</p>
                  </div>
                </div>
                <p className="font-semibold">${item.subtotal.toFixed(2)}</p>
              </div>
            ))}
          </div>
          <div className="border-t pt-4 flex justify-between text-lg font-bold">
            <span>Total</span>
            <span className="text-primary-600">${order.totalAmount.toFixed(2)}</span>
          </div>
        </div>

        {/* Shipping Details */}
        {order.shippingAddress && (
          <div className="card">
            <h3 className="font-semibold text-lg mb-2">Shipping Address</h3>
            <p className="text-gray-600">{order.shippingAddress}</p>
          </div>
        )}
      </div>
    </div>
  );
}
