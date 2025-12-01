
import React, { useState, useEffect } from "react";
import { 
  Layout, Typography, Row, Col, Card, Button, Form, Input, 
  Select, Divider, message, Spin, Alert 
} from "antd";
import { useNavigate } from "react-router-dom";
import { db, auth } from "../services/firebase";
import { 
  collection, query, where, getDocs, writeBatch, doc,
  onSnapshot, deleteDoc
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { 
  CreditCardOutlined, 
  SafetyOutlined, 
  CheckCircleOutlined,
  FacebookOutlined,  
  InstagramOutlined  
} from "@ant-design/icons";

const { Header, Content, Footer } = Layout;
const { Title, Text } = Typography;
const { Option } = Select;

const Payment = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const darkMode = localStorage.getItem("darkMode") === "true";

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        navigate("/login");
        return;
      }

      const q = query(collection(db, "Carts"), where("userId", "==", user.uid));
      
      const unsubscribeCart = onSnapshot(q, (snapshot) => {
        const items = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
        setCartItems(items);
        setLoading(false);
      });

      return () => unsubscribeCart();
    });

    return () => unsubscribeAuth();
  }, [navigate]);

  const totalAmount = cartItems.reduce((acc, item) => acc + item.totalCost, 0);

  const handlePayment = async (values) => {
    setProcessing(true);
    
    try {
      const user = auth.currentUser;
      if (!user) {
        message.error("Please log in to complete payment");
        return;
      }

      if (cartItems.length === 0) {
        message.error("Your cart is empty");
        return;
      }

      
      await new Promise(resolve => setTimeout(resolve, 2000));

      
      const batch = writeBatch(db);

      
      cartItems.forEach(item => {
        const rentalRef = doc(collection(db, "Rentals"));
        batch.set(rentalRef, {
          ...item,
          paymentStatus: "completed",
          paymentMethod: values.paymentMethod,
          transactionId: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          paidAt: new Date(),
          status: "confirmed",
          userId: user.uid
        });

        
        const cartRef = doc(db, "Carts", item.id);
        batch.delete(cartRef);
      });

      
      await batch.commit();

      message.success(
        <span>
          <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8 }} />
          Payment successful! Your rental has been confirmed.
        </span>
      );

      
      setTimeout(() => {
        navigate("/");
      }, 2000);

    } catch (error) {
      console.error("Payment error:", error);
      message.error("Payment failed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <Layout style={{ minHeight: "100vh" }}>
        <Content style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
          <Spin size="large" />
        </Content>
      </Layout>
    );
  }

  if (cartItems.length === 0) {
    return (
      <Layout style={{ minHeight: "100vh" }}>
        <Header style={{ background: darkMode ? "#111111" : "#001529", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 20px" }}>
          <Title level={3} style={{ color: "#fff", margin: 0 }}>RideShare Hub</Title>
          <Button type="link" style={{ color: "#fff" }} onClick={() => navigate("/")}>Back to Home</Button>
        </Header>
        <Content style={{ padding: 40, textAlign: "center" }}>
          <Title level={2}>Payment</Title>
          <Alert
            message="Your cart is empty"
            description="Please add some cars to your cart before proceeding to payment."
            type="warning"
            showIcon
            style={{ maxWidth: 500, margin: "0 auto" }}
          />
          <Button type="primary" style={{ marginTop: 20 }} onClick={() => navigate("/cars")}>
            Browse Cars
          </Button>
        </Content>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Header style={{ background: darkMode ? "#111111" : "#001529", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 20px" }}>
        <Title level={3} style={{ color: "#fff", margin: 0 }}>RideShare Hub</Title>
        <div>
          <Button type="link" style={{ color: "#fff" }} onClick={() => navigate("/cart")}>Back to Cart</Button>
          <Button type="link" style={{ color: "#fff" }} onClick={() => navigate("/")}>Home</Button>
        </div>
      </Header>

      <Content style={{ padding: 40 }}>
        <Row gutter={[32, 32]}>
          
          <Col xs={24} lg={12}>
            <Title level={2}>Order Summary</Title>
            <Card>
              {cartItems.map((item, index) => (
                <div key={item.id}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <div>
                      <Text strong>{item.brand} {item.model}</Text>
                      <br />
                      <Text type="secondary">
                        {item.rentalStart?.toDate?.().toLocaleDateString()} - {item.rentalEnd?.toDate?.().toLocaleDateString()}
                      </Text>
                    </div>
                    <Text strong>${item.totalCost}</Text>
                  </div>
                  {index < cartItems.length - 1 && <Divider />}
                </div>
              ))}
              
              <Divider />
              
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Text strong style={{ fontSize: '18px' }}>Total Amount:</Text>
                <Title level={3} style={{ margin: 0, color: '#1890ff' }}>${totalAmount}</Title>
              </div>
            </Card>

            <Alert
              message="Secure Payment"
              description="Your payment information is encrypted and secure. We use industry-standard SSL encryption to protect your data."
              type="info"
              showIcon
              icon={<SafetyOutlined />}
              style={{ marginTop: 20 }}
            />
          </Col>

          
          <Col xs={24} lg={12}>
            <Title level={2}>Payment Information</Title>
            <Card>
              <Form
                form={form}
                layout="vertical"
                onFinish={handlePayment}
                disabled={processing}
              >
                <Form.Item
                  name="paymentMethod"
                  label="Payment Method"
                  rules={[{ required: true, message: 'Please select a payment method' }]}
                >
                  <Select placeholder="Select payment method">
                    <Option value="credit_card">Credit Card</Option>
                    <Option value="debit_card">Debit Card</Option>
                    <Option value="paypal">PayPal</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="cardNumber"
                  label="Card Number"
                  rules={[
                    { required: true, message: 'Please enter your card number' },
                    { pattern: /^[0-9]{16}$/, message: 'Please enter a valid 16-digit card number' }
                  ]}
                >
                  <Input 
                    placeholder="1234 5678 9012 3456" 
                    maxLength={16}
                    addonBefore={<CreditCardOutlined />}
                  />
                </Form.Item>

                <Row gutter={16}>
                  <Col xs={12}>
                    <Form.Item
                      name="expiryDate"
                      label="Expiry Date"
                      rules={[
                        { required: true, message: 'Please enter expiry date' },
                        { pattern: /^(0[1-9]|1[0-2])\/([0-9]{2})$/, message: 'Format: MM/YY' }
                      ]}
                    >
                      <Input placeholder="MM/YY" maxLength={5} />
                    </Form.Item>
                  </Col>
                  <Col xs={12}>
                    <Form.Item
                      name="cvv"
                      label="CVV"
                      rules={[
                        { required: true, message: 'Please enter CVV' },
                        { pattern: /^[0-9]{3,4}$/, message: 'Please enter a valid CVV' }
                      ]}
                    >
                      <Input placeholder="123" maxLength={4} />
                    </Form.Item>
                  </Col>
                </Row>

                <Form.Item
                  name="cardholderName"
                  label="Cardholder Name"
                  rules={[{ required: true, message: 'Please enter cardholder name' }]}
                >
                  <Input placeholder="John Doe" />
                </Form.Item>

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    size="large"
                    loading={processing}
                    block
                    style={{ height: 50, fontSize: '16px' }}
                  >
                    {processing ? "Processing Payment..." : `Pay $${totalAmount}`}
                  </Button>
                </Form.Item>

                <Text type="secondary" style={{ textAlign: "center", display: "block" }}>
                  By completing this purchase, you agree to our Terms of Service and Privacy Policy.
                </Text>
              </Form>
            </Card>
          </Col>
        </Row>
      </Content>

      <Footer style={{ background: darkMode ? "#111" : "#001529", color: "#fff", padding: "20px 50px" }}>
        <Row justify="space-between" align="middle">
          <Col>
            <div>
              <Text style={{ color: "#fff" }}>Contact Us:</Text><br />
              <Text style={{ color: "#fff" }}>Email: info@ridesharehub.com</Text><br />
              <Text style={{ color: "#fff" }}>Phone: +387 61 234 567</Text>
            </div>
          </Col>
          <Col>
            <Text style={{ color: "#fff" }}>RideShare Hub ©2025 | All rights reserved</Text>
          </Col>
          <Col>
            <div style={{ display: "flex", gap: 12 }}>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" style={{ color: "#fff" }}>
                <FacebookOutlined style={{ fontSize: 24 }} />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" style={{ color: "#fff" }}>
                <InstagramOutlined style={{ fontSize: 24 }} />
              </a>
            </div>
          </Col>
        </Row>
      </Footer>
    </Layout>
  );
};

export default Payment;