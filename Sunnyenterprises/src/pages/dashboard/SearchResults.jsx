import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import productApi from '../../api/productApi';

const IMAGE_BASE = 'http://localhost:8080/uploads/products/';

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    productApi
      .search(query.trim())
      .then((res) => setResults(Array.isArray(res.data) ? res.data : []))
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, [query]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Search Results</h1>
        <p className="text-gray-500 dark:text-white/60 text-sm mt-1">
          {loading
            ? 'Searching...'
            : results.length === 0
              ? `No results found for "${query}"`
              : `Found ${results.length} result${results.length !== 1 ? 's' : ''} for "${query}"`}
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <svg className="w-8 h-8 animate-spin text-blue-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
      ) : results.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {results.map((product) => (
            <div
              key={product.id}
              className="bg-white dark:bg-white/[0.06] dark:backdrop-blur-md dark:border dark:border-white/10 rounded-xl shadow-sm overflow-hidden hover:shadow-md transition"
            >
              <div className="h-40 bg-gray-100 dark:bg-gray-800 flex items-center justify-center p-4">
                {product.imageUrl ? (
                  <img
                    src={`${IMAGE_BASE}${product.imageUrl}`}
                    alt={product.modelName}
                    className="h-full object-contain"
                  />
                ) : (
                  <svg className="w-12 h-12 text-gray-300 dark:text-white/20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                )}
              </div>
              <div className="p-4 space-y-2">
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                  {product.modelName}
                </h3>
                <p className="text-xs text-gray-500 dark:text-white/60">
                  {product.companyName || `Company #${product.companyId}`}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-gray-400 dark:text-white/40">
                    {product.hp ? `${product.hp} HP` : ''}
                  </span>
                  <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                    {product.price != null
                      ? `$${Number(product.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                      : ''}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : query.trim() ? (
        <div className="text-center py-20 text-gray-400 dark:text-white/40">
          <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="7" strokeWidth={2} />
            <path strokeLinecap="round" strokeWidth={2} d="M21 21l-4.35-4.35" />
          </svg>
          <p className="text-lg">No products match your search.</p>
          <p className="text-sm mt-1">Try a different keyword.</p>
        </div>
      ) : (
        <div className="text-center py-20 text-gray-400 dark:text-white/40">
          <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="7" strokeWidth={2} />
            <path strokeLinecap="round" strokeWidth={2} d="M21 21l-4.35-4.35" />
          </svg>
          <p className="text-lg">Type something to search products.</p>
        </div>
      )}
    </div>
  );
}
