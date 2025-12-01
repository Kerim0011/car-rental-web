
import React, { useState } from "react";
import { Layout, Input, Button, Typography, Card, Row, Col, Badge } from "antd";
import { LogoutOutlined, HomeOutlined, CarOutlined, ShoppingCartOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { FacebookOutlined, InstagramOutlined } from "@ant-design/icons";

const { Header, Content, Footer } = Layout;
const { Title, Text } = Typography;


const Home = () => {
  const [darkMode] = useState(localStorage.getItem("darkMode") === "true");
  const [search, setSearch] = useState("");
  const [cartCount, setCartCount] = useState(0); 
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate("/login"); //
  };

  const handleCartClick = () => {
    navigate("/checkout"); 
  };

  
  const sampleCars = [
    { id: 1, brand: "Tesla", model: "Model 3", year: 2023, pricePerDay: 180, imageUrl: "https://i.imgur.com/EcfbSMc.jpeg" },
    { id: 2, brand: "Volkswagen", model: "Golf", year: 2021, pricePerDay: 100, imageUrl: "https://i.imgur.com/erMzc1J.jpeg" },
    { id: 3, brand: "Audi", model: "A4", year: 2020, pricePerDay: 120, imageUrl: "https://i.imgur.com/0feRNIs.jpeg" },
    { id: 4, brand: "Honda", model: "Civic", year: 2019, pricePerDay: 55, imageUrl: "https://i.imgur.com/zbsoNNd.jpeg" },
  ];

  return (
    <Layout style={{ minHeight: "100vh" }} className={darkMode ? "dark" : ""}>
      
      <Header
        style={{
          background: darkMode ? "#111111" : "#001529",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0 20px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <Title level={3} style={{ color: "#fff", margin: 0 }}>
            RideShare Hub
          </Title>
        </div>

        <Input
          placeholder="Search cars... (brand, model)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: "40%", borderRadius: 6, padding: 6, background: "#fff" }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <Button type="link" style={{ color: "#fff" }} icon={<HomeOutlined />} onClick={() => navigate("/")}>
            Home
          </Button>
          <Button type="link" style={{ color: "#fff" }} icon={<CarOutlined />} onClick={() => navigate("/cars")}>
            Available Cars
          </Button>

          
          <Badge count={cartCount} offset={[0, 0]}>
            <Button
              type="link"
              style={{ color: "#fff" }}
              icon={<ShoppingCartOutlined />}
              onClick={handleCartClick}
            >
              Cart
            </Button>
          </Badge>

          <Button type="link" style={{ color: "#fff" }} onClick={() => navigate("/login")}>
            Login
          </Button>
          <Button type="link" style={{ color: "#fff" }} icon={<LogoutOutlined />} onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </Header>

      
      <Content style={{ background: darkMode ? "#333" : "#fff" }}>
        <div
          style={{
            width: "100%",
            height: "500px",
            backgroundImage: "url('https://proauto.ba/wp-content/uploads/2022/05/jubilej-bmw-m-edition-50-jahre-2022-proauto-01-bmw-m4-coupe-edition-50-jahre-bmw-m-1024x683.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            textAlign: "center",
            color: "#fff",
            padding: "0 20px",
          }}
        >
          <Title
            level={1}
            style={{
              color: "#fff",
              textShadow: "2px 2px 8px rgba(0,0,0,0.7)",
              marginBottom: 12,
            }}
          >
            Welcome to RideShare Hub
          </Title>
          <Text
            style={{
              fontSize: 22,
              color: "#fff",
              textShadow: "1px 1px 5px rgba(0,0,0,0.6)",
              marginBottom: 12,
            }}
          >
            Your ultimate destination for finding the perfect ride
          </Text>
          <Text
            style={{
              fontSize: 16,
              color: "#fff",
              opacity: 0.9,
              maxWidth: 600,
              lineHeight: 1.5,
            }}
          >
            Browse, compare, and book top-quality cars in just a few clicks. Whether it’s for daily commute or weekend getaways, RideShare Hub has you covered.
          </Text>
        </div>

       
        <div style={{ padding: 40, textAlign: "center", color: darkMode ? "#fff" : "#000" }}>
          <Title level={3}>Find your perfect ride today!</Title>
          <p>Browse from a wide selection of cars available for rent.</p>

          
          <Row gutter={[16, 16]} justify="center" style={{ marginTop: 20 }}>
            {sampleCars.map((car) => (
              <Col xs={24} sm={12} md={6} key={car.id}>
                <Card
                  hoverable
                  cover={<img alt={car.model} src={car.imageUrl} style={{ height: 180, objectFit: "cover" }} />}
                  style={{ background: darkMode ? "#555" : "#fff" }}
                >
                  <Text strong>{car.brand} {car.model}</Text>
                  <br />
                  <Text>Year: {car.year}</Text>
                  <br />
                  <Text>Price per day: ${car.pricePerDay}</Text>
                </Card>
              </Col>
            ))}
          </Row>

          
          <Button
            type="primary"
            size="large"
            style={{ marginTop: 30 }}
            onClick={() => navigate("/dashboard")}
          >
            View All Cars
          </Button>
        </div>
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

export default Home;
