import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MapPin } from 'lucide-react'
import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { useProducts } from './hooks/useProducts'
import BottomNav, { Tab } from './components/BottomNav'
import ProductDetailModal from './components/ProductDetailModal'
import ShopPage from './pages/ShopPage'
import CategoryPage from './pages/CategoryPage'
import TrendsPage from './pages/TrendsPage'
import CartPage from './pages/CartPage'
import MePage from './pages/MePage'
import AdminPage from './pages/AdminPage'
import { Category, Product } from './types'

function AppContent() {
  const { products, loading, refetch } = useProducts()
  const [activeTab, setActiveTab] = useState<Tab>('shop')
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [showAdmin, setShowAdmin] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)

  const handleCategorySelect = (cat: Category) => {
    setSelectedCategory(cat)
    setActiveTab('category')
  }

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab)
    if (tab === 'category' && !selectedCategory) {
      setSelectedCategory('cakes')
    }
  }

  if (showAdmin) {
    return <AdminPage onBack={() => setShowAdmin(false)} products={products} onProductsChanged={refetch} />
  }

  return (
    <div className="relative w-full h-screen bg-neutral-50 dark:bg-neutral-950 overflow-hidden">
      {/* Mobile container */}
      <div className="mx-auto max-w-[480px] h-full bg-white dark:bg-neutral-900 relative flex flex-col overflow-hidden shadow-2xl">
        {/* Top header with centered logo */}
        <header className="flex flex-col items-center px-4 py-2.5 bg-white dark:bg-neutral-900 border-b border-neutral-50 dark:border-neutral-800 z-10">
          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-primary-200 dark:border-neutral-700 shadow-md">
            <img
              src="/ChatGPT_Image_Aug_3,_2026,_01_37_00_PM.png"
              alt="Pat Emporium Logo"
              className="w-full h-full object-cover"
            />
          </div>
          <h1 className="text-sm font-bold text-neutral-800 dark:text-neutral-100 leading-tight font-display mt-1.5">Pat Emporium</h1>
          <div className="flex items-center gap-1 mt-0.5">
            <MapPin className="w-3 h-3 text-primary-500" />
            <span className="text-[10px] text-neutral-400 dark:text-neutral-500">Deliver to your location</span>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'shop' && (
                <ShopPage
                  products={products}
                  loading={loading}
                  onCategorySelect={handleCategorySelect}
                  onProductClick={setSelectedProduct}
                />
              )}
              {activeTab === 'category' && (
                <CategoryPage
                  products={products}
                  loading={loading}
                  selectedCategory={selectedCategory}
                  onProductClick={setSelectedProduct}
                />
              )}
              {activeTab === 'trends' && (
                <TrendsPage products={products} loading={loading} onProductClick={setSelectedProduct} />
              )}
              {activeTab === 'cart' && <CartPage />}
              {activeTab === 'me' && <MePage onAdminClick={() => setShowAdmin(true)} />}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom navigation */}
        <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />

        {/* Product detail modal */}
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <AppContent />
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
