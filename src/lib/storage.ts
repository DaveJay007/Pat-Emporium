import { supabase } from './supabase'

export async function uploadProductImage(file: File): Promise<{ url: string | null; error: string | null }> {
  const ext = file.name.split('.').pop() || 'jpg'
  const fileName = `product-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

  const { error } = await supabase.storage
    .from('product-images')
    .upload(fileName, file, { contentType: file.type })

  if (error) {
    return { url: null, error: error.message }
  }

  const { data } = supabase.storage
    .from('product-images')
    .getPublicUrl(fileName)

  return { url: data.publicUrl, error: null }
}

export async function uploadPaymentReceipt(file: File): Promise<{ path: string | null; error: string | null }> {
  const ext = file.name.split('.').pop() || 'jpg'
  const fileName = `receipt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

  const { error } = await supabase.storage
    .from('payment-receipts')
    .upload(fileName, file, { contentType: file.type })

  if (error) {
    return { path: null, error: error.message }
  }

  return { path: fileName, error: null }
}

export async function getReceiptUrl(path: string): Promise<string | null> {
  const { data } = await supabase.storage
    .from('payment-receipts')
    .createSignedUrl(path, 3600)

  return data?.signedUrl ?? null
}
