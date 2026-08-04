import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Minus, Plus, Trash2, ShoppingBag, ArrowRight, Check, X,
  User, Mail, Phone, MapPin, Loader2, PartyPopper,
  Truck, Info,
} from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { formatPrice } from '../types'

export default function CartPage() {
  const { items, updateQuantity, removeFromCart, totalItems, totalPrice, clearCart } = useCart()
  const { user } = useAuth()

  const [showCheckout, setShowCheckout] = useState(false)
  const [orderComplete, setOrderComplete] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (items.length === 0 && !orderComplete) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-8 text-center">
        <div className="w-20 h-20 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mb-4">
          <ShoppingBag className="w-10 h-10 text-neutral-300 dark:text-neutral-600" />
        </div>
        <h2 className="text-lg font-bold text-neutral-700 dark:text-neutral-200">Your cart is empty</h2>
        <p className="text-sm text-neutral-400 mt-1">Browse our shop and add some items!</p>
      </div>
    )
  }

  if (orderComplete) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-8 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', damping: 12 }}
          className="w-20 h-20 rounded-full bg-green-50 dark:bg-green-900/20 flex items-center justify-center mb-4"
        >
          <PartyPopper className="w-10 h-10 text-green-500" />
        </motion.div>
        <h2 className="text-lg font-bold text-neutral-800 dark:text-neutral-100">Order Placed!</h2>
        <p className="text-sm text-neutral-400 mt-1">Pay when your order is delivered. We'll be in touch soon!</p>
        <button
          onClick={() => { setOrderComplete(false); clearCart() }}
          className="mt-5 bg-primary-500 text-white text-sm font-semibold px-6 py-2.5 rounded-xl hover:bg-primary-600 transition-colors"
        >
          Continue Shopping
        </button>
      </div>
    )
  }

  const handlePlaceOrder = async (checkoutData: {
    name: string; email: string; phone: string; address: string; notes: string
  }) => {
    setBusy(true)
    setError(null)

    const orderPayload = {
      user_id: user?.id ?? null,
      customer_name: checkoutData.name,
      customer_email: checkoutData.email,
      customer_phone: checkoutData.phone,
      delivery_address: checkoutData.address,
      total_amount: totalPrice,
      items_count: totalItems,
      notes: checkoutData.notes,
      status: 'pending',
      payment_method: 'cash_on_delivery',
      payment_phone: null,
      payment_screenshot_url: null,
      deposit_amount: 0,
      remaining_amount: totalPrice,
      payment_status: 'pending',
    }

    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert(orderPayload)
      .select('id')
      .single()

    if (orderError || !orderData) {
      setError(orderError?.message ?? 'Failed to place order. Please try again.')
      setBusy(false)
      return
    }

    const orderItems = items.map(item => ({
      order_id: orderData.id,
      product_id: item.id,
      product_name: item.name,
      product_image: item.image_url,
      price: item.price,
      quantity: item.quantity,
    }))

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems)

    if (itemsError) {
      setError('Order created but items could not be saved. Please contact support.')
      setBusy(false)
      return
    }

    setBusy(false)
    setShowCheckout(false)
    setOrderComplete(true)
    clearCart()
  }

  return (
    <div className="pb-4">
      <div className="px-4 pt-3 pb-2">
        <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">Shopping Cart</h2>
        <p className="text-sm text-neutral-400 mt-0.5">{totalItems} item{totalItems !== 1 ? 's' : ''} in cart</p>
      </div>

      {/* Cart items */}
      <div className="px-4 space-y-3">
        <AnimatePresence>
          {items.map(item => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -100 }}
              className="flex gap-3 bg-white dark:bg-neutral-800 rounded-2xl p-3 border border-neutral-100 dark:border-neutral-700"
            >
              <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-100 line-clamp-1">{item.name}</h3>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-base font-bold text-primary-500">{formatPrice(item.price)}</span>
                  <span className="text-xs text-neutral-400 line-through">{formatPrice(item.original_price)}</span>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-2 bg-neutral-100 dark:bg-neutral-700 rounded-lg p-0.5">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-7 h-7 flex items-center justify-center rounded-md bg-white dark:bg-neutral-600 shadow-sm"
                    >
                      <Minus className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-300" />
                    </button>
                    <span className="text-sm font-semibold text-neutral-700 dark:text-neutral-200 w-6 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-7 h-7 flex items-center justify-center rounded-md bg-white dark:bg-neutral-600 shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-300" />
                    </button>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="w-8 h-8 flex items-center justify-center text-neutral-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Summary */}
      <div className="px-4 mt-4">
        <div className="bg-white dark:bg-neutral-800 rounded-2xl p-4 border border-neutral-100 dark:border-neutral-700 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-neutral-500 dark:text-neutral-400">Subtotal</span>
            <span className="font-semibold text-neutral-700 dark:text-neutral-200">{formatPrice(totalPrice)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-neutral-500 dark:text-neutral-400">Delivery</span>
            <span className="font-semibold text-green-500">Free</span>
          </div>
          <div className="border-t border-neutral-100 dark:border-neutral-700 pt-2">
            <div className="flex justify-between">
              <span className="font-bold text-neutral-800 dark:text-neutral-100">Total</span>
              <span className="font-bold text-primary-500 text-lg">{formatPrice(totalPrice)}</span>
            </div>
          </div>
        </div>

        {/* Pay on delivery banner */}
        <div className="mt-3 bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 rounded-xl p-3 flex items-center gap-2.5">
          <Truck className="w-5 h-5 text-green-500 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-green-700 dark:text-green-400">Pay on Delivery</p>
            <p className="text-xs text-green-600 dark:text-green-500">Free delivery within Freetown. Pay when your order arrives at your doorstep.</p>
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowCheckout(true)}
          className="w-full mt-3 bg-primary-500 text-white font-semibold py-3.5 rounded-2xl flex items-center justify-center gap-2 hover:bg-primary-600 transition-colors"
        >
          Checkout <ArrowRight className="w-4 h-4" />
        </motion.button>

        <button
          onClick={clearCart}
          className="w-full mt-2 text-sm text-neutral-400 font-medium py-2"
        >
          Clear cart
        </button>
      </div>

      {/* Checkout modal */}
      <AnimatePresence>
        {showCheckout && (
          <CheckoutModal
            totalItems={totalItems}
            totalPrice={totalPrice}
            user={user}
            busy={busy}
            error={error}
            onClose={() => setShowCheckout(false)}
            onSubmit={handlePlaceOrder}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

interface CheckoutData {
  name: string; email: string; phone: string; address: string; notes: string
}

function CheckoutModal({ totalItems, totalPrice, user, busy, error, onClose, onSubmit }: {
  totalItems: number
  totalPrice: number
  user: { email?: string; user_metadata?: { full_name?: string } } | null
  busy: boolean
  error: string | null
  onClose: () => void
  onSubmit: (data: CheckoutData) => void
}) {
  const [name, setName] = useState(user?.user_metadata?.full_name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({ name, email, phone, address, notes })
  }

  const inputClass = 'w-full bg-neutral-50 dark:bg-neutral-700 border border-neutral-200 dark:border-neutral-600 rounded-xl pl-10 pr-4 py-3 text-sm text-neutral-700 dark:text-neutral-200 placeholder:text-neutral-300 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900/20 transition-all'

  return (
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
        <div className="sticky top-0 bg-white dark:bg-neutral-800 flex items-center justify-between px-4 py-3 border-b border-neutral-100 dark:border-neutral-700 z-10">
          <h3 className="text-base font-bold text-neutral-800 dark:text-neutral-100">Checkout</h3>
          <button onClick={onClose} className="w-9 h-9 flex items-center justify-center bg-neutral-100 dark:bg-neutral-700 rounded-full">
            <X className="w-5 h-5 text-neutral-600 dark:text-neutral-300" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3 pb-8">
          {/* Pay on delivery info */}
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 rounded-xl p-3 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
            <div className="text-xs text-green-700 dark:text-green-400 leading-relaxed">
              <p className="font-semibold mb-1">Pay on Delivery — No Upfront Payment</p>
              <p>You pay {formatPrice(totalPrice)} in cash when your order is delivered to your doorstep. Delivery is free within Freetown.</p>
            </div>
          </div>

          {/* Order summary */}
          <div className="bg-primary-50 dark:bg-primary-900/20 rounded-xl p-3">
            <div className="flex justify-between text-sm">
              <span className="text-neutral-600 dark:text-neutral-300">{totalItems} item{totalItems !== 1 ? 's' : ''}</span>
              <span className="font-bold text-primary-600 dark:text-primary-400">{formatPrice(totalPrice)}</span>
            </div>
            <div className="flex justify-between text-xs mt-1">
              <span className="text-neutral-400">Delivery Fee</span>
              <span className="text-green-500 font-medium">Free</span>
            </div>
            <div className="flex justify-between text-xs mt-1 pt-1 border-t border-primary-100 dark:border-primary-800">
              <span className="font-semibold text-neutral-600 dark:text-neutral-300">Total to Pay on Delivery</span>
              <span className="font-bold text-primary-600 dark:text-primary-400">{formatPrice(totalPrice)}</span>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 block">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input type="text" required value={name} onChange={e => setName(e.target.value)} placeholder="Your name" className={inputClass} />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 block">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className={inputClass} />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 block">Phone Number</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input type="tel" required value={phone} onChange={e => setPhone(e.target.value)} placeholder="Your phone number" className={inputClass} />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 block">Delivery Address (Freetown)</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input type="text" required value={address} onChange={e => setAddress(e.target.value)} placeholder="Street, area, house number" className={inputClass} />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 block">Order Notes (optional)</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Any special delivery instructions..."
              rows={2}
              className="w-full bg-neutral-50 dark:bg-neutral-700 border border-neutral-200 dark:border-neutral-600 rounded-xl px-4 py-3 text-sm text-neutral-700 dark:text-neutral-200 placeholder:text-neutral-300 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900/20 transition-all"
            />
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl px-4 py-3">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={busy}
            className="w-full bg-primary-500 text-white font-semibold py-3.5 rounded-2xl flex items-center justify-center gap-2 hover:bg-primary-600 transition-colors disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Check className="w-5 h-5" /> Place Order
              </>
            )}
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  )
}
