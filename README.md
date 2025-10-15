# 🛍️ Carrito de Compras - React + Zustand + JSON Server

Una aplicación de carrito de compras moderna construida con React, utilizando Zustand para el manejo de estado y JSON Server como backend simulado.

## ✨ Características

- **Catálogo de productos** con filtros por categoría
- **Carrito de compras** interactivo con Zustand
- **Gestión de cantidades** y eliminación de productos
- **Proceso de compra** que guarda las ventas
- **Backend simulado** con JSON Server
- **Diseño responsive** y moderno
- **Imágenes dinámicas** desde Unsplash

## 🚀 Tecnologías Utilizadas

- **React 19** - Framework frontend
- **Zustand** - Gestión de estado global
- **JSON Server** - API REST simulada
- **Vite** - Build tool y desarrollo
- **CSS3** - Estilos modernos con gradientes y animaciones

## 📦 Instalación

1. Clona el repositorio:
```bash
git clone <tu-repositorio>
cd Carrito-com12
```

2. Instala las dependencias:
```bash
npm install
```

## 🔧 Uso

### Desarrollo

Para ejecutar la aplicación en modo desarrollo con el backend simulado:

```bash
# Opción 1: Ejecutar todo junto (recomendado)
npm run dev:full

# Opción 2: Ejecutar por separado
# Terminal 1 - JSON Server (backend)
npm run server

# Terminal 2 - React App (frontend)
npm run dev
```

La aplicación estará disponible en:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001

### Construcción para Producción

```bash
npm run build
npm run preview
```

## 📂 Estructura del Proyecto

```
src/
├── components/
│   ├── Header.jsx/css          # Encabezado con info del carrito
│   ├── ProductCard.jsx/css     # Tarjeta de producto individual
│   ├── ProductList.jsx/css     # Lista de productos con filtros
│   └── Cart.jsx/css           # Modal del carrito de compras
├── store/
│   └── cartStore.js           # Store de Zustand para el carrito
├── services/
│   └── api.js                 # Servicios para comunicación con API
├── App.jsx                    # Componente principal
└── main.jsx                   # Punto de entrada
```

## 🛒 Funcionalidades del Carrito

### Store de Zustand (cartStore.js)

El store maneja:
- **addItem(product)** - Agregar producto al carrito
- **removeItem(productId)** - Eliminar producto completamente
- **updateQuantity(productId, quantity)** - Actualizar cantidad
- **clearCart()** - Vaciar carrito completo
- **calculateTotal()** - Calcular total automáticamente
- **getItemsCount()** - Obtener cantidad total de items

### API Endpoints (JSON Server)

- `GET /products` - Obtener todos los productos
- `GET /products/:id` - Obtener producto específico
- `POST /sales` - Crear nueva venta
- `GET /sales` - Obtener historial de ventas

## 🎨 Características de UI/UX

- **Diseño moderno** con gradientes y sombras
- **Animaciones suaves** en hover y transiciones
- **Modal del carrito** con overlay y blur
- **Filtros por categoría** dinámicos
- **Responsive design** para móviles y escritorio
- **Feedback visual** en todas las acciones

## 📊 Datos de Ejemplo

El archivo `db.json` incluye:
- 6 productos de diferentes categorías (Smartphones, Laptops, Audio, etc.)
- Imágenes de alta calidad desde Unsplash
- Información completa (precio, descripción, stock)
- Estructura para guardar ventas

## 🔄 Flujo de Compra

1. **Explorar productos** - Ver catálogo con filtros
2. **Agregar al carrito** - Productos se agregan con cantidad
3. **Gestionar carrito** - Modificar cantidades o eliminar items
4. **Finalizar compra** - Proceso que guarda la venta en JSON Server
5. **Confirmación** - Carrito se vacía y se muestra confirmación

## 🛠️ Personalización

### Agregar Nuevos Productos

Edita `db.json`:
```json
{
  "id": 7,
  "name": "Nuevo Producto",
  "price": 299.99,
  "description": "Descripción del producto",
  "image": "URL_de_imagen",
  "category": "Nueva Categoría",
  "stock": 10
}
```

### Modificar Estilos

Cada componente tiene su archivo CSS correspondiente con variables CSS para fácil personalización.

## 📝 Scripts Disponibles

- `npm run dev` - Ejecutar solo React en desarrollo
- `npm run server` - Ejecutar solo JSON Server
- `npm run dev:full` - Ejecutar ambos servidores
- `npm run build` - Construir para producción
- `npm run preview` - Previsualizar build de producción
- `npm run lint` - Ejecutar linter

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE.md](LICENSE.md) para detalles.

---

⭐ **¡Dale una estrella si te gusta el proyecto!** ⭐

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
