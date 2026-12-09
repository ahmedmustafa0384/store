import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";
import { CartProvider } from "./Context/CartContext";
import { AuthProvider } from "./Context/AuthContext";
import { ThemeProvider } from "./Context/ThemeContext";
import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";
import ErrorBoundary from "./components/ErrorBoundary";
import { LoadingState } from "./components/Feedback/PageFeedback";

const Home = lazy(() => import("./Pages/Home/Home"));
const Login = lazy(() => import("./Pages/Login/Login"));
const Products = lazy(() => import("./Pages/Products/Products"));
const Product = lazy(() => import("./Pages/Product/Product"));
const CreateProduct = lazy(() => import("./Pages/CreateProduct/CreateProduct"));
const Aboutme = lazy(() => import("./Pages/About/About"));
const Contact = lazy(() => import("./Pages/Contact/Contact"));
const Error = lazy(() => import("./Pages/Error/Error"));
const Dashboard = lazy(() => import("./Pages/Dashboard/Dashbord"));
const DashboardProducts = lazy(() => import("./Pages/Dashboard/DashboardProducts"));
const DashboardOrders = lazy(() => import("./Pages/Dashboard/OrdersDashboard"));
const DashboardUsers = lazy(() => import("./Pages/Dashboard/DashBoardUsers"));
const Checkout = lazy(() => import("./Pages/Checkout/Checkout"));
const MyOrders = lazy(() => import("./Pages/MyOrders/MyOrders"));
const Profile = lazy(() => import("./Pages/Profile/profile"));

function App() {
  return (
    <ThemeProvider>
      <ErrorBoundary>
        <AuthProvider>
          <BrowserRouter>
            <CartProvider>
              <Navbar />
              <Suspense fallback={<LoadingState label="Loading page…" fullScreen />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/products/:id" element={<Product />} />
                  <Route path="/about" element={<Aboutme />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/dashboard">
                    <Route index element={<Dashboard />} />
                    <Route path="CreateProduct" element={<CreateProduct />} />
                    <Route path="products" element={<DashboardProducts />} />
                    <Route path="orders" element={<DashboardOrders />} />
                    <Route path="users" element={<DashboardUsers />} />
                  </Route>
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/order" element={<MyOrders />} />
                  <Route path="*" element={<Error />} />
                </Routes>
              </Suspense>
              <Footer />
            </CartProvider>
          </BrowserRouter>
        </AuthProvider>
      </ErrorBoundary>
    </ThemeProvider>
  );
}

export default App;
