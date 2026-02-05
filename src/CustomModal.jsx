import React, { useState } from "react";
import "./assets/modalStyles.css";

const CustomModal = ({ modalType, onClose, onSubmit, response }) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    categoryId: "",
    imageUrl: "",
    month: "",
    year: "",
    date: "",
    username: "",
    email: "",
    role: "",
  });

  const [inputValue, setInputValue] = useState("");

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGeneralInputChange = (e) => {
    setInputValue(e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    switch (modalType) {
      case "addProduct":
        onSubmit({
          name: formData.name,
          description: formData.description,
          price: Number(formData.price),
          stock: Number(formData.stock),
          categoryId: Number(formData.categoryId),
          imageUrl: formData.imageUrl,
        });
        break;

      case "deleteProduct":
        onSubmit({ productId: Number(inputValue) });
        break;

      case "viewUser":
        onSubmit({ userId: Number(inputValue) });
        break;

      case "modifyUser":
        if (!response) {
          // fetch user
          onSubmit({ userId: Number(inputValue) });
        } else {
          // update user
          onSubmit({
            userId: response.user.userId,
            username: formData.username || response.user.username,
            email: formData.email || response.user.email,
            role: formData.role || response.user.role,
          });
        }
        break;

      case "monthlyBusiness":
        onSubmit({ month: formData.month, year: formData.year });
        break;

      case "dailyBusiness":
        onSubmit({ date: formData.date });
        break;

      case "yearlyBusiness":
        onSubmit({ year: formData.year });
        break;

      case "overallBusiness":
        onSubmit();
        break;

      default:
        break;
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">

        {/* ADD PRODUCT */}
        {modalType === "addProduct" && !response && (
          <>
            <h2>Add Product</h2>
            <input name="name" placeholder="Name" onChange={handleInputChange} />
            <input name="price" placeholder="Price" onChange={handleInputChange} />
            <input name="stock" placeholder="Stock" onChange={handleInputChange} />
            <input name="categoryId" placeholder="Category ID" onChange={handleInputChange} />
            <input name="imageUrl" placeholder="Image URL" onChange={handleInputChange} />
            <textarea name="description" placeholder="Description" onChange={handleInputChange} />
            <button onClick={handleSubmit}>Submit</button>
          </>
        )}

        {modalType === "addProduct" && response && (
          <>
            <h2>Product Added</h2>
            <p>Name: {response.product.name}</p>
            <p>Price: {response.product.price}</p>
            <p>Stock: {response.product.stock}</p>
            <button onClick={onClose}>Close</button>
          </>
        )}

        {/* DELETE PRODUCT */}
        {modalType === "deleteProduct" && !response && (
          <>
            <h2>Delete Product</h2>
            <input placeholder="Product ID" onChange={handleGeneralInputChange} />
            <button onClick={handleSubmit}>Delete</button>
          </>
        )}

        {modalType === "deleteProduct" && response && (
          <>
            <h2>{response.message}</h2>
            <button onClick={onClose}>Close</button>
          </>
        )}

        {/* VIEW USER INPUT */}
        {modalType === "viewUser" && !response && (
          <>
            <h2>View User</h2>
            <input placeholder="User ID" onChange={handleGeneralInputChange} />
            <button onClick={handleSubmit}>Submit</button>
          </>
        )}

        {/* VIEW USER RESULT */}
        {modalType === "response" && response?.user && (
          <>
            <h2>User Details</h2>
            <p><strong>User ID:</strong> {response.user.userId}</p>
            <p><strong>Username:</strong> {response.user.username}</p>
            <p><strong>Email:</strong> {response.user.email}</p>
            <p><strong>Role:</strong> {response.user.role}</p>
            <button onClick={onClose}>Close</button>
          </>
        )}

        {/* MODIFY USER – FETCH */}
        {modalType === "modifyUser" && !response && (
          <>
            <h2>Modify User</h2>
            <input placeholder="User ID" onChange={handleGeneralInputChange} />
            <button onClick={handleSubmit}>Fetch User</button>
          </>
        )}

        {/* MODIFY USER – UPDATE */}
        {modalType === "modifyUser" && response?.user && (
          <>
            <h2>Edit User</h2>
            <input
              name="username"
              defaultValue={response.user.username}
              onChange={handleInputChange}
            />
            <input
              name="email"
              defaultValue={response.user.email}
              onChange={handleInputChange}
            />
            <input
              name="role"
              defaultValue={response.user.role}
              onChange={handleInputChange}
            />
            <button onClick={handleSubmit}>Update User</button>
          </>
        )}

        {/* MONTHLY BUSINESS */}
        {modalType === "monthlyBusiness" && !response && (
          <>
            <input name="month" placeholder="Month" onChange={handleInputChange} />
            <input name="year" placeholder="Year" onChange={handleInputChange} />
            <button onClick={handleSubmit}>Submit</button>
          </>
        )}

        {modalType === "monthlyBusiness" && response?.monthlyBusiness && (
          <>
            <div>Total Business: ₹ {(response.monthlyBusiness.totalRevenue ?? 0).toFixed(2)}</div>
            <h5>Category Sales</h5>
            {Object.keys(response.monthlyBusiness.categorySales || {}).length === 0
              ? <p>No sales</p>
              : Object.entries(response.monthlyBusiness.categorySales).map(([k, v]) => (
                  <div key={k}>{k} : {v}</div>
                ))}
          </>
        )}

        {/* DAILY BUSINESS */}
        {modalType === "dailyBusiness" && !response && (
          <>
            <input type="date" name="date" onChange={handleInputChange} />
            <button onClick={handleSubmit}>Submit</button>
          </>
        )}

        {modalType === "dailyBusiness" && response?.dailyBusiness && (
          <>
            <div>Total Business: ₹ {(response.dailyBusiness.totalRevenue ?? 0).toFixed(2)}</div>
            <h5>Category Sales</h5>
            {Object.keys(response.dailyBusiness.categorySales || {}).length === 0
              ? <p>No sales</p>
              : Object.entries(response.dailyBusiness.categorySales).map(([k, v]) => (
                  <div key={k}>{k} : {v}</div>
                ))}
          </>
        )}

        {/* YEARLY BUSINESS */}
        {modalType === "yearlyBusiness" && !response && (
          <>
            <input name="year" placeholder="Year" onChange={handleInputChange} />
            <button onClick={handleSubmit}>Submit</button>
          </>
        )}

        {modalType === "yearlyBusiness" && response?.yearlyBusiness && (
          <>
            <div>Total Business: ₹ {(response.yearlyBusiness.totalRevenue ?? 0).toFixed(2)}</div>
            <h5>Category Sales</h5>
            {Object.keys(response.yearlyBusiness.categorySales || {}).length === 0
              ? <p>No sales</p>
              : Object.entries(response.yearlyBusiness.categorySales).map(([k, v]) => (
                  <div key={k}>{k} : {v}</div>
                ))}
          </>
        )}

        {/* OVERALL BUSINESS */}
        {modalType === "overallBusiness" && !response && (
          <button onClick={handleSubmit}>Get Overall Business</button>
        )}

        {modalType === "overallBusiness" && response?.overallBusiness && (
          <>
            <div>Total Business: ₹ {(response.overallBusiness.totalRevenue ?? 0).toFixed(2)}</div>
            <h5>Category Sales</h5>
            {Object.keys(response.overallBusiness.categorySales || {}).length === 0
              ? <p>No sales</p>
              : Object.entries(response.overallBusiness.categorySales).map(([k, v]) => (
                  <div key={k}>{k} : {v}</div>
                ))}
          </>
        )}

        <button onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
};

export default CustomModal;
