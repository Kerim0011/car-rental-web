import React, { useState } from "react";
import { Form, Input, Button, Card, Typography, message } from "antd";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../services/firebase"; 
import { LockOutlined, MailOutlined } from "@ant-design/icons";
import { FaCarSide } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom"; 
import { doc, getDoc } from "firebase/firestore";


const { Title, Text } = Typography;

const Login = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate(); 

  const onFinish = async (values) => {
    const { email, password } = values;
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      
      const userDoc = await getDoc(doc(db, "Users", user.uid));
      const userData = userDoc.data();
      console.log("Logged in user data:", userData);

      message.success("Login successful!");

      
      navigate("/");
    } catch (error) {
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        background:
          "url('https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1920&q=80') center/cover no-repeat",
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Card
        style={{
          width: 400,
          padding: 24,
          borderRadius: 16,
          boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
          backdropFilter: "blur(8px)",
          backgroundColor: "rgba(255, 255, 255, 0.9)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <FaCarSide size={48} color="#1677ff" />
          <Title level={3} style={{ marginTop: 12 }}>
            Car Rental Login
          </Title>
          <Text type="secondary">Welcome back! Please log in.</Text>
        </div>

        <Form name="login" layout="vertical" onFinish={onFinish}>
          <Form.Item
            label="Email"
            name="email"
            rules={[{ required: true, message: "Please enter your email" }]}
          >
            <Input prefix={<MailOutlined />} placeholder="Enter your email" />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: "Please enter your password" }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Enter your password"
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              loading={loading}
              style={{ borderRadius: 8 }}
            >
              Login
            </Button>
          </Form.Item>

          <div style={{ textAlign: "center" }}>
            <Text type="secondary">Don't have an account? </Text>
            <Link to="/register">Register here</Link>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default Login;
