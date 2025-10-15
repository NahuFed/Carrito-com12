import useCartStore from '../store/cartStore'
import useNotificationStore from '../store/notificationStore'
import { createSale } from '../services/api'
import './Cart.css'

const Cart = ({ isOpen, onClose }) => {
  const { items, total, updateQuantity, removeItem, clearCart } = useCartStore()
  const addNotification = useNotificationStore(state => state.addNotification)

  const handleQuantityChange = (productId, newQuantity) => {
    updateQuantity(productId, parseInt(newQuantity))
  }

  const handleRemoveItem = (productId) => {
    removeItem(productId, addNotification)
  }

  const handleClearCart = () => {
    clearCart(addNotification)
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
          // En una aplicación real, aquí obtendrías la info del cliente
          name: "Cliente",
          email: "cliente@email.com"
        }
      }

      await createSale(saleData)
      
      addNotification('¡Compra realizada con éxito!', 'success', 4000)
      clearCart()
      onClose()
    } catch (error) {
      console.error('Error al procesar la venta:', error)
      addNotification('Error al procesar la compra. Inténtalo de nuevo.', 'error', 5000)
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
                        onClick={() => handleRemoveItem(item.id)}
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
                    onClick={handleClearCart}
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