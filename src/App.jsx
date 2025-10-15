import { useState } from 'react'
import Header from './components/Header'
import ProductList from './components/ProductList'
import Cart from './components/Cart'
import SalesHistory from './components/SalesHistory'
import NotificationContainer from './components/NotificationContainer'
import './App.css'

function App() {
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isSalesOpen, setIsSalesOpen] = useState(false)

  const openCart = () => setIsCartOpen(true)
  const closeCart = () => setIsCartOpen(false)
  
  const openSales = () => setIsSalesOpen(true)
  const closeSales = () => setIsSalesOpen(false)

  return (
    <div className="app">
      <Header onCartClick={openCart} onSalesClick={openSales} />
      <main className="main-content">
        <ProductList />
      </main>
      <Cart isOpen={isCartOpen} onClose={closeCart} />
      <SalesHistory isOpen={isSalesOpen} onClose={closeSales} />
      <NotificationContainer />
    </div>
  )
}

export default App
