import { Product, Category } from '../types'

const ADMIN_USERNAME = 'admin'
const ADMIN_PASSCODE = 'PatEmporium@Sierra2025!Secure'

function getFunctionUrl() {
  const url = import.meta.env.VITE_SUPABASE_URL as string
  return `${url}/functions/v1/admin-api`
}

function getHeaders() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
  }
}

async function callAdmin(action: string, extra: Record<string, unknown> = {}): Promise<any> {
  const res = await fetch(getFunctionUrl(), {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ action, ...extra }),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error ?? `Server returned ${res.status}`)
  }
  return await res.json()
}

export async function verifyAdmin(username: string, passcode: string): Promise<{ valid: boolean; error: string | null }> {
  try {
    const data = await callAdmin('verify', { username, passcode })
    return { valid: data.valid === true, error: null }
  } catch (err) {
    return { valid: false, error: String(err) }
  }
}

export interface AdminStats {
  productCount: number
  orderCount: number
  pendingOrders: number
  userCount: number
  openComplaints: number
  trendingCount: number
  totalRevenue: number
}

export async function fetchAdminStats(): Promise<AdminStats | null> {
  try {
    return await callAdmin('stats', { username: ADMIN_USERNAME, passcode: ADMIN_PASSCODE })
  } catch {
    return null
  }
}

export interface AdminUser {
  id: string
  email: string
  created_at: string
  full_name: string | null
  provider: string
  last_sign_in_at: string | null
}

export async function fetchAdminUsers(): Promise<AdminUser[] | null> {
  try {
    const data = await callAdmin('users', { username: ADMIN_USERNAME, passcode: ADMIN_PASSCODE })
    return data.users
  } catch {
    return null
  }
}

export async function adminCreateProduct(product: {
  name: string
  description: string
  price: number
  original_price: number
  image_url: string
  category: Category
  trending: boolean
  rating: number
  reviews: number
}): Promise<{ success: boolean; error: string | null }> {
  try {
    await callAdmin('product-create', { username: ADMIN_USERNAME, passcode: ADMIN_PASSCODE, product })
    return { success: true, error: null }
  } catch (err) {
    return { success: false, error: String(err) }
  }
}

export async function adminUpdateProduct(id: string, product: Partial<Product>): Promise<{ success: boolean; error: string | null }> {
  try {
    await callAdmin('product-update', { username: ADMIN_USERNAME, passcode: ADMIN_PASSCODE, id, product })
    return { success: true, error: null }
  } catch (err) {
    return { success: false, error: String(err) }
  }
}

export async function adminDeleteProduct(id: string): Promise<{ success: boolean; error: string | null }> {
  try {
    await callAdmin('product-delete', { username: ADMIN_USERNAME, passcode: ADMIN_PASSCODE, id })
    return { success: true, error: null }
  } catch (err) {
    return { success: false, error: String(err) }
  }
}

export interface AdminOrder {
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
  items?: AdminOrderItem[]
}

export interface AdminOrderItem {
  id: string
  product_name: string
  product_image: string
  price: number
  quantity: number
}

export async function fetchAdminOrders(): Promise<AdminOrder[] | null> {
  try {
    const data = await callAdmin('orders', { username: ADMIN_USERNAME, passcode: ADMIN_PASSCODE })
    return data.orders
  } catch {
    return null
  }
}

export async function updateOrderStatus(orderId: string, status: string): Promise<boolean> {
  try {
    await callAdmin('order-status', { username: ADMIN_USERNAME, passcode: ADMIN_PASSCODE, orderId, status })
    return true
  } catch {
    return false
  }
}

export async function verifyPayment(orderId: string, status: 'verified' | 'rejected'): Promise<boolean> {
  try {
    await callAdmin('verify-payment', { username: ADMIN_USERNAME, passcode: ADMIN_PASSCODE, orderId, status })
    return true
  } catch {
    return false
  }
}

export async function fetchComplaints(): Promise<any[] | null> {
  try {
    const data = await callAdmin('complaints', { username: ADMIN_USERNAME, passcode: ADMIN_PASSCODE })
    return data.complaints
  } catch {
    return null
  }
}

export async function updateComplaintStatus(complaintId: string, status: 'open' | 'resolved' | 'closed'): Promise<boolean> {
  try {
    await callAdmin('complaint-status', { username: ADMIN_USERNAME, passcode: ADMIN_PASSCODE, complaintId, status })
    return true
  } catch {
    return false
  }
}

export async function getReceiptSignedUrl(path: string): Promise<string | null> {
  try {
    const data = await callAdmin('receipt-url', { username: ADMIN_USERNAME, passcode: ADMIN_PASSCODE, path })
    return data.url ?? null
  } catch {
    return null
  }
}

export async function fetchAdminSocialLinks(): Promise<any[] | null> {
  try {
    const data = await callAdmin('social-links', { username: ADMIN_USERNAME, passcode: ADMIN_PASSCODE })
    return data.links
  } catch {
    return null
  }
}

export async function adminCreateSocialLink(link: {
  platform: string
  label: string
  url: string
  icon: string
  is_active: boolean
  sort_order: number
}): Promise<{ success: boolean; error: string | null }> {
  try {
    await callAdmin('social-link-create', { username: ADMIN_USERNAME, passcode: ADMIN_PASSCODE, link })
    return { success: true, error: null }
  } catch (err) {
    return { success: false, error: String(err) }
  }
}

export async function adminUpdateSocialLink(id: string, link: Partial<{
  platform: string
  label: string
  url: string
  icon: string
  is_active: boolean
  sort_order: number
}>): Promise<{ success: boolean; error: string | null }> {
  try {
    await callAdmin('social-link-update', { username: ADMIN_USERNAME, passcode: ADMIN_PASSCODE, id, link })
    return { success: true, error: null }
  } catch (err) {
    return { success: false, error: String(err) }
  }
}

export async function adminDeleteSocialLink(id: string): Promise<{ success: boolean; error: string | null }> {
  try {
    await callAdmin('social-link-delete', { username: ADMIN_USERNAME, passcode: ADMIN_PASSCODE, id })
    return { success: true, error: null }
  } catch (err) {
    return { success: false, error: String(err) }
  }
}
