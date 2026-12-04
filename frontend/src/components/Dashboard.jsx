
import { useEffect, useState } from 'react'

function Dashboard({ user, token, onLogout }) {
  const [medicines, setMedicines] = useState([])
  const [cart, setCart] = useState([])

  const [loading, setLoading] = useState(true)
  const [cartLoading, setCartLoading] = useState(true)

  const [catalogError, setCatalogError] = useState('')
  const [cartError, setCartError] = useState('')
  const [actionError, setActionError] = useState('')
  const [message, setMessage] = useState('')

  const [busyMedicine, setBusyMedicine] = useState(null)
  const [clearingCart, setClearingCart] = useState(false)

  // Checkout and payment states
  const [showCheckout, setShowCheckout] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('UPI')
  const [processingPayment, setProcessingPayment] = useState(false)
  const [paymentError, setPaymentError] = useState('')
  const [paymentSuccess, setPaymentSuccess] = useState(null)

  // Payment history states
  const [paymentHistory, setPaymentHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyError, setHistoryError] = useState('')

  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )

  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  )

  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        const response = await fetch(
          'http://localhost:5002/api/medicines',
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch medicines')
        }

        setMedicines(data.medicines)
      } catch (error) {
        setCatalogError(error.message)
      } finally {
        setLoading(false)
      }
    }

    const fetchCart = async () => {
      try {
        const response = await fetch(
          'http://localhost:5002/api/cart',
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch cart')
        }

        setCart(data.cart)
      } catch (error) {
        setCartError(error.message)
      } finally {
        setCartLoading(false)
      }
    }

    fetchMedicines()
    fetchCart()
  }, [token])

  const handleAddToCart = async (medicineId) => {
    setActionError('')
    setMessage('')
    setBusyMedicine(medicineId)

    try {
      const response = await fetch('http://localhost:5002/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          medicineId,
          quantity: 1,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to add medicine')
      }

      setCart(data.cart)
      setMessage('Medicine added to cart successfully!')
    } catch (error) {
      setActionError(error.message)
    } finally {
      setBusyMedicine(null)
    }
  }

  const handleUpdateQuantity = async (medicineId, quantity) => {
    setActionError('')
    setMessage('')
    setBusyMedicine(medicineId)

    try {
      const response = await fetch(
        `http://localhost:5002/api/cart/${medicineId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ quantity }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update quantity')
      }

      setCart(data.cart)
      setMessage('Cart quantity updated successfully!')
    } catch (error) {
      setActionError(error.message)
    } finally {
      setBusyMedicine(null)
    }
  }

  const handleRemoveFromCart = async (medicineId) => {
    setActionError('')
    setMessage('')
    setBusyMedicine(medicineId)

    try {
      const response = await fetch(
        `http://localhost:5002/api/cart/${medicineId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to remove medicine')
      }

      setCart(data.cart)
      setMessage('Medicine removed from cart.')
    } catch (error) {
      setActionError(error.message)
    } finally {
      setBusyMedicine(null)
    }
  }

  const handleClearCart = async () => {
    setActionError('')
    setMessage('')
    setClearingCart(true)

    try {
      const response = await fetch(
        'http://localhost:5002/api/cart',
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to clear cart')
      }

      setCart(data.cart)
      setMessage('Your cart has been cleared.')
    } catch (error) {
      setActionError(error.message)
    } finally {
      setClearingCart(false)
    }
  }

  // Open checkout
  const handleOpenCheckout = () => {
    setPaymentError('')
    setShowCheckout(true)
  }

  // Process dummy payment
  const handlePayment = async () => {
    setPaymentError('')
    setProcessingPayment(true)

    try {
      const response = await fetch(
        'http://localhost:5003/api/payments',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ paymentMethod }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Payment failed')
      }

      setPaymentSuccess(data.payment)
      setCart([])
      setShowCheckout(false)
      setMessage('')
      setActionError('')
    } catch (error) {
      setPaymentError(error.message)
    } finally {
      setProcessingPayment(false)
    }
  }

  // Download PDF receipt
  const handleDownloadReceipt = async (transactionId) => {
    try {
      setPaymentError('')

      const response = await fetch(
        `http://localhost:5003/api/payments/${transactionId}/receipt`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Failed to download receipt')
      }

      const pdfBlob = await response.blob()
      const downloadUrl = window.URL.createObjectURL(pdfBlob)

      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = `MEDICAP-Receipt-${transactionId}.pdf`

      document.body.appendChild(link)
      link.click()
      link.remove()

      window.URL.revokeObjectURL(downloadUrl)
    } catch (error) {
      setPaymentError(error.message)
    }
  }

  // Fetch payment history
  const handleFetchPaymentHistory = async () => {
    setHistoryLoading(true)
    setHistoryError('')

    try {
      const response = await fetch(
        'http://localhost:5003/api/payments',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch payment history')
      }

      setPaymentHistory(data.payments)
    } catch (error) {
      setHistoryError(error.message)
    } finally {
      setHistoryLoading(false)
    }
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h2>MEDICAP</h2>

        <div className="header-user">
          <span>Welcome, {user.name}</span>
          <button onClick={onLogout}>Logout</button>
        </div>
      </header>

      <section className="dashboard-content">
        <div className="dashboard-welcome">
          <h1>Your Health, Our Priority.</h1>
          <p>Explore our medicine collection and find what you need.</p>
        </div>

        {paymentSuccess && (
          <section className="payment-success">
            <h2>Payment Successful!</h2>
            <p>Thank you for choosing MEDICAP.</p>

            <p>
              <strong>Order ID:</strong> {paymentSuccess.orderId}
            </p>

            <p>
              <strong>Transaction ID:</strong>{' '}
              {paymentSuccess.transactionId}
            </p>

            <p>
              <strong>Payment Method:</strong>{' '}
              {paymentSuccess.paymentMethod}
            </p>

            <p>
              <strong>Payment Status:</strong>{' '}
              {paymentSuccess.paymentStatus}
            </p>

            <h3>
              Amount Paid: ₹{paymentSuccess.totalAmount}
            </h3>

            <button
              className="checkout-button"
              onClick={() =>
                handleDownloadReceipt(paymentSuccess.transactionId)
              }
            >
              Download PDF Receipt
            </button>

            <button
              className="continue-button"
              onClick={() => setPaymentSuccess(null)}
            >
              Continue Shopping
            </button>
          </section>
        )}

        <h2 className="section-title">Available Medicines</h2>

        {actionError && (
          <p className="error-message">{actionError}</p>
        )}

        {message && (
          <p className="success-message">{message}</p>
        )}

        {loading && <p>Loading medicines...</p>}

        {catalogError && (
          <p className="error-message">{catalogError}</p>
        )}

        {!loading && !catalogError && (
          <div className="medicine-grid">
            {medicines.map((medicine) => {
              const cartItem = cart.find(
                (item) => item.medicineId === medicine.id
              )

              const quantityInCart = cartItem
                ? cartItem.quantity
                : 0

              return (
                <div className="medicine-card" key={medicine.id}>
                  <span className="medicine-category">
                    {medicine.category}
                  </span>

                  <h3>{medicine.name}</h3>

                  <p>{medicine.description}</p>

                  <div className="medicine-details">
                    <strong>₹{medicine.price}</strong>
                    <span>Stock: {medicine.stock}</span>
                  </div>

                  <p className="cart-limit-info">
                    In cart: {quantityInCart} / 5
                  </p>

                  <button
                    className="add-cart-button"
                    onClick={() => handleAddToCart(medicine.id)}
                    disabled={
                      busyMedicine !== null ||
                      quantityInCart >= 5 ||
                      medicine.stock <= 0
                    }
                  >
                    {busyMedicine === medicine.id
                      ? 'Adding...'
                      : quantityInCart >= 5
                        ? 'Maximum Limit Reached'
                        : 'Add to Cart'}
                  </button>
                </div>
              )
            })}
          </div>
        )}

        <section className="cart-section">
          <h2 className="section-title">
            Your Shopping Cart ({totalItems} items)
          </h2>

          {cartLoading && <p>Loading cart...</p>}

          {cartError && (
            <p className="error-message">{cartError}</p>
          )}

          {!cartLoading && !cartError && cart.length === 0 && (
            <p className="empty-cart">
              Your cart is empty. Add some medicines to get started!
            </p>
          )}

          {!cartLoading && !cartError && cart.length > 0 && (
            <>
              <div className="cart-items">
                {cart.map((item) => (
                  <div className="cart-item" key={item.medicineId}>
                    <div className="cart-item-info">
                      <h3>{item.name}</h3>
                      <p>₹{item.price} per unit</p>
                      <strong>
                        Subtotal: ₹{item.price * item.quantity}
                      </strong>
                    </div>

                    <div className="cart-item-actions">
                      <div className="quantity-controls">
                        <button
                          onClick={() => {
                            if (item.quantity === 1) {
                              handleRemoveFromCart(item.medicineId)
                            } else {
                              handleUpdateQuantity(
                                item.medicineId,
                                item.quantity - 1
                              )
                            }
                          }}
                          disabled={
                            busyMedicine !== null || clearingCart
                          }
                        >
                          -
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          onClick={() =>
                            handleUpdateQuantity(
                              item.medicineId,
                              item.quantity + 1
                            )
                          }
                          disabled={
                            busyMedicine !== null ||
                            clearingCart ||
                            item.quantity >= 5
                          }
                        >
                          +
                        </button>
                      </div>

                      <button
                        className="remove-cart-button"
                        onClick={() =>
                          handleRemoveFromCart(item.medicineId)
                        }
                        disabled={
                          busyMedicine !== null || clearingCart
                        }
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-summary">
                <h3>Total Amount: ₹{cartTotal}</h3>

                <button
                  className="clear-cart-button"
                  onClick={handleClearCart}
                  disabled={busyMedicine !== null || clearingCart}
                >
                  {clearingCart ? 'Clearing...' : 'Clear Cart'}
                </button>
              </div>

              {!showCheckout && (
                <button
                  className="checkout-button"
                  onClick={handleOpenCheckout}
                  disabled={
                    busyMedicine !== null ||
                    clearingCart ||
                    processingPayment
                  }
                >
                  Proceed to Checkout
                </button>
              )}
            </>
          )}
        </section>

        {showCheckout && cart.length > 0 && (
          <section className="checkout-section">
            <h2 className="section-title">Checkout</h2>

            <h3>Order Summary</h3>

            {cart.map((item) => (
              <p key={item.medicineId}>
                {item.name} × {item.quantity} — ₹
                {item.price * item.quantity}
              </p>
            ))}

            <h3>Total: ₹{cartTotal}</h3>

            <label htmlFor="paymentMethod">
              Select Payment Method
            </label>

            <select
              id="paymentMethod"
              value={paymentMethod}
              onChange={(event) =>
                setPaymentMethod(event.target.value)
              }
            >
              <option value="UPI">UPI (Dummy)</option>
              <option value="Credit/Debit Card">
                Credit/Debit Card (Dummy)
              </option>
              <option value="Cash on Delivery">
                Cash on Delivery (Dummy)
              </option>
            </select>

            {paymentError && (
              <p className="error-message">{paymentError}</p>
            )}

            <button
              className="checkout-button"
              onClick={handlePayment}
              disabled={processingPayment}
            >
              {processingPayment
                ? 'Processing Payment...'
                : `Pay ₹${cartTotal} Now`}
            </button>

            <button
              className="continue-button"
              onClick={() => {
                setShowCheckout(false)
                setPaymentError('')
              }}
              disabled={processingPayment}
            >
              Back to Cart
            </button>
          </section>
        )}

        <section className="payment-history-section">
          <h2 className="section-title">Payment History</h2>

          <button
            className="checkout-button"
            onClick={handleFetchPaymentHistory}
            disabled={historyLoading}
          >
            {historyLoading
              ? 'Loading History...'
              : 'View Payment History'}
          </button>

          {historyError && (
            <p className="error-message">{historyError}</p>
          )}

          {paymentHistory.map((payment) => (
            <div
              className="cart-item"
              key={payment.transactionId}
            >
              <div className="cart-item-info">
                <h3>{payment.orderId}</h3>
                <p>Transaction: {payment.transactionId}</p>
                <p>Method: {payment.paymentMethod}</p>
                <p>Status: {payment.paymentStatus}</p>
                <strong>
                  Amount: ₹{payment.totalAmount}
                </strong>
              </div>

              <button
                className="checkout-button"
                onClick={() =>
                  handleDownloadReceipt(payment.transactionId)
                }
              >
                Download Receipt
              </button>
            </div>
          ))}

          {!historyLoading &&
            paymentHistory.length === 0 &&
            historyError === '' && (
              <p className="empty-cart">
                Click View Payment History to see your previous orders.
              </p>
            )}
        </section>
      </section>
    </div>
  )
}

export default Dashboard
