import { motion } from 'framer-motion'
import { Star, Plus, Check } from 'lucide-react'
import { useRef, useState } from 'react'
import { useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Product, formatPrice } from '../types'
import { useCart } from '../context/CartContext'

interface ProductCardProps {
  product: Product
  index: number
  onClick?: (product: Product) => void
}

export default function ProductCard({ product, index, onClick }: ProductCardProps) {
  const { addToCart } = useCart()
  const [added, setAdded] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const rotateX = useSpring(useTransform(y, [-50, 50], [12, -12]), { stiffness: 300, damping: 20 })
  const rotateY = useSpring(useTransform(x, [-50, 50], [-12, 12]), { stiffness: 300, damping: 20 })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect()
    if (!rect) return
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    x.set(e.clientX - centerX)
    y.set(e.clientY - centerY)
  }

  const handleMouseLeave = () => {
    x.set(0)
    y.set(0)
  }

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation()
    addToCart(product)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  const discount = Math.round((1 - product.price / product.original_price) * 100)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="perspective-1000"
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={() => onClick?.(product)}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        whileHover={{ scale: 1.02 }}
        className="relative bg-white dark:bg-neutral-800 rounded-2xl overflow-hidden shadow-sm border border-neutral-100 dark:border-neutral-700 cursor-pointer hover:shadow-xl transition-shadow duration-300"
      >
        {discount > 0 && (
          <div
            style={{ transform: 'translateZ(40px)' }}
            className="absolute top-2 left-2 z-10 bg-primary-500 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-md"
          >
            -{discount}%
          </div>
        )}

        <div
          style={{ transform: 'translateZ(20px)' }}
          className="relative aspect-square bg-neutral-100 dark:bg-neutral-700 overflow-hidden"
        >
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </div>

        <div style={{ transform: 'translateZ(15px)' }} className="p-3">
          <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-100 leading-tight line-clamp-2 min-h-[2.5rem]">
            {product.name}
          </h3>
          <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-0.5 line-clamp-1">{product.description}</p>

          <div className="flex items-center gap-1 mt-1.5">
            <Star className="w-3 h-3 fill-primary-400 text-primary-400" />
            <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300">{product.rating.toFixed(1)}</span>
            <span className="text-xs text-neutral-400">({product.reviews})</span>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <span className="text-lg font-bold text-primary-500">{formatPrice(product.price)}</span>
            <span className="text-xs text-neutral-400 line-through">{formatPrice(product.original_price)}</span>
          </div>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleAddToCart}
            className={`w-full mt-2 py-2 rounded-xl flex items-center justify-center gap-1 text-xs font-semibold transition-colors ${
              added
                ? 'bg-green-500 text-white'
                : 'bg-primary-50 text-primary-600 hover:bg-primary-100 dark:bg-primary-900/20 dark:text-primary-400 dark:hover:bg-primary-900/30'
            }`}
          >
            {added ? (
              <>
                <Check className="w-3.5 h-3.5" /> Added
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" /> Add to Cart
              </>
            )}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  )
}
