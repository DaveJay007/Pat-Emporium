import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Cake, Sparkles, UtensilsCrossed, Tv } from 'lucide-react'
import { Product, Category } from '../types'
import ProductCard from '../components/ProductCard'

interface CategoryPageProps {
  products: Product[]
  loading: boolean
  selectedCategory: Category | null
  onProductClick: (product: Product) => void
}

const TABS: { id: Category; label: string; icon: typeof Cake }[] = [
  { id: 'cakes', label: 'Cakes', icon: Cake },
  { id: 'cosmetics', label: 'Cosmetics', icon: Sparkles },
  { id: 'foods', label: 'Foods', icon: UtensilsCrossed },
  { id: 'electronics', label: 'Electronics', icon: Tv },
]

export default function CategoryPage({ products, loading, selectedCategory, onProductClick }: CategoryPageProps) {
  const [activeTab, setActiveTab] = useState<Category>(selectedCategory || 'cakes')

  const filtered = products.filter(p => p.category === activeTab)

  return (
    <div className="pb-4">
      <div className="px-4 pt-3 pb-2">
        <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">Categories</h2>
        <p className="text-sm text-neutral-400 mt-0.5 dark:text-neutral-500">Browse by category</p>
      </div>

      {/* Tab bar */}
      <div className="flex gap-2 px-4 mb-4">
        {TABS.map(tab => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary-500 text-white shadow-md'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Results */}
      <div className="px-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-2 gap-3"
          >
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-white dark:bg-neutral-800 rounded-2xl overflow-hidden border border-neutral-100 dark:border-neutral-700">
                  <div className="aspect-square shimmer-bg" />
                  <div className="p-3 space-y-2">
                    <div className="h-3 w-full shimmer-bg rounded" />
                    <div className="h-5 w-1/3 shimmer-bg rounded" />
                  </div>
                </div>
              ))
            ) : (
              filtered.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} onClick={onProductClick} />
              ))
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
