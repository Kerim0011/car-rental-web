
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db, auth } from "../services/firebase";
import { doc, getDoc, setDoc, collection, getDocs, query, where } from "firebase/firestore";
import { Layout, Row, Col, Typography, Card, Button, DatePicker, message, Input, Badge } from "antd";
import { ShoppingCartOutlined, LogoutOutlined, ArrowLeftOutlined } from "@ant-design/icons";
import { FacebookOutlined, InstagramOutlined } from "@ant-design/icons";
import moment from "moment";

const { Header, Content, Footer } = Layout;
const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const CarDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rentalDates, setRentalDates] = useState([]);
  const [totalCost, setTotalCost] = useState(0);
  const [search, setSearch] = useState("");
  const [cartCount, setCartCount] = useState(0);

  const darkMode = localStorage.getItem("darkMode") === "true";

  useEffect(() => {
    const fetchCar = async () => {
      setLoading(true);
      try {
        const carDoc = await getDoc(doc(db, "Cars", id));
        if (carDoc.exists()) setCar({ id: carDoc.id, ...carDoc.data() });
      } catch (err) {
        console.error(err);
        message.error("Failed to load car details");
      } finally {
        setLoading(false);
      }
    };

    const fetchCartCount = async () => {
      const userId = auth.currentUser?.uid;
      if (!userId) return;
      try {
        const cartSnapshot = await getDocs(query(collection(db, "Carts"), where("userId", "==", userId)));
        setCartCount(cartSnapshot.size);
      } catch (err) {
        console.error(err);
      }
    };

    fetchCar();
    fetchCartCount();
  }, [id]);

  const onDateChange = (dates) => {
    if (!dates) return setRentalDates([]);
    setRentalDates(dates);
  };

  useEffect(() => {
    if (car && rentalDates.length === 2 && rentalDates[0] && rentalDates[1]) {
      const days = rentalDates[1].diff(rentalDates[0], "days") + 1;
      setTotalCost(days * car.pricePerDay);
    } else {
      setTotalCost(0);
    }
  }, [rentalDates, car]);

  const reserveCar = async () => {
  const userId = auth.currentUser?.uid;
  if (!userId) return message.error("Login required!");
  if (rentalDates.length !== 2 || !rentalDates[0] || !rentalDates[1])
    return message.error("Select valid rental dates!"); // ✅ add this

    try {
      await setDoc(doc(db, "Carts", `${userId}_${car.id}`), {
        ...car,
        userId,
        rentalStart: rentalDates[0].toDate(),
        rentalEnd: rentalDates[1].toDate(),
        totalCost,
      });
      message.success("Car reserved!");
      navigate("/checkout");
    } catch (err) {
      console.error(err);
      message.error("Failed to reserve car");
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
    navigate("/");
  };

  if (loading) return <Text>Loading...</Text>;
  if (!car) return <Text>Car not found!</Text>;

  return (
    <Layout style={{ minHeight: "100vh" }}>
      
      <Header style={{ background: darkMode ? "#111111" : "#001529", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 20px" }}>
        <Title level={3} style={{ color: "#fff", margin: 0 }}>RideShare Hub</Title>
        <Input
          placeholder="Search cars... (brand, model)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: "40%", borderRadius: 6, padding: 6, background: "#fff" }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <Button type="link" style={{ color: "#fff" }} onClick={() => navigate("/")}>Home</Button>
          <Button type="link" style={{ color: "#fff" }} onClick={() => navigate("/cars")}>Available Cars</Button>
          <Badge count={cartCount} offset={[0, 0]}>
            <Button type="link" style={{ color: "#fff" }} icon={<ShoppingCartOutlined />} onClick={() => navigate("/checkout")}>Cart</Button>
          </Badge>
          <Button type="link" style={{ color: "#fff" }} onClick={() => navigate("/login")}>Login</Button>
          <Button type="link" style={{ color: "#fff" }} icon={<LogoutOutlined />} onClick={handleLogout}>Logout</Button>
        </div>
      </Header>

      
      <Content style={{ padding: 40, display: "flex", justifyContent: "center", alignItems: "center" }}>
        <Row gutter={32} style={{ maxWidth: 900, width: "100%" }}>
          <Col xs={24} md={12}>
            <Button
              type="default"
              icon={<ArrowLeftOutlined />}
              style={{ marginBottom: 10 }}
              onClick={() => navigate(-1)}
            >
              Go Back
            </Button>

            <img
              alt={car.model}
              src={car.imageUrl || "https://via.placeholder.com/400"}
              style={{ width: "100%", height: 350, objectFit: "cover", borderRadius: 8 }} // increased height
            />
          </Col>

          <Col xs={24} md={12}>
            <Card
              bordered
              style={{ padding: 20, borderRadius: 8, borderColor: "#ccc", display: "flex", flexDirection: "column", justifyContent: "center", height: "100%" }}
            >
              <Title level={3}>{car.brand} {car.model}</Title>
              <Text strong>Year: </Text>{car.year}<br />
              <Text strong>Price per day: </Text>${car.pricePerDay}<br /><br />

              <Text strong>Select rental dates:</Text>
              <RangePicker
                style={{ width: "100%", marginTop: 10, marginBottom: 10 }}
                onChange={onDateChange}
                disabledDate={(current) => current && current < moment().startOf("day")}
              />
              
{rentalDates.length === 2
  ? `${rentalDates[0].format("YYYY-MM-DD")} - ${rentalDates[1].format("YYYY-MM-DD")}`
  : "Select dates"}

              <Button type="primary" onClick={reserveCar} block>
                Reserve Car
              </Button>
            </Card>
          </Col>
        </Row>
      </Content>

      
      <Footer style={{ background: darkMode ? "#111" : "#001529", color: "#fff", padding: "20px 50px" }}>
        <Row justify="space-between" align="middle">
          
          <Col>
            <div>
              <Text style={{ color: "#fff" }}>Contact Us:</Text>
              <br />
              <Text style={{ color: "#fff" }}>Email: info@ridesharehub.com</Text>
              <br />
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

export default CarDetails;
