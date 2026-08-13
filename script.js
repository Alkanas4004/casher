/* ============================================
   كاشير البقالة الاحترافي - Grocery POS Pro Max
   ملف الجافاسكريبت الرئيسي
   الإصدار: 2.0.1
   ============================================ */

/* ==================== FIREBASE CONFIGURATION ==================== */
const firebaseConfig = {
  apiKey: "AIzaSyBVc76ogxOgOOAvQtTK6K7eSUCOlroaiqQ",
  authDomain: "app-system-35210.firebaseapp.com",
  projectId: "app-system-35210",
  storageBucket: "app-system-35210.firebasestorage.app",
  messagingSenderId: "363009494893",
  appId: "1:363009494893:web:a11dd634918adc0206d464"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();
const messaging = firebase.messaging();

/* ==================== CONSTANTS ==================== */
const COLLECTIONS = {
  PRODUCTS: 'products',
  SALES: 'sales',
  CUSTOMERS: 'customers',
  SUPPLIERS: 'suppliers',
  EXPENSES: 'expenses',
  RETURNS: 'returns',
  USERS: 'users',
  SETTINGS: 'settings',
  NOTIFICATIONS: 'notifications',
  ACTIVITY_LOGS: 'activity_logs',
  CATEGORIES: 'categories',
  INVOICES: 'invoices',
  BACKUPS: 'backups'
};

const USER_ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  USER: 'user'
};

const PAYMENT_METHODS = {
  CASH: 'cash',
  CARD: 'card',
  WALLET: 'wallet',
  CREDIT: 'credit'
};

const STOCK_STATUS = {
  AVAILABLE: 'available',
  LOW: 'low',
  OUT: 'out'
};

const NOTIFICATION_TYPES = {
  PRODUCT_ADDED: 'product_added',
  PRODUCT_UPDATED: 'product_updated',
  PRICE_CHANGED: 'price_changed',
  STOCK_LOW: 'stock_low',
  STOCK_OUT: 'stock_out',
  SALE_COMPLETED: 'sale_completed',
  USER_ADDED: 'user_added',
  USER_UPDATED: 'user_updated',
  USER_DELETED: 'user_deleted',
  SETTINGS_UPDATED: 'settings_updated',
  BACKUP_CREATED: 'backup_created',
  BACKUP_RESTORED: 'backup_restored',
  CUSTOMER_ADDED: 'customer_added',
  SUPPLIER_ADDED: 'supplier_added',
  EXPENSE_ADDED: 'expense_added',
  RETURN_ADDED: 'return_added'
};

/* ==================== STATE MANAGEMENT ==================== */
let currentUser = null;
let userRole = null;
let userData = null;
let currentView = 'cashier';
let activeCategory = 'الكل';
let cart = [];
let currentInvoiceNumber = 1;
let selectedPaymentMethod = PAYMENT_METHODS.CASH;
let products = [];
let customers = [];
let suppliers = [];
let expenses = [];
let sales = [];
let returns = [];
let notifications = [];
let settings = null;
let categories = [];
let activityLogs = [];
let isOnline = navigator.onLine;
let searchTimeout = null;
let barcodeScannerActive = false;
let voiceRecognition = null;
let imageFile = null;
let editingProductId = null;
let editingCustomerId = null;
let editingSupplierId = null;
let editingExpenseId = null;
let lastVisibleProduct = null;
let productsLoaded = false;
let isLoadingMore = false;
let currentFilter = {
  search: '',
  category: '',
  status: '',
  fromDate: '',
  toDate: '',
  paymentMethod: ''
};

/* ==================== DOM ELEMENTS ==================== */
const DOM = {
  splashScreen: document.getElementById('splashScreen'),
  loginScreen: document.getElementById('loginScreen'),
  mainApp: document.getElementById('mainApp'),
  loginForm: document.getElementById('loginForm'),
  loginUsername: document.getElementById('loginUsername'),
  loginPassword: document.getElementById('loginPassword'),
  loginBtn: document.getElementById('loginBtn'),
  loginError: document.getElementById('loginError'),
  togglePassword: document.getElementById('togglePassword'),
  rememberMe: document.getElementById('rememberMe'),
  forgotPassword: document.getElementById('forgotPassword'),
  userRoleDisplay: document.getElementById('userRoleDisplay'),
  menuToggle: document.getElementById('menuToggle'),
  navLinks: document.getElementById('navLinks'),
  notificationContainer: document.getElementById('notificationContainer'),
  toast: document.getElementById('toast'),
  toastTitle: document.getElementById('toastTitle'),
  toastMessage: document.getElementById('toastMessage'),
  printArea: document.getElementById('printArea'),
  
  // Cashier View
  searchInput: document.getElementById('searchInput'),
  clearSearch: document.getElementById('clearSearch'),
  voiceSearchBtn: document.getElementById('voiceSearchBtn'),
  catChips: document.getElementById('catChips'),
  productGrid: document.getElementById('productGrid'),
  productCount: document.getElementById('productCount'),
  refreshProducts: document.getElementById('refreshProducts'),
  scanBarcode: document.getElementById('scanBarcode'),
  gridViewBtn: document.getElementById('gridViewBtn'),
  listViewBtn: document.getElementById('listViewBtn'),
  cartList: document.getElementById('cartList'),
  cartCount: document.getElementById('cartCount'),
  subtotalDisplay: document.getElementById('subtotalDisplay'),
  discountInput: document.getElementById('discountInput'),
  totalDisplay: document.getElementById('totalDisplay'),
  paidInput: document.getElementById('paidInput'),
  changeDisplay: document.getElementById('changeDisplay'),
  checkoutBtn: document.getElementById('checkoutBtn'),
  invoiceNumber: document.getElementById('invoiceNumber'),
  customerName: document.getElementById('customerName'),
  customerPhone: document.getElementById('customerPhone'),
  newInvoiceBtn: document.getElementById('newInvoiceBtn'),
  
  // Inventory View
  inventorySearch: document.getElementById('inventorySearch'),
  inventoryCategoryFilter: document.getElementById('inventoryCategoryFilter'),
  inventoryStatusFilter: document.getElementById('inventoryStatusFilter'),
  inventoryTableBody: document.getElementById('inventoryTableBody'),
  addProductBtn: document.getElementById('addProductBtn'),
  exportInventoryBtn: document.getElementById('exportInventoryBtn'),
  totalProducts: document.getElementById('totalProducts'),
  lowStockProducts: document.getElementById('lowStockProducts'),
  outOfStockProducts: document.getElementById('outOfStockProducts'),
  inventoryValue: document.getElementById('inventoryValue'),
  inventoryBadge: document.getElementById('inventoryBadge'),
  
  // Reports View
  fromDate: document.getElementById('fromDate'),
  toDate: document.getElementById('toDate'),
  paymentFilter: document.getElementById('paymentFilter'),
  applyFilterBtn: document.getElementById('applyFilterBtn'),
  resetFilterBtn: document.getElementById('resetFilterBtn'),
  reportsTableBody: document.getElementById('reportsTableBody'),
  exportReportBtn: document.getElementById('exportReportBtn'),
  reportInvoices: document.getElementById('reportInvoices'),
  reportTotal: document.getElementById('reportTotal'),
  reportTopProduct: document.getElementById('reportTopProduct'),
  reportAverage: document.getElementById('reportAverage'),
  
  // Customers View
  addCustomerBtn: document.getElementById('addCustomerBtn'),
  customersTableBody: document.getElementById('customersTableBody'),
  totalCustomers: document.getElementById('totalCustomers'),
  activeCustomers: document.getElementById('activeCustomers'),
  
  // Suppliers View
  addSupplierBtn: document.getElementById('addSupplierBtn'),
  suppliersTableBody: document.getElementById('suppliersTableBody'),
  
  // Expenses View
  addExpenseBtn: document.getElementById('addExpenseBtn'),
  expensesTableBody: document.getElementById('expensesTableBody'),
  totalExpenses: document.getElementById('totalExpenses'),
  monthlyExpenses: document.getElementById('monthlyExpenses'),
  
  // Returns View
  returnsTableBody: document.getElementById('returnsTableBody'),
  
  // Profile View
  profileAvatar: document.getElementById('profileAvatar'),
  profileName: document.getElementById('profileName'),
  profileRole: document.getElementById('profileRole'),
  profileEmail: document.getElementById('profileEmail'),
  profileDate: document.getElementById('profileDate'),
  profileLastLogin: document.getElementById('profileLastLogin'),
  profileFullName: document.getElementById('profileFullName'),
  profilePhone: document.getElementById('profilePhone'),
  profileAddress: document.getElementById('profileAddress'),
  profileNewPassword: document.getElementById('profileNewPassword'),
  profileForm: document.getElementById('profileForm'),
  
  // Admin View
  addUserBtn: document.getElementById('addUserBtn'),
  usersTableBody: document.getElementById('usersTableBody'),
  storeSettingsForm: document.getElementById('storeSettingsForm'),
  notificationsList: document.getElementById('notificationsList'),
  createBackupBtn: document.getElementById('createBackupBtn'),
  restoreBackupBtn: document.getElementById('restoreBackupBtn'),
  lastBackupDate: document.getElementById('lastBackupDate'),
  
  // Store Settings
  storeName: document.getElementById('storeName'),
  storePhone: document.getElementById('storePhone'),
  storeAddress: document.getElementById('storeAddress'),
  storeLocation: document.getElementById('storeLocation'),
  storeDescription: document.getElementById('storeDescription'),
  ownerName: document.getElementById('ownerName'),
  ownerAge: document.getElementById('ownerAge'),
  ownerPhone: document.getElementById('ownerPhone'),
  ownerEmail: document.getElementById('ownerEmail'),
  ownerBio: document.getElementById('ownerBio'),
  
  // Modals
  productModal: document.getElementById('productModal'),
  productForm: document.getElementById('productForm'),
  productImage: document.getElementById('productImage'),
  imagePreview: document.getElementById('imagePreview'),
  productName: document.getElementById('productName'),
  productDescription: document.getElementById('productDescription'),
  productPrice: document.getElementById('productPrice'),
  productStock: document.getElementById('productStock'),
  productCode: document.getElementById('productCode'),
  productBarcode: document.getElementById('productBarcode'),
  productCategory: document.getElementById('productCategory'),
  productSupplier: document.getElementById('productSupplier'),
  productReorderLevel: document.getElementById('productReorderLevel'),
  modalTitle: document.getElementById('modalTitle'),
  saveProductBtn: document.getElementById('saveProductBtn'),
  
  customerModal: document.getElementById('customerModal'),
  customerForm: document.getElementById('customerForm'),
  customerFullName: document.getElementById('customerFullName'),
  customerPhoneNumber: document.getElementById('customerPhoneNumber'),
  customerEmail: document.getElementById('customerEmail'),
  customerAddress: document.getElementById('customerAddress'),
  customerModalTitle: document.getElementById('customerModalTitle'),
  
  supplierModal: document.getElementById('supplierModal'),
  supplierForm: document.getElementById('supplierForm'),
  supplierName: document.getElementById('supplierName'),
  supplierPhone: document.getElementById('supplierPhone'),
  supplierEmail: document.getElementById('supplierEmail'),
  supplierAddress: document.getElementById('supplierAddress'),
  supplierModalTitle: document.getElementById('supplierModalTitle'),
  
  expenseModal: document.getElementById('expenseModal'),
  expenseForm: document.getElementById('expenseForm'),
  expenseDescription: document.getElementById('expenseDescription'),
  expenseAmount: document.getElementById('expenseAmount'),
  expenseCategory: document.getElementById('expenseCategory'),
  
  invoiceModal: document.getElementById('invoiceModal'),
  invoiceDetails: document.getElementById('invoiceDetails'),
  
  confirmModal: document.getElementById('confirmModal'),
  confirmTitle: document.getElementById('confirmTitle'),
  confirmMessage: document.getElementById('confirmMessage'),
  confirmActionBtn: document.getElementById('confirmActionBtn')
};

/* ==================== UTILITY FUNCTIONS ==================== */
function formatCurrency(amount) {
  return Number(amount).toFixed(2) + ' ج.م';
}

function formatNumber(number) {
  return Number(number).toLocaleString('ar-EG');
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function formatDateTime(date) {
  return new Date(date).toLocaleString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function formatTime(date) {
  return new Date(date).toLocaleTimeString('ar-EG', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function generateInvoiceNumber() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
  return `INV-${year}${month}${day}-${random}`;
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

function sanitizeInput(input) {
  const div = document.createElement('div');
  div.textContent = input;
  return div.innerHTML;
}

function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}

function showToast(title, message, type = 'success') {
  DOM.toastTitle.textContent = title;
  DOM.toastMessage.textContent = message;
  
  const toastIcon = DOM.toast.querySelector('.toast-icon i');
  if (type === 'success') {
    toastIcon.className = 'fas fa-check-circle';
    toastIcon.style.color = 'var(--success)';
  } else if (type === 'error') {
    toastIcon.className = 'fas fa-exclamation-circle';
    toastIcon.style.color = 'var(--danger)';
  } else if (type === 'warning') {
    toastIcon.className = 'fas fa-exclamation-triangle';
    toastIcon.style.color = 'var(--warning)';
  } else if (type === 'info') {
    toastIcon.className = 'fas fa-info-circle';
    toastIcon.style.color = 'var(--info)';
  }
  
  DOM.toast.classList.add('show');
  setTimeout(() => {
    DOM.toast.classList.remove('show');
  }, 3000);
}

function showNotification(title, message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `notification-item ${type}`;
  notification.innerHTML = `
    <div class="notification-icon ${type}">
      <i class="fas fa-${type === 'add' ? 'plus' : type === 'update' ? 'sync' : type === 'price' ? 'tag' : type === 'delete' ? 'trash' : 'info'}"></i>
    </div>
    <div class="notification-content">
      <h4>${title}</h4>
      <p>${message}</p>
    </div>
    <span class="notification-time">${formatTime(new Date())}</span>
  `;
  
  DOM.notificationContainer.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'fadeOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 5000);
}

function showConfirmModal(title, message, action, type = 'confirm') {
  DOM.confirmTitle.textContent = title;
  DOM.confirmMessage.textContent = message;
  DOM.confirmActionBtn.className = 'confirm-btn';
  
  if (type === 'danger') {
    DOM.confirmActionBtn.classList.add('danger');
  }
  
  DOM.confirmActionBtn.onclick = () => {
    closeConfirmModal();
    action();
  };
  
  document.getElementById('confirmModal').classList.add('active');
}

function closeConfirmModal() {
  document.getElementById('confirmModal').classList.remove('active');
}

function closeToast() {
  DOM.toast.classList.remove('show');
}

function closeProductModal() {
  DOM.productModal.classList.remove('active');
  DOM.productForm.reset();
  imageFile = null;
  editingProductId = null;
  DOM.imagePreview.innerHTML = '<i class="fas fa-image"></i><span>اضغط لاختيار صورة المنتج</span>';
}

function closeCustomerModal() {
  DOM.customerModal.classList.remove('active');
  DOM.customerForm.reset();
  editingCustomerId = null;
}

function closeSupplierModal() {
  DOM.supplierModal.classList.remove('active');
  DOM.supplierForm.reset();
  editingSupplierId = null;
}

function closeExpenseModal() {
  DOM.expenseModal.classList.remove('active');
  DOM.expenseForm.reset();
  editingExpenseId = null;
}

function closeInvoiceModal() {
  DOM.invoiceModal.classList.remove('active');
}

function switchView(viewName) {
  currentView = viewName;
  
  document.querySelectorAll('.view').forEach(view => {
    view.classList.remove('active');
  });
  
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  
  const targetView = document.getElementById(`view-${viewName}`);
  const targetBtn = document.querySelector(`[data-view="${viewName}"]`);
  
  if (targetView) {
    targetView.classList.add('active');
  }
  
  if (targetBtn) {
    targetBtn.classList.add('active');
  }
  
  DOM.navLinks.classList.remove('open');
  
  switch(viewName) {
    case 'cashier':
      renderProductGrid();
      renderCart();
      break;
    case 'inventory':
      renderInventoryTable();
      break;
    case 'reports':
      renderReports();
      break;
    case 'customers':
      renderCustomers();
      break;
    case 'suppliers':
      renderSuppliers();
      break;
    case 'expenses':
      renderExpenses();
      break;
    case 'returns':
      renderReturns();
      break;
    case 'profile':
      renderProfile();
      break;
    case 'admin':
      renderAdminPanel();
      break;
  }
}

/* ==================== AUTHENTICATION ==================== */
async function loginUser(email, password, rememberMe = false) {
  try {
    DOM.loginBtn.disabled = true;
    DOM.loginBtn.querySelector('.btn-text').style.display = 'none';
    DOM.loginBtn.querySelector('.btn-loader').style.display = 'inline-block';
    
    const userCredential = await auth.signInWithEmailAndPassword(email, password);
    const user = userCredential.user;
    
    // Get user role from Firestore
    const userDoc = await db.collection(COLLECTIONS.USERS).doc(user.uid).get();
    
    if (userDoc.exists) {
      userData = userDoc.data();
      userRole = userData.role || USER_ROLES.USER;
      
      // Update last login
      await db.collection(COLLECTIONS.USERS).doc(user.uid).update({
        lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
        isOnline: true
      });
      
      // Set persistence
      if (rememberMe) {
        await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
      } else {
        await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION);
      }
      
      currentUser = user;
      
      showToast('نجاح', 'تم تسجيل الدخول بنجاح');
      
      // Show main app
      DOM.loginScreen.style.display = 'none';
      DOM.mainApp.style.display = 'block';
      
      // Update UI
      updateUserUI();
      
      // Check admin access
      if (userRole === USER_ROLES.ADMIN) {
        document.querySelectorAll('.admin-only').forEach(el => {
          el.style.display = 'flex';
        });
      }
      
      // Load initial data
      await loadInitialData();
      
      // Start listeners
      setupRealtimeListeners();
      
    } else {
      throw new Error('بيانات المستخدم غير موجودة');
    }
    
  } catch (error) {
    console.error('Login error:', error);
    DOM.loginError.textContent = getAuthErrorMessage(error);
    DOM.loginError.classList.add('show');
    
    setTimeout(() => {
      DOM.loginError.classList.remove('show');
    }, 5000);
    
  } finally {
    DOM.loginBtn.disabled = false;
    DOM.loginBtn.querySelector('.btn-text').style.display = 'inline-block';
    DOM.loginBtn.querySelector('.btn-loader').style.display = 'none';
  }
}

function getAuthErrorMessage(error) {
  switch (error.code) {
    case 'auth/invalid-email':
      return 'البريد الإلكتروني غير صالح';
    case 'auth/user-disabled':
      return 'هذا الحساب معطل';
    case 'auth/user-not-found':
      return 'المستخدم غير موجود';
    case 'auth/wrong-password':
      return 'كلمة المرور غير صحيحة';
    case 'auth/invalid-credential':
      return 'بيانات الدخول غير صحيحة';
    case 'auth/too-many-requests':
      return 'محاولات كثيرة، حاول لاحقًا';
    case 'auth/network-request-failed':
      return 'فشل في الاتصال بالشبكة';
    default:
      return 'حدث خطأ في تسجيل الدخول';
  }
}

async function logoutUser() {
  try {
    if (currentUser) {
      // Update user status
      await db.collection(COLLECTIONS.USERS).doc(currentUser.uid).update({
        isOnline: false,
        lastLogout: firebase.firestore.FieldValue.serverTimestamp()
      });
    }
    
    await auth.signOut();
    
    currentUser = null;
    userRole = null;
    userData = null;
    
    DOM.mainApp.style.display = 'none';
    DOM.loginScreen.style.display = 'flex';
    DOM.loginForm.reset();
    
    showToast('نجاح', 'تم تسجيل الخروج بنجاح');
    
  } catch (error) {
    console.error('Logout error:', error);
    showToast('خطأ', 'فشل تسجيل الخروج', 'error');
  }
}

async function resetPassword(email) {
  try {
    await auth.sendPasswordResetEmail(email);
    showToast('نجاح', 'تم إرسال رابط إعادة تعيين كلمة المرور');
  } catch (error) {
    console.error('Reset password error:', error);
    showToast('خطأ', 'فشل إرسال رابط إعادة التعيين', 'error');
  }
}

/* ==================== DATA LOADING ==================== */
async function loadInitialData() {
  try {
    showLoadingOverlay();
    
    await Promise.all([
      loadProducts(),
      loadCustomers(),
      loadSuppliers(),
      loadExpenses(),
      loadSettings(),
      loadCategories(),
      loadNotifications()
    ]);
    
    hideLoadingOverlay();
    
  } catch (error) {
    console.error('Error loading initial data:', error);
    hideLoadingOverlay();
    showToast('خطأ', 'فشل تحميل البيانات', 'error');
  }
}

async function loadProducts() {
  try {
    const snapshot = await db.collection(COLLECTIONS.PRODUCTS)
      .orderBy('createdAt', 'desc')
      .limit(100)
      .get();
    
    products = [];
    snapshot.forEach(doc => {
      products.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    lastVisibleProduct = snapshot.docs[snapshot.docs.length - 1];
    productsLoaded = true;
    
    renderProductGrid();
    renderInventoryTable();
    updateInventoryStats();
    renderCategories();
    
  } catch (error) {
    console.error('Error loading products:', error);
  }
}

async function loadMoreProducts() {
  if (!lastVisibleProduct || isLoadingMore) return;
  
  isLoadingMore = true;
  
  try {
    const snapshot = await db.collection(COLLECTIONS.PRODUCTS)
      .orderBy('createdAt', 'desc')
      .startAfter(lastVisibleProduct)
      .limit(50)
      .get();
    
    snapshot.forEach(doc => {
      products.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    lastVisibleProduct = snapshot.docs[snapshot.docs.length - 1];
    
    renderProductGrid();
    
  } catch (error) {
    console.error('Error loading more products:', error);
  } finally {
    isLoadingMore = false;
  }
}

async function loadCustomers() {
  try {
    const snapshot = await db.collection(COLLECTIONS.CUSTOMERS)
      .orderBy('createdAt', 'desc')
      .get();
    
    customers = [];
    snapshot.forEach(doc => {
      customers.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    renderCustomers();
    updateCustomerStats();
    
  } catch (error) {
    console.error('Error loading customers:', error);
  }
}

async function loadSuppliers() {
  try {
    const snapshot = await db.collection(COLLECTIONS.SUPPLIERS)
      .orderBy('createdAt', 'desc')
      .get();
    
    suppliers = [];
    snapshot.forEach(doc => {
      suppliers.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    renderSuppliers();
    populateSupplierDropdown();
    
  } catch (error) {
    console.error('Error loading suppliers:', error);
  }
}

async function loadExpenses() {
  try {
    const snapshot = await db.collection(COLLECTIONS.EXPENSES)
      .orderBy('date', 'desc')
      .get();
    
    expenses = [];
    snapshot.forEach(doc => {
      expenses.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    renderExpenses();
    updateExpenseStats();
    
  } catch (error) {
    console.error('Error loading expenses:', error);
  }
}

async function loadSettings() {
  try {
    const doc = await db.collection(COLLECTIONS.SETTINGS).doc('store').get();
    
    if (doc.exists) {
      settings = doc.data();
    }
    
  } catch (error) {
    console.error('Error loading settings:', error);
  }
}

async function loadCategories() {
  try {
    const snapshot = await db.collection(COLLECTIONS.CATEGORIES)
      .orderBy('name')
      .get();
    
    categories = [];
    snapshot.forEach(doc => {
      categories.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    renderCategories();
    populateCategoryFilter();
    
  } catch (error) {
    console.error('Error loading categories:', error);
  }
}

async function loadNotifications() {
  try {
    const snapshot = await db.collection(COLLECTIONS.NOTIFICATIONS)
      .orderBy('createdAt', 'desc')
      .limit(50)
      .get();
    
    notifications = [];
    snapshot.forEach(doc => {
      notifications.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    renderNotifications();
    
  } catch (error) {
    console.error('Error loading notifications:', error);
  }
}

function showLoadingOverlay() {
  const overlay = document.createElement('div');
  overlay.className = 'loading-overlay';
  overlay.id = 'loadingOverlay';
  overlay.innerHTML = '<div class="loading-spinner-large"></div>';
  document.body.appendChild(overlay);
}

function hideLoadingOverlay() {
  const overlay = document.getElementById('loadingOverlay');
  if (overlay) {
    overlay.remove();
  }
}

/* ==================== REALTIME LISTENERS ==================== */
function setupRealtimeListeners() {
  // Products listener
  db.collection(COLLECTIONS.PRODUCTS)
    .onSnapshot((snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const product = {
            id: change.doc.id,
            ...change.doc.data()
          };
          
          const existingIndex = products.findIndex(p => p.id === product.id);
          if (existingIndex === -1) {
            products.push(product);
          }
          
          // Notification for new product
          if (userRole === USER_ROLES.ADMIN) {
            showNotification('منتج جديد', `تم إضافة المنتج: ${product.name}`, 'add');
          }
        }
        
        if (change.type === 'modified') {
          const updatedProduct = {
            id: change.doc.id,
            ...change.doc.data()
          };
          
          const index = products.findIndex(p => p.id === updatedProduct.id);
          if (index !== -1) {
            const oldProduct = products[index];
            products[index] = updatedProduct;
            
            // Check price change
            if (oldProduct.price !== updatedProduct.price) {
              showNotification('تغيير سعر', `تم تغيير سعر ${updatedProduct.name} من ${formatCurrency(oldProduct.price)} إلى ${formatCurrency(updatedProduct.price)}`, 'price');
            }
            
            // Check stock low
            if (updatedProduct.stock <= 5 && oldProduct.stock > 5) {
              showNotification('مخزون منخفض', `المنتج ${updatedProduct.name} وصل لمستوى منخفض`, 'warning');
            }
          }
        }
        
        if (change.type === 'removed') {
          products = products.filter(p => p.id !== change.doc.id);
          
          if (userRole === USER_ROLES.ADMIN) {
            showNotification('حذف منتج', 'تم حذف منتج', 'delete');
          }
        }
      });
      
      updateInventoryStats();
      renderProductGrid();
      renderInventoryTable();
    });
  
  // Sales listener
  db.collection(COLLECTIONS.SALES)
    .onSnapshot((snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const sale = {
            id: change.doc.id,
            ...change.doc.data()
          };
          
          if (userRole === USER_ROLES.ADMIN || userRole === USER_ROLES.MANAGER) {
            showNotification('عملية بيع', `تمت عملية بيع بقيمة ${formatCurrency(sale.total)}`, 'update');
          }
        }
      });
    });
  
  // Notifications listener
  db.collection(COLLECTIONS.NOTIFICATIONS)
    .orderBy('createdAt', 'desc')
    .limit(1)
    .onSnapshot((snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const notification = {
            id: change.doc.id,
            ...change.doc.data()
          };
          
          if (notification.userId !== currentUser?.uid) {
            showNotification(notification.title, notification.message, notification.type);
          }
        }
      });
    });
}

/* ==================== UI UPDATES ==================== */
function updateUserUI() {
  if (currentUser) {
    DOM.userRoleDisplay.innerHTML = `<i class="fas fa-user"></i> ${getRoleName(userRole)}`;
    
    // Update profile
    if (userData) {
      DOM.profileName.textContent = userData.fullName || currentUser.displayName || currentUser.email;
      DOM.profileRole.textContent = getRoleName(userRole);
      DOM.profileEmail.textContent = currentUser.email;
      DOM.profileDate.textContent = formatDate(userData.createdAt?.toDate() || new Date());
      DOM.profileLastLogin.textContent = formatDateTime(userData.lastLogin?.toDate() || new Date());
      
      DOM.profileFullName.value = userData.fullName || '';
      DOM.profilePhone.value = userData.phone || '';
      DOM.profileAddress.value = userData.address || '';
      
      DOM.profileAvatar.innerHTML = `<i class="fas fa-user"></i>`;
      if (userData.avatarUrl) {
        DOM.profileAvatar.innerHTML = `<img src="${userData.avatarUrl}" alt="Avatar">`;
      }
    }
  }
}

function getRoleName(role) {
  switch (role) {
    case USER_ROLES.ADMIN:
      return 'مدير';
    case USER_ROLES.MANAGER:
      return 'مشرف';
    case USER_ROLES.USER:
      return 'مستخدم';
    default:
      return 'مستخدم';
  }
}

/* ==================== PRODUCT RENDERING ==================== */
function renderProductGrid() {
  const filteredProducts = filterProducts();
  
  DOM.productCount.textContent = `${filteredProducts.length} منتج`;
  
  if (filteredProducts.length === 0) {
    DOM.productGrid.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">
          <i class="fas fa-box-open"></i>
        </div>
        <h3>لا توجد منتجات</h3>
        <p>لم يتم العثور على منتجات مطابقة</p>
      </div>
    `;
    return;
  }
  
  DOM.productGrid.innerHTML = '';
  
  filteredProducts.forEach(product => {
    const card = createProductCard(product);
    DOM.productGrid.appendChild(card);
  });
  
  // Add intersection observer for infinite scroll
  setupInfiniteScroll();
}

function createProductCard(product) {
  const card = document.createElement('div');
  card.className = 'product-card animate__animated animate__fadeIn';
  card.dataset.productId = product.id;
  
  const stockStatus = getStockStatus(product.stock);
  const stockLabel = product.stock > 0 ? `المتاح: ${product.stock}` : 'غير متوفر';
  const stockClass = stockStatus === STOCK_STATUS.LOW ? 'low' : stockStatus === STOCK_STATUS.OUT ? 'out' : '';
  
  card.innerHTML = `
    <div class="product-image">
      ${product.imageUrl ? `<img src="${product.imageUrl}" alt="${product.name}" loading="lazy">` : '<i class="fas fa-box"></i>'}
    </div>
    <div class="product-name">${escapeHtml(product.name)}</div>
    ${product.barcode ? `<div class="product-barcode" style="font-size:10px;color:#9ca3af;">${escapeHtml(product.barcode)}</div>` : ''}
    <div class="product-stock ${stockClass}">${stockLabel}</div>
    <div class="product-price">${formatCurrency(product.price)}</div>
    <button class="add-to-cart-btn" ${product.stock <= 0 ? 'disabled' : ''}>
      <i class="fas fa-cart-plus"></i> إضافة
    </button>
  `;
  
  card.addEventListener('click', (e) => {
    if (!e.target.closest('.add-to-cart-btn')) {
      addToCart(product.id);
    }
  });
  
  card.querySelector('.add-to-cart-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    addToCart(product.id);
  });
  
  return card;
}

function getStockStatus(stock) {
  if (stock <= 0) return STOCK_STATUS.OUT;
  if (stock <= 5) return STOCK_STATUS.LOW;
  return STOCK_STATUS.AVAILABLE;
}

function filterProducts() {
  let filtered = [...products];
  
  // Filter by category
  if (activeCategory !== 'الكل') {
    filtered = filtered.filter(p => p.category === activeCategory);
  }
  
  // Filter by search
  const searchTerm = DOM.searchInput.value.trim().toLowerCase();
  if (searchTerm) {
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(searchTerm) ||
      (p.code && p.code.toLowerCase().includes(searchTerm)) ||
      (p.barcode && p.barcode.toLowerCase().includes(searchTerm)) ||
      (p.description && p.description.toLowerCase().includes(searchTerm))
    );
  }
  
  return filtered;
}

function renderCategories() {
  const allCategories = new Set(['الكل']);
  products.forEach(p => {
    if (p.category) {
      allCategories.add(p.category);
    }
  });
  
  categories.forEach(c => {
    allCategories.add(c.name);
  });
  
  DOM.catChips.innerHTML = '';
  
  allCategories.forEach(category => {
    const chip = document.createElement('button');
    chip.className = `chip ${category === activeCategory ? 'active' : ''}`;
    chip.textContent = category;
    chip.addEventListener('click', () => {
      activeCategory = category;
      renderCategories();
      renderProductGrid();
    });
    DOM.catChips.appendChild(chip);
  });
}

function setupInfiniteScroll() {
  const gridContainer = document.querySelector('.products-grid-container');
  
  if (!gridContainer) return;
  
  gridContainer.addEventListener('scroll', debounce(() => {
    const { scrollTop, scrollHeight, clientHeight } = gridContainer;
    
    if (scrollTop + clientHeight >= scrollHeight - 100) {
      loadMoreProducts();
    }
  }, 300));
}

/* ==================== CART MANAGEMENT ==================== */
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  
  if (!product) return;
  
  if (product.stock <= 0) {
    showToast('تنبيه', 'المنتج غير متوفر في المخزون', 'warning');
    return;
  }
  
  const existingItem = cart.find(item => item.productId === productId);
  const currentQty = existingItem ? existingItem.qty : 0;
  
  if (currentQty + 1 > product.stock) {
    showToast('تنبيه', 'الكمية المتاحة غير كافية', 'warning');
    return;
  }
  
  if (existingItem) {
    existingItem.qty += 1;
  } else {
    cart.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      qty: 1,
      imageUrl: product.imageUrl || null,
      code: product.code || null
    });
  }
  
  renderCart();
  updateCheckoutButton();
  
  // Animate cart
  DOM.cartList.scrollTop = DOM.cartList.scrollHeight;
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.productId !== productId);
  renderCart();
  updateCheckoutButton();
}

function updateCartQty(productId, delta) {
  const item = cart.find(item => item.productId === productId);
  
  if (!item) return;
  
  const product = products.find(p => p.id === productId);
  const newQty = item.qty + delta;
  
  if (newQty <= 0) {
    removeFromCart(productId);
    return;
  }
  
  if (product && newQty > product.stock) {
    showToast('تنبيه', 'الكمية المتاحة غير كافية', 'warning');
    return;
  }
  
  item.qty = newQty;
  renderCart();
  updateCheckoutButton();
}

function clearCart() {
  cart = [];
  DOM.discountInput.value = '';
  DOM.paidInput.value = '';
  renderCart();
  updateCheckoutButton();
  generateInvoiceNumber();
}

function renderCart() {
  if (cart.length === 0) {
    DOM.cartList.innerHTML = `
      <div class="empty-cart">
        <div class="empty-cart-icon">
          <i class="fas fa-cart-plus"></i>
        </div>
        <p>السلة فارغة</p>
        <span>اختر منتجات من القائمة لإضافتها للفاتورة</span>
      </div>
    `;
    DOM.cartCount.textContent = '0';
    DOM.subtotalDisplay.textContent = formatCurrency(0);
    DOM.totalDisplay.textContent = formatCurrency(0);
    DOM.changeDisplay.textContent = formatCurrency(0);
    return;
  }
  
  DOM.cartList.innerHTML = '';
  
  cart.forEach(item => {
    const cartItem = document.createElement('div');
    cartItem.className = 'cart-item';
    
    cartItem.innerHTML = `
      <div class="cart-item-info">
        <div class="cart-item-name">${escapeHtml(item.name)}</div>
        <div class="cart-item-price">${formatCurrency(item.price)} / وحدة</div>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn" onclick="updateCartQty('${item.productId}', -1)">−</button>
        <span class="qty-display">${item.qty}</span>
        <button class="qty-btn" onclick="updateCartQty('${item.productId}', 1)">+</button>
      </div>
      <div class="cart-item-total">${formatCurrency(item.price * item.qty)}</div>
      <button class="remove-item-btn" onclick="removeFromCart('${item.productId}')">
        <i class="fas fa-trash"></i>
      </button>
    `;
    
    DOM.cartList.appendChild(cartItem);
  });
  
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = calculateSubtotal();
  const discount = parseFloat(DOM.discountInput.value) || 0;
  const total = Math.max(0, subtotal - discount);
  
  DOM.cartCount.textContent = totalItems;
  DOM.subtotalDisplay.textContent = formatCurrency(subtotal);
  DOM.totalDisplay.textContent = formatCurrency(total);
  
  updateChange();
}

function calculateSubtotal() {
  return cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
}

function calculateTotal() {
  const subtotal = calculateSubtotal();
  const discount = parseFloat(DOM.discountInput.value) || 0;
  return Math.max(0, subtotal - discount);
}

function updateChange() {
  const total = calculateTotal();
  const paid = parseFloat(DOM.paidInput.value) || 0;
  const change = paid - total;
  
  DOM.changeDisplay.textContent = formatCurrency(change);
  DOM.changeDisplay.style.color = change < 0 ? 'var(--danger)' : 'var(--success)';
  
  updateCheckoutButton();
}

function updateCheckoutButton() {
  const total = calculateTotal();
  const paid = parseFloat(DOM.paidInput.value) || 0;
  
  DOM.checkoutBtn.disabled = cart.length === 0;
}

/* ==================== CHECKOUT PROCESS ==================== */
async function processCheckout() {
  if (cart.length === 0) return;
  
  const total = calculateTotal();
  const paid = parseFloat(DOM.paidInput.value) || 0;
  
  if (paid < total) {
    showToast('تنبيه', 'المبلغ المدفوع أقل من الإجمالي', 'warning');
    return;
  }
  
  try {
    showLoadingOverlay();
    
    const saleData = {
      invoiceNumber: DOM.invoiceNumber.textContent.replace('فاتورة #', ''),
      date: firebase.firestore.FieldValue.serverTimestamp(),
      customerName: DOM.customerName.value.trim() || 'عميل نقدي',
      customerPhone: DOM.customerPhone.value.trim() || '',
      items: cart.map(item => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        qty: item.qty,
        total: item.price * item.qty
      })),
      subtotal: calculateSubtotal(),
      discount: parseFloat(DOM.discountInput.value) || 0,
      total: total,
      paid: paid,
      change: paid - total,
      paymentMethod: selectedPaymentMethod,
      userId: currentUser.uid,
      userName: userData?.fullName || currentUser.email,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    
    // Save sale
    const saleRef = await db.collection(COLLECTIONS.SALES).add(saleData);
    
    // Update product stock
    const batch = db.batch();
    
    cart.forEach(item => {
      const productRef = db.collection(COLLECTIONS.PRODUCTS).doc(item.productId);
      const product = products.find(p => p.id === item.productId);
      
      if (product) {
        const newStock = Math.max(0, product.stock - item.qty);
        batch.update(productRef, { stock: newStock });
      }
    });
    
    await batch.commit();
    
    // Create notification
    await createNotification({
      title: 'عملية بيع جديدة',
      message: `تمت عملية بيع بقيمة ${formatCurrency(total)}`,
      type: NOTIFICATION_TYPES.SALE_COMPLETED,
      userId: currentUser.uid
    });
    
    // Log activity
    await logActivity('sale_completed', `تمت عملية بيع بقيمة ${formatCurrency(total)}`);
    
    // Print receipt
    printReceipt(saleData);
    
    // Reset cart
    clearCart();
    generateInvoiceNumber();
    
    hideLoadingOverlay();
    showToast('نجاح', 'تم إتمام البيع بنجاح');
    
  } catch (error) {
    console.error('Checkout error:', error);
    hideLoadingOverlay();
    showToast('خطأ', 'فشل إتمام عملية البيع', 'error');
  }
}

/* ==================== PRINT RECEIPT ==================== */
function printReceipt(sale) {
  const receiptHTML = `
    <div class="receipt-container">
      <div class="receipt-header">
        <h2>${settings?.storeName || 'كاشير البقالة'}</h2>
        <p>${settings?.storePhone || ''}</p>
        <p>${settings?.storeAddress || ''}</p>
      </div>
      <div class="receipt-divider"></div>
      <div class="receipt-info">
        <span>فاتورة: ${sale.invoiceNumber}</span>
        <span>${formatDateTime(sale.date?.toDate?.() || new Date())}</span>
      </div>
      <div class="receipt-info">
        <span>العميل: ${sale.customerName}</span>
        <span>الكاشير: ${sale.userName}</span>
      </div>
      <div class="receipt-divider"></div>
      <table class="receipt-items">
        <thead>
          <tr>
            <th>المنتج</th>
            <th>الكمية</th>
            <th>السعر</th>
            <th>الإجمالي</th>
          </tr>
        </thead>
        <tbody>
          ${sale.items.map(item => `
            <tr>
              <td>${item.name}</td>
              <td>${item.qty}</td>
              <td>${formatCurrency(item.price)}</td>
              <td>${formatCurrency(item.total)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <div class="receipt-divider"></div>
      <div class="receipt-info">
        <span>الإجمالي الفرعي:</span>
        <span>${formatCurrency(sale.subtotal)}</span>
      </div>
      ${sale.discount > 0 ? `
        <div class="receipt-info">
          <span>الخصم:</span>
          <span>-${formatCurrency(sale.discount)}</span>
        </div>
      ` : ''}
      <div class="receipt-total">
        الإجمالي: ${formatCurrency(sale.total)}
      </div>
      <div class="receipt-info">
        <span>المدفوع:</span>
        <span>${formatCurrency(sale.paid)}</span>
      </div>
      <div class="receipt-info">
        <span>الباقي:</span>
        <span>${formatCurrency(sale.change)}</span>
      </div>
      <div class="receipt-divider"></div>
      <div class="receipt-footer">
        شكرًا لتعاملكم معنا!
      </div>
    </div>
  `;
  
  DOM.printArea.innerHTML = receiptHTML;
  window.print();
}

/* ==================== INVENTORY MANAGEMENT ==================== */
function renderInventoryTable() {
  const filteredProducts = filterInventoryProducts();
  
  if (filteredProducts.length === 0) {
    DOM.inventoryTableBody.innerHTML = `
      <tr>
        <td colspan="9">
          <div class="empty-state">
            <div class="empty-state-icon">
              <i class="fas fa-box-open"></i>
            </div>
            <h3>لا توجد منتجات</h3>
            <p>قم بإضافة منتجات جديدة</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }
  
  DOM.inventoryTableBody.innerHTML = '';
  
  filteredProducts.forEach(product => {
    const row = document.createElement('tr');
    const stockStatus = getStockStatus(product.stock);
    const statusLabel = stockStatus === STOCK_STATUS.AVAILABLE ? 'متوفر' : stockStatus === STOCK_STATUS.LOW ? 'منخفض' : 'نفذ';
    const statusClass = stockStatus === STOCK_STATUS.AVAILABLE ? 'available' : stockStatus === STOCK_STATUS.LOW ? 'low' : 'out';
    
    row.innerHTML = `
      <td>
        <div class="product-thumb">
          ${product.imageUrl ? `<img src="${product.imageUrl}" alt="${product.name}">` : '<i class="fas fa-box"></i>'}
        </div>
      </td>
      <td>
        <strong>${escapeHtml(product.name)}</strong>
        ${product.description ? `<br><small style="color:#6b7280;">${escapeHtml(product.description.substring(0, 50))}...</small>` : ''}
      </td>
      <td>${product.code || '—'}</td>
      <td>${product.barcode || '—'}</td>
      <td><span class="category-badge">${product.category || 'عام'}</span></td>
      <td><strong>${formatCurrency(product.price)}</strong></td>
      <td>${product.stock}</td>
      <td><span class="status-badge ${statusClass}">${statusLabel}</span></td>
      <td>
        <div class="action-buttons">
          <button class="action-btn edit" onclick="editProduct('${product.id}')" title="تعديل">
            <i class="fas fa-edit"></i>
          </button>
          <button class="action-btn delete" onclick="deleteProduct('${product.id}')" title="حذف">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </td>
    `;
    
    DOM.inventoryTableBody.appendChild(row);
  });
}

function filterInventoryProducts() {
  let filtered = [...products];
  
  const searchTerm = DOM.inventorySearch.value.trim().toLowerCase();
  const categoryFilter = DOM.inventoryCategoryFilter.value;
  const statusFilter = DOM.inventoryStatusFilter.value;
  
  if (searchTerm) {
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(searchTerm) ||
      (p.code && p.code.toLowerCase().includes(searchTerm)) ||
      (p.barcode && p.barcode.toLowerCase().includes(searchTerm))
    );
  }
  
  if (categoryFilter) {
    filtered = filtered.filter(p => p.category === categoryFilter);
  }
  
  if (statusFilter) {
    filtered = filtered.filter(p => {
      const status = getStockStatus(p.stock);
      if (statusFilter === 'available') return status === STOCK_STATUS.AVAILABLE;
      if (statusFilter === 'low') return status === STOCK_STATUS.LOW;
      if (statusFilter === 'out') return status === STOCK_STATUS.OUT;
      return true;
    });
  }
  
  return filtered;
}

function updateInventoryStats() {
  const total = products.length;
  const lowStock = products.filter(p => p.stock > 0 && p.stock <= 5).length;
  const outOfStock = products.filter(p => p.stock <= 0).length;
  const totalValue = products.reduce((sum, p) => sum + (p.price * p.stock), 0);
  
  DOM.totalProducts.textContent = total;
  DOM.lowStockProducts.textContent = lowStock;
  DOM.outOfStockProducts.textContent = outOfStock;
  DOM.inventoryValue.textContent = formatCurrency(totalValue);
  
  // Update badge
  if (lowStock + outOfStock > 0) {
    DOM.inventoryBadge.style.display = 'flex';
    DOM.inventoryBadge.textContent = lowStock + outOfStock;
  } else {
    DOM.inventoryBadge.style.display = 'none';
  }
}

function populateCategoryFilter() {
  const allCategories = new Set();
  products.forEach(p => {
    if (p.category) allCategories.add(p.category);
  });
  categories.forEach(c => allCategories.add(c.name));
  
  DOM.inventoryCategoryFilter.innerHTML = '<option value="">كل الفئات</option>';
  allCategories.forEach(category => {
    DOM.inventoryCategoryFilter.innerHTML += `<option value="${category}">${category}</option>`;
  });
}

function populateSupplierDropdown() {
  DOM.productSupplier.innerHTML = '<option value="">اختر المورد</option>';
  suppliers.forEach(supplier => {
    DOM.productSupplier.innerHTML += `<option value="${supplier.id}">${supplier.name}</option>`;
  });
}

async function saveProduct(e) {
  e.preventDefault();
  
  const name = DOM.productName.value.trim();
  const price = parseFloat(DOM.productPrice.value);
  const stock = parseInt(DOM.productStock.value);
  
  if (!name || isNaN(price) || isNaN(stock)) {
    showToast('تنبيه', 'من فضلك أكمل البيانات المطلوبة', 'warning');
    return;
  }
  
  try {
    showLoadingOverlay();
    
    let imageUrl = null;
    
    if (imageFile) {
      imageUrl = await uploadProductImage(imageFile);
    }
    
    const productData = {
      name: name,
      description: DOM.productDescription.value.trim(),
      price: price,
      stock: stock,
      code: DOM.productCode.value.trim(),
      barcode: DOM.productBarcode.value.trim(),
      category: DOM.productCategory.value,
      supplierId: DOM.productSupplier.value,
      reorderLevel: parseInt(DOM.productReorderLevel.value) || 5,
      imageUrl: imageUrl,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    
    if (editingProductId) {
      // Update existing product
      await db.collection(COLLECTIONS.PRODUCTS).doc(editingProductId).update(productData);
      
      // Create notification
      await createNotification({
        title: 'تحديث منتج',
        message: `تم تحديث المنتج: ${name}`,
        type: NOTIFICATION_TYPES.PRODUCT_UPDATED,
        userId: currentUser.uid
      });
      
      showToast('نجاح', 'تم تحديث المنتج بنجاح');
      
    } else {
      // Add new product
      productData.createdAt = firebase.firestore.FieldValue.serverTimestamp();
      productData.createdBy = currentUser.uid;
      
      await db.collection(COLLECTIONS.PRODUCTS).add(productData);
      
      // Create notification
      await createNotification({
        title: 'منتج جديد',
        message: `تم إضافة المنتج: ${name}`,
        type: NOTIFICATION_TYPES.PRODUCT_ADDED,
        userId: currentUser.uid
      });
      
      showToast('نجاح', 'تم إضافة المنتج بنجاح');
    }
    
    closeProductModal();
    hideLoadingOverlay();
    
  } catch (error) {
    console.error('Save product error:', error);
    hideLoadingOverlay();
    showToast('خطأ', 'فشل حفظ المنتج', 'error');
  }
}

async function uploadProductImage(file) {
  try {
    const fileExtension = file.name.split('.').pop();
    const fileName = `products/${generateId()}.${fileExtension}`;
    const storageRef = storage.ref(fileName);
    
    await storageRef.put(file);
    const downloadURL = await storageRef.getDownloadURL();
    
    return downloadURL;
  } catch (error) {
    console.error('Upload image error:', error);
    throw error;
  }
}

function editProduct(productId) {
  const product = products.find(p => p.id === productId);
  
  if (!product) return;
  
  editingProductId = productId;
  DOM.modalTitle.textContent = 'تعديل منتج';
  
  DOM.productName.value = product.name;
  DOM.productDescription.value = product.description || '';
  DOM.productPrice.value = product.price;
  DOM.productStock.value = product.stock;
  DOM.productCode.value = product.code || '';
  DOM.productBarcode.value = product.barcode || '';
  DOM.productCategory.value = product.category || '';
  DOM.productSupplier.value = product.supplierId || '';
  DOM.productReorderLevel.value = product.reorderLevel || 5;
  
  if (product.imageUrl) {
    DOM.imagePreview.innerHTML = `<img src="${product.imageUrl}" alt="${product.name}">`;
  }
  
  DOM.productModal.classList.add('active');
}

async function deleteProduct(productId) {
  const product = products.find(p => p.id === productId);
  
  if (!product) return;
  
  showConfirmModal(
    'حذف منتج',
    `هل أنت متأكد من حذف المنتج "${product.name}"؟`,
    async () => {
      try {
        showLoadingOverlay();
        
        await db.collection(COLLECTIONS.PRODUCTS).doc(productId).delete();
        
        // Delete image from storage if exists
        if (product.imageUrl) {
          try {
            const imageRef = storage.refFromURL(product.imageUrl);
            await imageRef.delete();
          } catch (error) {
            console.error('Error deleting image:', error);
          }
        }
        
        // Create notification
        await createNotification({
          title: 'حذف منتج',
          message: `تم حذف المنتج: ${product.name}`,
          type: NOTIFICATION_TYPES.PRODUCT_UPDATED,
          userId: currentUser.uid
        });
        
        hideLoadingOverlay();
        showToast('نجاح', 'تم حذف المنتج بنجاح');
        
      } catch (error) {
        console.error('Delete product error:', error);
        hideLoadingOverlay();
        showToast('خطأ', 'فشل حذف المنتج', 'error');
      }
    },
    'danger'
  );
}

/* ==================== CUSTOMERS MANAGEMENT ==================== */
function renderCustomers() {
  if (customers.length === 0) {
    DOM.customersTableBody.innerHTML = `
      <tr>
        <td colspan="7">
          <div class="empty-state">
            <div class="empty-state-icon">
              <i class="fas fa-users"></i>
            </div>
            <h3>لا يوجد عملاء</h3>
            <p>قم بإضافة عملاء جدد</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }
  
  DOM.customersTableBody.innerHTML = '';
  
  customers.forEach(customer => {
    const row = document.createElement('tr');
    
    row.innerHTML = `
      <td>
        <div class="supplier-info">
          <div class="supplier-avatar">
            ${customer.name.charAt(0)}
          </div>
          <div>
            <div class="supplier-name">${escapeHtml(customer.name)}</div>
            <div class="supplier-email">${customer.email || '—'}</div>
          </div>
        </div>
      </td>
      <td>${customer.phone || '—'}</td>
      <td>${customer.email || '—'}</td>
      <td>${formatCurrency(customer.totalPurchases || 0)}</td>
      <td>${customer.invoiceCount || 0}</td>
      <td>${customer.lastVisit ? formatDate(customer.lastVisit.toDate()) : '—'}</td>
      <td>
        <div class="action-buttons">
          <button class="action-btn edit" onclick="editCustomer('${customer.id}')" title="تعديل">
            <i class="fas fa-edit"></i>
          </button>
          <button class="action-btn delete" onclick="deleteCustomer('${customer.id}')" title="حذف">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </td>
    `;
    
    DOM.customersTableBody.appendChild(row);
  });
}

function updateCustomerStats() {
  DOM.totalCustomers.textContent = customers.length;
  DOM.activeCustomers.textContent = customers.filter(c => c.invoiceCount > 0).length;
}

async function saveCustomer(e) {
  e.preventDefault();
  
  const name = DOM.customerFullName.value.trim();
  
  if (!name) {
    showToast('تنبيه', 'من فضلك أدخل اسم العميل', 'warning');
    return;
  }
  
  try {
    showLoadingOverlay();
    
    const customerData = {
      name: name,
      phone: DOM.customerPhoneNumber.value.trim(),
      email: DOM.customerEmail.value.trim(),
      address: DOM.customerAddress.value.trim(),
      totalPurchases: 0,
      invoiceCount: 0,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    
    if (editingCustomerId) {
      await db.collection(COLLECTIONS.CUSTOMERS).doc(editingCustomerId).update(customerData);
      showToast('نجاح', 'تم تحديث العميل بنجاح');
    } else {
      customerData.createdAt = firebase.firestore.FieldValue.serverTimestamp();
      customerData.createdBy = currentUser.uid;
      
      await db.collection(COLLECTIONS.CUSTOMERS).add(customerData);
      
      await createNotification({
        title: 'عميل جديد',
        message: `تم إضافة العميل: ${name}`,
        type: NOTIFICATION_TYPES.CUSTOMER_ADDED,
        userId: currentUser.uid
      });
      
      showToast('نجاح', 'تم إضافة العميل بنجاح');
    }
    
    closeCustomerModal();
    hideLoadingOverlay();
    
  } catch (error) {
    console.error('Save customer error:', error);
    hideLoadingOverlay();
    showToast('خطأ', 'فشل حفظ العميل', 'error');
  }
}

function editCustomer(customerId) {
  const customer = customers.find(c => c.id === customerId);
  
  if (!customer) return;
  
  editingCustomerId = customerId;
  DOM.customerModalTitle.textContent = 'تعديل عميل';
  
  DOM.customerFullName.value = customer.name;
  DOM.customerPhoneNumber.value = customer.phone || '';
  DOM.customerEmail.value = customer.email || '';
  DOM.customerAddress.value = customer.address || '';
  
  DOM.customerModal.classList.add('active');
}

async function deleteCustomer(customerId) {
  const customer = customers.find(c => c.id === customerId);
  
  if (!customer) return;
  
  showConfirmModal(
    'حذف عميل',
    `هل أنت متأكد من حذف العميل "${customer.name}"؟`,
    async () => {
      try {
        await db.collection(COLLECTIONS.CUSTOMERS).doc(customerId).delete();
        showToast('نجاح', 'تم حذف العميل بنجاح');
      } catch (error) {
        console.error('Delete customer error:', error);
        showToast('خطأ', 'فشل حذف العميل', 'error');
      }
    },
    'danger'
  );
}

/* ==================== SUPPLIERS MANAGEMENT ==================== */
function renderSuppliers() {
  if (suppliers.length === 0) {
    DOM.suppliersTableBody.innerHTML = `
      <tr>
        <td colspan="7">
          <div class="empty-state">
            <div class="empty-state-icon">
              <i class="fas fa-truck"></i>
            </div>
            <h3>لا يوجد موردين</h3>
            <p>قم بإضافة موردين جدد</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }
  
  DOM.suppliersTableBody.innerHTML = '';
  
  suppliers.forEach(supplier => {
    const row = document.createElement('tr');
    
    row.innerHTML = `
      <td>
        <div class="supplier-info">
          <div class="supplier-avatar">
            ${supplier.name.charAt(0)}
          </div>
          <div>
            <div class="supplier-name">${escapeHtml(supplier.name)}</div>
            <div class="supplier-email">${supplier.email || '—'}</div>
          </div>
        </div>
      </td>
      <td>${supplier.phone || '—'}</td>
      <td>${supplier.email || '—'}</td>
      <td>${supplier.address || '—'}</td>
      <td>${supplier.productCount || 0}</td>
      <td>${formatCurrency(supplier.totalSupplies || 0)}</td>
      <td>
        <div class="action-buttons">
          <button class="action-btn edit" onclick="editSupplier('${supplier.id}')" title="تعديل">
            <i class="fas fa-edit"></i>
          </button>
          <button class="action-btn delete" onclick="deleteSupplier('${supplier.id}')" title="حذف">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </td>
    `;
    
    DOM.suppliersTableBody.appendChild(row);
  });
}

async function saveSupplier(e) {
  e.preventDefault();
  
  const name = DOM.supplierName.value.trim();
  
  if (!name) {
    showToast('تنبيه', 'من فضلك أدخل اسم المورد', 'warning');
    return;
  }
  
  try {
    showLoadingOverlay();
    
    const supplierData = {
      name: name,
      phone: DOM.supplierPhone.value.trim(),
      email: DOM.supplierEmail.value.trim(),
      address: DOM.supplierAddress.value.trim(),
      productCount: 0,
      totalSupplies: 0,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    
    if (editingSupplierId) {
      await db.collection(COLLECTIONS.SUPPLIERS).doc(editingSupplierId).update(supplierData);
      showToast('نجاح', 'تم تحديث المورد بنجاح');
    } else {
      supplierData.createdAt = firebase.firestore.FieldValue.serverTimestamp();
      supplierData.createdBy = currentUser.uid;
      
      await db.collection(COLLECTIONS.SUPPLIERS).add(supplierData);
      
      await createNotification({
        title: 'مورد جديد',
        message: `تم إضافة المورد: ${name}`,
        type: NOTIFICATION_TYPES.SUPPLIER_ADDED,
        userId: currentUser.uid
      });
      
      showToast('نجاح', 'تم إضافة المورد بنجاح');
    }
    
    closeSupplierModal();
    hideLoadingOverlay();
    
  } catch (error) {
    console.error('Save supplier error:', error);
    hideLoadingOverlay();
    showToast('خطأ', 'فشل حفظ المورد', 'error');
  }
}

function editSupplier(supplierId) {
  const supplier = suppliers.find(s => s.id === supplierId);
  
  if (!supplier) return;
  
  editingSupplierId = supplierId;
  DOM.supplierModalTitle.textContent = 'تعديل مورد';
  
  DOM.supplierName.value = supplier.name;
  DOM.supplierPhone.value = supplier.phone || '';
  DOM.supplierEmail.value = supplier.email || '';
  DOM.supplierAddress.value = supplier.address || '';
  
  DOM.supplierModal.classList.add('active');
}

async function deleteSupplier(supplierId) {
  const supplier = suppliers.find(s => s.id === supplierId);
  
  if (!supplier) return;
  
  showConfirmModal(
    'حذف مورد',
    `هل أنت متأكد من حذف المورد "${supplier.name}"؟`,
    async () => {
      try {
        await db.collection(COLLECTIONS.SUPPLIERS).doc(supplierId).delete();
        showToast('نجاح', 'تم حذف المورد بنجاح');
      } catch (error) {
        console.error('Delete supplier error:', error);
        showToast('خطأ', 'فشل حذف المورد', 'error');
      }
    },
    'danger'
  );
}

/* ==================== EXPENSES MANAGEMENT ==================== */
function renderExpenses() {
  if (expenses.length === 0) {
    DOM.expensesTableBody.innerHTML = `
      <tr>
        <td colspan="5">
          <div class="empty-state">
            <div class="empty-state-icon">
              <i class="fas fa-wallet"></i>
            </div>
            <h3>لا توجد مصروفات</h3>
            <p>قم بإضافة مصروفات جديدة</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }
  
  DOM.expensesTableBody.innerHTML = '';
  
  expenses.forEach(expense => {
    const row = document.createElement('tr');
    
    row.innerHTML = `
      <td>${escapeHtml(expense.description)}</td>
      <td><span class="expense-category">${expense.category}</span></td>
      <td><strong class="expense-amount">${formatCurrency(expense.amount)}</strong></td>
      <td>${expense.date ? formatDate(expense.date.toDate()) : '—'}</td>
      <td>
        <div class="action-buttons">
          <button class="action-btn edit" onclick="editExpense('${expense.id}')" title="تعديل">
            <i class="fas fa-edit"></i>
          </button>
          <button class="action-btn delete" onclick="deleteExpense('${expense.id}')" title="حذف">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </td>
    `;
    
    DOM.expensesTableBody.appendChild(row);
  });
}

function updateExpenseStats() {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  
  const monthly = expenses
    .filter(e => {
      const date = e.date?.toDate();
      return date && date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    })
    .reduce((sum, e) => sum + e.amount, 0);
  
  DOM.totalExpenses.textContent = formatCurrency(total);
  DOM.monthlyExpenses.textContent = formatCurrency(monthly);
}

async function saveExpense(e) {
  e.preventDefault();
  
  const description = DOM.expenseDescription.value.trim();
  const amount = parseFloat(DOM.expenseAmount.value);
  
  if (!description || isNaN(amount)) {
    showToast('تنبيه', 'من فضلك أكمل البيانات المطلوبة', 'warning');
    return;
  }
  
  try {
    showLoadingOverlay();
    
    const expenseData = {
      description: description,
      amount: amount,
      category: DOM.expenseCategory.value,
      date: firebase.firestore.FieldValue.serverTimestamp(),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    
    if (editingExpenseId) {
      await db.collection(COLLECTIONS.EXPENSES).doc(editingExpenseId).update(expenseData);
      showToast('نجاح', 'تم تحديث المصروف بنجاح');
    } else {
      expenseData.createdAt = firebase.firestore.FieldValue.serverTimestamp();
      expenseData.createdBy = currentUser.uid;
      
      await db.collection(COLLECTIONS.EXPENSES).add(expenseData);
      
      await createNotification({
        title: 'مصروف جديد',
        message: `تم إضافة مصروف بقيمة ${formatCurrency(amount)}`,
        type: NOTIFICATION_TYPES.EXPENSE_ADDED,
        userId: currentUser.uid
      });
      
      showToast('نجاح', 'تم إضافة المصروف بنجاح');
    }
    
    closeExpenseModal();
    hideLoadingOverlay();
    
  } catch (error) {
    console.error('Save expense error:', error);
    hideLoadingOverlay();
    showToast('خطأ', 'فشل حفظ المصروف', 'error');
  }
}

function editExpense(expenseId) {
  const expense = expenses.find(e => e.id === expenseId);
  
  if (!expense) return;
  
  editingExpenseId = expenseId;
  
  DOM.expenseDescription.value = expense.description;
  DOM.expenseAmount.value = expense.amount;
  DOM.expenseCategory.value = expense.category;
  
  DOM.expenseModal.classList.add('active');
}

async function deleteExpense(expenseId) {
  const expense = expenses.find(e => e.id === expenseId);
  
  if (!expense) return;
  
  showConfirmModal(
    'حذف مصروف',
    `هل أنت متأكد من حذف المصروف "${expense.description}"؟`,
    async () => {
      try {
        await db.collection(COLLECTIONS.EXPENSES).doc(expenseId).delete();
        showToast('نجاح', 'تم حذف المصروف بنجاح');
      } catch (error) {
        console.error('Delete expense error:', error);
        showToast('خطأ', 'فشل حذف المصروف', 'error');
      }
    },
    'danger'
  );
}

/* ==================== REPORTS ==================== */
async function loadSales() {
  try {
    let query = db.collection(COLLECTIONS.SALES);
    
    // Apply filters
    if (currentFilter.fromDate) {
      query = query.where('date', '>=', new Date(currentFilter.fromDate));
    }
    
    if (currentFilter.toDate) {
      query = query.where('date', '<=', new Date(currentFilter.toDate + 'T23:59:59'));
    }
    
    if (currentFilter.paymentMethod) {
      query = query.where('paymentMethod', '==', currentFilter.paymentMethod);
    }
    
    const snapshot = await query.orderBy('date', 'desc').limit(100).get();
    
    sales = [];
    snapshot.forEach(doc => {
      sales.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    renderReports();
    updateReportStats();
    
  } catch (error) {
    console.error('Error loading sales:', error);
  }
}

function renderReports() {
  if (sales.length === 0) {
    DOM.reportsTableBody.innerHTML = `
      <tr>
        <td colspan="7">
          <div class="empty-state">
            <div class="empty-state-icon">
              <i class="fas fa-chart-bar"></i>
            </div>
            <h3>لا توجد مبيعات</h3>
            <p>لم يتم العثور على مبيعات في الفترة المحددة</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }
  
  DOM.reportsTableBody.innerHTML = '';
  
  sales.forEach(sale => {
    const row = document.createElement('tr');
    
    row.innerHTML = `
      <td><strong>${sale.invoiceNumber}</strong></td>
      <td>${sale.date ? formatDateTime(sale.date.toDate()) : '—'}</td>
      <td>${escapeHtml(sale.customerName)}</td>
      <td>${sale.items.reduce((sum, item) => sum + item.qty, 0)}</td>
      <td><strong>${formatCurrency(sale.total)}</strong></td>
      <td><span class="payment-badge ${sale.paymentMethod}">${getPaymentMethodName(sale.paymentMethod)}</span></td>
      <td>
        <div class="action-buttons">
          <button class="action-btn view" onclick="viewInvoice('${sale.id}')" title="عرض">
            <i class="fas fa-eye"></i>
          </button>
          <button class="action-btn print" onclick="printSaleReceipt('${sale.id}')" title="طباعة">
            <i class="fas fa-print"></i>
          </button>
        </div>
      </td>
    `;
    
    DOM.reportsTableBody.appendChild(row);
  });
}

function updateReportStats() {
  const totalInvoices = sales.length;
  const totalSales = sales.reduce((sum, sale) => sum + sale.total, 0);
  const averageSale = totalInvoices > 0 ? totalSales / totalInvoices : 0;
  
  // Find top product
  const productCount = {};
  sales.forEach(sale => {
    sale.items.forEach(item => {
      productCount[item.name] = (productCount[item.name] || 0) + item.qty;
    });
  });
  
  let topProduct = '—';
  let topQty = 0;
  
  Object.entries(productCount).forEach(([name, qty]) => {
    if (qty > topQty) {
      topQty = qty;
      topProduct = name;
    }
  });
  
  DOM.reportInvoices.textContent = totalInvoices;
  DOM.reportTotal.textContent = formatCurrency(totalSales);
  DOM.reportTopProduct.textContent = topProduct;
  DOM.reportAverage.textContent = formatCurrency(averageSale);
}

function getPaymentMethodName(method) {
  switch (method) {
    case PAYMENT_METHODS.CASH: return 'كاش';
    case PAYMENT_METHODS.CARD: return 'بطاقة';
    case PAYMENT_METHODS.WALLET: return 'محفظة';
    case PAYMENT_METHODS.CREDIT: return 'آجل';
    default: return method;
  }
}

function viewInvoice(saleId) {
  const sale = sales.find(s => s.id === saleId);
  
  if (!sale) return;
  
  DOM.invoiceDetails.innerHTML = `
    <div class="invoice-details-header">
      <h3>فاتورة #${sale.invoiceNumber}</h3>
      <p>${sale.date ? formatDateTime(sale.date.toDate()) : '—'}</p>
    </div>
    <div class="invoice-details-info">
      <div class="invoice-info-item">
        <span>العميل</span>
        <strong>${escapeHtml(sale.customerName)}</strong>
      </div>
      <div class="invoice-info-item">
        <span>طريقة الدفع</span>
        <strong>${getPaymentMethodName(sale.paymentMethod)}</strong>
      </div>
      <div class="invoice-info-item">
        <span>الكاشير</span>
        <strong>${escapeHtml(sale.userName)}</strong>
      </div>
      <div class="invoice-info-item">
        <span>عدد العناصر</span>
        <strong>${sale.items.reduce((sum, item) => sum + item.qty, 0)}</strong>
      </div>
    </div>
    <table class="invoice-items-table">
      <thead>
        <tr>
          <th>المنتج</th>
          <th>الكمية</th>
          <th>السعر</th>
          <th>الإجمالي</th>
        </tr>
      </thead>
      <tbody>
        ${sale.items.map(item => `
          <tr>
            <td>${escapeHtml(item.name)}</td>
            <td>${item.qty}</td>
            <td>${formatCurrency(item.price)}</td>
            <td>${formatCurrency(item.total)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
    <div class="invoice-total-section">
      <div class="invoice-total-row">
        <span>الإجمالي الفرعي</span>
        <span>${formatCurrency(sale.subtotal)}</span>
      </div>
      ${sale.discount > 0 ? `
        <div class="invoice-total-row">
          <span>الخصم</span>
          <span>-${formatCurrency(sale.discount)}</span>
        </div>
      ` : ''}
      <div class="invoice-total-row total">
        <span>الإجمالي الكلي</span>
        <span>${formatCurrency(sale.total)}</span>
      </div>
      <div class="invoice-total-row">
        <span>المدفوع</span>
        <span>${formatCurrency(sale.paid)}</span>
      </div>
      <div class="invoice-total-row">
        <span>الباقي</span>
        <span>${formatCurrency(sale.change)}</span>
      </div>
    </div>
  `;
  
  DOM.invoiceModal.classList.add('active');
}

function printSaleReceipt(saleId) {
  const sale = sales.find(s => s.id === saleId);
  
  if (sale) {
    printReceipt(sale);
  }
}

/* ==================== RETURNS MANAGEMENT ==================== */
async function loadReturns() {
  try {
    const snapshot = await db.collection(COLLECTIONS.RETURNS)
      .orderBy('date', 'desc')
      .get();
    
    returns = [];
    snapshot.forEach(doc => {
      returns.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    renderReturns();
    
  } catch (error) {
    console.error('Error loading returns:', error);
  }
}

function renderReturns() {
  if (returns.length === 0) {
    DOM.returnsTableBody.innerHTML = `
      <tr>
        <td colspan="7">
          <div class="empty-state">
            <div class="empty-state-icon">
              <i class="fas fa-undo"></i>
            </div>
            <h3>لا توجد مرتجعات</h3>
            <p>لم يتم تسجيل أي مرتجعات</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }
  
  DOM.returnsTableBody.innerHTML = '';
  
  returns.forEach(ret => {
    const row = document.createElement('tr');
    
    row.innerHTML = `
      <td><strong>${ret.invoiceNumber}</strong></td>
      <td>${ret.date ? formatDate(ret.date.toDate()) : '—'}</td>
      <td>${escapeHtml(ret.customerName)}</td>
      <td>${ret.items.length}</td>
      <td><strong class="return-amount">${formatCurrency(ret.totalAmount)}</strong></td>
      <td><span class="return-reason">${escapeHtml(ret.reason)}</span></td>
      <td>
        <div class="action-buttons">
          <button class="action-btn view" onclick="viewReturn('${ret.id}')" title="عرض">
            <i class="fas fa-eye"></i>
          </button>
        </div>
      </td>
    `;
    
    DOM.returnsTableBody.appendChild(row);
  });
}

/* ==================== NOTIFICATIONS MANAGEMENT ==================== */
async function createNotification(notificationData) {
  try {
    await db.collection(COLLECTIONS.NOTIFICATIONS).add({
      ...notificationData,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      read: false,
      createdBy: currentUser?.uid || 'system'
    });
  } catch (error) {
    console.error('Create notification error:', error);
  }
}

function renderNotifications() {
  if (notifications.length === 0) {
    DOM.notificationsList.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">
          <i class="fas fa-bell"></i>
        </div>
        <h3>لا توجد إشعارات</h3>
        <p>لم يتم تسجيل أي إشعارات</p>
      </div>
    `;
    return;
  }
  
  DOM.notificationsList.innerHTML = '';
  
  notifications.forEach(notification => {
    const item = document.createElement('div');
    item.className = `notification-item ${notification.read ? '' : 'unread'}`;
    
    const iconClass = getNotificationIconClass(notification.type);
    
    item.innerHTML = `
      <div class="notification-icon ${iconClass}">
        <i class="fas fa-${getNotificationIcon(notification.type)}"></i>
      </div>
      <div class="notification-content">
        <h4>${escapeHtml(notification.title)}</h4>
        <p>${escapeHtml(notification.message)}</p>
      </div>
      <span class="notification-time">${notification.createdAt ? formatDateTime(notification.createdAt.toDate()) : '—'}</span>
    `;
    
    DOM.notificationsList.appendChild(item);
  });
}

function getNotificationIconClass(type) {
  switch (type) {
    case NOTIFICATION_TYPES.PRODUCT_ADDED:
    case NOTIFICATION_TYPES.CUSTOMER_ADDED:
    case NOTIFICATION_TYPES.SUPPLIER_ADDED:
      return 'add';
    case NOTIFICATION_TYPES.PRODUCT_UPDATED:
    case NOTIFICATION_TYPES.SALE_COMPLETED:
      return 'update';
    case NOTIFICATION_TYPES.PRICE_CHANGED:
      return 'price';
    default:
      return 'info';
  }
}

function getNotificationIcon(type) {
  switch (type) {
    case NOTIFICATION_TYPES.PRODUCT_ADDED:
      return 'plus';
    case NOTIFICATION_TYPES.PRODUCT_UPDATED:
      return 'sync';
    case NOTIFICATION_TYPES.PRICE_CHANGED:
      return 'tag';
    case NOTIFICATION_TYPES.SALE_COMPLETED:
      return 'check';
    case NOTIFICATION_TYPES.CUSTOMER_ADDED:
      return 'user-plus';
    case NOTIFICATION_TYPES.SUPPLIER_ADDED:
      return 'truck';
    case NOTIFICATION_TYPES.EXPENSE_ADDED:
      return 'wallet';
    default:
      return 'info';
  }
}

/* ==================== ACTIVITY LOGGING ==================== */
async function logActivity(action, details) {
  try {
    await db.collection(COLLECTIONS.ACTIVITY_LOGS).add({
      action: action,
      details: details,
      userId: currentUser?.uid || 'system',
      userName: userData?.fullName || currentUser?.email || 'system',
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  } catch (error) {
    console.error('Log activity error:', error);
  }
}

/* ==================== SETTINGS MANAGEMENT ==================== */
async function saveSettings(e) {
  e.preventDefault();
  
  try {
    showLoadingOverlay();
    
    const settingsData = {
      storeName: DOM.storeName.value.trim(),
      storePhone: DOM.storePhone.value.trim(),
      storeAddress: DOM.storeAddress.value.trim(),
      storeLocation: DOM.storeLocation.value.trim(),
      storeDescription: DOM.storeDescription.value.trim(),
      ownerName: DOM.ownerName.value.trim(),
      ownerAge: parseInt(DOM.ownerAge.value) || null,
      ownerPhone: DOM.ownerPhone.value.trim(),
      ownerEmail: DOM.ownerEmail.value.trim(),
      ownerBio: DOM.ownerBio.value.trim(),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      updatedBy: currentUser.uid
    };
    
    await db.collection(COLLECTIONS.SETTINGS).doc('store').set(settingsData, { merge: true });
    
    await createNotification({
      title: 'تحديث الإعدادات',
      message: 'تم تحديث إعدادات المتجر',
      type: NOTIFICATION_TYPES.SETTINGS_UPDATED,
      userId: currentUser.uid
    });
    
    hideLoadingOverlay();
    showToast('نجاح', 'تم حفظ الإعدادات بنجاح');
    
  } catch (error) {
    console.error('Save settings error:', error);
    hideLoadingOverlay();
    showToast('خطأ', 'فشل حفظ الإعدادات', 'error');
  }
}

async function loadSettingsToForm() {
  if (!settings) return;
  
  DOM.storeName.value = settings.storeName || '';
  DOM.storePhone.value = settings.storePhone || '';
  DOM.storeAddress.value = settings.storeAddress || '';
  DOM.storeLocation.value = settings.storeLocation || '';
  DOM.storeDescription.value = settings.storeDescription || '';
  DOM.ownerName.value = settings.ownerName || '';
  DOM.ownerAge.value = settings.ownerAge || '';
  DOM.ownerPhone.value = settings.ownerPhone || '';
  DOM.ownerEmail.value = settings.ownerEmail || '';
  DOM.ownerBio.value = settings.ownerBio || '';
}

/* ==================== USER MANAGEMENT (ADMIN) ==================== */
async function loadUsers() {
  try {
    const snapshot = await db.collection(COLLECTIONS.USERS)
      .orderBy('createdAt', 'desc')
      .get();
    
    const users = [];
    snapshot.forEach(doc => {
      users.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    renderUsers(users);
    
  } catch (error) {
    console.error('Error loading users:', error);
  }
}

function renderUsers(users) {
  if (users.length === 0) {
    DOM.usersTableBody.innerHTML = `
      <tr>
        <td colspan="6">
          <div class="empty-state">
            <div class="empty-state-icon">
              <i class="fas fa-users"></i>
            </div>
            <h3>لا يوجد مستخدمين</h3>
            <p>قم بإضافة مستخدمين جدد</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }
  
  DOM.usersTableBody.innerHTML = '';
  
  users.forEach(user => {
    const row = document.createElement('tr');
    
    row.innerHTML = `
      <td>
        <div class="supplier-info">
          <div class="supplier-avatar">
            ${(user.fullName || user.email || 'U').charAt(0)}
          </div>
          <div>
            <div class="supplier-name">${escapeHtml(user.fullName || '—')}</div>
            <div class="supplier-email">${escapeHtml(user.email || '—')}</div>
          </div>
        </div>
      </td>
      <td>${escapeHtml(user.email || '—')}</td>
      <td><span class="role-badge ${user.role}">${getRoleName(user.role)}</span></td>
      <td>
        <span class="user-status">
          <span class="user-status-dot ${user.isOnline ? 'online' : 'offline'}"></span>
          ${user.isOnline ? 'متصل' : 'غير متصل'}
        </span>
      </td>
      <td>${user.lastLogin ? formatDateTime(user.lastLogin.toDate()) : '—'}</td>
      <td>
        <div class="action-buttons">
          <button class="action-btn edit" onclick="editUser('${user.id}')" title="تعديل">
            <i class="fas fa-edit"></i>
          </button>
          <button class="action-btn delete" onclick="deleteUser('${user.id}')" title="حذف">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </td>
    `;
    
    DOM.usersTableBody.appendChild(row);
  });
}

/* ==================== BACKUP MANAGEMENT ==================== */
async function createBackup() {
  try {
    showLoadingOverlay();
    
    const backupData = {
      products: products,
      customers: customers,
      suppliers: suppliers,
      expenses: expenses,
      settings: settings,
      createdAt: new Date().toISOString(),
      createdBy: currentUser.uid
    };
    
    const backupRef = await db.collection(COLLECTIONS.BACKUPS).add(backupData);
    
    await createNotification({
      title: 'نسخة احتياطية',
      message: 'تم إنشاء نسخة احتياطية بنجاح',
      type: NOTIFICATION_TYPES.BACKUP_CREATED,
      userId: currentUser.uid
    });
    
    // Download backup as JSON file
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-${new Date().toISOString()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    hideLoadingOverlay();
    showToast('نجاح', 'تم إنشاء النسخة الاحتياطية بنجاح');
    
  } catch (error) {
    console.error('Create backup error:', error);
    hideLoadingOverlay();
    showToast('خطأ', 'فشل إنشاء النسخة الاحتياطية', 'error');
  }
}

/* ==================== ADMIN PANEL ==================== */
function renderAdminPanel() {
  if (userRole !== USER_ROLES.ADMIN) {
    showToast('تنبيه', 'ليس لديك صلاحية للوصول لهذه الصفحة', 'warning');
    switchView('cashier');
    return;
  }
  
  loadUsers();
  loadSettingsToForm();
  renderNotifications();
}

/* ==================== PROFILE MANAGEMENT ==================== */
function renderProfile() {
  updateUserUI();
}

async function updateProfile(e) {
  e.preventDefault();
  
  try {
    showLoadingOverlay();
    
    const updates = {
      fullName: DOM.profileFullName.value.trim(),
      phone: DOM.profilePhone.value.trim(),
      address: DOM.profileAddress.value.trim(),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    
    await db.collection(COLLECTIONS.USERS).doc(currentUser.uid).update(updates);
    
    // Update password if provided
    const newPassword = DOM.profileNewPassword.value;
    if (newPassword && newPassword.length >= 6) {
      await currentUser.updatePassword(newPassword);
    }
    
    // Update local userData
    userData = { ...userData, ...updates };
    updateUserUI();
    
    hideLoadingOverlay();
    showToast('نجاح', 'تم تحديث الملف الشخصي بنجاح');
    
  } catch (error) {
    console.error('Update profile error:', error);
    hideLoadingOverlay();
    showToast('خطأ', 'فشل تحديث الملف الشخصي', 'error');
  }
}

/* ==================== BARCODE SCANNER ==================== */
async function startBarcodeScanner() {
  if (!('BarcodeDetector' in window)) {
    showToast('تنبيه', 'ماسح الباركود غير مدعوم في هذا المتصفح', 'warning');
    return;
  }
  
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    
    // Create video element for scanner
    const scannerModal = document.createElement('div');
    scannerModal.className = 'modal-overlay active';
    scannerModal.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h3>مسح الباركود</h3>
          <button class="modal-close" onclick="stopBarcodeScanner()">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <video id="barcodeVideo" autoplay playsinline style="width:100%;border-radius:8px;"></video>
          <p style="text-align:center;margin-top:8px;color:#6b7280;">وجه الكاميرا نحو الباركود</p>
        </div>
      </div>
    `;
    
    document.body.appendChild(scannerModal);
    
    const video = document.getElementById('barcodeVideo');
    video.srcObject = stream;
    
    barcodeScannerActive = true;
    
    const barcodeDetector = new BarcodeDetector();
    
    const detectBarcode = async () => {
      if (!barcodeScannerActive) return;
      
      try {
        const barcodes = await barcodeDetector.detect(video);
        
        if (barcodes.length > 0) {
          const barcode = barcodes[0].rawValue;
          
          // Search for product with this barcode
          const product = products.find(p => p.barcode === barcode);
          
          if (product) {
            addToCart(product.id);
            showToast('نجاح', `تم إضافة ${product.name} للسلة`);
            stopBarcodeScanner(stream, scannerModal);
          } else {
            showToast('تنبيه', 'المنتج غير موجود في المخزون', 'warning');
          }
        }
      } catch (error) {
        console.error('Barcode detection error:', error);
      }
      
      if (barcodeScannerActive) {
        requestAnimationFrame(detectBarcode);
      }
    };
    
    detectBarcode();
    
  } catch (error) {
    console.error('Camera error:', error);
    showToast('خطأ', 'فشل الوصول للكاميرا', 'error');
  }
}

function stopBarcodeScanner(stream, modal) {
  barcodeScannerActive = false;
  
  if (stream) {
    stream.getTracks().forEach(track => track.stop());
  }
  
  if (modal) {
    modal.remove();
  }
}

/* ==================== VOICE SEARCH ==================== */
function startVoiceSearch() {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    showToast('تنبيه', 'البحث الصوتي غير مدعوم في هذا المتصفح', 'warning');
    return;
  }
  
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  voiceRecognition = new SpeechRecognition();
  voiceRecognition.lang = 'ar-EG';
  voiceRecognition.continuous = false;
  voiceRecognition.interimResults = false;
  
  DOM.voiceSearchBtn.classList.add('listening');
  
  voiceRecognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    DOM.searchInput.value = transcript;
    renderProductGrid();
    showToast('بحث صوتي', `تم البحث عن: ${transcript}`);
  };
  
  voiceRecognition.onend = () => {
    DOM.voiceSearchBtn.classList.remove('listening');
  };
  
  voiceRecognition.onerror = (event) => {
    console.error('Voice recognition error:', event.error);
    DOM.voiceSearchBtn.classList.remove('listening');
  };
  
  voiceRecognition.start();
}

/* ==================== EXPORT FUNCTIONS ==================== */
function exportInventoryToCSV() {
  if (products.length === 0) {
    showToast('تنبيه', 'لا توجد منتجات للتصدير', 'warning');
    return;
  }
  
  const headers = ['الاسم', 'الكود', 'الباركود', 'الفئة', 'السعر', 'الكمية', 'الوصف'];
  const rows = products.map(p => [
    p.name,
    p.code || '',
    p.barcode || '',
    p.category || '',
    p.price,
    p.stock,
    p.description || ''
  ]);
  
  const csv = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');
  
  downloadFile(csv, 'inventory.csv', 'text/csv');
  showToast('نجاح', 'تم تصدير المخزون بنجاح');
}

function exportReportsToCSV() {
  if (sales.length === 0) {
    showToast('تنبيه', 'لا توجد مبيعات للتصدير', 'warning');
    return;
  }
  
  const headers = ['رقم الفاتورة', 'التاريخ', 'العميل', 'عدد العناصر', 'الإجمالي', 'طريقة الدفع'];
  const rows = sales.map(s => [
    s.invoiceNumber,
    s.date ? formatDateTime(s.date.toDate()) : '',
    s.customerName,
    s.items.reduce((sum, item) => sum + item.qty, 0),
    s.total,
    getPaymentMethodName(s.paymentMethod)
  ]);
  
  const csv = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');
  
  downloadFile(csv, 'reports.csv', 'text/csv');
  showToast('نجاح', 'تم تصدير التقارير بنجاح');
}

function downloadFile(content, filename, type) {
  const blob = new Blob([content], { type: type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/* ==================== EVENT LISTENERS ==================== */
function setupEventListeners() {
  // Splash screen timing — دخول مباشر للمستخدم بدون تسجيل دخول
  setTimeout(() => {
    DOM.splashScreen.style.display = 'none';
    
    // إنشاء مستخدم افتراضي
    currentUser = { uid: 'user-' + Date.now(), email: 'user@example.com' };
    userRole = USER_ROLES.USER;
    userData = { fullName: 'موظف الكاشير', role: 'user' };
    
    DOM.loginScreen.style.display = 'none';
    DOM.mainApp.style.display = 'block';
    
    updateUserUI();
    loadInitialData();
    setupRealtimeListeners();
    
    showToast('مرحبًا', 'تم الدخول كموظف كاشير');
  }, 2500);
  
  // Login form
  DOM.loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = DOM.loginUsername.value.trim();
    const password = DOM.loginPassword.value;
    const rememberMe = DOM.rememberMe.checked;
    
    loginUser(username, password, rememberMe);
  });
  
  // Toggle password visibility
  DOM.togglePassword.addEventListener('click', () => {
    const type = DOM.loginPassword.type === 'password' ? 'text' : 'password';
    DOM.loginPassword.type = type;
    DOM.togglePassword.innerHTML = `<i class="fas fa-eye${type === 'password' ? '' : '-slash'}"></i>`;
  });
  
  // Forgot password
  DOM.forgotPassword.addEventListener('click', (e) => {
    e.preventDefault();
    const email = DOM.loginUsername.value.trim();
    
    if (email) {
      resetPassword(email);
    } else {
      showToast('تنبيه', 'من فضلك أدخل البريد الإلكتروني أولاً', 'warning');
    }
  });
  
  // Menu toggle
  DOM.menuToggle.addEventListener('click', () => {
    DOM.navLinks.classList.toggle('open');
  });
  
  // Navigation buttons
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      switchView(view);
    });
  });
  
  // Logout
  document.getElementById('logoutBtn').addEventListener('click', () => {
    showConfirmModal(
      'تسجيل الخروج',
      'هل أنت متأكد من تسجيل الخروج؟',
      () => {
        logoutUser();
      }
    );
  });
  
  // Search input
  DOM.searchInput.addEventListener('input', debounce(() => {
    renderProductGrid();
    
    if (DOM.searchInput.value.trim()) {
      DOM.clearSearch.style.display = 'flex';
    } else {
      DOM.clearSearch.style.display = 'none';
    }
  }, 300));
  
  // Clear search
  DOM.clearSearch.addEventListener('click', () => {
    DOM.searchInput.value = '';
    DOM.clearSearch.style.display = 'none';
    renderProductGrid();
  });
  
  // Voice search
  DOM.voiceSearchBtn.addEventListener('click', startVoiceSearch);
  
  // Barcode scanner
  DOM.scanBarcode.addEventListener('click', startBarcodeScanner);
  
  // Refresh products
  DOM.refreshProducts.addEventListener('click', () => {
    loadProducts();
    showToast('نجاح', 'تم تحديث المنتجات');
  });
  
  // Grid/List view toggle
  DOM.gridViewBtn.addEventListener('click', () => {
    DOM.productGrid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(150px, 1fr))';
  });
  
  DOM.listViewBtn.addEventListener('click', () => {
    DOM.productGrid.style.gridTemplateColumns = '1fr';
  });
  
  // Cart controls
  DOM.discountInput.addEventListener('input', renderCart);
  DOM.paidInput.addEventListener('input', updateChange);
  
  DOM.checkoutBtn.addEventListener('click', processCheckout);
  
  DOM.newInvoiceBtn.addEventListener('click', () => {
    showConfirmModal(
      'فاتورة جديدة',
      'هل تريد بدء فاتورة جديدة؟ سيتم مسح السلة الحالية.',
      () => {
        clearCart();
        generateInvoiceNumber();
      }
    );
  });
  
  // Payment methods
  document.querySelectorAll('.pay-method').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.pay-method').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedPaymentMethod = btn.dataset.method;
    });
  });
  
  // Inventory
  DOM.addProductBtn.addEventListener('click', () => {
    editingProductId = null;
    DOM.modalTitle.textContent = 'إضافة منتج';
    DOM.productModal.classList.add('active');
  });
  
  DOM.productForm.addEventListener('submit', saveProduct);
  
  DOM.productImage.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      imageFile = file;
      const reader = new FileReader();
      reader.onload = (e) => {
        DOM.imagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
      };
      reader.readAsDataURL(file);
    }
  });
  
  DOM.imagePreview.addEventListener('click', () => {
    DOM.productImage.click();
  });
  
  DOM.inventorySearch.addEventListener('input', debounce(() => {
    renderInventoryTable();
  }, 300));
  
  DOM.inventoryCategoryFilter.addEventListener('change', renderInventoryTable);
  DOM.inventoryStatusFilter.addEventListener('change', renderInventoryTable);
  
  DOM.exportInventoryBtn.addEventListener('click', exportInventoryToCSV);
  
  // Reports
  DOM.applyFilterBtn.addEventListener('click', () => {
    currentFilter.fromDate = DOM.fromDate.value;
    currentFilter.toDate = DOM.toDate.value;
    currentFilter.paymentMethod = DOM.paymentFilter.value;
    
    loadSales();
  });
  
  DOM.resetFilterBtn.addEventListener('click', () => {
    DOM.fromDate.value = '';
    DOM.toDate.value = '';
    DOM.paymentFilter.value = '';
    
    currentFilter = {
      search: '',
      category: '',
      status: '',
      fromDate: '',
      toDate: '',
      paymentMethod: ''
    };
    
    loadSales();
  });
  
  DOM.exportReportBtn.addEventListener('click', exportReportsToCSV);
  
  // Customers
  DOM.addCustomerBtn.addEventListener('click', () => {
    editingCustomerId = null;
    DOM.customerModalTitle.textContent = 'إضافة عميل';
    DOM.customerModal.classList.add('active');
  });
  
  DOM.customerForm.addEventListener('submit', saveCustomer);
  
  // Suppliers
  DOM.addSupplierBtn.addEventListener('click', () => {
    editingSupplierId = null;
    DOM.supplierModalTitle.textContent = 'إضافة مورد';
    DOM.supplierModal.classList.add('active');
  });
  
  DOM.supplierForm.addEventListener('submit', saveSupplier);
  
  // Expenses
  DOM.addExpenseBtn.addEventListener('click', () => {
    editingExpenseId = null;
    DOM.expenseModal.classList.add('active');
  });
  
  DOM.expenseForm.addEventListener('submit', saveExpense);
  
  // Profile
  DOM.profileForm.addEventListener('submit', updateProfile);
  
  // Admin
  DOM.addUserBtn.addEventListener('click', () => {
    showToast('معلومة', 'إضافة المستخدمين تتم من Firebase Console', 'info');
  });
  
  DOM.storeSettingsForm.addEventListener('submit', saveSettings);
  
  DOM.createBackupBtn.addEventListener('click', createBackup);
  
  DOM.restoreBackupBtn.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = async (e) => {
          try {
            const backupData = JSON.parse(e.target.result);
            
            showConfirmModal(
              'استعادة نسخة احتياطية',
              'سيتم استبدال البيانات الحالية بالنسخة الاحتياطية. هل أنت متأكد؟',
              async () => {
                try {
                  showLoadingOverlay();
                  
                  // Restore products
                  const batch = db.batch();
                  
                  backupData.products.forEach(product => {
                    const ref = db.collection(COLLECTIONS.PRODUCTS).doc();
                    batch.set(ref, product);
                  });
                  
                  await batch.commit();
                  
                  hideLoadingOverlay();
                  showToast('نجاح', 'تم استعادة النسخة الاحتياطية بنجاح');
                  
                } catch (error) {
                  console.error('Restore backup error:', error);
                  hideLoadingOverlay();
                  showToast('خطأ', 'فشل استعادة النسخة الاحتياطية', 'error');
                }
              }
            );
            
          } catch (error) {
            showToast('خطأ', 'ملف النسخة الاحتياطية غير صالح', 'error');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  });
  
  // Online/Offline detection
  window.addEventListener('online', () => {
    isOnline = true;
    showToast('اتصال', 'تم استعادة الاتصال بالإنترنت', 'info');
  });
  
  window.addEventListener('offline', () => {
    isOnline = false;
    showToast('انقطاع', 'انقطع الاتصال بالإنترنت', 'warning');
  });
  // زرار دخول الأدمن
const adminLoginBtn = document.getElementById('adminLoginBtn');
if (adminLoginBtn) {
  adminLoginBtn.addEventListener('click', showAdminLoginModal);
} 
  
  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    // Ctrl+K to focus search
    if (e.ctrlKey && e.key === 'k') {
      e.preventDefault();
      DOM.searchInput.focus();
    }
    
    // F2 to new invoice
    if (e.key === 'F2') {
      e.preventDefault();
      clearCart();
      generateInvoiceNumber();
    }
    
    // F5 to refresh
    if (e.key === 'F5') {
      e.preventDefault();
      loadProducts();
    }
  });
}

/* ==================== INITIALIZATION ==================== */
/* ==================== INITIALIZATION ==================== */
function initializeApp() {
  generateInvoiceNumber();
  setupEventListeners();
  
  // ⭐ دخول مباشر للمستخدم بدون تسجيل دخول
  setTimeout(() => {
    DOM.splashScreen.style.display = 'none';
    
    // إنشاء مستخدم افتراضي
    currentUser = { 
      uid: 'user-' + Date.now(), 
      email: 'user@example.com' 
    };
    userRole = USER_ROLES.USER;
    userData = { 
      fullName: 'موظف الكاشير', 
      role: 'user' 
    };
    
    DOM.loginScreen.style.display = 'none';
    DOM.mainApp.style.display = 'block';
    
    updateUserUI();
    
    // تحميل البيانات
    loadInitialData();
    setupRealtimeListeners();
    
    showToast('مرحبًا', 'تم الدخول مباشرة كموظف كاشير');
  }, 2500);
}
/* ==================== ADMIN LOGIN ==================== */
function showAdminLoginModal() {
  const adminModal = document.createElement('div');
  adminModal.className = 'modal-overlay active';
  adminModal.id = 'adminLoginModal';
  adminModal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3>🔐 دخول الأدمن</h3>
        <button class="modal-close" onclick="closeAdminLoginModal()">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="modal-body">
        <form id="adminLoginForm">
          <div class="form-group">
            <label><i class="fas fa-envelope"></i> البريد الإلكتروني</label>
            <input type="email" id="adminEmail" placeholder="admin@example.com" required>
          </div>
          <div class="form-group">
            <label><i class="fas fa-lock"></i> كلمة المرور</label>
            <div style="position:relative;">
              <input type="password" id="adminPassword" placeholder="كلمة المرور" required>
              <button type="button" onclick="toggleAdminPassword()" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);background:none;color:#6b7280;cursor:pointer;">
                <i class="fas fa-eye" id="adminPassIcon"></i>
              </button>
            </div>
          </div>
          <button type="submit" class="save-product-btn" style="width:100%;">
            <i class="fas fa-sign-in-alt"></i> تسجيل دخول الأدمن
          </button>
        </form>
      </div>
    </div>
  `;
  
  document.body.appendChild(adminModal);
  
  document.getElementById('adminLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('adminEmail').value.trim();
    const password = document.getElementById('adminPassword').value;
    const submitBtn = e.target.querySelector('button[type="submit"]');
    
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الدخول...';
    
    try {
      const userCredential = await auth.signInWithEmailAndPassword(email, password);
      const userDoc = await db.collection('users').doc(userCredential.user.uid).get();
      
      if (userDoc.exists && userDoc.data().role === 'admin') {
        currentUser = userCredential.user;
        userRole = 'admin';
        userData = userDoc.data();
        
        closeAdminLoginModal();
        updateUserUI();
        
        document.querySelectorAll('.admin-only').forEach(el => {
          el.style.display = 'flex';
        });
        
        document.getElementById('adminLoginBtn').style.display = 'none';
        
        showToast('مرحبًا', 'تم دخول الأدمن بنجاح');
        switchView('cashier');
      } else {
        showToast('خطأ', 'هذا الحساب ليس أدمن', 'error');
      }
    } catch (error) {
      console.error('Admin login error:', error);
      showToast('خطأ', 'بيانات الدخول غير صحيحة', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> تسجيل دخول الأدمن';
    }
  });
}

function closeAdminLoginModal() {
  const modal = document.getElementById('adminLoginModal');
  if (modal) {
    modal.remove();
  }
}

function toggleAdminPassword() {
  const input = document.getElementById('adminPassword');
  const icon = document.getElementById('adminPassIcon');
  
  if (input.type === 'password') {
    input.type = 'text';
    icon.className = 'fas fa-eye-slash';
  } else {
    input.type = 'password';
    icon.className = 'fas fa-eye';
  }
}

window.showAdminLoginModal = showAdminLoginModal;
window.closeAdminLoginModal = closeAdminLoginModal;
window.toggleAdminPassword = toggleAdminPassword;
// Initialize app when DOM is ready
/* ==================== ADMIN LOGIN ==================== */
function showAdminLoginModal() {
  const adminModal = document.createElement('div');
  adminModal.className = 'modal-overlay active';
  adminModal.id = 'adminLoginModal';
  adminModal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3>🔐 دخول الأدمن</h3>
        <button class="modal-close" onclick="closeAdminLoginModal()">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="modal-body">
        <form id="adminLoginForm">
          <div class="form-group">
            <label><i class="fas fa-envelope"></i> البريد الإلكتروني</label>
            <input type="email" id="adminEmail" placeholder="admin@example.com" required>
          </div>
          <div class="form-group">
            <label><i class="fas fa-lock"></i> كلمة المرور</label>
            <div style="position:relative;">
              <input type="password" id="adminPassword" placeholder="كلمة المرور" required>
              <button type="button" onclick="toggleAdminPassword()" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);background:none;color:#6b7280;cursor:pointer;">
                <i class="fas fa-eye" id="adminPassIcon"></i>
              </button>
            </div>
          </div>
          <button type="submit" class="save-product-btn" style="width:100%;">
            <i class="fas fa-sign-in-alt"></i> تسجيل دخول الأدمن
          </button>
        </form>
      </div>
    </div>
  `;
  
  document.body.appendChild(adminModal);
  
  document.getElementById('adminLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('adminEmail').value.trim();
    const password = document.getElementById('adminPassword').value;
    const submitBtn = e.target.querySelector('button[type="submit"]');
    
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الدخول...';
    
    try {
      const userCredential = await auth.signInWithEmailAndPassword(email, password);
      const userDoc = await db.collection('users').doc(userCredential.user.uid).get();
      
      if (userDoc.exists && userDoc.data().role === 'admin') {
        currentUser = userCredential.user;
        userRole = 'admin';
        userData = userDoc.data();
        
        closeAdminLoginModal();
        updateUserUI();
        
        document.querySelectorAll('.admin-only').forEach(el => {
          el.style.display = 'flex';
        });
        
        document.getElementById('adminLoginBtn').style.display = 'none';
        
        showToast('مرحبًا', 'تم دخول الأدمن بنجاح');
        switchView('cashier');
      } else {
        showToast('خطأ', 'هذا الحساب ليس أدمن', 'error');
      }
    } catch (error) {
      console.error('Admin login error:', error);
      showToast('خطأ', 'بيانات الدخول غير صحيحة', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> تسجيل دخول الأدمن';
    }
  });
}

function closeAdminLoginModal() {
  const modal = document.getElementById('adminLoginModal');
  if (modal) {
    modal.remove();
  }
}

function toggleAdminPassword() {
  const input = document.getElementById('adminPassword');
  const icon = document.getElementById('adminPassIcon');
  
  if (input.type === 'password') {
    input.type = 'text';
    icon.className = 'fas fa-eye-slash';
  } else {
    input.type = 'password';
    icon.className = 'fas fa-eye';
  }
}
/* ==================== ADMIN LOGIN ==================== */
function showAdminLoginModal() {
  const adminModal = document.createElement('div');
  adminModal.className = 'modal-overlay active';
  adminModal.id = 'adminLoginModal';
  adminModal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3>🔐 دخول الأدمن</h3>
        <button class="modal-close" onclick="closeAdminLoginModal()">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="modal-body">
        <form id="adminLoginForm">
          <div class="form-group">
            <label><i class="fas fa-envelope"></i> البريد الإلكتروني</label>
            <input type="email" id="adminEmail" placeholder="admin@example.com" required>
          </div>
          <div class="form-group">
            <label><i class="fas fa-lock"></i> كلمة المرور</label>
            <div style="position:relative;">
              <input type="password" id="adminPassword" placeholder="كلمة المرور" required>
              <button type="button" onclick="toggleAdminPassword()" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);background:none;color:#6b7280;cursor:pointer;">
                <i class="fas fa-eye" id="adminPassIcon"></i>
              </button>
            </div>
          </div>
          <button type="submit" class="save-product-btn" style="width:100%;">
            <i class="fas fa-sign-in-alt"></i> تسجيل دخول الأدمن
          </button>
        </form>
      </div>
    </div>
  `;
  
  document.body.appendChild(adminModal);
  
  document.getElementById('adminLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('adminEmail').value.trim();
    const password = document.getElementById('adminPassword').value;
    const submitBtn = e.target.querySelector('button[type="submit"]');
    
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الدخول...';
    
    try {
      const userCredential = await auth.signInWithEmailAndPassword(email, password);
      const userDoc = await db.collection('users').doc(userCredential.user.uid).get();
      
      if (userDoc.exists && userDoc.data().role === 'admin') {
        currentUser = userCredential.user;
        userRole = 'admin';
        userData = userDoc.data();
        
        closeAdminLoginModal();
        updateUserUI();
        
        document.querySelectorAll('.admin-only').forEach(el => {
          el.style.display = 'flex';
        });
        
        document.getElementById('adminLoginBtn').style.display = 'none';
        
        showToast('مرحبًا', 'تم دخول الأدمن بنجاح');
        switchView('cashier');
      } else {
        showToast('خطأ', 'هذا الحساب ليس أدمن', 'error');
      }
    } catch (error) {
      console.error('Admin login error:', error);
      showToast('خطأ', 'بيانات الدخول غير صحيحة', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> تسجيل دخول الأدمن';
    }
  });
}

function closeAdminLoginModal() {
  const modal = document.getElementById('adminLoginModal');
  if (modal) {
    modal.remove();
  }
}

function toggleAdminPassword() {
  const input = document.getElementById('adminPassword');
  const icon = document.getElementById('adminPassIcon');
  
  if (input.type === 'password') {
    input.type = 'text';
    icon.className = 'fas fa-eye-slash';
  } else {
    input.type = 'password';
    icon.className = 'fas fa-eye';
  }
}

window.showAdminLoginModal = showAdminLoginModal;
window.closeAdminLoginModal = closeAdminLoginModal;
window.toggleAdminPassword = toggleAdminPassword;

window.showAdminLoginModal = showAdminLoginModal;
window.closeAdminLoginModal = closeAdminLoginModal;
window.toggleAdminPassword = toggleAdminPassword;
document.addEventListener('DOMContentLoaded', initializeApp);

// Export functions to global scope for inline onclick handlers
window.updateCartQty = updateCartQty;
window.removeFromCart = removeFromCart;
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.editCustomer = editCustomer;
window.deleteCustomer = deleteCustomer;
window.editSupplier = editSupplier;
window.deleteSupplier = deleteSupplier;
window.editExpense = editExpense;
window.deleteExpense = deleteExpense;
window.viewInvoice = viewInvoice;
window.printSaleReceipt = printSaleReceipt;
window.closeProductModal = closeProductModal;
window.closeCustomerModal = closeCustomerModal;
window.closeSupplierModal = closeSupplierModal;
window.closeExpenseModal = closeExpenseModal;
window.closeInvoiceModal = closeInvoiceModal;
window.closeConfirmModal = closeConfirmModal;
window.closeToast = closeToast;
window.startBarcodeScanner = startBarcodeScanner;
window.stopBarcodeScanner = stopBarcodeScanner;