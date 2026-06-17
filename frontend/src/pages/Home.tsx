import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { productApi } from '../api/products';
import { RootState } from '../store';
import ProductCard from '../components/ProductCard';
import { ArrowRight, ShoppingBag, Truck, Shield, Headphones } from 'lucide-react';

const categories = [
  { name: 'Mobiles', image: '📱', color: 'bg-blue-100' },
  { name: 'Laptops', image: '💻', color: 'bg-green-100' },
  { name: 'Headphones', image: '🎧', color: 'bg-purple-100' },
  { name: 'Watches', image: '⌚', color: 'bg-yellow-100' },
  { name: 'Cameras', image: '📷', color: 'bg-red-100' },
  { name: 'Accessories', image: '🎮', color: 'bg-indigo-100' },
];

const features = [
  { icon: Truck, title: 'Free Shipping', description: 'On orders over $50' },
  { icon: Shield, title: 'Secure Payment', description: '100% secure transactions' },
  { icon: Headphones, title: '24/7 Support', description: 'Dedicated customer support' },
  { icon: ShoppingBag, title: 'Easy Returns', description: '30-day return policy' },
];

export default function Home() {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  const { data: productsData } = useQuery({
    queryKey: ['products', 'latest'],
    queryFn: () => productApi.getAll(0, 8, 'createdAt', 'desc'),
  });

  const products = productsData?.data?.data?.content || [];

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl font-bold mb-6 leading-tight">
                Discover the Latest<br />
                <span className="text-primary-200">Tech Products</span>
              </h1>
              <p className="text-lg text-primary-100 mb-8">
                Shop the best deals on electronics, fashion, accessories, and more.
                Premium quality at unbeatable prices.
              </p>
              <div className="flex gap-4">
                <Link to="/products" className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-primary-50 transition-colors inline-flex items-center gap-2">
                  Shop Now <ArrowRight className="w-5 h-5" />
                </Link>
                {!isAuthenticated && (
                  <Link to="/signup" className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors">
                    Get Started
                  </Link>
                )}
              </div>
            </div>
            <div className="hidden md:block">
              <div className="relative">
                <div className="w-80 h-80 bg-primary-500 rounded-full absolute -top-10 -right-10 opacity-50 blur-3xl"></div>
                <div className="relative bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
                  <ShoppingBag className="w-24 h-24 text-primary-200 mx-auto mb-4" />
                  <p className="text-center text-2xl font-bold">Welcome to<br />E-Commerce</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {features.map((feature) => (
              <div key={feature.title} className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-100 rounded-lg mb-3">
                  <feature.icon className="w-6 h-6 text-primary-600" />
                </div>
                <h3 className="font-semibold text-gray-900">{feature.title}</h3>
                <p className="text-sm text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="section-title">Shop by Category</h2>
            <Link to="/products" className="text-primary-600 hover:text-primary-700 font-medium text-sm flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link key={cat.name} to={`/products?category=${cat.name}`}
                className={`${cat.color} rounded-xl p-6 text-center hover:shadow-md transition-shadow group`}>
                <span className="text-3xl block mb-2">{cat.image}</span>
                <span className="text-sm font-medium text-gray-700 group-hover:text-primary-600 transition-colors">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {products.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="section-title">Latest Products</h2>
              <Link to="/products" className="text-primary-600 hover:text-primary-700 font-medium text-sm flex items-center gap-1">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Stay Updated</h2>
          <p className="text-primary-100 mb-8">Subscribe to get the latest deals and offers</p>
          <div className="flex max-w-md mx-auto gap-3">
            <input type="email" placeholder="Enter your email" className="input-field flex-1" />
            <button className="bg-white text-primary-600 px-6 py-2.5 rounded-lg font-medium hover:bg-primary-50 transition-colors">
              Subscribe
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
