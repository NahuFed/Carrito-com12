# 🛠️ Guía de Desarrollo Paso a Paso: Carrito de Compras

## 📋 Índice

1. [Preparación del Proyecto](#preparación-del-proyecto)
2. [Paso 1: Configuración Inicial](#paso-1-configuración-inicial)
3. [Paso 2: Crear la Base de Datos Mock](#paso-2-crear-la-base-de-datos-mock)
4. [Paso 3: Configurar el Store de Zustand](#paso-3-configurar-el-store-de-zustand)
5. [Paso 4: Servicios de API](#paso-4-servicios-de-api)
6. [Paso 5: Componente Header](#paso-5-componente-header)
7. [Paso 6: Componente ProductCard](#paso-6-componente-productcard)
8. [Paso 7: Componente ProductList](#paso-7-componente-productlist)
9. [Paso 8: Componente Cart](#paso-8-componente-cart)
10. [Paso 9: Integrar Todo en App](#paso-9-integrar-todo-en-app)
11. [Paso 10: Mejoras y Funcionalidades Extra](#paso-10-mejoras-y-funcionalidades-extra)

---

## Preparación del Proyecto

### ¿Qué vamos a construir?

Un carrito de compras funcional con:
- Catálogo de productos
- Agregar/quitar productos del carrito
- Modificar cantidades
- Calcular totales automáticamente
- Procesar ventas
- Historial de ventas

### Tecnologías que usaremos:
- **React** + **Vite** (Frontend)
- **Zustand** (Estado global)
- **JSON Server** (Backend mock)
- **CSS3** (Estilos)

---

## Paso 1: Configuración Inicial

### 1.1 Crear el proyecto

```bash
# Crear proyecto con Vite
npm create vite@latest carrito-compras -- --template react

# Navegar al directorio
cd carrito-compras

# Instalar dependencias base
npm install
```

### 1.2 Instalar dependencias adicionales

```bash
# Zustand para estado global
npm install zustand

# JSON Server para backend mock
npm install json-server

# Concurrently para ejecutar múltiples scripts
npm install --save-dev concurrently
```

### 1.3 Configurar package.json

Agregar scripts al `package.json`:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "server": "json-server --watch db.json --port 3001",
    "dev:full": "concurrently \"npm run server\" \"npm run dev\""
  }
}
```

### 1.4 Crear estructura de carpetas

```
src/
├── components/
├── store/
├── services/
├── App.jsx
└── main.jsx
```

```bash
# Crear directorios
mkdir src/components src/store src/services
```

---

## Paso 2: Crear la Base de Datos Mock

### 2.1 Crear archivo db.json

En la raíz del proyecto, crear `db.json`:

```json
{
  "products": [
    {
      "id": "1",
      "name": "iPhone 14 Pro",
      "price": 999.99,
      "description": "Último modelo de iPhone con tecnología avanzada",
      "image": "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=300&h=300&fit=crop",
      "category": "Smartphones",
      "stock": 25
    },
    {
      "id": "2",
      "name": "Samsung Galaxy S23",
      "price": 899.99,
      "description": "Smartphone Android de última generación",
      "image": "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=300&h=300&fit=crop",
      "category": "Smartphones",
      "stock": 18
    },
    {
      "id": "3",
      "name": "MacBook Air M2",
      "price": 1299.99,
      "description": "Laptop ultraligera con chip M2 de Apple",
      "image": "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=300&h=300&fit=crop",
      "category": "Laptops",
      "stock": 12
    }
  ],
  "sales": []
}
```

### 2.2 Probar JSON Server

```bash
# Ejecutar JSON Server
npm run server

# Debería mostrar:
# JSON Server started on PORT :3001
# Endpoints:
# http://localhost:3001/products
# http://localhost:3001/sales
```

---

## Paso 3: Configurar el Store de Zustand

### 3.1 Crear cartStore.js

**Archivo: `src/store/cartStore.js`**

```javascript
import { create } from 'zustand'

const useCartStore = create((set, get) => ({
  // 📦 Estado inicial
  items: [],
  total: 0,

  // ➕ Agregar producto al carrito
  addItem: (product) => {
    const { items } = get()
    const existingItem = items.find(item => item.id === product.id)

    if (existingItem) {
      // Si ya existe, incrementar cantidad
      set({
        items: items.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      })
    } else {
      // Si no existe, agregarlo
      set({
        items: [...items, { ...product, quantity: 1 }]
      })
    }

    // Recalcular total
    get().calculateTotal()
  },

  // ❌ Eliminar producto del carrito
  removeItem: (productId) => {
    const { items } = get()
    set({
      items: items.filter(item => item.id !== productId)
    })
    get().calculateTotal()
  },

  // 📊 Actualizar cantidad
  updateQuantity: (productId, quantity) => {
    const { items } = get()
    
    if (quantity <= 0) {
      get().removeItem(productId)
      return
    }

    set({
      items: items.map(item =>
        item.id === productId
          ? { ...item, quantity }
          : item
      )
    })
    get().calculateTotal()
  },

  // 🗑️ Limpiar carrito
  clearCart: () => {
    set({
      items: [],
      total: 0
    })
  },

  // 🧮 Calcular total
  calculateTotal: () => {
    const { items } = get()
    const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
    set({ total })
  },

  // 📊 Obtener cantidad total de items
  getItemsCount: () => {
    const { items } = get()
    return items.reduce((count, item) => count + item.quantity, 0)
  }
}))

export default useCartStore
```

### 3.2 Probar el store

Crear un archivo temporal para probar:

```javascript
// test-store.js (temporal)
import useCartStore from './src/store/cartStore.js'

// Simular producto
const product = { id: '1', name: 'Test', price: 100 }

// Probar métodos
const store = useCartStore.getState()
store.addItem(product)
console.log(store.items) // Debería mostrar el producto
```

---

## Paso 4: Servicios de API

### 4.1 Crear api.js

**Archivo: `src/services/api.js`**

```javascript
const API_BASE_URL = 'http://localhost:3001'

// 📦 Obtener todos los productos
export const getProducts = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/products`)
    if (!response.ok) {
      throw new Error('Error fetching products')
    }
    return await response.json()
  } catch (error) {
    console.error('Error:', error)
    throw error
  }
}

// 🔍 Obtener producto por ID
export const getProductById = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/products/${id}`)
    if (!response.ok) {
      throw new Error('Error fetching product')
    }
    return await response.json()
  } catch (error) {
    console.error('Error:', error)
    throw error
  }
}

// 💰 Crear nueva venta
export const createSale = async (saleData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/sales`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...saleData,
        date: new Date().toISOString(),
        id: Date.now()
      }),
    })
    if (!response.ok) {
      throw new Error('Error creating sale')
    }
    return await response.json()
  } catch (error) {
    console.error('Error:', error)
    throw error
  }
}

// 📊 Obtener historial de ventas
export const getSales = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/sales`)
    if (!response.ok) {
      throw new Error('Error fetching sales')
    }
    return await response.json()
  } catch (error) {
    console.error('Error:', error)
    throw error
  }
}
```

### 4.2 Probar la API

```bash
# Con JSON Server ejecutándose, probar en el navegador:
# http://localhost:3001/products
# http://localhost:3001/sales
```

---

## Paso 5: Componente Header

### 5.1 Crear Header.jsx

**Archivo: `src/components/Header.jsx`**

```javascript
import useCartStore from '../store/cartStore'
import './Header.css'

const Header = ({ onCartClick }) => {
  const { getItemsCount, total } = useCartStore()
  const itemsCount = getItemsCount()

  return (
    <header className="header">
      <div className="header-container">
        <h1 className="logo">🛍️ TiendaCom12</h1>
        <nav className="nav">
          <button 
            className="cart-button"
            onClick={onCartClick}
          >
            <span className="cart-icon">🛒</span>
            <span className="cart-info">
              {itemsCount > 0 && (
                <span className="cart-count">{itemsCount}</span>
              )}
              <span className="cart-total">${total.toFixed(2)}</span>
            </span>
          </button>
        </nav>
      </div>
    </header>
  )
}

export default Header
```

### 5.2 Crear Header.css

**Archivo: `src/components/Header.css`**

```css
.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1rem 0;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  font-size: 1.8rem;
  font-weight: bold;
  margin: 0;
}

.cart-button {
  background: rgba(255, 255, 255, 0.2);
  border: 2px solid rgba(255, 255, 255, 0.3);
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 25px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.cart-button:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-1px);
}

.cart-icon {
  font-size: 1.2rem;
}

.cart-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.cart-count {
  background: #ff4757;
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: bold;
}

.cart-total {
  font-weight: bold;
}
```

---

## Paso 6: Componente ProductCard

### 6.1 Crear ProductCard.jsx

**Archivo: `src/components/ProductCard.jsx`**

```javascript
import useCartStore from '../store/cartStore'
import './ProductCard.css'

const ProductCard = ({ product }) => {
  const addItem = useCartStore(state => state.addItem)

  const handleAddToCart = () => {
    addItem(product)
  }

  return (
    <div className="product-card">
      <div className="product-image-container">
        <img 
          src={product.image} 
          alt={product.name}
          className="product-image"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/300x300?text=Imagen+no+disponible'
          }}
        />
        <div className="product-category">{product.category}</div>
      </div>
      
      <div className="product-info">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-description">{product.description}</p>
        
        <div className="product-footer">
          <div className="price-stock">
            <span className="product-price">${product.price}</span>
            <span className="product-stock">Stock: {product.stock}</span>
          </div>
          
          <button 
            className="add-to-cart-btn"
            onClick={handleAddToCart}
            disabled={product.stock === 0}
          >
            {product.stock === 0 ? 'Sin Stock' : 'Agregar al Carrito'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ProductCard
```

### 6.2 Crear ProductCard.css

**Archivo: `src/components/ProductCard.css`**

```css
.product-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: all 0.3s ease;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.product-image-container {
  position: relative;
  height: 250px;
  overflow: hidden;
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.product-card:hover .product-image {
  transform: scale(1.05);
}

.product-category {
  position: absolute;
  top: 12px;
  right: 12px;
  background: rgba(102, 126, 234, 0.9);
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 500;
}

.product-info {
  padding: 1.5rem;
  flex-grow: 1;
  display: flex;
  flex-direction: column;
}

.product-name {
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
}

.product-description {
  color: #6c757d;
  font-size: 0.9rem;
  line-height: 1.4;
  margin: 0 0 1rem 0;
  flex-grow: 1;
}

.product-footer {
  margin-top: auto;
}

.price-stock {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.product-price {
  font-size: 1.5rem;
  font-weight: bold;
  color: #27ae60;
}

.product-stock {
  font-size: 0.8rem;
  color: #6c757d;
  background: #f8f9fa;
  padding: 0.25rem 0.5rem;
  border-radius: 8px;
}

.add-to-cart-btn {
  width: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.add-to-cart-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.add-to-cart-btn:disabled {
  background: #6c757d;
  cursor: not-allowed;
  opacity: 0.6;
}
```

---

## Paso 7: Componente ProductList

### 7.1 Crear ProductList.jsx

**Archivo: `src/components/ProductList.jsx`**

```javascript
import { useState, useEffect } from 'react'
import ProductCard from './ProductCard'
import { getProducts } from '../services/api'
import './ProductList.css'

const ProductList = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    try {
      setLoading(true)
      const data = await getProducts()
      setProducts(data)
    } catch (err) {
      setError('Error al cargar los productos')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const categories = ['all', ...new Set(products.map(product => product.category))]
  
  const filteredProducts = filter === 'all' 
    ? products 
    : products.filter(product => product.category === filter)

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">Cargando productos...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-message">
          {error}
          <button onClick={loadProducts} className="retry-btn">
            Reintentar
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="product-list-container">
      <div className="filters">
        <h2>Nuestros Productos</h2>
        <div className="category-filters">
          {categories.map(category => (
            <button
              key={category}
              className={`filter-btn ${filter === category ? 'active' : ''}`}
              onClick={() => setFilter(category)}
            >
              {category === 'all' ? 'Todos' : category}
            </button>
          ))}
        </div>
      </div>

      <div className="products-grid">
        {filteredProducts.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {filteredProducts.length === 0 && !loading && (
        <div className="no-products">
          No hay productos disponibles en esta categoría.
        </div>
      )}
    </div>
  )
}

export default ProductList
```

### 7.2 Crear ProductList.css

**Archivo: `src/components/ProductList.css`**

```css
.product-list-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.filters {
  margin-bottom: 2rem;
}

.filters h2 {
  color: #2c3e50;
  margin-bottom: 1rem;
  font-size: 2rem;
}

.category-filters {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.filter-btn {
  background: #f8f9fa;
  border: 2px solid #e9ecef;
  color: #6c757d;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 500;
}

.filter-btn:hover {
  background: #e9ecef;
  border-color: #667eea;
}

.filter-btn.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: #667eea;
  color: white;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 2rem;
  margin-top: 2rem;
}

.loading-container,
.error-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.loading-spinner {
  font-size: 1.2rem;
  color: #667eea;
  text-align: center;
}

.error-message {
  text-align: center;
  color: #dc3545;
  font-size: 1.1rem;
}

.retry-btn {
  display: block;
  margin: 1rem auto 0;
  background: #667eea;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.3s ease;
}

.retry-btn:hover {
  background: #5a6fd8;
}

.no-products {
  text-align: center;
  font-size: 1.1rem;
  color: #6c757d;
  margin-top: 3rem;
  padding: 2rem;
  background: #f8f9fa;
  border-radius: 12px;
}
```

---

## Paso 8: Componente Cart

### 8.1 Crear Cart.jsx

**Archivo: `src/components/Cart.jsx`**

```javascript
import useCartStore from '../store/cartStore'
import { createSale } from '../services/api'
import './Cart.css'

const Cart = ({ isOpen, onClose }) => {
  const { items, total, updateQuantity, removeItem, clearCart } = useCartStore()

  const handleQuantityChange = (productId, newQuantity) => {
    updateQuantity(productId, parseInt(newQuantity))
  }

  const handleCheckout = async () => {
    if (items.length === 0) return

    try {
      const saleData = {
        items: items.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity
        })),
        total,
        customerInfo: {
          name: "Cliente",
          email: "cliente@email.com"
        }
      }

      await createSale(saleData)
      
      alert('¡Compra realizada con éxito!')
      clearCart()
      onClose()
    } catch (error) {
      console.error('Error al procesar la venta:', error)
      alert('Error al procesar la compra. Inténtalo de nuevo.')
    }
  }

  if (!isOpen) return null

  return (
    <div className="cart-overlay">
      <div className="cart-modal">
        <div className="cart-header">
          <h2>🛒 Carrito de Compras</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="cart-content">
          {items.length === 0 ? (
            <div className="empty-cart">
              <p>Tu carrito está vacío</p>
              <p>¡Agrega algunos productos!</p>
            </div>
          ) : (
            <>
              <div className="cart-items">
                {items.map(item => (
                  <div key={item.id} className="cart-item">
                    <img 
                      src={item.image} 
                      alt={item.name}
                      className="cart-item-image"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/80x80?text=Img'
                      }}
                    />
                    <div className="cart-item-info">
                      <h4>{item.name}</h4>
                      <p className="cart-item-price">${item.price}</p>
                    </div>
                    <div className="cart-item-controls">
                      <div className="quantity-controls">
                        <button 
                          onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          className="quantity-btn"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                          className="quantity-input"
                          min="1"
                        />
                        <button 
                          onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          className="quantity-btn"
                        >
                          +
                        </button>
                      </div>
                      <div className="item-total">
                        ${(item.price * item.quantity).toFixed(2)}
                      </div>
                      <button 
                        onClick={() => removeItem(item.id)}
                        className="remove-btn"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-footer">
                <div className="cart-total">
                  <strong>Total: ${total.toFixed(2)}</strong>
                </div>
                <div className="cart-actions">
                  <button 
                    onClick={clearCart}
                    className="clear-btn"
                  >
                    Vaciar Carrito
                  </button>
                  <button 
                    onClick={handleCheckout}
                    className="checkout-btn"
                  >
                    Finalizar Compra
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default Cart
```

### 8.2 Crear Cart.css

**Archivo: `src/components/Cart.css`**

```css
.cart-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.cart-modal {
  background: white;
  border-radius: 16px;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
}

.cart-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cart-header h2 {
  margin: 0;
  font-size: 1.5rem;
}

.close-btn {
  background: none;
  border: none;
  color: white;
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 50%;
  transition: background 0.3s ease;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.cart-content {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
}

.empty-cart {
  text-align: center;
  padding: 3rem 1rem;
  color: #6c757d;
}

.empty-cart p {
  margin: 0.5rem 0;
  font-size: 1.1rem;
}

.cart-items {
  max-height: 400px;
  overflow-y: auto;
}

.cart-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border-bottom: 1px solid #e9ecef;
  transition: background 0.3s ease;
}

.cart-item:hover {
  background: #f8f9fa;
}

.cart-item:last-child {
  border-bottom: none;
}

.cart-item-image {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
}

.cart-item-info {
  flex: 1;
}

.cart-item-info h4 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
  font-size: 1rem;
}

.cart-item-price {
  margin: 0;
  color: #27ae60;
  font-weight: 600;
}

.cart-item-controls {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.5rem;
}

.quantity-controls {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  overflow: hidden;
}

.quantity-btn {
  background: #f8f9fa;
  border: none;
  padding: 0.5rem 0.75rem;
  cursor: pointer;
  font-weight: bold;
  transition: background 0.3s ease;
}

.quantity-btn:hover {
  background: #e9ecef;
}

.quantity-input {
  border: none;
  width: 50px;
  text-align: center;
  padding: 0.5rem 0.25rem;
  font-size: 0.9rem;
}

.quantity-input:focus {
  outline: none;
  background: #f8f9fa;
}

.item-total {
  font-weight: bold;
  color: #2c3e50;
  font-size: 1rem;
}

.remove-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.2rem;
  padding: 0.25rem;
  border-radius: 4px;
  transition: background 0.3s ease;
}

.remove-btn:hover {
  background: #fee;
}

.cart-footer {
  border-top: 1px solid #e9ecef;
  padding: 1.5rem;
  background: #f8f9fa;
}

.cart-total {
  text-align: center;
  font-size: 1.25rem;
  margin-bottom: 1rem;
  color: #2c3e50;
}

.cart-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.clear-btn {
  background: #6c757d;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
}

.clear-btn:hover {
  background: #5a6268;
  transform: translateY(-1px);
}

.checkout-btn {
  background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
}

.checkout-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(40, 167, 69, 0.3);
}
```

---

## Paso 9: Integrar Todo en App

### 9.1 Actualizar App.jsx

**Archivo: `src/App.jsx`**

```javascript
import { useState } from 'react'
import Header from './components/Header'
import ProductList from './components/ProductList'
import Cart from './components/Cart'
import './App.css'

function App() {
  const [isCartOpen, setIsCartOpen] = useState(false)

  const openCart = () => setIsCartOpen(true)
  const closeCart = () => setIsCartOpen(false)

  return (
    <div className="app">
      <Header onCartClick={openCart} />
      <main className="main-content">
        <ProductList />
      </main>
      <Cart isOpen={isCartOpen} onClose={closeCart} />
    </div>
  )
}

export default App
```

### 9.2 Actualizar App.css

**Archivo: `src/App.css`**

```css
.app {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.main-content {
  min-height: calc(100vh - 80px);
  padding-bottom: 2rem;
}

/* Estilos globales para la aplicación */
* {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

### 9.3 Actualizar index.css

**Archivo: `src/index.css`**

```css
:root {
  font-family: Inter, system-ui, Avenir, Helvetica, Arial, sans-serif;
  line-height: 1.5;
  font-weight: 400;
  color-scheme: light;
  color: rgba(44, 62, 80, 0.87);
  background-color: #ffffff;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  -webkit-text-size-adjust: 100%;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  margin: 0;
  display: flex;
  place-items: center;
  min-width: 320px;
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

#root {
  width: 100%;
  margin: 0;
  padding: 0;
  text-align: left;
}

h1, h2, h3, h4, h5, h6 {
  color: #2c3e50;
}

button {
  font-family: inherit;
  font-size: 0.9em;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.25s;
}

button:focus,
button:focus-visible {
  outline: 2px solid #667eea;
  outline-offset: 2px;
}

input {
  font-family: inherit;
}

input:focus {
  outline: 2px solid #667eea;
  outline-offset: 2px;
}

/* Scrollbar personalizada */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: #667eea;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #5a6fd8;
}
```

---

## Paso 10: Mejoras y Funcionalidades Extra

### 10.1 Agregar notificaciones

Crear un store de notificaciones:

**Archivo: `src/store/notificationStore.js`**

```javascript
import { create } from 'zustand'

const useNotificationStore = create((set, get) => ({
  notifications: [],

  addNotification: (message, type = 'success', duration = 3000) => {
    const id = Date.now()
    const notification = { id, message, type, duration }

    set((state) => ({
      notifications: [...state.notifications, notification]
    }))

    return id
  },

  removeNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter(notification => notification.id !== id)
    }))
  }
}))

export default useNotificationStore
```

### 10.2 Componente de historial de ventas

**Archivo: `src/components/SalesHistory.jsx`**

```javascript
import { useState, useEffect } from 'react'
import { getSales } from '../services/api'

const SalesHistory = ({ isOpen, onClose }) => {
  const [sales, setSales] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isOpen) {
      loadSales()
    }
  }, [isOpen])

  const loadSales = async () => {
    try {
      setLoading(true)
      const data = await getSales()
      setSales(data.reverse())
    } catch (error) {
      console.error('Error loading sales:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="sales-overlay">
      <div className="sales-modal">
        <div className="sales-header">
          <h2>📊 Historial de Ventas</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="sales-content">
          {loading ? (
            <div>Cargando ventas...</div>
          ) : sales.length === 0 ? (
            <div>No hay ventas registradas</div>
          ) : (
            <div>
              {sales.map(sale => (
                <div key={sale.id} className="sale-item">
                  <h4>Venta #{sale.id}</h4>
                  <p>Total: ${sale.total.toFixed(2)}</p>
                  <p>Fecha: {new Date(sale.date).toLocaleDateString()}</p>
                  <div>
                    {sale.items.map((item, index) => (
                      <div key={index}>
                        {item.name} - Cantidad: {item.quantity} - ${item.price}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SalesHistory
```

---

## 🚀 Ejecución Final

### Comandos para ejecutar la aplicación:

```bash
# Instalar todas las dependencias
npm install

# Ejecutar aplicación completa (frontend + backend)
npm run dev:full

# O ejecutar por separado:
# Terminal 1: Backend
npm run server

# Terminal 2: Frontend
npm run dev
```

### URLs de acceso:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:3001
- **API Productos**: http://localhost:3001/products
- **API Ventas**: http://localhost:3001/sales

---

## 🎯 Resumen de lo Implementado

### ✅ Funcionalidades Completadas:

1. **📦 Catálogo de productos** con datos desde JSON Server
2. **🛒 Carrito funcional** con Zustand
3. **➕ Agregar productos** al carrito
4. **📊 Modificar cantidades** en tiempo real
5. **❌ Eliminar productos** del carrito
6. **🧮 Cálculo automático** de totales
7. **💰 Proceso de compra** guardando en backend
8. **🎨 Interfaz moderna** y responsiva
9. **🔍 Filtros por categoría**
10. **📱 Diseño responsive**

### 🔧 Tecnologías Utilizadas:

- **React 19** con Hooks
- **Zustand** para estado global
- **JSON Server** para backend mock
- **Vite** para desarrollo
- **CSS3** con Flexbox y Grid
- **Fetch API** para comunicación

### 📚 Conceptos Aprendidos:

- Gestión de estado con Zustand
- Componentes funcionales en React
- Comunicación con APIs REST
- Manejo de estado local y global
- Diseño de interfaces modernas
- Patrones de desarrollo frontend

---

## 🎓 Próximos Pasos Sugeridos

1. **Agregar autenticación** de usuarios
2. **Implementar sistema de pagos** (Stripe/MercadoPago)
3. **Crear panel de administración**
4. **Agregar búsqueda** y filtros avanzados
5. **Implementar wishlist** (lista de deseos)
6. **Agregar reviews** y calificaciones
7. **Optimizar performance** con React.memo
8. **Agregar tests** unitarios y de integración

¡La aplicación está completamente funcional y lista para usar! 🎉