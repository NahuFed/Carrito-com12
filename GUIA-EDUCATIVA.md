# 📚 Guía Educativa: Carrito de Compras con React + Zustand

## 📋 Índice

1. [Introducción](#introducción)
2. [Conceptos Clave](#conceptos-clave)
3. [Configuración Inicial](#configuración-inicial)
4. [Estructura del Proyecto](#estructura-del-proyecto)
5. [Paso a Paso: Implementación](#paso-a-paso-implementación)
6. [Zustand: Gestión de Estado](#zustand-gestión-de-estado)
7. [Carrito de Compras: Lógica y Métodos](#carrito-de-compras-lógica-y-métodos)
8. [JSON Server: Backend Simulado](#json-server-backend-simulado)
9. [Schema de Ventas para MongoDB/Mongoose](#schema-de-ventas-para-mongodbmongoose)
10. [Ejercicios Prácticos](#ejercicios-prácticos)

---

## Introducción

Esta guía te enseñará paso a paso cómo crear una aplicación de carrito de compras moderna utilizando:

- **React** para la interfaz de usuario
- **Zustand** para la gestión de estado global
- **JSON Server** como backend simulado
- **Vite** como herramienta de desarrollo

### 🎯 Objetivos de Aprendizaje

Al completar esta guía podrás:
1. Implementar gestión de estado con Zustand
2. Crear un carrito de compras funcional
3. Manejar operaciones CRUD con una API REST
4. Diseñar schemas de base de datos para e-commerce
5. Aplicar patrones de diseño en React

---

## Conceptos Clave

### ¿Qué es Zustand?

Zustand es una librería de gestión de estado para React que es:
- **Minimalista**: Menos código repetitivo (boilerplate)
- **Simple**: API intuitiva y fácil de aprender
- **Performante**: Re-renderizado optimizado
- **TypeScript-friendly**: Soporte nativo para TypeScript

### ¿Por qué usar Zustand vs Redux?

| Característica | Zustand | Redux |
|----------------|---------|-------|
| Configuración | Mínima | Compleja |
| Boilerplate | Muy poco | Mucho |
| Curva de aprendizaje | Suave | Empinada |
| Tamaño del bundle | ~800 bytes | ~9KB |

---

## Configuración Inicial

### 1. Crear el proyecto

```bash
# Crear proyecto con Vite
npm create vite@latest carrito-app -- --template react
cd carrito-app

# Instalar dependencias
npm install

# Instalar Zustand y JSON Server
npm install zustand json-server
npm install --save-dev concurrently
```

### 2. Configurar package.json

```json
{
  "scripts": {
    "dev": "vite",
    "server": "json-server --watch db.json --port 3001",
    "dev:full": "concurrently \"npm run server\" \"npm run dev\"",
    "build": "vite build"
  }
}
```

---

## Estructura del Proyecto

```
carrito-app/
├── public/
├── src/
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── ProductCard.jsx
│   │   ├── ProductList.jsx
│   │   ├── Cart.jsx
│   │   └── SalesHistory.jsx
│   ├── store/
│   │   ├── cartStore.js      ← ¡FOCO PRINCIPAL!
│   │   └── notificationStore.js
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   └── main.jsx
├── db.json                   ← Base de datos simulada
└── package.json
```

---

## Paso a Paso: Implementación

### 🗂️ Paso 1: Crear la Base de Datos Simulada

Crear `db.json`:

```json
{
  "products": [
    {
      "id": "1",
      "name": "iPhone 14 Pro",
      "price": 999.99,
      "description": "Último modelo de iPhone",
      "image": "https://example.com/iphone.jpg",
      "category": "Smartphones",
      "stock": 25
    }
  ],
  "sales": []
}
```

### 🏪 Paso 2: Crear el Store de Zustand

**Archivo: `src/store/cartStore.js`**

```javascript
import { create } from 'zustand'

const useCartStore = create((set, get) => ({
  // 📦 ESTADO INICIAL
  items: [],           // Array de productos en el carrito
  total: 0,           // Total del carrito
  
  // 🛠️ MÉTODOS/ACCIONES
  
  // ➕ Agregar producto al carrito
  addItem: (product) => {
    const { items } = get()  // Obtener estado actual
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
      // Si no existe, agregarlo con cantidad 1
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
  
  // 📊 Actualizar cantidad de un producto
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
  
  // 🗑️ Limpiar carrito completo
  clearCart: () => {
    set({
      items: [],
      total: 0
    })
  },
  
  // 🧮 Calcular total del carrito
  calculateTotal: () => {
    const { items } = get()
    const total = items.reduce((sum, item) => 
      sum + (item.price * item.quantity), 0
    )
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

### 🎯 Paso 3: Usar el Store en Componentes

**Ejemplo: ProductCard.jsx**

```javascript
import useCartStore from '../store/cartStore'

const ProductCard = ({ product }) => {
  // 🔗 Conectar con el store (solo el método que necesitamos)
  const addItem = useCartStore(state => state.addItem)
  
  const handleAddToCart = () => {
    addItem(product)  // Llamar al método del store
  }
  
  return (
    <div className="product-card">
      <h3>{product.name}</h3>
      <p>${product.price}</p>
      <button onClick={handleAddToCart}>
        Agregar al Carrito
      </button>
    </div>
  )
}
```

**Ejemplo: Header.jsx (mostrar estado del carrito)**

```javascript
import useCartStore from '../store/cartStore'

const Header = () => {
  // 🔗 Suscribirse a múltiples valores del store
  const { getItemsCount, total } = useCartStore()
  const itemsCount = getItemsCount()
  
  return (
    <header>
      <h1>Mi Tienda</h1>
      <div className="cart-info">
        🛒 {itemsCount} items - ${total.toFixed(2)}
      </div>
    </header>
  )
}
```

---

## Zustand: Gestión de Estado

### 🔄 Patrón de Zustand

```javascript
const useStore = create((set, get) => ({
  // Estado inicial
  data: [],
  loading: false,
  
  // Acciones
  action: () => {
    // Obtener estado actual
    const currentState = get()
    
    // Actualizar estado
    set({ loading: true })
    
    // Lógica de negocio
    // ...
    
    // Actualizar estado final
    set({ data: newData, loading: false })
  }
}))
```

### 🎯 Selectors Optimizados

```javascript
// ❌ Malo: Re-renderiza cuando cambia cualquier cosa del store
const Component = () => {
  const store = useCartStore()
  return <div>{store.total}</div>
}

// ✅ Bueno: Solo re-renderiza cuando cambia 'total'
const Component = () => {
  const total = useCartStore(state => state.total)
  return <div>{total}</div>
}

// ✅ Mejor: Selector con múltiples valores
const Component = () => {
  const { total, itemsCount } = useCartStore(state => ({
    total: state.total,
    itemsCount: state.getItemsCount()
  }))
  return <div>{itemsCount} items - ${total}</div>
}
```

---

## Carrito de Compras: Lógica y Métodos

### 🛒 Flujo del Carrito

```mermaid
graph TD
    A[Usuario ve producto] --> B[Hace clic en 'Agregar']
    B --> C{¿Producto ya existe?}
    C -->|Sí| D[Incrementar cantidad]
    C -->|No| E[Agregar nuevo item]
    D --> F[Recalcular total]
    E --> F
    F --> G[Actualizar UI]
```

### 📊 Métodos Detallados

#### 1. `addItem(product)`

```javascript
addItem: (product) => {
  const { items } = get()
  
  // 🔍 Buscar si el producto ya existe
  const existingItem = items.find(item => item.id === product.id)
  
  if (existingItem) {
    // ✏️ Actualizar cantidad del producto existente
    set({
      items: items.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }  // Inmutabilidad
          : item
      )
    })
  } else {
    // ➕ Agregar nuevo producto con cantidad inicial
    set({
      items: [...items, { ...product, quantity: 1 }]  // Spread operator
    })
  }
  
  // 🧮 Siempre recalcular el total
  get().calculateTotal()
}
```

#### 2. `updateQuantity(productId, quantity)`

```javascript
updateQuantity: (productId, quantity) => {
  const { items } = get()
  
  // 🚫 Validación: si cantidad <= 0, eliminar
  if (quantity <= 0) {
    get().removeItem(productId)
    return
  }
  
  // ✏️ Actualizar cantidad específica
  set({
    items: items.map(item =>
      item.id === productId
        ? { ...item, quantity: parseInt(quantity) }  // Asegurar número entero
        : item
    )
  })
  
  get().calculateTotal()
}
```

#### 3. `calculateTotal()`

```javascript
calculateTotal: () => {
  const { items } = get()
  
  // 🧮 Reducir array a un solo valor (total)
  const total = items.reduce((accumulator, item) => {
    return accumulator + (item.price * item.quantity)
  }, 0)  // Valor inicial: 0
  
  set({ total })
}
```

### 🎯 Casos de Uso Avanzados

#### Validación de Stock

```javascript
addItem: (product) => {
  const { items } = get()
  const existingItem = items.find(item => item.id === product.id)
  
  // 📦 Verificar stock disponible
  const currentQuantity = existingItem ? existingItem.quantity : 0
  
  if (currentQuantity >= product.stock) {
    throw new Error('Stock insuficiente')
  }
  
  // ... resto de la lógica
}
```

#### Persistencia Local

```javascript
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useCartStore = create(
  persist(
    (set, get) => ({
      // ... estado y métodos
    }),
    {
      name: 'cart-storage',  // Nombre en localStorage
      getStorage: () => localStorage,
    }
  )
)
```

---

## JSON Server: Backend Simulado

### 🚀 Configuración

```bash
# Instalar JSON Server
npm install json-server

# Ejecutar en puerto 3001
npx json-server --watch db.json --port 3001
```

### 📡 Servicios de API

**Archivo: `src/services/api.js`**

```javascript
const API_BASE_URL = 'http://localhost:3001'

// 📦 Obtener productos
export const getProducts = async () => {
  const response = await fetch(`${API_BASE_URL}/products`)
  return await response.json()
}

// 💰 Crear venta
export const createSale = async (saleData) => {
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
  return await response.json()
}
```

### 🔄 Integración con el Carrito

```javascript
// En el componente Cart.jsx
const handleCheckout = async () => {
  const { items, total } = useCartStore.getState()
  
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
    clearCart()  // Limpiar carrito después de la compra
    
  } catch (error) {
    console.error('Error al procesar venta:', error)
  }
}
```

---

## Schema de Ventas para MongoDB/Mongoose

### 📋 Diseño del Schema

Cuando migres a una base de datos real como MongoDB, necesitarás schemas más robustos:

#### 1. Schema de Producto

```javascript
// models/Product.js
const mongoose = require('mongoose')

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  description: {
    type: String,
    required: true,
    maxlength: 500
  },
  image: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Smartphones', 'Laptops', 'Audio', 'Wearables', 'Tablets']
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true  // Agrega createdAt y updatedAt automáticamente
})

// Índices para búsquedas optimizadas
productSchema.index({ category: 1 })
productSchema.index({ name: 'text', description: 'text' })

module.exports = mongoose.model('Product', productSchema)
```

#### 2. Schema de Venta (Embebiendo Productos)

```javascript
// models/Sale.js
const mongoose = require('mongoose')

// 🏷️ Sub-schema para items de venta (productos embebidos)
const saleItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  // 📦 EMBEBEMOS los datos del producto al momento de la venta
  productSnapshot: {
    name: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    image: String,
    category: String
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  unitPrice: {
    type: Number,
    required: true,
    min: 0
  },
  subtotal: {
    type: Number,
    required: true,
    min: 0
  }
}, { _id: false })  // No crear _id para sub-documentos

// 🧾 Schema principal de venta
const saleSchema = new mongoose.Schema({
  saleNumber: {
    type: String,
    unique: true,
    required: true
  },
  items: [saleItemSchema],  // Array de productos vendidos
  
  // 💰 Totales
  subtotal: {
    type: Number,
    required: true,
    min: 0
  },
  tax: {
    type: Number,
    default: 0,
    min: 0
  },
  discount: {
    type: Number,
    default: 0,
    min: 0
  },
  total: {
    type: Number,
    required: true,
    min: 0
  },
  
  // 👤 Información del cliente
  customer: {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },
    phone: String,
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: {
        type: String,
        default: 'Argentina'
      }
    }
  },
  
  // 📊 Estado de la venta
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  },
  
  // 💳 Método de pago
  paymentMethod: {
    type: String,
    enum: ['credit_card', 'debit_card', 'paypal', 'bank_transfer', 'cash'],
    required: true
  },
  
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  
  // 📅 Fechas importantes
  saleDate: {
    type: Date,
    default: Date.now
  },
  paymentDate: Date,
  shippingDate: Date,
  deliveryDate: Date,
  
  // 📝 Notas adicionales
  notes: String,
  
}, {
  timestamps: true
})

// 🔧 Middleware para generar número de venta
saleSchema.pre('save', async function(next) {
  if (!this.saleNumber) {
    const count = await mongoose.model('Sale').countDocuments()
    this.saleNumber = `SALE-${Date.now()}-${count + 1}`
  }
  next()
})

// 🔧 Middleware para calcular totales
saleSchema.pre('save', function(next) {
  // Calcular subtotal de cada item
  this.items.forEach(item => {
    item.subtotal = item.quantity * item.unitPrice
  })
  
  // Calcular subtotal total
  this.subtotal = this.items.reduce((sum, item) => sum + item.subtotal, 0)
  
  // Calcular total final
  this.total = this.subtotal + this.tax - this.discount
  
  next()
})

// 📊 Índices para consultas optimizadas
saleSchema.index({ saleDate: -1 })
saleSchema.index({ 'customer.email': 1 })
saleSchema.index({ status: 1 })
saleSchema.index({ saleNumber: 1 })

// 🔍 Métodos estáticos para consultas comunes
saleSchema.statics.findByDateRange = function(startDate, endDate) {
  return this.find({
    saleDate: {
      $gte: startDate,
      $lte: endDate
    }
  })
}

saleSchema.statics.findByCustomer = function(email) {
  return this.find({ 'customer.email': email })
}

// 📈 Método para estadísticas
saleSchema.statics.getSalesStats = function(startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        saleDate: { $gte: startDate, $lte: endDate },
        status: { $ne: 'cancelled' }
      }
    },
    {
      $group: {
        _id: null,
        totalSales: { $sum: 1 },
        totalRevenue: { $sum: '$total' },
        averageOrderValue: { $avg: '$total' }
      }
    }
  ])
}

module.exports = mongoose.model('Sale', saleSchema)
```

#### 3. ¿Por qué Embeber Productos en Ventas?

**🎯 Ventajas del Embebido:**

1. **Snapshot histórico**: Los datos del producto al momento de la venta se conservan
2. **Performance**: No necesitas hacer JOIN/populate para mostrar ventas
3. **Integridad**: Si el producto cambia de precio, las ventas históricas no se afectan

```javascript
// Ejemplo de uso en el controlador
const createSale = async (req, res) => {
  try {
    const { items, customerInfo } = req.body
    
    // 📦 Obtener productos actuales para el snapshot
    const saleItems = await Promise.all(
      items.map(async (item) => {
        const product = await Product.findById(item.productId)
        
        if (!product) {
          throw new Error(`Producto ${item.productId} no encontrado`)
        }
        
        if (product.stock < item.quantity) {
          throw new Error(`Stock insuficiente para ${product.name}`)
        }
        
        return {
          productId: product._id,
          productSnapshot: {
            name: product.name,
            price: product.price,
            image: product.image,
            category: product.category
          },
          quantity: item.quantity,
          unitPrice: product.price
        }
      })
    )
    
    // 💰 Crear la venta
    const sale = new Sale({
      items: saleItems,
      customer: customerInfo,
      paymentMethod: req.body.paymentMethod || 'credit_card'
    })
    
    await sale.save()
    
    // 📦 Actualizar stock de productos
    await Promise.all(
      items.map(item => 
        Product.findByIdAndUpdate(
          item.productId,
          { $inc: { stock: -item.quantity } }
        )
      )
    )
    
    res.status(201).json(sale)
    
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
}
```

---

## Ejercicios Prácticos

### 🎯 Ejercicio 1: Extender el Carrito

Agrega estas funcionalidades al store:

```javascript
// 1. Método para aplicar descuento
applyDiscount: (percentage) => {
  // Tu código aquí
}

// 2. Método para calcular impuestos
calculateTax: (taxRate = 0.21) => {
  // Tu código aquí
}

// 3. Método para obtener productos por categoría
getItemsByCategory: (category) => {
  // Tu código aquí
}
```

### 🎯 Ejercicio 2: Validaciones Avanzadas

```javascript
// Validar stock antes de agregar
addItem: (product) => {
  const { items } = get()
  const existingItem = items.find(item => item.id === product.id)
  const currentQuantity = existingItem ? existingItem.quantity : 0
  
  // TODO: Validar que no exceda el stock
  // TODO: Mostrar mensaje de error si no hay stock
}
```

### 🎯 Ejercicio 3: Persistencia

Implementa persistencia usando `zustand/middleware`:

```javascript
import { persist } from 'zustand/middleware'

const useCartStore = create(
  persist(
    // Tu store aquí
    {
      name: 'cart-storage',
      // TODO: Configurar qué campos persistir
    }
  )
)
```

### 🎯 Ejercicio 4: Schema de Usuario

Diseña un schema de Usuario para complementar el sistema:

```javascript
// models/User.js
const userSchema = new mongoose.Schema({
  // TODO: Campos básicos (name, email, password)
  // TODO: Dirección de envío
  // TODO: Historial de compras (referencia a Sales)
  // TODO: Favoritos (referencia a Products)
})
```

---

## 🏆 Conclusión

Has aprendido:

1. ✅ **Zustand**: Gestión de estado simple y eficiente
2. ✅ **Carrito**: Lógica completa de e-commerce
3. ✅ **API Integration**: Comunicación con backend
4. ✅ **Schema Design**: Diseño de base de datos para MongoDB
5. ✅ **Best Practices**: Patrones y buenas prácticas

### 📚 Próximos Pasos

1. Implementar autenticación de usuarios
2. Agregar sistema de pagos (Stripe/MercadoPago)
3. Crear panel de administración
4. Implementar sistema de reviews
5. Agregar búsqueda y filtros avanzados

### 🔗 Recursos Adicionales

- [Documentación de Zustand](https://github.com/pmndrs/zustand)
- [Mongoose Docs](https://mongoosejs.com/docs/)
- [React Patterns](https://reactpatterns.com/)
- [JSON Server GitHub](https://github.com/typicode/json-server)

---

> 💡 **Tip para Profesores**: Usa este README como base y adapta los ejercicios según el nivel de tus estudiantes. ¡Los ejemplos de código son completamente funcionales!