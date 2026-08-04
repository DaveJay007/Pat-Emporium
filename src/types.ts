export type Category = 'cakes' | 'cosmetics' | 'foods' | 'electronics'

export interface Product {
  id: string
  name: string
  description: string
  price: number
  original_price: number
  image_url: string
  category: Category
  rating: number
  reviews: number
  trending: boolean
  created_at: string
}

export interface CartItem extends Product {
  quantity: number
}

export const CATEGORIES: { id: Category; label: string; icon: string }[] = [
  { id: 'cakes', label: 'Cakes', icon: 'cake' },
  { id: 'cosmetics', label: 'Cosmetics', icon: 'cosmetics' },
  { id: 'foods', label: 'Foods', icon: 'food' },
  { id: 'electronics', label: 'Electronics', icon: 'electronics' },
]

export const formatPrice = (price: number): string => {
  return `Le ${price.toLocaleString('en-SL', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
}

export const BUSINESS_INFO = {
  email: 'coleemmanuel504@gmail.com',
  address: '8D Off Beach Road, Aberdeen, Freetown, Sierra Leone',
  phone1: '075713302',
  phone2: '088910567',
  orangeMoneyNumber: '075713302',
  afriMoneyNumber: '088910567',
}

// Payment is now cash-on-delivery only — no online payment methods

export interface SocialLink {
  id: string
  platform: string
  label: string
  url: string
  icon: string
  is_active: boolean
  sort_order: number
  created_at: string
}

export const SOCIAL_PLATFORMS = [
  { value: 'tiktok', label: 'TikTok', icon: 'tiktok' },
  { value: 'facebook', label: 'Facebook', icon: 'facebook' },
  { value: 'instagram', label: 'Instagram', icon: 'instagram' },
  { value: 'whatsapp', label: 'WhatsApp', icon: 'whatsapp' },
  { value: 'youtube', label: 'YouTube', icon: 'youtube' },
  { value: 'twitter', label: 'Twitter / X', icon: 'twitter' },
  { value: 'telegram', label: 'Telegram', icon: 'telegram' },
  { value: 'snapchat', label: 'Snapchat', icon: 'snapchat' },
  { value: 'website', label: 'Website', icon: 'link' },
]
