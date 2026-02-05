import React, { useEffect, useState } from "react";
import "./assets/CartPage.css";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { useNavigate } from "react-router-dom";

const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};


const CartPage = () => {
  const [cartItems, setCartItems] = useState([]);
  const [username, setUsername] = useState("");
  const [subtotal, setSubtotal] = useState(0);
  const navigate = useNavigate();

  // ---------- FETCH CART ----------
  useEffect(() => {
    const fetchCartItems = async () => {
      try {
        const res = await fetch("http://localhost:8080/api/cart/items", {
          credentials: "include",
        });

        if (!res.ok) throw new Error("Failed to fetch cart");

        const data = await res.json();
        setCartItems(data?.cart?.products || []);
        setUsername(data?.username || "");
      } catch (err) {
        console.error(err);
      }
    };

    fetchCartItems();
  }, []);

  // ---------- SUBTOTAL ----------
  useEffect(() => {
    const total = cartItems.reduce(
      (sum, item) => sum + Number(item.total_price || 0),
      0
    );
    setSubtotal(total);
  }, [cartItems]);

  // ---------- REMOVE ----------
  const handleRemoveItem = async (productId) => {
    await fetch("http://localhost:8080/api/cart/delete", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ username, productId }),
    });

    setCartItems((prev) =>
      prev.filter((item) => item.product_id !== productId)
    );
  };

  // ---------- UPDATE QTY ----------
  const handleQuantityChange = async (productId, qty) => {
    if (qty <= 0) return handleRemoveItem(productId);

    await fetch("http://localhost:8080/api/cart/update", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ username, productId, quantity: qty }),
    });

    setCartItems((prev) =>
      prev.map((item) =>
        item.product_id === productId
          ? {
              ...item,
              quantity: qty,
              total_price: Number(item.price_per_unit) * qty,
            }
          : item
      )
    );
  };

  // ---------- CHECKOUT ----------
  const handleCheckout = async () => {
  try {
    // 🔹 STEP 2.1: Load Razorpay dynamically
    const loaded = await loadRazorpay();
    if (!loaded) {
      alert("Razorpay SDK failed to load. Check your internet connection.");
      return;
    }

    // 🔹 STEP 2.2: Prepare request body
    const requestBody = {
      cartItems: cartItems.map((item) => ({
        productId: item.product_id,
        quantity: item.quantity,
        price: item.price_per_unit,
      })),
    };

      const res = await fetch(
        "http://localhost:8080/api/payment/create",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(requestBody),
        }
      );

      if (!res.ok) throw new Error(await res.text());

      const orderId = await res.text();

      const options = {
        key: "rzp_test_LqWBBDbgwot5lh",
        order_id: orderId,
        currency: "INR",
        name: "SalesSavvy",
        description: "Order Payment",
        handler: async (response) => {
          const verifyRes = await fetch(
            "http://localhost:8080/api/payment/verify",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            }
          );

          if (verifyRes.ok) {
            alert("Payment successful!");
            navigate("/customerhome");
          } else {
            alert("Payment verification failed");
          }
        },
        prefill: {
          name: username,
          email: "test@example.com",
          contact: "9999999999",
        },
      };

      new window.Razorpay(options).open();
    } catch (err) {
      alert(err.message);
      console.error(err);
    }
  };

  if (cartItems.length === 0) {
    return <h2 style={{ textAlign: "center" }}>Your Cart is Empty</h2>;
  }

  return (
    <div style={{ width: "100vw" }}>
      <Header cartCount={cartItems.length} username={username} />

      <div className="cart-container">
        <div className="cart-page">
          <h2>Shopping Cart</h2>

          {cartItems.map((item) => (
            <div className="cart-item" key={item.product_id}>
              <img src={item.image_url} alt={item.name} />

              <div className="item-details">
                <h3>{item.name}</h3>
                <p>{item.description}</p>

                <div className="quantity-controls">
                  <button onClick={() => handleQuantityChange(item.product_id, item.quantity - 1)}>-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => handleQuantityChange(item.product_id, item.quantity + 1)}>+</button>
                </div>

                <span className="price">
                  ₹{Number(item.total_price).toFixed(2)}
                </span>

                <button onClick={() => handleRemoveItem(item.product_id)}>
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="checkout-section">
          <h2>Order Summary</h2>
          <p>Subtotal: ₹{subtotal.toFixed(2)}</p>
          <p>Shipping: ₹50.00</p>
          <h3>Total: ₹{(subtotal + 50).toFixed(2)}</h3>

          <button className="checkout-button" onClick={handleCheckout}>
            Proceed to Checkout
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default CartPage;
