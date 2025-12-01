// src/App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home"; 
import CarDetails from "./pages/CarDetails";
import Cart from "./pages/Cart";
import Payment from "./pages/Payment";



function App() {
  return (
    <Router>
      <Routes>
  <Route path="/" element={<Home />} />           
  <Route path="/login" element={<Login />} />    
  <Route path="/register" element={<Register />} /> 
  <Route path="/cars" element={<Dashboard />} /> 
  <Route path="/dashboard" element={<Dashboard />} /> 
  <Route path="/car/:id" element={<CarDetails />} />
  <Route path="/checkout" element={<Cart />} />
  <Route path="/payment" element={<Payment />} />
</Routes>

    </Router>
  );
}

export default App;
