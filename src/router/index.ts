import { createRouter, createWebHistory } from 'vue-router'
import { getAuth } from 'firebase/auth'
import { useUserStore } from '../stores/user'
import { lazyLoadView } from '../utils/lazyComponents'

// Chargement immédiat uniquement pour les pages critiques
import Home from '../views/Home.vue'
import Login from '../views/Login.vue'

// Lazy loading pour les autres pages
const Library = lazyLoadView('Library')
const Playlists = lazyLoadView('Playlists')
const Events = lazyLoadView('Events')
const Rooms = lazyLoadView('Rooms')
const RoomView = lazyLoadView('RoomView')
const Admin = lazyLoadView('Admin')
const Visualizer = lazyLoadView('Visualizer')
const Profile = lazyLoadView('Profile')
const Privacy = lazyLoadView('Privacy')

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: { requiresAuth: true }
  },
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/privacy',
    name: 'Privacy',
    component: Privacy
  },
  {
    path: '/profile',
    name: 'Profile',
    component: Profile,
    meta: { requiresAuth: true }
  },
  {
    path: '/library',
    name: 'Library',
    component: Library,
    meta: { requiresAuth: true }
  },
  {
    path: '/playlists',
    name: 'Playlists',
    component: Playlists,
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/events',
    name: 'Events',
    component: Events,
    meta: { requiresAuth: true }
  },
  {
    path: '/rooms',
    name: 'Rooms',
    component: Rooms,
    meta: { requiresAuth: true }
  },
  {
    path: '/rooms/:id',
    name: 'RoomView',
    component: RoomView,
    meta: { requiresAuth: true }
  },
  {
    path: '/visualizer',
    name: 'Visualizer',
    component: Visualizer,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin',
    name: 'Admin',
    component: Admin,
    meta: { requiresAuth: true, requiresAdmin: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Navigation guard
router.beforeEach(async (to, _from, next) => {
  const auth = getAuth()
  const currentUser = auth.currentUser
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
  const requiresAdmin = to.matched.some(record => record.meta.requiresAdmin)
  const requiresSuperAdmin = to.matched.some(record => record.meta.requiresSuperAdmin)
  
  if (requiresAuth && !currentUser) {
    next('/login')
    return
  }
  
  // Check role-based permissions
  if (currentUser && (requiresAdmin || requiresSuperAdmin)) {
    const userStore = useUserStore()
    
    // Wait for user role to be loaded
    if (userStore.loading) {
      // Small delay to allow role to load
      await new Promise(resolve => setTimeout(resolve, 500))
    }
    
    if (requiresSuperAdmin && !userStore.isSuperAdmin) {
      next('/')
      return
    }
    
    if (requiresAdmin && !userStore.isAdmin) {
      next('/')
      return
    }
  }
  
  next()
})

export default router