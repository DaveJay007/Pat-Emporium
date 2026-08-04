import { motion } from 'framer-motion'
import { ShoppingBag, LayoutGrid, TrendingUp, ShoppingCart, User } from 'lucide-react'
import { useCart } from '../context/CartContext'

export type Tab = 'shop' | 'category' | 'trends' | 'cart' | 'me'

interface BottomNavProps {
  activeTab: Tab
  onTabChange: (tab: Tab) => void
}

const NAV_ITEMS: { id: Tab; label: string; icon: typeof ShoppingBag }[] = [
  { id: 'shop', label: 'Shop', icon: ShoppingBag },
  { id: 'category', label: 'Category', icon: LayoutGrid },
  { id: 'trends', label: 'Trends', icon: TrendingUp },
  { id: 'cart', label: 'Cart', icon: ShoppingCart },
  { id: 'me', label: 'Me', icon: User },
]

export default function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const { totalItems } = useCart()

  return (
    <nav className="absolute bottom-0 left-0 right-0 bg-white dark:bg-neutral-900 border-t border-neutral-100 dark:border-neutral-800 px-2 pb-[env(safe-area-inset-bottom)] z-50">
      <div className="flex items-center justify-around py-2">
        {NAV_ITEMS.map(item => {
          const isActive = activeTab === item.id
          const Icon = item.icon

          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className="relative flex flex-col items-center gap-0.5 py-1 px-3 min-w-[55px]"
            >
              <div className="relative">
                <Icon
                  className={`w-[22px] h-[22px] transition-colors ${
                    isActive ? 'text-primary-500' : 'text-neutral-400 dark:text-neutral-500'
                  }`}
                  strokeWidth={isActive ? 2.5 : 2}
                />
                {item.id === 'cart' && totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-primary-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] font-medium transition-colors ${
                  isActive ? 'text-primary-500' : 'text-neutral-400 dark:text-neutral-500'
                }`}
              >
                {item.label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="navIndicator"
                  className="absolute -top-0.5 w-8 h-0.5 bg-primary-500 rounded-full"
                />
              )}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
