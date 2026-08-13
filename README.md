products/
  {productId}/
    name: string
    description: string
    price: number
    stock: number
    code: string
    barcode: string
    category: string
    supplierId: string
    reorderLevel: number
    imageUrl: string
    createdAt: timestamp
    updatedAt: timestamp
    createdBy: string

sales/
  {saleId}/
    invoiceNumber: string
    date: timestamp
    customerName: string
    customerPhone: string
    items: array
    subtotal: number
    discount: number
    total: number
    paid: number
    change: number
    paymentMethod: string
    userId: string
    userName: string
    createdAt: timestamp

customers/
  {customerId}/
    name: string
    phone: string
    email: string
    address: string
    totalPurchases: number
    invoiceCount: number
    lastVisit: timestamp
    createdAt: timestamp

suppliers/
  {supplierId}/
    name: string
    phone: string
    email: string
    address: string
    productCount: number
    totalSupplies: number
    createdAt: timestamp

expenses/
  {expenseId}/
    description: string
    amount: number
    category: string
    date: timestamp
    createdAt: timestamp

returns/
  {returnId}/
    invoiceNumber: string
    date: timestamp
    customerName: string
    items: array
    totalAmount: number
    reason: string
    createdAt: timestamp

users/
  {userId}/
    email: string
    fullName: string
    role: string
    isOnline: boolean
    lastLogin: timestamp
    createdAt: timestamp

settings/
  store/
    storeName: string
    storePhone: string
    storeAddress: string
    storeLocation: string
    storeDescription: string
    ownerName: string
    ownerAge: number
    ownerPhone: string
    ownerEmail: string
    ownerBio: string

notifications/
  {notificationId}/
    title: string
    message: string
    type: string
    read: boolean
    userId: string
    createdAt: timestamp

activity_logs/
  {logId}/
    action: string
    details: string
    userId: string
    userName: string
    createdAt: timestamp

backups/
  {backupId}/
    products: array
    customers: array
    suppliers: array
    expenses: array
    settings: object
    createdAt: timestamp
    createdBy: string