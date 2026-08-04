import { motion, AnimatePresence } from 'framer-motion'
import { X, Star, Plus, Minus, Check, ShoppingBag } from 'lucide-react'
import { useState } from 'react'
import { Product, formatPrice } from '../types'
import { useCart } from '../context/CartContext'

interface ProductDetailModalProps {
  product: Product | null
  onClose: () => void
}

export default function ProductDetailModal({ product, onClose }: ProductDetailModalProps) {
  const { addToCart } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  const handleAddToCart = () => {
    if (!product) return
    for (let i = 0; i < quantity; i++) {
      addToCart(product)
    }
    setAdded(true)
    setTimeout(() => {
      setAdded(false)
      onClose()
    }, 1200)
  }

  const discount = product ? Math.round((1 - product.price / product.original_price) * 100) : 0

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] bg-black/50 flex items-end justify-center"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            onClick={e => e.stopPropagation()}
            className="w-full max-w-[480px] bg-white dark:bg-neutral-800 rounded-t-3xl max-h-[90%] overflow-y-auto no-scrollbar"
          >
            {/* Close button */}
            <div className="sticky top-0 z-10 flex justify-end p-3 bg-gradient-to-b from-white/80 dark:from-neutral-800/80 to-transparent">
              <button
                onClick={onClose}
                className="w-9 h-9 flex items-center justify-center bg-white dark:bg-neutral-700 rounded-full shadow-md"
              >
                <X className="w-5 h-5 text-neutral-600 dark:text-neutral-300" />
              </button>
            </div>

            {/* Product image */}
            <div className="relative -mt-12 px-4">
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-neutral-100 dark:bg-neutral-700">
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                {discount > 0 && (
                  <div className="absolute top-3 left-3 bg-primary-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md">
                    -{discount}% OFF
                  </div>
                )}
              </div>
            </div>

            {/* Product info */}
            <div className="px-4 pt-4 pb-6">
              <div className="flex items-center gap-1.5 mb-2">
                <div className="flex items-center gap-0.5">
                  <Star className="w-4 h-4 fill-primary-400 text-primary-400" />
                  <span className="text-sm font-semibold text-neutral-700 dark:text-neutral-200">{product.rating.toFixed(1)}</span>
                </div>
                <span className="text-sm text-neutral-400">({product.reviews} reviews)</span>
                {product.trending && (
                  <span className="ml-auto text-xs font-bold text-primary-500 bg-primary-50 dark:bg-primary-900/20 px-2.5 py-1 rounded-full">
                    Trending
                  </span>
                )}
              </div>

              <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-100 font-display leading-tight">
                {product.name}
              </h2>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-2 leading-relaxed">
                {product.description}
              </p>

              {/* Price */}
              <div className="flex items-baseline gap-2.5 mt-4">
                <span className="text-2xl font-bold text-primary-500">{formatPrice(product.price)}</span>
                {discount > 0 && (
                  <span className="text-base text-neutral-400 line-through">
                    {formatPrice(product.original_price)}
                  </span>
                )}
              </div>

              {/* Quantity selector */}
              <div className="mt-5">
                <label className="text-sm font-medium text-neutral-600 dark:text-neutral-400 mb-2 block">Quantity</label>
                <div className="flex items-center gap-3 bg-neutral-100 dark:bg-neutral-700 rounded-xl w-fit p-1">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="w-9 h-9 flex items-center justify-center rounded-lg bg-white dark:bg-neutral-600 shadow-sm"
                  >
                    <Minus className="w-4 h-4 text-neutral-600 dark:text-neutral-300" />
                  </button>
                  <span className="text-base font-semibold text-neutral-700 dark:text-neutral-200 w-8 text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => q + 1)}
                    className="w-9 h-9 flex items-center justify-center rounded-lg bg-white dark:bg-neutral-600 shadow-sm"
                  >
                    <Plus className="w-4 h-4 text-neutral-600 dark:text-neutral-300" />
                  </button>
                </div>
              </div>

              {/* Total */}
              <div className="flex justify-between items-center mt-5 pt-4 border-t border-neutral-100 dark:border-neutral-700">
                <span className="text-sm text-neutral-500 dark:text-neutral-400">Total</span>
                <span className="text-lg font-bold text-neutral-800 dark:text-neutral-100">{formatPrice(product.price * quantity)}</span>
              </div>

              {/* Add to cart button */}
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleAddToCart}
                className={`w-full mt-4 py-3.5 rounded-2xl flex items-center justify-center gap-2 font-semibold transition-colors ${
                  added ? 'bg-green-500 text-white' : 'bg-primary-500 text-white hover:bg-primary-600'
                }`}
              >
                {added ? (
                  <>
                    <Check className="w-5 h-5" /> Added to Cart!
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-5 h-5" /> Add to Cart — {formatPrice(product.price * quantity)}
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
