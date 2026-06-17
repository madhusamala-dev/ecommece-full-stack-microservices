import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { productApi } from '../api/products';
import { useDispatch } from 'react-redux';
import { setCategories, setBrands } from '../store/productSlice';
import ProductCard from '../components/ProductCard';
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight } from 'lucide-react';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useDispatch();

  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    brand: searchParams.get('brand') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
  });
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [showFilters, setShowFilters] = useState(false);

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => productApi.getCategories(),
  });

  const { data: brandsData } = useQuery({
    queryKey: ['brands', filters.category],
    queryFn: () => filters.category ? productApi.getBrandsByCategory(filters.category) : productApi.getBrands(),
    enabled: true,
  });

  const { data: productsData, isLoading } = useQuery({
    queryKey: ['products', 'search', page, filters, searchQuery],
    queryFn: () => {
      if (searchQuery) {
        return productApi.search(searchQuery, page);
      }
      if (filters.category && filters.brand) {
        return productApi.getByCategory(filters.category, page);
      }
      if (filters.category) {
        return productApi.getByCategory(filters.category, page);
      }
      if (filters.brand) {
        return productApi.getByBrand(filters.brand, page);
      }
      if (filters.minPrice || filters.maxPrice) {
        const min = parseFloat(filters.minPrice) || 0;
        const max = parseFloat(filters.maxPrice) || 999999;
        return productApi.getAll(page); // simplified - in production use price-range endpoint
      }
      return productApi.getAll(page);
    },
    queryKey: ['products', page, filters.category, filters.brand, searchQuery],
  });

  useEffect(() => {
    if (categoriesData?.data?.data) {
      dispatch(setCategories(categoriesData.data.data));
    }
  }, [categoriesData, dispatch]);

  useEffect(() => {
    if (brandsData?.data?.data) {
      dispatch(setBrands(brandsData.data.data));
    }
  }, [brandsData, dispatch]);

  const products = productsData?.data?.data?.content || [];
  const totalPages = productsData?.data?.data?.totalPages || 1;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
  };

  const clearFilters = () => {
    setFilters({ category: '', brand: '', minPrice: '', maxPrice: '' });
    setSearchQuery('');
    setSearchParams({});
    setPage(0);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Search and Filter Header */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <form onSubmit={handleSearch} className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field pl-10"
          />
        </form>
        <button onClick={() => setShowFilters(!showFilters)}
          className="btn-secondary flex items-center gap-2 whitespace-nowrap">
          <SlidersHorizontal className="w-5 h-5" /> Filters
        </button>
      </div>

      <div className="flex gap-8">
        {/* Filters Sidebar */}
        {showFilters && (
          <div className="w-64 shrink-0 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Filters</h3>
              <button onClick={clearFilters} className="text-sm text-primary-600 hover:text-primary-700">
                Clear All
              </button>
            </div>

            {/* Category Filter */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Category</h4>
              <div className="space-y-2">
                {categoriesData?.data?.data?.map((cat) => (
                  <label key={cat} className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                    <input
                      type="radio"
                      name="category"
                      checked={filters.category === cat}
                      onChange={() => setFilters({ ...filters, category: cat, brand: '' })}
                      className="text-primary-600"
                    />
                    {cat}
                  </label>
                ))}
              </div>
            </div>

            {/* Brand Filter */}
            {brandsData?.data?.data && brandsData.data.data.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Brand</h4>
                <div className="space-y-2">
                  {brandsData.data.data.map((brand) => (
                    <label key={brand} className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                      <input
                        type="radio"
                        name="brand"
                        checked={filters.brand === brand}
                        onChange={() => setFilters({ ...filters, brand })}
                        className="text-primary-600"
                      />
                      {brand}
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Price Range */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Price Range</h4>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.minPrice}
                  onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                  className="input-field text-sm"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                  className="input-field text-sm"
                />
              </div>
            </div>

            <button onClick={clearFilters} className="btn-secondary w-full text-sm">
              <X className="w-4 h-4 inline mr-1" /> Clear Filters
            </button>
          </div>
        )}

        {/* Products Grid */}
        <div className="flex-1">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white rounded-xl p-4 animate-pulse">
                  <div className="aspect-square bg-gray-200 rounded-lg mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
                  <div className="h-6 bg-gray-200 rounded w-2/3 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-500 text-lg">No products found</p>
              <button onClick={clearFilters} className="btn-primary mt-4">Clear Filters</button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <button
                    onClick={() => setPage(p => Math.max(0, p - 1))}
                    disabled={page === 0}
                    className="btn-secondary p-2 disabled:opacity-50"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => (
                    <button
                      key={i}
                      onClick={() => setPage(i)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        page === i
                          ? 'bg-primary-600 text-white'
                          : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                    disabled={page === totalPages - 1}
                    className="btn-secondary p-2 disabled:opacity-50"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
