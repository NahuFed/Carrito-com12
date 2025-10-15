import useCartStore from '../store/cartStore'
import './Header.css'

const Header = ({ onCartClick, onSalesClick }) => {
  const { getItemsCount, total } = useCartStore()
  const itemsCount = getItemsCount()

  return (
    <header className="header">
      <div className="header-container">
        <h1 className="logo">🛍️ TiendaCom12</h1>
        <nav className="nav">
          <button 
            className="sales-button"
            onClick={onSalesClick}
            title="Ver historial de ventas"
          >
            📊 Ventas
          </button>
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