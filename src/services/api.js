const API_BASE_URL = 'http://localhost:3001'

// Productos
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

// Ventas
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
        id: Date.now() // Simple ID generation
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