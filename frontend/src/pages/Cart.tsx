import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { cartApi } from '../api/orders';
import { setCart } from '../store/cartSlice';
import { Trash2, Minus, Plus, ShoppingBag, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Cart() {
  const { items, totalAmount, totalItems } = useSelector((state: RootState) => state.cart);
  const dispatch = useDispatch();

  const handleUpdateQuantity = async (productId: string, quantity: number) => {
    if (quantity < 1) {
      handleRemoveItem(productId);
      return;
    }
    try {
      const response = await cartApi.updateQuantity(productId, quantity);
      if (response.data.data) dispatch(setCart(response.data.data));
    } catch (error: any) {
      toast.error('Failed to update quantity');
    }
  };

  const handleRemoveItem = async (productId: string) => {
    try {
      const response = await cartApi.removeFromCart(productId);
      if (response.data.data) dispatch(setCart(response.data.data));
      toast.success('Item removed from cart');
    } catch (error: any) {
      toast.error('Failed to remove item');
    }
  };

  const handleClearCart = async () => {
    try {
      await cartApi.clearCart();
      dispatch(setCart([]));
      toast.success('Cart cleared');
    } catch (error: any) {
      toast.error('Failed to clear cart');
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
        <p className="text-gray-600 mb-8">Looks like you haven't added anything to your cart yet</p>
        <Link to="/products" className="btn-primary inline-flex items-center gap-2">
          <ArrowLeft className="w-5 h-5" /> Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Shopping Cart ({totalItems} items)</h1>
        <button onClick={handleClearCart} className="text-red-600 hover:text-red-700 text-sm font-medium">
          Clear Cart
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.productId} className="card flex gap-4">
              <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
                {item.productImage ? (
                  <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover rounded-lg" />
                ) : (
                  <ShoppingBag className="w-8 h-8 text-gray-400" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <Link to={`/products/${item.productId}`} className="font-medium text-gray-900 hover:text-primary-600">
                  {item.productName}
                </Link>
                <p className="text-primary-600 font-semibold mt-1">${item.price.toFixed(2)}</p>
                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center border border-gray-200 rounded-lg">
                    <button onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                      className="p-2 hover:bg-gray-50 transition-colors">
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-4 font-medium">{item.quantity}</span>
                    <button onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                      className="p-2 hover:bg-gray-50 transition-colors">
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <button onClick={() => handleRemoveItem(item.productId)}
                    className="text-red-500 hover:text-red-600 p-1">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-900">${item.subtotal.toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="card space-y-4">
            <h3 className="font-semibold text-lg">Order Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>${totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className="text-green-600">Free</span>
              </div>
              <hr />
              <div className="flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span>${totalAmount.toFixed(2)}</span>
              </div>
            </div>
            <Link to="/checkout" className="btn-primary w-full text-center block">
              Proceed to Checkout
            </Link>
            <Link to="/products" className="btn-secondary w-full text-center block text-sm">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
