
import React, { useEffect, useState } from "react";
import { FacebookOutlined, InstagramOutlined } from "@ant-design/icons";
import { Badge } from "antd";
import {
  Layout,
  Card,
  Row,
  Col,
  Typography,
  Spin,
  Tag,
  Button,
  Input,
  Checkbox,
  Slider,
  Select,
  Pagination,
  message,
  Modal,
  DatePicker,
} from "antd";
import {
  LogoutOutlined,
  ShoppingCartOutlined,
  HeartOutlined,
  HeartFilled,
} from "@ant-design/icons";
import { auth, db } from "../services/firebase";
import { 
  collection, 
  getDocs, 
  query, 
  where, 
  doc, 
  setDoc, 
  deleteDoc,  
  onSnapshot  
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import moment from "moment";

const { Header, Content, Sider, Footer } = Layout;
const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

const Dashboard = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);

  
  const [search, setSearch] = useState("");
  const [topSearch, setTopSearch] = useState("");
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedModels, setSelectedModels] = useState([]);
  const [selectedYears, setSelectedYears] = useState([]);
  const [priceRange, setPriceRange] = useState([0, 300]);
  const [sortOption, setSortOption] = useState("priceAsc");

  
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  
  const [darkMode, setDarkMode] = useState(localStorage.getItem("darkMode") === "true");



  
  const [cartCount, setCartCount] = useState(0);

  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCar, setSelectedCar] = useState(null);
  const [rentalDates, setRentalDates] = useState([]);
  const [totalCost, setTotalCost] = useState(0);

  const navigate = useNavigate();

  
  const fetchCars = async () => {
    setLoading(true);
    try {
      const carsCollection = collection(db, "Cars");
      const q = query(carsCollection, where("available", "==", true));
      const carSnapshot = await getDocs(q);
      const carsList = carSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setCars(carsList);
    } catch (error) {
      console.error("Error fetching cars:", error);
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
      console.error("Error fetching cart count:", err);
    }
  };

 
//   const fetchFavorites = async () => {
//   const userId = auth.currentUser?.uid;
//   if (!userId) return;

//   try {
//     const favoritesQuery = query(
//       collection(db, "Favorites"), 
//       where("userId", "==", userId)
//     );
//     const favoritesSnapshot = await getDocs(favoritesQuery);
    
    
//     const favoriteIds = favoritesSnapshot.docs.map(doc => doc.id.split('_')[1]);
    
//     console.log("Fetched favorites:", favoriteIds);
//     setFavorites(favoriteIds);
//   } catch (err) {
//     console.error("Error fetching favorites:", err);
//   }
// };

  useEffect(() => {
    fetchCars();
    fetchCartCount();
  }, []);

  const handleLogout = async () => {
    await auth.signOut();
    navigate("/");
  };

  
  const brands = [...new Set(cars.map((c) => c.brand))];
  const models = [...new Set(cars.map((c) => c.model))];
  const years = [...new Set(cars.map((c) => c.year))];

  
  const filteredCars = cars
    .filter((car) => {
      const matchesSearch =
        car.brand.toLowerCase().includes(search.toLowerCase()) ||
        car.model.toLowerCase().includes(search.toLowerCase());
      const matchesTopSearch =
        car.brand.toLowerCase().includes(topSearch.toLowerCase()) ||
        car.model.toLowerCase().includes(topSearch.toLowerCase());
      const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(car.brand);
      const matchesModel = selectedModels.length === 0 || selectedModels.includes(car.model);
      const matchesYear = selectedYears.length === 0 || selectedYears.includes(car.year);
      const matchesPrice = car.pricePerDay >= priceRange[0] && car.pricePerDay <= priceRange[1];

      return matchesSearch && matchesTopSearch && matchesBrand && matchesModel && matchesYear && matchesPrice;
    })
    .sort((a, b) => {
      switch (sortOption) {
        case "priceAsc": return a.pricePerDay - b.pricePerDay;
        case "priceDesc": return b.pricePerDay - a.pricePerDay;
        case "yearDesc": return b.year - a.year;
        case "brandAsc": return a.brand.localeCompare(b.brand);
        default: return 0;
      }
    });

  
  const paginatedCars = filteredCars.slice((currentPage - 1) * pageSize, currentPage * pageSize);

 
  // const toggleDarkMode = (checked) => {
  //   setDarkMode(checked);
  //   localStorage.setItem("darkMode", checked);
  // };

  
  // const openModal = (car) => {
  //   setSelectedCar(car);
  //   setRentalDates([]);
  //   setTotalCost(0);
  //   setIsModalOpen(true);
  // };

  const onDateChange = (dates) => {
    if (!dates) {
      setRentalDates([]);
      return;
    }
    setRentalDates(dates);
  };

  useEffect(() => {
    if (selectedCar && rentalDates.length === 2 && rentalDates[0] && rentalDates[1]) {
      const start = rentalDates[0];
      const end = rentalDates[1];
      const days = end.diff(start, "days") + 1; 
      setTotalCost(days * selectedCar.pricePerDay);
    } else {
      setTotalCost(0);
    }
  }, [selectedCar, rentalDates]);

  
  const confirmAddToCart = async () => {
    const userId = auth.currentUser?.uid;
    if (!userId) return message.error("Login required!");
    if (!rentalDates || rentalDates.length !== 2) return message.error("Please select rental dates!");

    try {
      await setDoc(doc(db, "Carts", `${userId}_${selectedCar.id}`), {
        ...selectedCar,
        userId,
        rentalStart: rentalDates[0].toDate(),
        rentalEnd: rentalDates[1].toDate(),
        totalCost,
      });
      message.success(`${selectedCar.brand} ${selectedCar.model} added to cart!`);
      setCartCount((prev) => prev + 1);
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      message.error("Failed to add to cart");
    }
  };

 

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <Layout style={{ minHeight: "100vh" }} className={darkMode ? "dark" : ""}>
      <Header style={{ background: darkMode ? "#111111" : "#001529", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 20px" }}>
        <Title level={3} style={{ color: "#fff", margin: 0 }}>RideShare Hub</Title>
        <Input placeholder="Search cars... (brand, model)" value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: "40%", borderRadius: 6, padding: 6, background: "#fff" }} />
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <Button type="link" style={{ color: "#fff" }} onClick={() => navigate("/")}>Home</Button>
          <Button type="link" style={{ color: "#fff" }} onClick={() => navigate("/cars")}>Available Cars</Button>
          <Badge count={cartCount} offset={[0, 0]}>
            <Button type="link" style={{ color: "#fff" }} icon={<ShoppingCartOutlined />} onClick={() => navigate("/cart")}>Cart</Button>
          </Badge>
          <Button type="link" style={{ color: "#fff" }} onClick={() => navigate("/login")}>Login</Button>
          <Button type="link" style={{ color: "#fff" }} icon={<LogoutOutlined />} onClick={handleLogout}>Logout</Button>
        </div>
      </Header>

      <Layout>
        <Sider width={250} style={{ background: darkMode ? "#222" : "#fff", padding: "20px", color: darkMode ? "#fff" : "#000", height: "100vh", overflowY: "auto" }}>
          <div style={{ paddingBottom: "60px" }}>
            <Title level={4} style={{ color: darkMode ? "#fff" : "#000", marginBottom: 10 }}>Filter all cars</Title>

            <Title level={5} style={{ color: darkMode ? "#fff" : "#000" }}>Brand</Title>
            <Checkbox.Group style={{ display: "flex", flexDirection: "column" }} options={brands.map((b) => ({ label: b, value: b }))} value={selectedBrands} onChange={setSelectedBrands} />

            <Title level={5} style={{ marginTop: 20, color: darkMode ? "#fff" : "#000" }}>Model</Title>
            <Checkbox.Group style={{ display: "flex", flexDirection: "column" }} options={models.map((m) => ({ label: m, value: m }))} value={selectedModels} onChange={setSelectedModels} />

            <Title level={5} style={{ marginTop: 20, color: darkMode ? "#fff" : "#000" }}>Year</Title>
            <Checkbox.Group style={{ display: "flex", flexDirection: "column" }} options={years.map((y) => ({ label: y, value: y }))} value={selectedYears} onChange={setSelectedYears} />

            <Title level={5} style={{ marginTop: 30, color: darkMode ? "#fff" : "#000" }}>Price Range</Title>
            <Slider range min={0} max={300} value={priceRange} onChange={setPriceRange} tooltip={{ placement: "top", formatter: (value) => `$${value}` }} />
          </div>
        </Sider>

        <Layout style={{ padding: "20px", background: darkMode ? "#333" : "#fff" }}>
          <Content style={{ background: darkMode ? "#444" : "#fff", padding: "24px", minHeight: 280 }}>
            <div style={{ marginBottom: 20, display: "flex", justifyContent: "space-between" }}>
              <Select value={sortOption} onChange={setSortOption} style={{ width: 200 }}>
                <Option value="priceAsc">Price (low → high)</Option>
                <Option value="priceDesc">Price (high → low)</Option>
                <Option value="yearDesc">Year (newest first)</Option>
                <Option value="brandAsc">Brand (A → Z)</Option>
              </Select>
              <Input placeholder="Search cars..." value={topSearch} onChange={(e) => setTopSearch(e.target.value)} style={{ width: "200px" }} />
            </div>

            {loading ? <Spin size="large" style={{ display: "block", margin: "50px auto" }} /> : (
              <>
                <Row gutter={[16, 16]}>
                  {paginatedCars.map((car) => (
                    <Col xs={24} sm={12} md={8} lg={6} key={car.id}>
                      <Card
                        title={`${car.brand} ${car.model}`}
                        hoverable
                        cover={<img alt={car.model} src={car.imageUrl || "https://via.placeholder.com/300"} style={{ height: 180, objectFit: "cover", cursor: "pointer" }} onClick={() => navigate(`/car/${car.id}`)} />}
                        actions={[
  <Button
    type="default"
    block
    style={{ background: darkMode ? "#000" : "#fff", color: darkMode ? "#fff" : "#000", borderColor: darkMode ? "#555" : "#000" }}
    onClick={() => navigate(`/car/${car.id}`)}
  >
    View Details
  </Button>,
  
]}
                        style={{ background: darkMode ? "#555" : "#fff" }}
                      >
                        <Text strong style={{ color: darkMode ? "#fff" : "#000" }}>Price per day:</Text> ${car.pricePerDay}<br />
                        <Text strong style={{ color: darkMode ? "#fff" : "#000" }}>Year:</Text> {car.year}<br />
                        <Tag color={car.available ? "green" : "red"}>{car.available ? "Available" : "Not Available"}</Tag><br />
                        <Tag color="blue">{car.fuelType}</Tag>
                      </Card>
                    </Col>
                  ))}
                </Row>

                <Pagination current={currentPage} pageSize={pageSize} total={filteredCars.length} onChange={handlePageChange} style={{ marginTop: 20, textAlign: "center" }} />

                <Modal
                  title={selectedCar ? `${selectedCar.brand} ${selectedCar.model}` : "Add to Cart"}
                  open={isModalOpen}
                  onOk={confirmAddToCart}
                  onCancel={() => setIsModalOpen(false)}
                  okText="Add to Cart"
                >
                  {selectedCar && (
                    <>
                      <Text>Pick rental dates:</Text>
                      <RangePicker
                        style={{ width: "100%", marginTop: 10, marginBottom: 10 }}
                        onChange={onDateChange}
                        disabledDate={(current) => current && current < moment().startOf("day")}
                      />
                      <Text>Total cost: </Text>
                      <Text strong>${totalCost}</Text>
                      <br />
                      <Text>Fuel Type: {selectedCar.fuelType}</Text>
                      <br />
                      <Text>Year: {selectedCar.year}</Text>
                    </>
                  )}
                </Modal>
              </>
            )}
          </Content>
        </Layout>
      </Layout>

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

export default Dashboard;