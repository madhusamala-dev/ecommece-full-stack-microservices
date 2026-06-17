import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { clearCart } from '../store/cartSlice';
import { orderApi } from '../api/orders';
import { paymentApi } from '../api/payments';
import { ShoppingBag, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Checkout() {
  const { items, totalAmount } = useSelector((state: RootState) => state.cart);
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [shippingAddress, setShippingAddress] = useState('');

  const handlePlaceOrder = async () => {
    if (!shippingAddress.trim()) {
      toast.error('Please enter shipping address');
      return;
    }

    setLoading(true);
    try {
      // Create order
      const orderItems = items.map(item => ({
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        price: item.price,
        subtotal: item.subtotal,
      }));

      const orderResponse = await orderApi.createOrder(orderItems, shippingAddress, shippingAddress);
      const order = orderResponse.data.data;

      if (!order) {
        throw new Error('Failed to create order');
      }

      // Initiate payment
      const paymentResponse = await paymentApi.initiatePayment(order.id, order.totalAmount);
      const payment = paymentResponse.data.data;

      // Simulate payment (in production, redirect to Razorpay)
      if (payment) {
        // Simulate payment verification
        const verifyResponse = await paymentApi.verifyPayment(
          payment.id,
          'TXN' + Date.now(),
          'rzp_pay_' + Date.now(),
          payment.razorpayOrderId || 'rzp_order_' + Date.now(),
          'signature_' + Date.now()
        );

        if (verifyResponse.data.success) {
          dispatch(clearCart());
          toast.success('Order placed successfully!');
          navigate(`/orders/${order.id}`);
        }
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-8">Checkout</h1>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Shipping Details */}
        <div className="card">
          <h3 className="font-semibold text-lg mb-4">Shipping Details</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input type="text" value={`${user?.firstName} ${user?.lastName}`} disabled className="input-field bg-gray-50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" value={user?.email || ''} disabled className="input-field bg-gray-50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Shipping Address</label>
              <textarea
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                rows={3}
                placeholder="Enter your full shipping address"
                className="input-field"
              />
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div>
          <div className="card space-y-4">
            <h3 className="font-semibold text-lg">Order Summary</h3>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.productId} className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    {item.productName} × {item.quantity}
                  </span>
                  <span className="font-medium">${item.subtotal.toFixed(2)}</span>
                </div>
              ))}
            </div>
            <hr />
            <div className="flex justify-between font-semibold text-lg">
              <span>Total</span>
              <span>${totalAmount.toFixed(2)}</span>
            </div>
            <button
              onClick={handlePlaceOrder}
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              <CreditCard className="w-5 h-5" />
              {loading ? 'Processing...' : `Pay $${totalAmount.toFixed(2)}`}
            </button>
            <p className="text-xs text-gray-500 text-center">
              This is a demo payment. No real charges will be made.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
