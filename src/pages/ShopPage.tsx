import { motion } from 'framer-motion'
import { Search, Bell, ChevronRight, Cake, Sparkles, UtensilsCrossed, Tv, Flame } from 'lucide-react'
import { Product, Category } from '../types'
import ProductCard from '../components/ProductCard'

interface ShopPageProps {
  products: Product[]
  loading: boolean
  onCategorySelect: (cat: Category) => void
  onProductClick: (product: Product) => void
}

const CATEGORY_CIRCLES: { id: Category; label: string; icon: typeof Cake; color: string }[] = [
  { id: 'cakes', label: 'Cakes', icon: Cake, color: 'bg-pink-50 text-pink-500' },
  { id: 'cosmetics', label: 'Cosmetics', icon: Sparkles, color: 'bg-rose-50 text-rose-500' },
  { id: 'foods', label: 'Foods', icon: UtensilsCrossed, color: 'bg-amber-50 text-amber-500' },
  { id: 'electronics', label: 'Electronics', icon: Tv, color: 'bg-blue-50 text-blue-500' },
]

export default function ShopPage({ products, loading, onCategorySelect, onProductClick }: ShopPageProps) {
  return (
    <div className="pb-4">
      {/* Search bar */}
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="flex-1 flex items-center gap-2 bg-neutral-100 dark:bg-neutral-800 rounded-full px-4 py-2.5">
          <Search className="w-4 h-4 text-neutral-400" />
          <input
            type="text"
            placeholder="Search cakes, cosmetics..."
            className="flex-1 bg-transparent text-sm text-neutral-700 dark:text-neutral-200 placeholder:text-neutral-400 outline-none"
          />
        </div>
        <button className="relative w-10 h-10 flex items-center justify-center bg-neutral-100 dark:bg-neutral-800 rounded-full">
          <Bell className="w-4 h-4 text-neutral-600 dark:text-neutral-300" />
          <span className="absolute top-2 right-2.5 w-2 h-2 bg-primary-500 rounded-full" />
        </button>
      </div>

      {/* Banner */}
      <div className="px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-500 via-primary-400 to-orange-300 p-5 mb-4"
        >
          <div className="absolute -right-6 -top-6 w-28 h-28 bg-white/10 rounded-full" />
          <div className="absolute -right-12 -bottom-12 w-36 h-36 bg-white/10 rounded-full" />

          <div className="relative">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-white/90 bg-white/20 rounded-full px-2.5 py-1 mb-2">
              <Flame className="w-3 h-3" /> Mega Sale
            </span>
            <h2 className="text-3xl font-bold text-white leading-tight font-display">
              Up to 70% OFF
            </h2>
            <p className="text-sm text-white/90 mt-1">Cakes, Cosmetics & Foods</p>
            <button className="mt-3 bg-white text-primary-600 text-xs font-semibold px-4 py-2 rounded-full inline-flex items-center gap-1 hover:bg-neutral-50 transition-colors">
              Shop Now <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      </div>

      {/* Category circles */}
      <div className="px-4 mb-4">
        <div className="flex gap-4 overflow-x-auto no-scrollbar">
          {CATEGORY_CIRCLES.map(cat => {
            const Icon = cat.icon
            return (
              <button
                key={cat.id}
                onClick={() => onCategorySelect(cat.id)}
                className="flex flex-col items-center gap-1.5 shrink-0"
              >
                <div className={`w-16 h-16 rounded-full ${cat.color} flex items-center justify-center hover:scale-105 transition-transform`}>
                  <Icon className="w-7 h-7" />
                </div>
                <span className="text-xs font-medium text-neutral-700 dark:text-neutral-200">{cat.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Product grid header */}
      <div className="flex items-center justify-between px-4 mb-3">
        <h3 className="text-base font-bold text-neutral-800 dark:text-neutral-100">For You</h3>
        <button className="text-xs text-primary-500 font-medium">See All</button>
      </div>

      {/* Product grid */}
      <div className="px-4">
        {loading ? (
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white dark:bg-neutral-800 rounded-2xl overflow-hidden border border-neutral-100 dark:border-neutral-700">
                <div className="aspect-square shimmer-bg" />
                <div className="p-3 space-y-2">
                  <div className="h-3 w-full shimmer-bg rounded" />
                  <div className="h-3 w-2/3 shimmer-bg rounded" />
                  <div className="h-5 w-1/3 shimmer-bg rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} onClick={onProductClick} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
