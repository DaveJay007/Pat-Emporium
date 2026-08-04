import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  User, Package, MapPin, Settings, HelpCircle,
  ChevronRight, Star, Mail, Lock, Loader2, UserPlus, ArrowLeft,
  Plus, Trash2, Check, Send, Phone, MapPin as Location,
  Moon, Sun, LogOut, X, Share2, ExternalLink, ShieldCheck,
} from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { supabase } from '../lib/supabase'
import { formatPrice, BUSINESS_INFO, SocialLink } from '../types'

interface MePageProps {
  onAdminClick: () => void
}

type SubPage = 'main' | 'orders' | 'address' | 'settings' | 'help' | 'connect'

export default function MePage({ onAdminClick }: MePageProps) {
  const { totalItems, totalPrice } = useCart()
  const { user, loading } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [subPage, setSubPage] = useState<SubPage>('main')

  if (loading) {
    return (
      <div className="flex items-center justify-center h-40">
        <Loader2 className="w-6 h-6 text-neutral-300 animate-spin" />
      </div>
    )
  }

  if (!user) {
    return <AuthScreen />
  }

  const displayName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Member'
  const avatarUrl = user.user_metadata?.avatar_url

  if (subPage !== 'main') {
    return (
      <SubPageWrapper title={getSubPageTitle(subPage)} onBack={() => setSubPage('main')}>
        {subPage === 'orders' && <MyOrdersPage userId={user.id} />}
        {subPage === 'address' && <ShippingAddressPage userId={user.id} />}
        {subPage === 'settings' && <SettingsPage />}
        {subPage === 'help' && <HelpCenterPage userEmail={user.email ?? ''} userName={displayName} />}
        {subPage === 'connect' && <ConnectPage />}
      </SubPageWrapper>
    )
  }

  const MENU_ITEMS: { icon: typeof Package; label: string; color: string; page: SubPage }[] = [
    { icon: Package, label: 'My Orders', color: 'text-blue-500', page: 'orders' },
    { icon: MapPin, label: 'Shipping Address', color: 'text-green-500', page: 'address' },
    { icon: Share2, label: 'Connect With Us', color: 'text-pink-500', page: 'connect' },
    { icon: Settings, label: 'Settings', color: 'text-neutral-500', page: 'settings' },
    { icon: HelpCircle, label: 'Help Center', color: 'text-amber-500', page: 'help' },
  ]

  return (
    <div className="pb-4">
      {/* Profile header */}
      <div className="bg-gradient-to-br from-primary-500 to-orange-400 px-4 pt-8 pb-6 rounded-b-3xl relative">
        {/* Dark mode toggle — top right */}
        <button
          onClick={toggleTheme}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/20 backdrop-blur flex items-center justify-center border border-white/30"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-white" /> : <Moon className="w-4 h-4 text-white" />}
        </button>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur flex items-center justify-center border-2 border-white/30 overflow-hidden">
            {avatarUrl ? (
              <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
            ) : (
              <User className="w-8 h-8 text-white" />
            )}
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">{displayName}</h2>
            <p className="text-sm text-white/80">{user.email}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-3 mt-5">
          <div className="flex-1 bg-white/15 backdrop-blur rounded-xl p-3 text-center">
            <p className="text-lg font-bold text-white">{totalItems}</p>
            <p className="text-xs text-white/80">Cart Items</p>
          </div>
          <div className="flex-1 bg-white/15 backdrop-blur rounded-xl p-3 text-center">
            <p className="text-lg font-bold text-white">{formatPrice(totalPrice)}</p>
            <p className="text-xs text-white/80">Cart Total</p>
          </div>
          <div className="flex-1 bg-white/15 backdrop-blur rounded-xl p-3 text-center">
            <div className="flex items-center justify-center gap-0.5">
              <Star className="w-4 h-4 fill-white text-white" />
              <p className="text-lg font-bold text-white">4.8</p>
            </div>
            <p className="text-xs text-white/80">Member</p>
          </div>
        </div>
      </div>

      {/* Menu */}
      <div className="px-4 mt-4">
        <div className="bg-white dark:bg-neutral-800 rounded-2xl border border-neutral-100 dark:border-neutral-700 overflow-hidden">
          {MENU_ITEMS.map((item, index) => {
            const Icon = item.icon
            return (
              <motion.button
                key={item.label}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSubPage(item.page)}
                className={`w-full flex items-center gap-3 px-4 py-3.5 hover:bg-neutral-50 dark:hover:bg-neutral-700/50 transition-colors ${
                  index !== MENU_ITEMS.length - 1 ? 'border-b border-neutral-50 dark:border-neutral-700' : ''
                }`}
              >
                <Icon className={`w-5 h-5 ${item.color}`} />
                <span className="flex-1 text-left text-sm font-medium text-neutral-700 dark:text-neutral-200">{item.label}</span>
                <ChevronRight className="w-4 h-4 text-neutral-300" />
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Contact info */}
      <div className="px-4 mt-4">
        <div className="bg-white dark:bg-neutral-800 rounded-2xl p-4 border border-neutral-100 dark:border-neutral-700">
          <h3 className="text-xs font-bold text-neutral-500 dark:text-neutral-400 mb-3">Contact Us</h3>
          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5 text-sm text-neutral-700 dark:text-neutral-300">
              <Phone className="w-4 h-4 text-primary-500" />
              <span>{BUSINESS_INFO.phone1} / {BUSINESS_INFO.phone2}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-neutral-700 dark:text-neutral-300">
              <Mail className="w-4 h-4 text-primary-500" />
              <span className="truncate">{BUSINESS_INFO.email}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-neutral-700 dark:text-neutral-300">
              <Location className="w-4 h-4 text-primary-500" />
              <span className="text-xs">{BUSINESS_INFO.address}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Admin access button — clearly visible */}
      <div className="px-4 mt-4">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={onAdminClick}
          className="w-full bg-neutral-800 dark:bg-neutral-700 text-white font-semibold py-3 rounded-2xl flex items-center justify-center gap-2 hover:bg-neutral-900 dark:hover:bg-neutral-600 transition-colors"
        >
          <ShieldCheck className="w-4 h-4" /> Admin Panel
        </motion.button>
      </div>

      {/* Sign out */}
      <div className="px-4 mt-3">
        <SignOutButton />
      </div>

      {/* Footer */}
      <div className="px-4 mt-8 text-center">
        <p className="text-xs text-neutral-300">Pat Emporium v1.0 — Made with care in Sierra Leone</p>
      </div>
    </div>
  )
}

function getSubPageTitle(page: SubPage): string {
  const titles: Record<SubPage, string> = {
    main: 'Profile',
    orders: 'My Orders',
    address: 'Shipping Address',
    settings: 'Settings',
    help: 'Help Center',
    connect: 'Connect With Us',
  }
  return titles[page]
}

function SubPageWrapper({ title, onBack, children }: {
  title: string
  onBack: () => void
  children: React.ReactNode
}) {
  return (
    <div className="pb-4">
      <div className="flex items-center gap-3 px-4 pt-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
        <button
          onClick={onBack}
          className="w-9 h-9 flex items-center justify-center bg-neutral-100 dark:bg-neutral-800 rounded-full"
        >
          <ArrowLeft className="w-5 h-5 text-neutral-600 dark:text-neutral-300" />
        </button>
        <h2 className="text-lg font-bold text-neutral-800 dark:text-neutral-100">{title}</h2>
      </div>
      <div className="mt-3">
        {children}
      </div>
    </div>
  )
}

function SignOutButton() {
  const { signOut } = useAuth()
  const [busy, setBusy] = useState(false)

  const handleSignOut = async () => {
    setBusy(true)
    await signOut()
    setBusy(false)
  }

  return (
    <button
      onClick={handleSignOut}
      disabled={busy}
      className="w-full bg-white dark:bg-neutral-800 text-red-500 font-medium py-3 rounded-2xl flex items-center justify-center gap-2 border border-neutral-100 dark:border-neutral-700 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-60"
    >
      {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
      Sign Out
    </button>
  )
}

function MyOrdersPage({ userId }: { userId: string }) {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrders = async () => {
      const { data } = await supabase
        .from('orders')
        .select('*')
        .or(`user_id.eq.${userId},customer_email.eq.${userId}`)
        .order('created_at', { ascending: false })
      setOrders(data ?? [])
      setLoading(false)
    }
    fetchOrders()
  }, [userId])

  if (loading) {
    return (
      <div className="px-4 space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-white dark:bg-neutral-800 rounded-2xl p-4 border border-neutral-100 dark:border-neutral-700">
            <div className="h-4 w-full shimmer-bg rounded mb-2" />
            <div className="h-3 w-2/3 shimmer-bg rounded" />
          </div>
        ))}
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-16 px-4">
        <Package className="w-14 h-14 text-neutral-200 dark:text-neutral-600 mx-auto mb-3" />
        <h3 className="text-base font-bold text-neutral-600 dark:text-neutral-400">No Orders Yet</h3>
        <p className="text-sm text-neutral-400 mt-1">Your order history will appear here</p>
      </div>
    )
  }

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    confirmed: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    shipped: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
    delivered: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  }

  return (
    <div className="px-4 space-y-3">
      {orders.map(order => (
        <div key={order.id} className="bg-white dark:bg-neutral-800 rounded-2xl p-4 border border-neutral-100 dark:border-neutral-700">
          <div className="flex items-start justify-between mb-2">
            <div>
              <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-200">Order #{order.id.slice(0, 8)}</h4>
              <p className="text-xs text-neutral-400 mt-0.5">
                {new Date(order.created_at).toLocaleDateString('en-US', { dateStyle: 'medium' })}
              </p>
            </div>
            <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${statusColors[order.status] ?? 'bg-neutral-100 text-neutral-500'}`}>
              {order.status}
            </span>
          </div>
          <div className="flex justify-between text-sm mt-2">
            <span className="text-neutral-400">{order.items_count} item{order.items_count !== 1 ? 's' : ''}</span>
            <span className="font-bold text-primary-500">{formatPrice(Number(order.total_amount))}</span>
          </div>
          {order.payment_method && (
            <div className="mt-2 pt-2 border-t border-neutral-50 dark:border-neutral-700 space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-neutral-400">Payment Method</span>
                <span className="text-green-600 dark:text-green-400 font-medium">Cash on Delivery</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-neutral-400">Delivery Fee</span>
                <span className="text-green-500 font-medium">Free</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-neutral-400">Amount to Pay</span>
                <span className="text-neutral-600 dark:text-neutral-300 font-medium">{formatPrice(Number(order.total_amount))}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-neutral-400">Payment Status</span>
                <span className={`font-medium ${
                  order.status === 'delivered' ? 'text-green-500' : 'text-amber-500'
                }`}>{order.status === 'delivered' ? 'Paid' : 'Pay on delivery'}</span>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

interface Address {
  id: string
  full_name: string
  phone: string
  address_line: string
  city: string
  is_default: boolean
}

function ShippingAddressPage({ userId }: { userId: string }) {
  const [addresses, setAddresses] = useState<Address[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Address | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const fetchAddresses = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('shipping_addresses')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    setAddresses(data as Address[] ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchAddresses() }, [])

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('shipping_addresses').delete().eq('id', id)
    if (!error) {
      setDeleteId(null)
      fetchAddresses()
    }
  }

  const handleSetDefault = async (id: string) => {
    await supabase.from('shipping_addresses').update({ is_default: false }).eq('user_id', userId)
    await supabase.from('shipping_addresses').update({ is_default: true }).eq('id', id)
    fetchAddresses()
  }

  if (loading) {
    return (
      <div className="px-4 space-y-3">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="bg-white dark:bg-neutral-800 rounded-2xl p-4 border border-neutral-100 dark:border-neutral-700">
            <div className="h-4 w-full shimmer-bg rounded mb-2" />
            <div className="h-3 w-2/3 shimmer-bg rounded" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="px-4">
      {addresses.length > 0 && (
        <div className="space-y-3 mb-4">
          {addresses.map(addr => (
            <div key={addr.id} className="bg-white dark:bg-neutral-800 rounded-2xl p-4 border border-neutral-100 dark:border-neutral-700">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-200">{addr.full_name}</h4>
                    {addr.is_default && (
                      <span className="text-[10px] font-bold text-green-600 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded-full">DEFAULT</span>
                    )}
                  </div>
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">{addr.address_line}</p>
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">{addr.city}</p>
                  <p className="text-xs text-neutral-400 mt-1">{addr.phone}</p>
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => { setEditing(addr); setShowForm(true) }}
                  className="text-xs font-medium text-blue-500 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/20"
                >
                  Edit
                </button>
                {!addr.is_default && (
                  <button
                    onClick={() => handleSetDefault(addr.id)}
                    className="text-xs font-medium text-green-500 px-3 py-1.5 rounded-lg bg-green-50 dark:bg-green-900/20"
                  >
                    Set Default
                  </button>
                )}
                <button
                  onClick={() => setDeleteId(addr.id)}
                  className="text-xs font-medium text-red-500 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-900/20"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        onClick={() => { setEditing(null); setShowForm(true) }}
        className="w-full bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-medium py-3 rounded-2xl flex items-center justify-center gap-2 border border-primary-100 dark:border-primary-800"
      >
        <Plus className="w-4 h-4" /> Add New Address
      </button>

      <AnimatePresence>
        {showForm && (
          <AddressForm
            address={editing}
            userId={userId}
            onClose={() => { setShowForm(false); setEditing(null) }}
            onSaved={() => { setShowForm(false); setEditing(null); fetchAddresses() }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDeleteId(null)}
            className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center px-6"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={e => e.stopPropagation()}
              className="bg-white dark:bg-neutral-800 rounded-2xl p-6 w-full max-w-sm"
            >
              <div className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center mx-auto mb-3">
                <Trash2 className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="text-base font-bold text-neutral-800 dark:text-neutral-100 text-center">Delete Address?</h3>
              <div className="flex gap-2 mt-4">
                <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300 text-sm font-medium">Cancel</button>
                <button onClick={() => handleDelete(deleteId)} className="flex-1 py-2.5 rounded-xl bg-red-500 text-white text-sm font-medium">Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function AddressForm({ address, userId, onClose, onSaved }: {
  address: Address | null
  userId: string
  onClose: () => void
  onSaved: () => void
}) {
  const [fullName, setFullName] = useState(address?.full_name ?? '')
  const [phone, setPhone] = useState(address?.phone ?? '')
  const [addressLine, setAddressLine] = useState(address?.address_line ?? '')
  const [city, setCity] = useState(address?.city ?? 'Freetown')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const payload = { full_name: fullName, phone, address_line: addressLine, city, user_id: userId }

    let result
    if (address) {
      result = await supabase.from('shipping_addresses').update(payload).eq('id', address.id)
    } else {
      result = await supabase.from('shipping_addresses').insert(payload)
    }

    if (result.error) {
      setError(result.error.message)
      setSaving(false)
      return
    }

    setSaving(false)
    onSaved()
  }

  const inputClass = 'w-full bg-neutral-50 dark:bg-neutral-700 border border-neutral-200 dark:border-neutral-600 rounded-xl px-4 py-3 text-sm text-neutral-700 dark:text-neutral-200 placeholder:text-neutral-300 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900/20 transition-all'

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
          <h3 className="text-base font-bold text-neutral-800 dark:text-neutral-100">{address ? 'Edit Address' : 'Add Address'}</h3>
          <button onClick={onClose} className="w-9 h-9 flex items-center justify-center bg-neutral-100 dark:bg-neutral-700 rounded-full">
            <X className="w-5 h-5 text-neutral-600 dark:text-neutral-300" />
          </button>
        </div>
        <form onSubmit={handleSave} className="p-4 space-y-3 pb-8">
          <div>
            <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 block">Full Name</label>
            <input type="text" required value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Recipient name" className={inputClass} />
          </div>
          <div>
            <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 block">Phone Number</label>
            <input type="tel" required value={phone} onChange={e => setPhone(e.target.value)} placeholder="076123456" className={inputClass} />
          </div>
          <div>
            <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 block">Address</label>
            <input type="text" required value={addressLine} onChange={e => setAddressLine(e.target.value)} placeholder="Street, house number" className={inputClass} />
          </div>
          <div>
            <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 block">City</label>
            <input type="text" required value={city} onChange={e => setCity(e.target.value)} placeholder="Freetown" className={inputClass} />
          </div>
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl px-4 py-3">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}
          <button type="submit" disabled={saving} className="w-full bg-primary-500 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 disabled:opacity-60">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            {address ? 'Save Changes' : 'Add Address'}
          </button>
        </form>
      </motion.div>
    </motion.div>
  )
}

function SettingsPage() {
  return (
    <div className="px-4">
      <div className="bg-white dark:bg-neutral-800 rounded-2xl p-4 border border-neutral-100 dark:border-neutral-700">
        <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-200 mb-2">About</h4>
        <p className="text-xs text-neutral-400 leading-relaxed">
          Pat Emporium is a Sierra Leone-based online store offering cakes, cosmetics, food items, and electronic appliances. We deliver across Freetown with free delivery. Pay when your order arrives at your doorstep.
        </p>
        <div className="mt-3 space-y-1.5">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">{BUSINESS_INFO.address}</p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">{BUSINESS_INFO.phone1} / {BUSINESS_INFO.phone2}</p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">{BUSINESS_INFO.email}</p>
        </div>
      </div>
    </div>
  )
}

function HelpCenterPage({ userEmail, userName }: { userEmail: string; userName: string }) {
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    setError(null)

    const { error: insertError } = await supabase
      .from('complaints')
      .insert({ name: userName, email: userEmail, subject, message })

    if (insertError) {
      setError(insertError.message)
      setSending(false)
      return
    }

    setSending(false)
    setSent(true)
    setSubject('')
    setMessage('')
    setTimeout(() => setSent(false), 3000)
  }

  const inputClass = 'w-full bg-neutral-50 dark:bg-neutral-700 border border-neutral-200 dark:border-neutral-600 rounded-xl px-4 py-3 text-sm text-neutral-700 dark:text-neutral-200 placeholder:text-neutral-300 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900/20 transition-all'

  return (
    <div className="px-4">
      {/* Contact info */}
      <div className="bg-white dark:bg-neutral-800 rounded-2xl p-4 border border-neutral-100 dark:border-neutral-700 mb-4">
        <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-200 mb-3">Get in Touch</h4>
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5 text-sm text-neutral-700 dark:text-neutral-300">
            <Phone className="w-4 h-4 text-primary-500" />
            <span>{BUSINESS_INFO.phone1} / {BUSINESS_INFO.phone2}</span>
          </div>
          <div className="flex items-center gap-2.5 text-sm text-neutral-700 dark:text-neutral-300">
            <Mail className="w-4 h-4 text-primary-500" />
            <span className="truncate">{BUSINESS_INFO.email}</span>
          </div>
          <div className="flex items-center gap-2.5 text-sm text-neutral-700 dark:text-neutral-300">
            <Location className="w-4 h-4 text-primary-500" />
            <span className="text-xs">{BUSINESS_INFO.address}</span>
          </div>
        </div>
      </div>

      {/* Report form */}
      <div className="bg-white dark:bg-neutral-800 rounded-2xl p-4 border border-neutral-100 dark:border-neutral-700">
        <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-200 mb-3">Report a Complaint or Suggestion</h4>

        {sent ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 flex items-center gap-3"
          >
            <Check className="w-5 h-5 text-green-500" />
            <p className="text-sm text-green-600 dark:text-green-400">Your message has been sent. We'll get back to you soon!</p>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 block">Subject</label>
              <input type="text" required value={subject} onChange={e => setSubject(e.target.value)} placeholder="Brief title of your complaint or suggestion" className={inputClass} />
            </div>
            <div>
              <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 block">Message</label>
              <textarea required value={message} onChange={e => setMessage(e.target.value)} placeholder="Describe your complaint, suggestion, or feedback in detail..." rows={5} className={inputClass} />
            </div>
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl px-4 py-3">
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              </div>
            )}
            <button type="submit" disabled={sending} className="w-full bg-primary-500 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 disabled:opacity-60">
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Send Message
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

function ConnectPage() {
  const [links, setLinks] = useState<SocialLink[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLinks = async () => {
      const { data } = await supabase
        .from('social_links')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true })
      setLinks(data as SocialLink[] ?? [])
      setLoading(false)
    }
    fetchLinks()
  }, [])

  const handleLinkClick = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  if (loading) {
    return (
      <div className="px-4 space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-white dark:bg-neutral-800 rounded-2xl p-4 border border-neutral-100 dark:border-neutral-700">
            <div className="h-12 w-full shimmer-bg rounded mb-2" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="px-4">
      <div className="text-center mb-5">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-400 to-pink-400 flex items-center justify-center mx-auto mb-3 shadow-lg">
          <Share2 className="w-7 h-7 text-white" />
        </div>
        <h3 className="text-base font-bold text-neutral-700 dark:text-neutral-200">Follow Us on Social Media</h3>
        <p className="text-sm text-neutral-400 mt-1">Stay updated with our latest products and offers</p>
      </div>

      {links.length > 0 ? (
        <div className="space-y-3">
          {links.map(link => (
            <motion.button
              key={link.id}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleLinkClick(link.url)}
              className="w-full flex items-center gap-3 bg-white dark:bg-neutral-800 rounded-2xl p-4 border border-neutral-100 dark:border-neutral-700 hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: getPlatformColor(link.platform) }}>
                <SocialIcon platform={link.platform} />
              </div>
              <div className="flex-1 text-left">
                <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-200">{link.label}</h4>
                <p className="text-xs text-neutral-400 capitalize">{link.platform}</p>
              </div>
              <ExternalLink className="w-5 h-5 text-neutral-300" />
            </motion.button>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Share2 className="w-12 h-12 text-neutral-200 dark:text-neutral-600 mx-auto mb-2" />
          <p className="text-sm text-neutral-400">Social links coming soon! Check back later.</p>
        </div>
      )}

      {/* Direct contact */}
      <div className="mt-5 bg-white dark:bg-neutral-800 rounded-2xl p-4 border border-neutral-100 dark:border-neutral-700">
        <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-200 mb-3">Reach Us Directly</h4>
        <div className="space-y-2.5">
          <a href={`tel:${BUSINESS_INFO.phone1}`} className="flex items-center gap-2.5 text-sm text-neutral-700 dark:text-neutral-300 hover:text-primary-500 transition-colors">
            <Phone className="w-4 h-4 text-primary-500" /> {BUSINESS_INFO.phone1}
          </a>
          <a href={`tel:${BUSINESS_INFO.phone2}`} className="flex items-center gap-2.5 text-sm text-neutral-700 dark:text-neutral-300 hover:text-primary-500 transition-colors">
            <Phone className="w-4 h-4 text-primary-500" /> {BUSINESS_INFO.phone2}
          </a>
          <a href={`https://wa.me/232${BUSINESS_INFO.phone1.replace(/^0/, '')}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-sm text-green-600 dark:text-green-400 hover:underline transition-colors">
            <WhatsappIcon /> Chat on WhatsApp
          </a>
        </div>
      </div>
    </div>
  )
}

function getPlatformColor(platform: string): string {
  const colors: Record<string, string> = {
    tiktok: '#000000',
    facebook: '#1877F2',
    instagram: '#E4405F',
    whatsapp: '#25D366',
    youtube: '#FF0000',
    twitter: '#000000',
    telegram: '#0088CC',
    snapchat: '#FFFC00',
    website: '#F97316',
  }
  return colors[platform] ?? '#F97316'
}

function SocialIcon({ platform }: { platform: string }) {
  const iconClass = 'w-6 h-6 text-white'
  switch (platform) {
    case 'tiktok':
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="currentColor">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.73 2.89 2.89 0 0 1 2.31-4.62c.3 0 .6.04.88.13v-3.5a6.37 6.37 0 0 0-.88-.05A6.34 6.34 0 0 0 3.06 16.9a6.34 6.34 0 0 0 10.86 4.47 6.34 6.34 0 0 0 1.86-4.47V8.69a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.12z" />
        </svg>
      )
    case 'facebook':
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="currentColor">
          <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z" />
        </svg>
      )
    case 'instagram':
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41-.56-.22-.96-.48-1.38-.9-.42-.42-.68-.82-.9-1.38-.16-.42-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41 1.27-.06 1.65-.07 4.85-.07M12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.31-1.46.72-2.13 1.38C1.35 2.68.94 3.35.63 4.14.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.31.79.72 1.46 1.38 2.13.67.66 1.34 1.07 2.13 1.38.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56.79-.31 1.46-.72 2.13-1.38.66-.67 1.07-1.34 1.38-2.13.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91-.31-.79-.72-1.46-1.38-2.13C20.32 1.35 19.65.94 18.86.63c-.76-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.41-10.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z" />
        </svg>
      )
    case 'whatsapp':
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="currentColor">
          <path d="M.057 24l1.687-6.163a11.867 11.867 0 0 1-1.587-5.946C.16 5.335 5.495 0 12.05 0a11.82 11.82 0 0 1 8.413 3.488 11.82 11.82 0 0 1 3.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 0 1-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.86 9.86 0 0 0 1.51 5.26l-.999 3.648 3.978-.607zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.247-.694.247-1.289.173-1.413z" />
        </svg>
      )
    case 'youtube':
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="currentColor">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      )
    case 'twitter':
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      )
    case 'telegram':
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="currentColor">
          <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.139-5.061 3.345-.48.329-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.244-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.387 4.025-1.627 4.476-1.635z" />
        </svg>
      )
    case 'snapchat':
      return (
        <svg className={iconClass} viewBox="0 0 24 24" fill="currentColor" style={{ color: '#000' }}>
          <path d="M12.206.793c.99 0 4.347.276 5.93 3.821.529 1.193.403 3.219.299 4.847l-.003.06c-.012.18-.022.345-.03.51.075.045.203.09.401.09.3-.016.659-.12.976-.301.255-.151.529-.179.704-.179.196 0 .389.03.556.09.481.165.781.479.781.821.015.45-.405.871-1.26 1.219-.091.031-.211.075-.346.119-.45.151-1.129.375-1.319.81-.091.21-.061.48.105.81l.015.03c.061.146 1.108 2.685 3.393 3.24.18.044.305.224.285.404 0 .061-.015.121-.046.182-.24.555-1.155.975-2.821 1.275-.059.09-.12.405-.164.61-.044.18-.091.391-.164.6-.094.345-.345.345-.641.345h-.015c-.345 0-.84-.061-1.44-.061-.359 0-.75.03-1.139.151-.764.255-1.439.93-2.384 1.815-1.184 1.109-2.518 2.354-4.517 2.354-.09 0-.179-.015-.27-.015h-.075c-1.999 0-3.318-1.245-4.502-2.354-.93-.885-1.619-1.56-2.383-1.815-.39-.121-.78-.151-1.139-.151-.57 0-1.02.061-1.275.061-.42 0-.6-.135-.674-.36-.076-.196-.121-.42-.166-.601-.044-.21-.105-.525-.164-.615-1.665-.27-2.58-.69-2.821-1.245-.031-.061-.046-.121-.046-.181-.015-.18.105-.36.285-.404 2.284-.555 3.332-3.095 3.393-3.241l.015-.029c.165-.33.195-.6.105-.81-.195-.435-.871-.66-1.32-.81-.119-.046-.24-.075-.345-.12-.93-.36-1.05-.735-1.005-1.005 0-.39.405-.795.781-.81.195-.061.359-.091.524-.091.196 0 .45.045.704.18.317.18.676.285.976.285.225 0 .36-.06.435-.09l-.045-.57c-.105-1.635-.226-3.661.299-4.853C7.759 1.069 11.116.793 12.106.793h.091z" />
        </svg>
      )
    default:
      return <ExternalLink className={iconClass} />
  }
}

function WhatsappIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" style={{ color: '#25D366' }}>
      <path d="M.057 24l1.687-6.163a11.867 11.867 0 0 1-1.587-5.946C.16 5.335 5.495 0 12.05 0a11.82 11.82 0 0 1 8.413 3.488 11.82 11.82 0 0 1 3.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 0 1-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.86 9.86 0 0 0 1.51 5.26l-.999 3.648 3.978-.607zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.247-.694.247-1.289.173-1.413z" />
    </svg>
  )
}

function AuthScreen() {
  const { signInWithEmail, signUpWithEmail } = useAuth()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)

    const result = mode === 'signin'
      ? await signInWithEmail(email, password)
      : await signUpWithEmail(email, password)

    setBusy(false)
    if (result.error) {
      setError(result.error)
    }
  }

  return (
    <div className="pb-4">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary-500 to-orange-400 px-4 pt-8 pb-6 rounded-b-3xl">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur flex items-center justify-center border-2 border-white/30">
            <User className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">{mode === 'signin' ? 'Welcome Back!' : 'Create Account'}</h2>
            <p className="text-sm text-white/80">
              {mode === 'signin' ? 'Sign in to sync your orders' : 'Join us to start shopping'}
            </p>
          </div>
        </div>
      </div>

      {/* Auth form */}
      <div className="px-4 mt-6">
        <div className="bg-white dark:bg-neutral-800 rounded-2xl border border-neutral-100 dark:border-neutral-700 p-5">
          {/* Mode toggle */}
          <div className="flex gap-2 mb-5 bg-neutral-100 dark:bg-neutral-700 rounded-xl p-1">
            <button
              onClick={() => { setMode('signin'); setError(null) }}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                mode === 'signin' ? 'bg-white dark:bg-neutral-600 text-neutral-800 dark:text-neutral-100 shadow-sm' : 'text-neutral-400'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setMode('signup'); setError(null) }}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                mode === 'signup' ? 'bg-white dark:bg-neutral-600 text-neutral-800 dark:text-neutral-100 shadow-sm' : 'text-neutral-400'
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 block">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className="w-full bg-neutral-50 dark:bg-neutral-700 border border-neutral-200 dark:border-neutral-600 rounded-xl pl-10 pr-4 py-3 text-sm text-neutral-700 dark:text-neutral-200 placeholder:text-neutral-300 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900/20 transition-all" />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 block">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <input type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 6 characters" className="w-full bg-neutral-50 dark:bg-neutral-700 border border-neutral-200 dark:border-neutral-600 rounded-xl pl-10 pr-4 py-3 text-sm text-neutral-700 dark:text-neutral-200 placeholder:text-neutral-300 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900/20 transition-all" />
              </div>
            </div>

            {error && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl px-4 py-2.5">
                <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
              </motion.div>
            )}

            <motion.button whileTap={{ scale: 0.98 }} type="submit" disabled={busy} className="w-full bg-primary-500 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-primary-600 transition-colors disabled:opacity-60">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : mode === 'signin' ? <><User className="w-4 h-4" /> Sign In</> : <><UserPlus className="w-4 h-4" /> Create Account</>}
            </motion.button>
          </form>
        </div>
      </div>
    </div>
  )
}
