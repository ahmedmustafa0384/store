import { useEffect, useState } from "react";
import {
  Box,
  Container,
  Grid,
  Typography,
  Button,
  Card,
  CardContent,
  CardActions,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  MenuItem,
  IconButton,
  Alert,
} from "@mui/material";
import {
  Add as AddIcon,
  People as PeopleIcon,
  ShoppingCart as OrdersIcon,
  Inventory as ProductsIcon,
  AttachMoney as RevenueIcon,
  Delete as DeleteIcon,
  Warning as WarningIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { getTheme } from "../../Theme/Theme";
import { useThemeContext } from "../../Context/ThemeContext";
import { orderService } from "../../services/orderService";
import { couponService } from "../../services/couponService";
import CircularIndeterminate from "../../components/Loading/Loading";

export default function Dashboard() {
  const { isDarkMode } = useThemeContext();
  const theme = getTheme(isDarkMode);
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [coupons, setCoupons] = useState([]);
  const [newCoupon, setNewCoupon] = useState({ code: "", discountType: "percentage", discountValue: 10, minOrderAmount: 0 });
  const [couponError, setCouponError] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [analyticsRes, couponsRes] = await Promise.all([
        orderService.getAnalytics(),
        couponService.getCoupons(),
      ]);
      setAnalytics(analyticsRes);
      setCoupons(couponsRes.coupons || []);
    } catch (err) {
      console.error("Error fetching admin analytics:", err);
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [navigate]);

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    setCouponError(null);
    try {
      await couponService.createCoupon(newCoupon);
      setNewCoupon({ code: "", discountType: "percentage", discountValue: 10, minOrderAmount: 0 });
      fetchData();
    } catch (err) {
      setCouponError(err.response?.data?.message || "Failed to create coupon");
    }
  };

  const handleDeleteCoupon = async (id) => {
    try {
      await couponService.deleteCoupon(id);
      fetchData();
    } catch (err) {
      console.error("Failed to delete coupon", err);
    }
  };

  if (loading) {
    return <CircularIndeterminate />;
  }

  const totals = analytics?.totals || {};
  const lowStock = analytics?.lowStockProducts || [];
  const topProducts = analytics?.topProducts || [];

  const dashboardItems = [
    {
      title: "Products",
      icon: <ProductsIcon sx={{ fontSize: 40 }} />,
      description: "Manage store products & inventory",
      action: () => navigate("/dashboard/products"),
      color: theme.colors.primary.main,
      stats: `${totals.products || 0} products`,
    },
    {
      title: "Orders",
      icon: <OrdersIcon sx={{ fontSize: 40 }} />,
      description: "Track and manage customer orders",
      action: () => navigate("/dashboard/orders"),
      color: theme.colors.primary.dark,
      stats: `${totals.orders || 0} orders`,
    },
    {
      title: "Users",
      icon: <PeopleIcon sx={{ fontSize: 40 }} />,
      description: "Manage registered user accounts",
      action: () => navigate("/dashboard/users"),
      color: theme.colors.primary.light,
      stats: `${totals.users || 0} users`,
    },
    {
      title: "Total Revenue",
      icon: <RevenueIcon sx={{ fontSize: 40 }} />,
      description: "Paid orders total revenue",
      action: () => {},
      color: "#2e7d32",
      stats: `${Number(totals.revenue || 0).toFixed(2)} EGP`,
    },
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 6 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 4,
          backgroundColor: theme.colors.background.paper,
          p: 3,
          borderRadius: 2,
        }}
      >
        <Typography
          variant="h4"
          component="h1"
          sx={{ color: theme.colors.text.primary, fontWeight: "bold" }}
        >
          Admin Analytics Dashboard
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate("/dashboard/CreateProduct")}
          sx={{
            backgroundColor: theme.colors.primary.main,
            "&:hover": {
              backgroundColor: theme.colors.primary.dark,
            },
          }}
        >
          Add New Product
        </Button>
      </Box>

      {/* KPI Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {dashboardItems.map((item, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                backgroundColor: theme.colors.background.paper,
                boxShadow: `0 4px 12px ${theme.colors.shadow}`,
              }}
            >
              <CardContent sx={{ flexGrow: 1, textAlign: "center" }}>
                <Box
                  sx={{
                    color: item.color,
                    mb: 2,
                    p: 1.5,
                    borderRadius: "50%",
                    backgroundColor: theme.colors.background.default,
                    width: "fit-content",
                    margin: "0 auto",
                  }}
                >
                  {item.icon}
                </Box>
                <Typography gutterBottom variant="h6" sx={{ fontWeight: "bold", color: theme.colors.text.primary }}>
                  {item.title}
                </Typography>
                <Typography variant="h5" sx={{ color: item.color, fontWeight: "bold", my: 1 }}>
                  {item.stats}
                </Typography>
                <Typography variant="body2" sx={{ color: theme.colors.text.secondary }}>
                  {item.description}
                </Typography>
              </CardContent>
              {item.action && item.title !== "Total Revenue" && (
                <CardActions>
                  <Button fullWidth variant="outlined" onClick={item.action} sx={{ borderColor: item.color, color: item.color }}>
                    Manage {item.title}
                  </Button>
                </CardActions>
              )}
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Low Stock Alerts */}
      {lowStock.length > 0 && (
        <Paper sx={{ p: 3, mb: 4, bgcolor: theme.colors.background.paper }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <WarningIcon color="error" />
            <Typography variant="h6" color="error">Low Stock Alerts (Stock &le; 5)</Typography>
          </Box>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Product Title</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Price</TableCell>
                  <TableCell align="right">Stock Quantity</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {lowStock.map((prod) => (
                  <TableRow key={prod._id}>
                    <TableCell>{prod.title}</TableCell>
                    <TableCell>{prod.category?.name || "N/A"}</TableCell>
                    <TableCell>${prod.price}</TableCell>
                    <TableCell align="right">
                      <Typography color="error" fontWeight="bold">{prod.stockQuantity}</Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {/* Top 5 Best Selling Products */}
      <Grid container spacing={4} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: "100%", bgcolor: theme.colors.background.paper }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold", color: theme.colors.text.primary }}>
              Top 5 Best-Selling Products
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Product Name</TableCell>
                    <TableCell align="right">Total Sold</TableCell>
                    <TableCell align="right">Revenue</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {topProducts.map((p) => (
                    <TableRow key={p._id}>
                      <TableCell>{p.name}</TableCell>
                      <TableCell align="right">{p.totalSold}</TableCell>
                      <TableCell align="right">${Number(p.revenue || 0).toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                  {topProducts.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3} align="center">No sales recorded yet.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {/* Coupons Management */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: "100%", bgcolor: theme.colors.background.paper }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold", color: theme.colors.text.primary }}>
              Coupons Management
            </Typography>
            {couponError && <Alert severity="error" sx={{ mb: 2 }}>{couponError}</Alert>}
            <Box component="form" onSubmit={handleCreateCoupon} sx={{ display: "flex", gap: 1, mb: 3 }}>
              <TextField
                size="small"
                label="Code"
                value={newCoupon.code}
                onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                required
              />
              <TextField
                size="small"
                select
                label="Type"
                value={newCoupon.discountType}
                onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })}
                sx={{ minWidth: 110 }}
              >
                <MenuItem value="percentage">Percentage</MenuItem>
                <MenuItem value="fixed">Fixed</MenuItem>
              </TextField>
              <TextField
                size="small"
                type="number"
                label="Value"
                value={newCoupon.discountValue}
                onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: Number(e.target.value) })}
                required
              />
              <Button type="submit" variant="contained">Create</Button>
            </Box>

            <TableContainer sx={{ maxHeight: 220 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Code</TableCell>
                    <TableCell>Discount</TableCell>
                    <TableCell align="right">Uses</TableCell>
                    <TableCell align="right">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {coupons.map((c) => (
                    <TableRow key={c._id}>
                      <TableCell>{c.code}</TableCell>
                      <TableCell>{c.discountType === 'percentage' ? `${c.discountValue}%` : `${c.discountValue} EGP`}</TableCell>
                      <TableCell align="right">{c.usedCount} {c.maxUses ? `/ ${c.maxUses}` : ""}</TableCell>
                      <TableCell align="right">
                        <IconButton size="small" color="error" onClick={() => handleDeleteCoupon(c._id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                  {coupons.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} align="center">No active coupons.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}
