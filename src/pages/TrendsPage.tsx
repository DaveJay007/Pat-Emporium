import { motion } from 'framer-motion'
import { Flame, Star } from 'lucide-react'
import { Product, formatPrice } from '../types'
import { useCart } from '../context/CartContext'

interface TrendsPageProps {
  products: Product[]
  loading: boolean
  onProductClick: (product: Product) => void
}

export default function TrendsPage({ products, loading, onProductClick }: TrendsPageProps) {
  const { addToCart } = useCart()
  const trending = products.filter(p => p.trending)

  return (
    <div className="pb-4">
      <div className="px-4 pt-3 pb-2">
        <div className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-primary-500" />
          <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">Trending Now</h2>
        </div>
        <p className="text-sm text-neutral-400 mt-0.5 dark:text-neutral-500">Hot picks everyone is loving</p>
      </div>

      {/* Featured banner */}
      {!loading && trending.length > 0 && (
        <div className="px-4 mb-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => onProductClick(trending[0])}
            className="relative rounded-2xl overflow-hidden h-40 cursor-pointer"
          >
            <img src={trending[0].image_url} alt={trending[0].name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-white bg-primary-500 px-2 py-1 rounded-full mb-1.5">
                <Flame className="w-3 h-3" /> #1 TRENDING
              </span>
              <h3 className="text-lg font-bold text-white">{trending[0].name}</h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-primary-300 font-bold">{formatPrice(trending[0].price)}</span>
                <span className="text-xs text-white/60 line-through">{formatPrice(trending[0].original_price)}</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Trending list */}
      <div className="px-4">
        <h3 className="text-sm font-bold text-neutral-700 dark:text-neutral-200 mb-3">Top Trending</h3>
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex gap-3 bg-white dark:bg-neutral-800 rounded-2xl p-3 border border-neutral-100 dark:border-neutral-700">
                <div className="w-20 h-20 rounded-xl shimmer-bg shrink-0" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-3 w-full shimmer-bg rounded" />
                  <div className="h-3 w-2/3 shimmer-bg rounded" />
                  <div className="h-5 w-1/4 shimmer-bg rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {trending.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                onClick={() => onProductClick(product)}
                className="flex gap-3 bg-white dark:bg-neutral-800 rounded-2xl p-3 border border-neutral-100 dark:border-neutral-700 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0">
                  <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                  <span className="absolute top-1 left-1 bg-primary-500 text-white text-[9px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {index + 1}
                  </span>
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-100 line-clamp-1">{product.name}</h3>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Star className="w-3 h-3 fill-primary-400 text-primary-400" />
                      <span className="text-xs text-neutral-500 dark:text-neutral-400">{product.rating.toFixed(1)}</span>
                      <span className="text-xs text-neutral-400">({product.reviews} reviews)</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="text-base font-bold text-primary-500">{formatPrice(product.price)}</span>
                      <span className="text-xs text-neutral-400 line-through">{formatPrice(product.original_price)}</span>
                    </div>
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => addToCart(product)}
                      className="bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors"
                    >
                      Add
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
