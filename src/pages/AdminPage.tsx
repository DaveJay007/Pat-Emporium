import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, Lock, Eye, EyeOff, ShieldCheck, Loader2,
  Package, Plus, Trash2, Pencil, X, Search, Bell, ShoppingCart,
  Check, ChevronRight, TrendingUp, Users, MessageSquare, Share2,
  ImagePlus, Camera, AlertCircle, DollarSign, ExternalLink,
} from 'lucide-react'
import { uploadProductImage } from '../lib/storage'
import {
  verifyAdmin, fetchAdminStats, fetchAdminUsers,
  verifyPayment, fetchComplaints, updateComplaintStatus,
  fetchAdminOrders, updateOrderStatus,
  adminCreateProduct, adminUpdateProduct, adminDeleteProduct,
  getReceiptSignedUrl,
  fetchAdminSocialLinks, adminCreateSocialLink, adminUpdateSocialLink, adminDeleteSocialLink,
} from '../lib/adminApi'
import { Product, Category, formatPrice, BUSINESS_INFO, SOCIAL_PLATFORMS, SocialLink } from '../types'

interface AdminPageProps {
  onBack: () => void
  products: Product[]
  onProductsChanged: () => void
}

type AdminTab = 'dashboard' | 'products' | 'orders' | 'users' | 'complaints' | 'social'

interface Order {
  id: string
  customer_name: string
  customer_email: string
  customer_phone: string
  delivery_address: string
  total_amount: number
  status: string
  items_count: number
  notes: string
  created_at: string
  payment_method: string
  payment_phone: string
  payment_screenshot_url: string
  deposit_amount: number
  remaining_amount: number
  payment_status: string
  items?: OrderItem[]
}

interface OrderItem {
  id: string
  product_name: string
  product_image: string
  price: number
  quantity: number
}

interface Complaint {
  id: string
  name: string
  email: string
  subject: string
  message: string
  status: string
  created_at: string
}

interface AdminUser {
  id: string
  email: string
  created_at: string
  full_name: string | null
  provider: string
  last_sign_in_at: string | null
}

interface Stats {
  productCount: number
  orderCount: number
  pendingOrders: number
  userCount: number
  openComplaints: number
  trendingCount: number
  totalRevenue: number
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  confirmed: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  shipped: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
  delivered: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}

const PAYMENT_STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  verified: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}

export default function AdminPage({ onBack, products, onProductsChanged }: AdminPageProps) {
  const [stage, setStage] = useState<'passcode' | 'dashboard'>('passcode')
  const [username, setUsername] = useState('')
  const [passcode, setPasscode] = useState('')
  const [showPasscode, setShowPasscode] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [verifying, setVerifying] = useState(false)
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard')

  const handlePasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setVerifying(true)
    setAuthError(null)
    const result = await verifyAdmin(username, passcode)
    setVerifying(false)
    if (result.valid) {
      setStage('dashboard')
    } else {
      setAuthError(result.error ?? 'Invalid credentials. Access denied.')
    }
  }

  if (stage === 'passcode') {
    return (
      <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex flex-col">
        <div className="flex items-center gap-3 px-4 pt-5 pb-2">
          <button
            onClick={onBack}
            className="w-10 h-10 flex items-center justify-center bg-white dark:bg-neutral-800 rounded-full shadow-sm"
          >
            <ArrowLeft className="w-5 h-5 text-neutral-700 dark:text-neutral-300" />
          </button>
          <h2 className="text-lg font-bold text-neutral-800 dark:text-neutral-200">Restricted Area</h2>
        </div>

        <div className="flex-1 flex flex-col justify-center px-6 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-sm mx-auto"
          >
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-2xl bg-neutral-800 dark:bg-neutral-700 flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Lock className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-neutral-800 dark:text-neutral-200 font-display">Admin Access</h1>
              <p className="text-sm text-neutral-400 mt-1">Authorized personnel only</p>
            </div>

            <form onSubmit={handlePasscodeSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 block">Username</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="w-full bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl px-4 py-3.5 text-sm text-neutral-700 dark:text-neutral-200 placeholder:text-neutral-300 outline-none focus:border-neutral-400 focus:ring-2 focus:ring-neutral-100 dark:focus:ring-neutral-700 transition-all"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 block">Passcode</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type={showPasscode ? 'text' : 'password'}
                    required
                    value={passcode}
                    onChange={e => setPasscode(e.target.value)}
                    placeholder="Enter passcode"
                    className="w-full bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl pl-11 pr-11 py-3.5 text-sm text-neutral-700 dark:text-neutral-200 placeholder:text-neutral-300 outline-none focus:border-neutral-400 focus:ring-2 focus:ring-neutral-100 dark:focus:ring-neutral-700 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode(!showPasscode)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                  >
                    {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {authError && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl px-4 py-3"
                >
                  <p className="text-sm text-red-600 dark:text-red-400">{authError}</p>
                </motion.div>
              )}

              <motion.button
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={verifying}
                className="w-full bg-neutral-800 dark:bg-neutral-700 text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 hover:bg-neutral-900 dark:hover:bg-neutral-600 transition-colors disabled:opacity-60"
              >
                {verifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                Enter Control Room
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>
    )
  }

  return (
    <AdminDashboard
      onBack={onBack}
      products={products}
      onProductsChanged={onProductsChanged}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    />
  )
}

function AdminDashboard({
  onBack, products, onProductsChanged, activeTab, setActiveTab,
}: {
  onBack: () => void
  products: Product[]
  onProductsChanged: () => void
  activeTab: AdminTab
  setActiveTab: (tab: AdminTab) => void
}) {
  const [orders, setOrders] = useState<Order[]>([])
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [stats, setStats] = useState<Stats | null>(null)
  const [users, setUsers] = useState<AdminUser[]>([])
  const [complaints, setComplaints] = useState<Complaint[]>([])

  const fetchOrders = async () => {
    setOrdersLoading(true)
    const data = await fetchAdminOrders()
    setOrders(data ?? [])
    setOrdersLoading(false)
  }

  const fetchStats = async () => {
    const data = await fetchAdminStats()
    if (data) setStats(data)
  }

  const fetchUsers = async () => {
    const data = await fetchAdminUsers()
    if (data) setUsers(data)
  }

  const fetchComplaintsData = async () => {
    const data = await fetchComplaints()
    if (data) setComplaints(data)
  }

  useEffect(() => {
    fetchOrders()
    fetchStats()
    fetchUsers()
    fetchComplaintsData()
  }, [])

  const pendingCount = orders.filter(o => o.status === 'pending').length

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950">
      {/* Header */}
      <div className="bg-neutral-900 dark:bg-black px-4 pt-5 pb-4 rounded-b-3xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="w-10 h-10 flex items-center justify-center bg-white/10 rounded-full"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </button>
            <div>
              <h2 className="text-lg font-bold text-white">Control Room</h2>
              <p className="text-xs text-white/60">Pat Emporium Admin</p>
            </div>
          </div>
        </div>

        {/* Tab bar — scrollable */}
        <div className="flex gap-2 mt-4 overflow-x-auto no-scrollbar">
          <TabButton icon={Package} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <TabButton icon={ShoppingCart} label="Products" active={activeTab === 'products'} onClick={() => setActiveTab('products')} />
          <TabButton icon={Bell} label="Orders" active={activeTab === 'orders'} onClick={() => setActiveTab('orders')} badge={pendingCount} />
          <TabButton icon={Users} label="Users" active={activeTab === 'users'} onClick={() => setActiveTab('users')} badge={stats?.userCount} />
          <TabButton icon={Share2} label="Social" active={activeTab === 'social'} onClick={() => setActiveTab('social')} />
          <TabButton icon={MessageSquare} label="Complaints" active={activeTab === 'complaints'} onClick={() => setActiveTab('complaints')} badge={stats?.openComplaints} />
        </div>
      </div>

      <div className="mt-4 pb-20">
        {activeTab === 'dashboard' && (
          <DashboardTab products={products} orders={orders} stats={stats} onRefreshStats={fetchStats} />
        )}
        {activeTab === 'products' && (
          <ProductsTab products={products} onProductsChanged={onProductsChanged} />
        )}
        {activeTab === 'orders' && (
          <OrdersTab orders={orders} loading={ordersLoading} onOrderUpdated={() => { fetchOrders(); fetchStats() }} />
        )}
        {activeTab === 'users' && (
          <UsersTab users={users} onRefresh={fetchUsers} />
        )}
        {activeTab === 'complaints' && (
          <ComplaintsTab complaints={complaints} onRefresh={fetchComplaintsData} />
        )}
        {activeTab === 'social' && (
          <SocialLinksTab />
        )}
      </div>
    </div>
  )
}

function TabButton({ icon: Icon, label, active, onClick, badge }: {
  icon: typeof Package
  label: string
  active: boolean
  onClick: () => void
  badge?: number
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors relative shrink-0 ${
        active ? 'bg-white text-neutral-900' : 'bg-white/10 text-white/70'
      }`}
    >
      <Icon className="w-4 h-4" />
      {label}
      {badge !== undefined && badge > 0 && (
        <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
          {badge}
        </span>
      )}
    </button>
  )
}

function DashboardTab({ products, orders, stats, onRefreshStats }: {
  products: Product[]
  orders: Order[]
  stats: Stats | null
  onRefreshStats: () => void
}) {
  useEffect(() => { onRefreshStats() }, [])

  const recentOrders = orders.slice(0, 5)

  return (
    <div className="px-4">
      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <StatCard icon={DollarSign} label="Revenue" value={stats ? formatPrice(stats.totalRevenue) : '...'} color="bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400" />
        <StatCard icon={Package} label="Products" value={String(stats?.productCount ?? products.length)} color="bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400" />
        <StatCard icon={Bell} label="Pending Orders" value={String(stats?.pendingOrders ?? 0)} color="bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400" />
        <StatCard icon={Users} label="Registered Users" value={String(stats?.userCount ?? 0)} color="bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400" />
      </div>

      {/* Contact info card */}
      <div className="bg-white dark:bg-neutral-800 rounded-2xl p-4 border border-neutral-100 dark:border-neutral-700 mb-4">
        <h3 className="text-xs font-bold text-neutral-500 dark:text-neutral-400 mb-2">Business Contact</h3>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
            <span className="text-neutral-400">Tel:</span>
            <span>{BUSINESS_INFO.phone1} / {BUSINESS_INFO.phone2}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
            <span className="text-neutral-400">Email:</span>
            <span className="truncate">{BUSINESS_INFO.email}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
            <span className="text-neutral-400">Addr:</span>
            <span className="text-xs">{BUSINESS_INFO.address}</span>
          </div>
        </div>
      </div>

      {/* Recent orders */}
      <h3 className="text-sm font-bold text-neutral-700 dark:text-neutral-300 mb-3">Recent Orders</h3>
      {recentOrders.length === 0 ? (
        <div className="bg-white dark:bg-neutral-800 rounded-2xl p-6 text-center border border-neutral-100 dark:border-neutral-700">
          <Bell className="w-10 h-10 text-neutral-200 dark:text-neutral-600 mx-auto mb-2" />
          <p className="text-sm text-neutral-400">No orders yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {recentOrders.map(order => (
            <div key={order.id} className="flex items-center gap-3 bg-white dark:bg-neutral-800 rounded-xl p-3 border border-neutral-100 dark:border-neutral-700">
              <div className="w-10 h-10 rounded-lg bg-neutral-100 dark:bg-neutral-700 flex items-center justify-center shrink-0">
                <ShoppingCart className="w-5 h-5 text-neutral-500 dark:text-neutral-400" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-200 truncate">{order.customer_name}</h4>
                <p className="text-xs text-neutral-400">
                  {order.items_count} item{order.items_count !== 1 ? 's' : ''} · {formatPrice(Number(order.total_amount))}
                </p>
              </div>
              <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${STATUS_COLORS[order.status] ?? 'bg-neutral-100 text-neutral-600'}`}>
                {order.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color }: {
  icon: typeof Package
  label: string
  value: string
  color: string
}) {
  return (
    <div className="bg-white dark:bg-neutral-800 rounded-2xl p-4 border border-neutral-100 dark:border-neutral-700">
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-2`}>
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-xl font-bold text-neutral-800 dark:text-neutral-100">{value}</p>
      <p className="text-xs text-neutral-400 dark:text-neutral-500">{label}</p>
    </div>
  )
}

function ProductsTab({ products, onProductsChanged }: {
  products: Product[]
  onProductsChanged: () => void
}) {
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    const { error } = await adminDeleteProduct(id)
    if (!error) {
      onProductsChanged()
      setDeleteId(null)
    }
  }

  return (
    <div className="px-4">
      {/* Search + Add */}
      <div className="flex gap-2 mb-4">
        <div className="flex-1 flex items-center gap-2 bg-white dark:bg-neutral-800 rounded-xl px-3 py-2.5 border border-neutral-100 dark:border-neutral-700">
          <Search className="w-4 h-4 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            className="flex-1 bg-transparent text-sm text-neutral-700 dark:text-neutral-200 placeholder:text-neutral-300 outline-none"
          />
        </div>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => { setEditingProduct(null); setShowForm(true) }}
          className="bg-primary-500 text-white px-4 py-2.5 rounded-xl flex items-center gap-1.5 text-sm font-semibold hover:bg-primary-600 transition-colors"
        >
          <Plus className="w-4 h-4" /> Add
        </motion.button>
      </div>

      {/* Product list */}
      <div className="space-y-2">
        {filtered.map(product => (
          <div
            key={product.id}
            className="flex items-center gap-3 bg-white dark:bg-neutral-800 rounded-xl p-3 border border-neutral-100 dark:border-neutral-700"
          >
            <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-neutral-100">
              <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-200 truncate">{product.name}</h4>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs text-neutral-400 capitalize">{product.category}</span>
                <span className="text-xs font-bold text-primary-500">{formatPrice(product.price)}</span>
                {product.trending && (
                  <span className="text-[9px] font-bold text-orange-600 bg-orange-50 dark:bg-orange-900/20 px-1.5 py-0.5 rounded">TRENDING</span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleEdit(product)}
                className="w-8 h-8 flex items-center justify-center text-neutral-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => setDeleteId(product.id)}
                className="w-8 h-8 flex items-center justify-center text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <Package className="w-12 h-12 text-neutral-200 dark:text-neutral-600 mx-auto mb-2" />
          <p className="text-sm text-neutral-400">No products found</p>
        </div>
      )}

      {/* Product form modal */}
      <AnimatePresence>
        {showForm && (
          <ProductForm
            product={editingProduct}
            onClose={() => { setShowForm(false); setEditingProduct(null) }}
            onSaved={() => { setShowForm(false); setEditingProduct(null); onProductsChanged() }}
          />
        )}
      </AnimatePresence>

      {/* Delete confirmation */}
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
              <h3 className="text-base font-bold text-neutral-800 dark:text-neutral-100 text-center">Delete Product?</h3>
              <p className="text-sm text-neutral-400 text-center mt-1">This cannot be undone.</p>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => setDeleteId(null)}
                  className="flex-1 py-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteId)}
                  className="flex-1 py-2.5 rounded-xl bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition-colors"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function ProductForm({ product, onClose, onSaved }: {
  product: Product | null
  onClose: () => void
  onSaved: () => void
}) {
  const [name, setName] = useState(product?.name ?? '')
  const [description, setDescription] = useState(product?.description ?? '')
  const [price, setPrice] = useState(String(product?.price ?? ''))
  const [originalPrice, setOriginalPrice] = useState(String(product?.original_price ?? ''))
  const [imageUrl, setImageUrl] = useState(product?.image_url ?? '')
  const [category, setCategory] = useState<Category>(product?.category ?? 'cakes')
  const [trending, setTrending] = useState(product?.trending ?? false)
  const [rating, setRating] = useState(String(product?.rating ?? '4.5'))
  const [reviews, setReviews] = useState(String(product?.reviews ?? '0'))
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setError(null)
    const { url, error: uploadError } = await uploadProductImage(file)
    setUploading(false)

    if (uploadError) {
      setError(`Upload failed: ${uploadError}`)
      return
    }
    if (url) {
      setImageUrl(url)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const payload = {
      name,
      description,
      price: parseFloat(price),
      original_price: parseFloat(originalPrice),
      image_url: imageUrl,
      category,
      trending,
      rating: parseFloat(rating),
      reviews: parseInt(reviews, 10),
    }

    if (!payload.name || !payload.image_url || isNaN(payload.price) || isNaN(payload.original_price)) {
      setError('Please fill in all required fields with valid values.')
      setSaving(false)
      return
    }

    let result
    if (product) {
      result = await adminUpdateProduct(product.id, payload)
    } else {
      result = await adminCreateProduct(payload)
    }

    if (result.error) {
      setError(result.error)
      setSaving(false)
      return
    }

    setSaving(false)
    onSaved()
  }

  const inputClass = 'w-full bg-white dark:bg-neutral-700 border border-neutral-200 dark:border-neutral-600 rounded-xl px-4 py-3 text-sm text-neutral-700 dark:text-neutral-200 placeholder:text-neutral-300 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900/20 transition-all'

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
          <h3 className="text-base font-bold text-neutral-800 dark:text-neutral-100">
            {product ? 'Edit Product' : 'Add New Product'}
          </h3>
          <button onClick={onClose} className="w-9 h-9 flex items-center justify-center bg-neutral-100 dark:bg-neutral-700 rounded-full">
            <X className="w-5 h-5 text-neutral-600 dark:text-neutral-300" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-4 space-y-4 pb-8">
          {/* Image upload area */}
          <div>
            <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 block">Product Image</label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />
            {imageUrl ? (
              <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-neutral-100 group">
                <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-2 right-2 bg-black/60 text-white text-xs font-medium px-3 py-1.5 rounded-lg flex items-center gap-1"
                >
                  <Camera className="w-3.5 h-3.5" /> Change
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="w-full aspect-video rounded-xl border-2 border-dashed border-neutral-200 dark:border-neutral-600 flex flex-col items-center justify-center gap-2 text-neutral-400 hover:border-primary-400 hover:text-primary-500 transition-colors disabled:opacity-60"
              >
                {uploading ? (
                  <Loader2 className="w-8 h-8 animate-spin" />
                ) : (
                  <>
                    <ImagePlus className="w-8 h-8" />
                    <span className="text-sm font-medium">Tap to upload from gallery</span>
                  </>
                )}
              </button>
            )}
          </div>

          <FormField label="Product Name" required>
            <input type="text" required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Chocolate Truffle Cake" className={inputClass} />
          </FormField>

          <FormField label="Description">
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Short product description" rows={2} className={inputClass} />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="Price (Le)" required>
              <input type="number" step="0.01" required value={price} onChange={e => setPrice(e.target.value)} placeholder="25000" className={inputClass} />
            </FormField>
            <FormField label="Original Price (Le)" required>
              <input type="number" step="0.01" required value={originalPrice} onChange={e => setOriginalPrice(e.target.value)} placeholder="45000" className={inputClass} />
            </FormField>
          </div>

          <FormField label="Category">
            <select value={category} onChange={e => setCategory(e.target.value as Category)} className={inputClass}>
              <option value="cakes">Cakes</option>
              <option value="cosmetics">Cosmetics</option>
              <option value="foods">Foods</option>
              <option value="electronics">Electronics</option>
            </select>
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="Rating (0-5)">
              <input type="number" step="0.1" min="0" max="5" value={rating} onChange={e => setRating(e.target.value)} className={inputClass} />
            </FormField>
            <FormField label="Reviews Count">
              <input type="number" min="0" value={reviews} onChange={e => setReviews(e.target.value)} className={inputClass} />
            </FormField>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <button
              type="button"
              onClick={() => setTrending(!trending)}
              className={`w-12 h-6 rounded-full transition-colors relative ${trending ? 'bg-primary-500' : 'bg-neutral-200 dark:bg-neutral-600'}`}
            >
              <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${trending ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </button>
            <span className="text-sm font-medium text-neutral-600 dark:text-neutral-300">Show in Trending</span>
          </label>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl px-4 py-3">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl bg-neutral-100 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300 text-sm font-medium">
              Cancel
            </button>
            <motion.button whileTap={{ scale: 0.98 }} type="submit" disabled={saving} className="flex-1 py-3 rounded-xl bg-primary-500 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              {product ? 'Save Changes' : 'Add Product'}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

function FormField({ label, required, children }: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 block">
        {label}{required && <span className="text-red-400"> *</span>}
      </label>
      {children}
    </div>
  )
}

function OrdersTab({ orders, loading, onOrderUpdated }: {
  orders: Order[]
  loading: boolean
  onOrderUpdated: () => void
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [filter, setFilter] = useState<string>('all')
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null)
  const [receiptLoading, setReceiptLoading] = useState(false)

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter)

  const updateStatus = async (orderId: string, status: string) => {
    const success = await updateOrderStatus(orderId, status)
    if (success) onOrderUpdated()
  }

  const handleVerifyPayment = async (orderId: string, status: 'verified' | 'rejected') => {
    await verifyPayment(orderId, status)
    onOrderUpdated()
  }

  const handleViewReceipt = async (path: string) => {
    setReceiptLoading(true)
    const url = await getReceiptSignedUrl(path)
    setReceiptLoading(false)
    setReceiptUrl(url)
  }

  if (loading) {
    return (
      <div className="px-4">
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white dark:bg-neutral-800 rounded-2xl p-4 border border-neutral-100 dark:border-neutral-700">
              <div className="h-4 w-full shimmer-bg rounded mb-2" />
              <div className="h-3 w-2/3 shimmer-bg rounded" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="px-4">
        <div className="text-center py-16">
          <Bell className="w-14 h-14 text-neutral-200 dark:text-neutral-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-neutral-600 dark:text-neutral-400">No Orders Yet</h3>
          <p className="text-sm text-neutral-400 mt-1">When customers place orders, they'll appear here</p>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4">
      {/* Filter chips */}
      <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar">
        {['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize shrink-0 transition-colors ${
              filter === f ? 'bg-neutral-800 dark:bg-neutral-200 dark:text-neutral-900 text-white' : 'bg-white dark:bg-neutral-800 text-neutral-500 border border-neutral-100 dark:border-neutral-700'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Orders list */}
      <div className="space-y-3">
        {filtered.map(order => {
          const isExpanded = expandedId === order.id
          const orderDate = new Date(order.created_at).toLocaleString('en-US', {
            month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
          })

          return (
            <motion.div
              key={order.id}
              layout
              className="bg-white dark:bg-neutral-800 rounded-2xl border border-neutral-100 dark:border-neutral-700 overflow-hidden"
            >
              <button
                onClick={() => setExpandedId(isExpanded ? null : order.id)}
                className="w-full flex items-center gap-3 p-4 text-left"
              >
                <div className="w-10 h-10 rounded-lg bg-neutral-100 dark:bg-neutral-700 flex items-center justify-center shrink-0">
                  <ShoppingCart className="w-5 h-5 text-neutral-500 dark:text-neutral-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-200 truncate">{order.customer_name}</h4>
                  <p className="text-xs text-neutral-400">{orderDate} · {order.items_count} item{order.items_count !== 1 ? 's' : ''}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-primary-500">{formatPrice(Number(order.total_amount))}</p>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${STATUS_COLORS[order.status] ?? 'bg-neutral-100 text-neutral-600'}`}>
                    {order.status}
                  </span>
                </div>
                <ChevronRight className={`w-4 h-4 text-neutral-300 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 space-y-3 border-t border-neutral-50 dark:border-neutral-700 pt-3">
                      {/* Customer info */}
                      <div className="space-y-1.5">
                        <DetailRow label="Email" value={order.customer_email} />
                        {order.customer_phone && <DetailRow label="Phone" value={order.customer_phone} />}
                        {order.delivery_address && <DetailRow label="Address" value={order.delivery_address} />}
                        {order.notes && <DetailRow label="Notes" value={order.notes} />}
                      </div>

                      {/* Payment info */}
                      {order.payment_method && (
                        <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-3 space-y-1.5">
                          <p className="text-xs font-bold text-green-700 dark:text-green-400">Payment Details</p>
                          <DetailRow label="Method" value="Cash on Delivery" />
                          <DetailRow label="Delivery Fee" value="Free" />
                          <DetailRow label="Total to Collect" value={formatPrice(Number(order.total_amount))} />
                          <div className="flex items-center justify-between pt-1">
                            <span className="text-sm text-neutral-400">Payment Status</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              order.status === 'delivered'
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                            }`}>
                              {order.status === 'delivered' ? 'Paid' : 'Pending'}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Items */}
                      <div>
                        <p className="text-xs font-bold text-neutral-500 dark:text-neutral-400 mb-2">Items Ordered</p>
                        <div className="space-y-2">
                          {(order.items ?? []).map(item => (
                            <div key={item.id} className="flex items-center gap-2.5">
                              <div className="w-10 h-10 rounded-lg overflow-hidden bg-neutral-100 dark:bg-neutral-700 shrink-0">
                                {item.product_image && (
                                  <img src={item.product_image} alt={item.product_name} className="w-full h-full object-cover" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-neutral-700 dark:text-neutral-200 truncate">{item.product_name}</p>
                                <p className="text-xs text-neutral-400">Qty: {item.quantity} · {formatPrice(Number(item.price))}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Status controls */}
                      <div>
                        <p className="text-xs font-bold text-neutral-500 dark:text-neutral-400 mb-2">Update Status</p>
                        <div className="flex gap-1.5 flex-wrap">
                          {['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map(s => (
                            <button
                              key={s}
                              onClick={() => updateStatus(order.id, s)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                                order.status === s
                                  ? STATUS_COLORS[s]
                                  : 'bg-neutral-100 dark:bg-neutral-700 text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-600'
                              }`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}
      </div>

      {/* Receipt viewer modal */}
      <AnimatePresence>
        {receiptUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setReceiptUrl(null)}
            className="fixed inset-0 z-[200] bg-black/80 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={e => e.stopPropagation()}
              className="relative max-w-sm w-full"
            >
              <button
                onClick={() => setReceiptUrl(null)}
                className="absolute -top-10 right-0 w-9 h-9 flex items-center justify-center bg-white/20 rounded-full"
              >
                <X className="w-5 h-5 text-white" />
              </button>
              <img src={receiptUrl} alt="Payment Receipt" className="w-full rounded-2xl" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2 text-sm">
      <span className="text-neutral-400 dark:text-neutral-500 min-w-[60px]">{label}:</span>
      <span className="text-neutral-700 dark:text-neutral-200">{value}</span>
    </div>
  )
}

function UsersTab({ users, onRefresh }: { users: AdminUser[]; onRefresh: () => void }) {
  useEffect(() => { onRefresh() }, [])

  return (
    <div className="px-4">
      <div className="bg-white dark:bg-neutral-800 rounded-2xl p-4 border border-neutral-100 dark:border-neutral-700 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">{users.length}</p>
            <p className="text-xs text-neutral-400">Registered Users</p>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {users.map(u => (
          <div key={u.id} className="flex items-center gap-3 bg-white dark:bg-neutral-800 rounded-xl p-3 border border-neutral-100 dark:border-neutral-700">
            <div className="w-10 h-10 rounded-full bg-neutral-100 dark:bg-neutral-700 flex items-center justify-center shrink-0">
              <span className="text-sm font-bold text-neutral-500 dark:text-neutral-400">
                {(u.full_name || u.email)[0].toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-200 truncate">
                {u.full_name || u.email.split('@')[0]}
              </h4>
              <p className="text-xs text-neutral-400 truncate">{u.email}</p>
            </div>
            <div className="text-right shrink-0">
              <span className="text-[10px] font-bold text-neutral-400 capitalize bg-neutral-100 dark:bg-neutral-700 px-2 py-0.5 rounded-full">
                {u.provider}
              </span>
              <p className="text-[10px] text-neutral-300 mt-1">
                {new Date(u.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </p>
            </div>
          </div>
        ))}
      </div>

      {users.length === 0 && (
        <div className="text-center py-12">
          <Users className="w-12 h-12 text-neutral-200 dark:text-neutral-600 mx-auto mb-2" />
          <p className="text-sm text-neutral-400">No registered users yet</p>
        </div>
      )}
    </div>
  )
}

function ComplaintsTab({ complaints, onRefresh }: { complaints: Complaint[]; onRefresh: () => void }) {
  useEffect(() => { onRefresh() }, [])

  const updateStatus = async (id: string, status: 'open' | 'resolved' | 'closed') => {
    await updateComplaintStatus(id, status)
    onRefresh()
  }

  if (complaints.length === 0) {
    return (
      <div className="px-4">
        <div className="text-center py-16">
          <MessageSquare className="w-14 h-14 text-neutral-200 dark:text-neutral-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-neutral-600 dark:text-neutral-400">No Complaints</h3>
          <p className="text-sm text-neutral-400 mt-1">Customer feedback will appear here</p>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 space-y-3">
      {complaints.map(c => (
        <div key={c.id} className="bg-white dark:bg-neutral-800 rounded-2xl p-4 border border-neutral-100 dark:border-neutral-700">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-200">{c.subject}</h4>
              <p className="text-xs text-neutral-400 mt-0.5">{c.name} · {c.email}</p>
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
              c.status === 'open' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
              c.status === 'resolved' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
              'bg-neutral-100 text-neutral-500 dark:bg-neutral-700 dark:text-neutral-400'
            }`}>
              {c.status}
            </span>
          </div>
          <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">{c.message}</p>
          <p className="text-[10px] text-neutral-300 mt-2">
            {new Date(c.created_at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
          </p>
          <div className="flex gap-1.5 mt-3">
            <button onClick={() => updateStatus(c.id, 'resolved')} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400">
              Mark Resolved
            </button>
            <button onClick={() => updateStatus(c.id, 'closed')} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-neutral-100 dark:bg-neutral-700 text-neutral-500">
              Close
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

function SocialLinksTab() {
  const [links, setLinks] = useState<SocialLink[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<SocialLink | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const fetchLinks = async () => {
    setLoading(true)
    const data = await fetchAdminSocialLinks()
    setLinks(data ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchLinks() }, [])

  const handleDelete = async (id: string) => {
    const { error } = await adminDeleteSocialLink(id)
    if (!error) {
      setDeleteId(null)
      fetchLinks()
    }
  }

  const handleToggleActive = async (link: SocialLink) => {
    await adminUpdateSocialLink(link.id, { is_active: !link.is_active })
    fetchLinks()
  }

  if (loading) {
    return (
      <div className="px-4 space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-white dark:bg-neutral-800 rounded-2xl p-4 border border-neutral-100 dark:border-neutral-700">
            <div className="h-12 w-full shimmer-bg rounded" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="px-4">
      <div className="bg-primary-50 dark:bg-primary-900/20 border border-primary-100 dark:border-primary-800 rounded-xl p-3 mb-4 flex items-start gap-2.5">
        <Share2 className="w-4 h-4 text-primary-500 shrink-0 mt-0.5" />
        <p className="text-xs text-primary-700 dark:text-primary-400 leading-relaxed">
          Add links to your TikTok, Facebook, Instagram, WhatsApp and other social media pages. Users will see these in the "Connect With Us" section.
        </p>
      </div>

      <button
        onClick={() => { setEditing(null); setShowForm(true) }}
        className="w-full bg-primary-500 text-white font-semibold py-3 rounded-2xl flex items-center justify-center gap-2 mb-4 hover:bg-primary-600 transition-colors"
      >
        <Plus className="w-4 h-4" /> Add Social Link
      </button>

      {links.length > 0 && (
        <div className="space-y-2">
          {links.map(link => (
            <div key={link.id} className="flex items-center gap-3 bg-white dark:bg-neutral-800 rounded-xl p-3 border border-neutral-100 dark:border-neutral-700">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ background: getPlatformBg(link.platform) }}>
                <span className="text-white font-bold text-sm uppercase">{link.platform[0]}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-200 truncate">{link.label}</h4>
                  {!link.is_active && (
                    <span className="text-[9px] font-bold text-neutral-400 bg-neutral-100 dark:bg-neutral-700 px-1.5 py-0.5 rounded">HIDDEN</span>
                  )}
                </div>
                <p className="text-xs text-neutral-400 truncate">{link.url}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleToggleActive(link)}
                  className={`w-8 h-8 flex items-center justify-center rounded-lg transition-colors ${link.is_active ? 'text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20' : 'text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-700'}`}
                >
                  {link.is_active ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => { setEditing(link); setShowForm(true) }}
                  className="w-8 h-8 flex items-center justify-center text-neutral-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeleteId(link.id)}
                  className="w-8 h-8 flex items-center justify-center text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {links.length === 0 && (
        <div className="text-center py-12">
          <Share2 className="w-12 h-12 text-neutral-200 dark:text-neutral-600 mx-auto mb-2" />
          <p className="text-sm text-neutral-400">No social links added yet</p>
        </div>
      )}

      <AnimatePresence>
        {showForm && (
          <SocialLinkForm
            link={editing}
            onClose={() => { setShowForm(false); setEditing(null) }}
            onSaved={() => { setShowForm(false); setEditing(null); fetchLinks() }}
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
              <h3 className="text-base font-bold text-neutral-800 dark:text-neutral-100 text-center">Delete Link?</h3>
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

function getPlatformBg(platform: string): string {
  const colors: Record<string, string> = {
    tiktok: '#000000', facebook: '#1877F2', instagram: '#E4405F',
    whatsapp: '#25D366', youtube: '#FF0000', twitter: '#000000',
    telegram: '#0088CC', snapchat: '#FFFC00', website: '#F97316',
  }
  return colors[platform] ?? '#F97316'
}

function SocialLinkForm({ link, onClose, onSaved }: {
  link: SocialLink | null
  onClose: () => void
  onSaved: () => void
}) {
  const [platform, setPlatform] = useState(link?.platform ?? 'tiktok')
  const [label, setLabel] = useState(link?.label ?? '')
  const [url, setUrl] = useState(link?.url ?? '')
  const [isActive, setIsActive] = useState(link?.is_active ?? true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const platformInfo = SOCIAL_PLATFORMS.find(p => p.value === platform)
    const payload = {
      platform,
      label: label || platformInfo?.label || platform,
      url,
      icon: platformInfo?.icon ?? 'link',
      is_active: isActive,
      sort_order: link?.sort_order ?? 0,
    }

    if (!url) {
      setError('Please enter the URL.')
      setSaving(false)
      return
    }

    let result
    if (link) {
      result = await adminUpdateSocialLink(link.id, payload)
    } else {
      result = await adminCreateSocialLink(payload)
    }

    if (result.error) {
      setError(result.error)
      setSaving(false)
      return
    }

    setSaving(false)
    onSaved()
  }

  const inputClass = 'w-full bg-white dark:bg-neutral-700 border border-neutral-200 dark:border-neutral-600 rounded-xl px-4 py-3 text-sm text-neutral-700 dark:text-neutral-200 placeholder:text-neutral-300 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900/20 transition-all'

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
          <h3 className="text-base font-bold text-neutral-800 dark:text-neutral-100">{link ? 'Edit Link' : 'Add Social Link'}</h3>
          <button onClick={onClose} className="w-9 h-9 flex items-center justify-center bg-neutral-100 dark:bg-neutral-700 rounded-full">
            <X className="w-5 h-5 text-neutral-600 dark:text-neutral-300" />
          </button>
        </div>
        <form onSubmit={handleSave} className="p-4 space-y-3 pb-8">
          <div>
            <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 block">Platform</label>
            <select value={platform} onChange={e => setPlatform(e.target.value)} className={inputClass}>
              {SOCIAL_PLATFORMS.map(p => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 block">Display Name</label>
            <input type="text" value={label} onChange={e => setLabel(e.target.value)} placeholder="e.g. Our TikTok Page" className={inputClass} />
          </div>
          <div>
            <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 block">Link URL</label>
            <input type="url" required value={url} onChange={e => setUrl(e.target.value)} placeholder="https://tiktok.com/@patemporium" className={inputClass} />
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <button
              type="button"
              onClick={() => setIsActive(!isActive)}
              className={`w-12 h-6 rounded-full transition-colors relative ${isActive ? 'bg-primary-500' : 'bg-neutral-200 dark:bg-neutral-600'}`}
            >
              <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${isActive ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </button>
            <span className="text-sm font-medium text-neutral-600 dark:text-neutral-300">Visible to users</span>
          </label>
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl px-4 py-3">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}
          <button type="submit" disabled={saving} className="w-full bg-primary-500 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 disabled:opacity-60">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            {link ? 'Save Changes' : 'Add Link'}
          </button>
        </form>
      </motion.div>
    </motion.div>
  )
}
