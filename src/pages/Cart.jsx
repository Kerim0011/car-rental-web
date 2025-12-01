
import React, { useEffect, useState } from "react";
import { Layout, Typography, Row, Col, Card, Button, Badge, message } from "antd";
import { 
  collection, query, where, deleteDoc, doc, onSnapshot, getDocs, 
  setDoc, getDoc
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { ShoppingCartOutlined, LogoutOutlined, FacebookOutlined, InstagramOutlined } from "@ant-design/icons";
import moment from "moment";
import { onAuthStateChanged } from "firebase/auth";
import { db, auth } from "../services/firebase";

const { Header, Content, Footer } = Layout;
const { Title, Text } = Typography;

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);
  const darkMode = localStorage.getItem("darkMode") === "true";
  const navigate = useNavigate();

  const mapCartItemDates = (item) => ({
    ...item,
    rentalStart: item.rentalStart?.seconds ? moment(item.rentalStart.toDate()) : moment(item.rentalStart),
    rentalEnd: item.rentalEnd?.seconds ? moment(item.rentalEnd.toDate()) : moment(item.rentalEnd),
  });

  
  const debugFirestoreData = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      console.log("=== DEBUGGING FIRESTORE DATA ===");
      
     
      const q = query(collection(db, "Carts"), where("userId", "==", user.uid));
      const snapshot = await getDocs(q);
      
      console.log("📋 Actual Firestore documents for user:", user.uid);
      snapshot.docs.forEach((doc) => {
        console.log(`Document ID: ${doc.id}`);
        console.log("Document data:", doc.data());
        console.log("---");
      });

      
      console.log("📋 React state cart items:");
      cartItems.forEach((item) => {
        console.log(`React item ID: ${item.id}`);
        console.log("React item data:", item);
        console.log("---");
      });

      message.info(`Debug: ${snapshot.docs.length} docs in Firestore, ${cartItems.length} in state`);
      
    } catch (error) {
      console.error("Debug error:", error);
    }
  };
  const handleProceedToPayment = () => {
  navigate("/payment");
};
  const handleRemove = async (id) => {
    console.log("=== REMOVE OPERATION START ===");
    console.log("Attempting to remove with ID:", id);
    
    try {
      const user = auth.currentUser;
      if (!user) {
        message.error("Not authenticated");
        return;
      }

      
      const q = query(collection(db, "Carts"), where("userId", "==", user.uid));
      const snapshot = await getDocs(q);
      
      console.log("🔍 Searching through Firestore documents:");
      let foundDoc = null;
      
      snapshot.docs.forEach(doc => {
        console.log(`- Document ID: ${doc.id}, Car ID: ${doc.data().id}`);
        
        
        if (doc.id === id) {
          foundDoc = doc;
          console.log("✅ Found by exact document ID match");
        } else if (doc.data().id === id) {
          foundDoc = doc;
          console.log("✅ Found by car ID field match");
        } else if (doc.data().carId === id) {
          foundDoc = doc;
          console.log("✅ Found by carId field match");
        }
      });

      if (!foundDoc) {
        console.log("❌ No matching document found for ID:", id);
        console.log("Available document IDs:", snapshot.docs.map(doc => doc.id));
        console.log("Available car IDs:", snapshot.docs.map(doc => doc.data().id));
        message.error("Item not found in database");
        return;
      }

      console.log("🎯 Found document to delete:", foundDoc.id);
      console.log("Document data:", foundDoc.data());

      
      setCartItems(prev => prev.filter(item => item.id !== id));
      setCartCount(prev => prev - 1);

      
      await deleteDoc(doc(db, "Carts", foundDoc.id));
      console.log("✅ SUCCESS: Document deleted from Firestore");
      message.success("Item removed from cart");

    } catch (err) {
      console.error("❌ Error removing item:", err);
      message.error(`Failed to remove item: ${err.message}`);
      
     
      const user = auth.currentUser;
      if (user) {
        const q = query(collection(db, "Carts"), where("userId", "==", user.uid));
        const snapshot = await getDocs(q);
        const items = snapshot.docs.map(doc =>
          mapCartItemDates({
            id: doc.id, 
            carId: doc.data().id, 
            ...doc.data(),
          })
        );
        setCartItems(items);
        setCartCount(items.length);
      }
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
    navigate("/");
  };

  useEffect(() => {
    let unsubscribeCart = null;
    
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      console.log("AUTH READY:", user?.uid);

      if (!user) {
        console.log("No user, clearing cart");
        setCartItems([]);
        setCartCount(0);
        setLoading(false);
        return;
      }

      const q = query(collection(db, "Carts"), where("userId", "==", user.uid));
      
      console.log("Setting up Firestore listener for user:", user.uid);

      unsubscribeCart = onSnapshot(q, 
        (snapshot) => {
          console.log("🔥 Firestore snapshot received");
          console.log("📊 Document changes:", snapshot.docChanges().map(change => ({
            type: change.type,
            docId: change.doc.id,
            data: change.doc.data()
          })));
          console.log("📝 Total documents in snapshot:", snapshot.docs.length);
          
          const items = snapshot.docs.map(doc =>
            mapCartItemDates({
              id: doc.id, 
              carId: doc.data().id, 
              ...doc.data(),
            })
          );
          
          console.log("🛒 Updated cart items:", items.map(item => ({
            id: item.id,
            carId: item.carId,
            brand: item.brand,
            model: item.model
          })));
          setCartItems(items);
          setCartCount(items.length);
          setLoading(false);
        }, 
        (error) => {
          console.error("❌ Firestore listener error:", error);
          message.error("Error loading cart items");
          setLoading(false);
        }
      );
    });

    return () => {
      console.log("🧹 Cleaning up listeners");
      unsubscribeAuth();
      if (unsubscribeCart) {
        unsubscribeCart();
      }
    };
  }, []);
  
  const totalAmount = cartItems.reduce((acc, item) => acc + item.totalCost, 0);

  
  const calculateRentalDays = (start, end) => {
    return end.diff(start, 'days') + 1; 
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Header style={{ background: darkMode ? "#111111" : "#001529", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 20px" }}>
        <Title level={3} style={{ color: "#fff", margin: 0 }}>RideShare Hub</Title>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <Button type="link" style={{ color: "#fff" }} onClick={() => navigate("/")}>Home</Button>
          <Button type="link" style={{ color: "#fff" }} onClick={() => navigate("/cars")}>Available Cars</Button>
          <Badge count={cartCount} offset={[0, 0]}>
            <Button type="link" style={{ color: "#fff" }} icon={<ShoppingCartOutlined />} onClick={() => navigate("/checkout")}>Cart</Button>
          </Badge>
          <Button type="link" style={{ color: "#fff" }} onClick={() => navigate("/login")}>Login</Button>
          <Button type="link" style={{ color: "#fff" }} icon={<LogoutOutlined />} onClick={handleLogout}>Logout</Button>
          
          
          <Button type="dashed" style={{ color: "#fff", display: "none" }} onClick={debugFirestoreData}>
            Debug Data
          </Button>
        </div>
      </Header>

      <Content style={{ padding: 40 }}>
        <Title level={2}>Your Cart</Title>
        {loading ? (
          <Text>Loading cart items...</Text>
        ) : cartItems.length === 0 ? (
          <Text>Your cart is empty.</Text>
        ) : (
          <>
            <Row gutter={[16, 16]}>
              {cartItems.map((item) => (
                <Col xs={24} md={12} lg={8} key={item.id}>
                  <Card
                    hoverable
                    cover={<img alt={item.model} src={item.imageUrl} style={{ height: 200, objectFit: "cover", borderRadius: 8 }} />}
                    actions={[
                      <Button 
                        type="primary" 
                        danger 
                        onClick={() => handleRemove(item.id)} 
                        block
                        icon={<LogoutOutlined />}
                      >
                        Remove from Cart
                      </Button>
                    ]}
                  >
                    <Card.Meta
                      title={`${item.brand} ${item.model} (${item.year})`}
                      description={
                        <div>
                          <Text><strong>Color:</strong> {item.color}</Text><br />
                          <Text><strong>Price per day:</strong> ${item.pricePerDay}</Text><br />
                          <Text><strong>Rental period:</strong> {item.rentalStart.format("MMM D, YYYY")} - {item.rentalEnd.format("MMM D, YYYY")}</Text><br />
                          <Text><strong>Rental days:</strong> {calculateRentalDays(item.rentalStart, item.rentalEnd)} days</Text><br />
                          <Text strong style={{ fontSize: '16px', color: '#1890ff' }}>
                            Total: ${item.totalCost}
                          </Text>
                        </div>
                      }
                    />
                  </Card>
                </Col>
              ))}
            </Row>
            
            <div style={{ marginTop: 20, textAlign: "right", padding: '20px', background: '#f5f5f5', borderRadius: '8px' }}>
              <Title level={3}>Cart Summary</Title>
              <Text strong style={{ fontSize: '18px' }}>Total Amount: ${totalAmount}</Text>
              <br />
              <Button 
  type="primary" 
  size="large" 
  style={{ marginTop: '16px' }}
  onClick={handleProceedToPayment}
>
  Proceed to Payment
</Button>
            </div>
          </>
        )}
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

export default Cart;