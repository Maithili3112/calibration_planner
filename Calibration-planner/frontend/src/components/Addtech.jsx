import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const AddTechnician = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    phone: '',
  });

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token"); // <-- Use your actual key

    if (!token || token.trim() === "") {
      setMessage("You must be logged in to add a technician.");
      setMessageType("error");
      return;
    }

    // Decode and check token expiration
    try {
      const decoded = jwtDecode(token);
      if (decoded.exp * 1000 < Date.now()) {
        setMessage("Session expired. Please log in again.");
        setMessageType("error");
        localStorage.removeItem("token");
        return;
      }
    } catch (e) {
      setMessage("Invalid token. Please log in again.");
      setMessageType("error");
      localStorage.removeItem("token");
      return;
    }

    try {
      await axios.post('http://localhost:8000/api/technicians/', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setMessage('Technician added successfully!');
      setMessageType("success");
      setFormData({ name: '', email: '', department: '', phone: '' });

      setTimeout(() => navigate('/'), 1500);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        setMessage('Unauthorized: Please log in again.');
      } else {
        setMessage('Error adding technician.');
      }
      setMessageType("error");
    }
  };

  return (
    <div className="bg-white max-w-2xl mx-auto mt-10 p-8 rounded-2xl shadow-md space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Add Technician</h2>

      {message && (
        <div
          className={`text-center text-sm px-4 py-2 rounded-md mb-2
            ${messageType === "success" ? "bg-green-100 text-green-700" : ""}
            ${messageType === "error" ? "bg-red-100 text-red-700" : ""}
          `}
        >
          {message}
        </div>
      )}

      <form className="space-y-6" onSubmit={handleSubmit}>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Name</label>
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none"
            placeholder="Enter full name"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none"
            placeholder="Enter email address"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
          <input
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            required
            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none"
            placeholder="Enter phone number"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Department</label>
          <select
            name="department"
            value={formData.department}
            onChange={handleChange}
            required
            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none"
          >
            <option value="">Select department</option>
            <option>Electronics Lab</option>
            <option>Quality Control</option>
            <option>Production Floor</option>
          </select>
        </div>

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/instruments')}
            className="border border-gray-300 text-gray-700 px-6 py-3 rounded-xl font-semibold hover:bg-gray-100 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="bg-gradient-to-tl from-yellow-500 via-red-500 to-pink-500 text-amber-50 p-3 font-bold rounded-xl"
          >
            Add Technician
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddTechnician;
