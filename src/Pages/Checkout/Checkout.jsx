import React from "react";
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Grid,
  TextField,
  Divider,
  Alert,
} from "@mui/material";
import { getTheme } from "../../Theme/Theme";
import { useThemeContext } from "../../Context/ThemeContext";
import { useCart } from "../../Context/CartContext";
import { useNavigate, useSearchParams } from "react-router-dom";
import axiosInstance from "../../axiosConfig/axiosConfig";
export default function Checkout() {
  const { isDarkMode } = useThemeContext();
  const theme = getTheme(isDarkMode);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const paymentReturn = searchParams.get("payment");
  const returnedOrderId = searchParams.get("order_id");
  const { cartItems, clearCart } = useCart();
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const [formData, setFormData] = React.useState({
    fullName: "",
    email: "",
    address: "",
    city: "",
    postalCode: "",
    phone: "",
  });

  const [errors, setErrors] = React.useState({});
  const [error, setError] = React.useState();
  const [submitting, setSubmitting] = React.useState(false);
  const [orderPlaced, setOrderPlaced] = React.useState(false);
  const [serverTotal, setServerTotal] = React.useState(null);
  const [paymentStatus, setPaymentStatus] = React.useState("");
  const [paymentNotice, setPaymentNotice] = React.useState(null);
  const [existingCheckoutUrl, setExistingCheckoutUrl] = React.useState("");
  const [serverCurrency, setServerCurrency] = React.useState("EGP");

  React.useEffect(() => {
    if (!returnedOrderId || !["success", "cancelled"].includes(paymentReturn)) return undefined;
    let active = true;
    let timer;
    let attempts = 0;

    const checkPayment = async () => {
      try {
        const { data } = await axiosInstance.get(`/orders/${returnedOrderId}/payment-status`);
        if (!active) return;
        setServerTotal(Number(data.totalPrice));
        setServerCurrency((data.currency || "egp").toUpperCase());
        setPaymentStatus(data.paymentStatus);
        setExistingCheckoutUrl(data.checkoutUrl || "");

        if (data.paymentStatus === "paid") {
          setOrderPlaced(true);
          setPaymentNotice({ severity: "success", message: `Payment confirmed for order ${returnedOrderId}. Total: ${Number(data.totalPrice).toFixed(2)} ${(data.currency || "egp").toUpperCase()}.` });
          clearCart();
          return;
        }
        if (["failed", "expired"].includes(data.paymentStatus)) {
          setPaymentNotice({ severity: "error", message: data.paymentStatus === "expired" ? "The payment session expired and its stock reservation was released. Your cart is unchanged; start a new checkout." : "Payment was not completed. You can retry payment for this order." });
          return;
        }
        if (paymentReturn === "cancelled") {
          setPaymentNotice({ severity: "warning", message: "Checkout was cancelled. No payment was confirmed; you can resume the secure checkout below." });
          return;
        }
        if (attempts < 10) {
          attempts += 1;
          timer = window.setTimeout(checkPayment, 1500);
        } else {
          setPaymentNotice({ severity: "info", message: "Payment was submitted and is awaiting server confirmation. Check My Orders shortly." });
        }
      } catch (requestError) {
        if (active) setPaymentNotice({ severity: "error", message: requestError.response?.data?.message || "Could not verify payment status." });
      }
    };

    checkPayment();
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [returnedOrderId, paymentReturn, clearCart]);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.fullName) newErrors.fullName = "Full name is required";
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }
    if (!formData.address) newErrors.address = "Address is required";
    if (!formData.city) newErrors.city = "City is required";
    if (!formData.postalCode) newErrors.postalCode = "Postal code is required";
    if (!formData.phone) {
      newErrors.phone = "Phone is required";
    } else if (!/^\d{11}$/.test(formData.phone)) {
      newErrors.phone = "Phone number must be 11 digits";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!cartItems.length) {
      setError("Your cart is empty. Add products before placing an order.");
      return;
    }
    if (!validateForm()) return;

    setSubmitting(true);
    setError(null);
    try {
      const response = await axiosInstance.post("/orders", {
        ...formData,
        products: cartItems.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
      });
      setServerTotal(Number(response.data.totalPrice));
      setServerCurrency((response.data.currency || "egp").toUpperCase());
      if (!response.data.checkoutUrl) throw new Error("The server did not return a Stripe Checkout URL.");
      setExistingCheckoutUrl(response.data.checkoutUrl);
      setPaymentStatus(response.data.paymentStatus || "pending");
      window.location.assign(response.data.checkoutUrl);
    } catch (requestError) {
      const responseData = requestError.response?.data;
      if (responseData?.code === "INSUFFICIENT_STOCK") {
        const items = (responseData.details?.unavailable || responseData.unavailable || [])
          .map((item) => `${item.name}: ${item.available} available, ${item.requested} requested`)
          .join("; ");
        setError(`${responseData.message}${items ? ` ${items}` : ""}`);
      } else if (responseData?.message) {
        setError(responseData.message);
      } else if (requestError.request) {
        setError("No response received from the server. Please check your network connection.");
      } else {
        setError(requestError.message || "Failed to place order. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetryPayment = async () => {
    if (!returnedOrderId) return;
    setSubmitting(true);
    setError(null);
    try {
      const { data } = await axiosInstance.post(`/orders/${returnedOrderId}/checkout-session`);
      setExistingCheckoutUrl(data.checkoutUrl || "");
      if (!data.checkoutUrl) throw new Error("A Checkout URL was not returned. Check your order status and try again.");
      window.location.assign(data.checkoutUrl);
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || "Could not restart payment.");
    } finally {
      setSubmitting(false);
    }
  };

  const textFieldProps = {
    sx: {
      "& label": { color: theme.colors.text.secondary },
      "& .MuiOutlinedInput-root": {
        "&:hover fieldset": {
          borderColor: theme.colors.primary.light,
        },
        "&.Mui-focused fieldset": {
          borderColor: theme.colors.primary.main,
        },
      },
    },
  };

  return (
    <Container component="main" maxWidth="lg" sx={{ mb: 4, marginTop: 5 }}>
      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Paper
              variant="outlined"
              sx={{
                p: { xs: 2, md: 3 },
                backgroundColor: theme.colors.background.paper,
                boxShadow: `0 4px 6px ${theme.colors.shadow}`,
              }}
            >
              <Typography
                variant="h5"
                sx={{ mb: 3, color: theme.colors.text.primary }}
              >
                Shipping Details
              </Typography>
              {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
              {paymentNotice && <Alert severity={paymentNotice.severity} sx={{ mb: 2 }}>{paymentNotice.message}</Alert>}
              {orderPlaced && (
                <Alert severity="success" sx={{ mb: 2 }}>
                  Order placed successfully. Confirmed total: {serverTotal?.toFixed(2)} EGP.
                </Alert>
              )}

              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    required
                    fullWidth
                    label="Full Name"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    error={!!errors.fullName}
                    helperText={errors.fullName}
                    {...textFieldProps}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    required
                    fullWidth
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    error={!!errors.email}
                    helperText={errors.email}
                    {...textFieldProps}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    required
                    fullWidth
                    label="Address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    error={!!errors.address}
                    helperText={errors.address}
                    {...textFieldProps}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    required
                    fullWidth
                    label="Phone"
                    name="phone"
                    type="number"
                    value={formData.phone}
                    onChange={handleChange}
                    error={!!errors.phone}
                    helperText={errors.phone}
                    {...textFieldProps}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    required
                    fullWidth
                    label="City"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    error={!!errors.city}
                    helperText={errors.city}
                    {...textFieldProps}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    required
                    fullWidth
                    label="Postal Code"
                    name="postalCode"
                    type="number"
                    value={formData.postalCode}
                    onChange={handleChange}
                    error={!!errors.postalCode}
                    helperText={errors.postalCode}
                    {...textFieldProps}
                  />
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          <Grid item xs={12} md={4}>
            <Paper
              variant="outlined"
              sx={{
                p: { xs: 2, md: 3 },
                backgroundColor: theme.colors.background.paper,
                boxShadow: `0 4px 6px ${theme.colors.shadow}`,
              }}
            >
              <Typography
                variant="h5"
                sx={{ mb: 3, color: theme.colors.text.primary }}
              >
                Order Summary
              </Typography>
              {cartItems.length === 0 && !orderPlaced && (
                <Typography color={theme.colors.text.secondary} sx={{ mb: 2 }}>
                  Your cart is empty.
                </Typography>
              )}
              {cartItems.map((item) => (
                <Box sx={{ mb: 2 }} key={item.id}>
                  <Typography
                    color={theme.colors.text.secondary}
                    sx={{ width: "100%" }}
                  >
                    {item.title}
                  </Typography>
                  <Grid
                    container
                    justifyContent="center"
                    gap={2}
                    sx={{ mb: 1 }}
                  >
                    <Typography> {item.quantity}</Typography>
                    <Typography> {item.quantity * item.price}</Typography>
                  </Grid>
                  <Divider sx={{ my: 2 }} />
                </Box>
              ))}
              <Grid container justifyContent="space-between">
                <Typography variant="h6">{serverTotal === null ? "Estimated total" : "Confirmed total"}</Typography>
                <Typography variant="h6">{(serverTotal ?? totalPrice).toFixed(2)} {serverCurrency}</Typography>
              </Grid>
              {orderPlaced ? (
                <Button fullWidth variant="contained" size="large" sx={{ mt: 3 }} onClick={() => navigate("/")}>
                  Continue shopping
                </Button>
              ) : paymentReturn === "cancelled" && paymentStatus === "pending" && existingCheckoutUrl ? (
                <Button fullWidth variant="contained" size="large" sx={{ mt: 3 }} onClick={() => window.location.assign(existingCheckoutUrl)}>
                  Resume secure payment
                </Button>
              ) : paymentStatus === "expired" ? (
                <Button fullWidth variant="contained" size="large" sx={{ mt: 3 }} onClick={() => {
                  setPaymentStatus("");
                  setPaymentNotice(null);
                  setError(null);
                  setServerTotal(null);
                  setSearchParams({}, { replace: true });
                }}>
                  Start new checkout
                </Button>
              ) : paymentStatus === "failed" ? (
                <Button fullWidth variant="contained" size="large" sx={{ mt: 3 }} disabled={submitting} onClick={handleRetryPayment}>
                  {submitting ? "Preparing payment…" : "Retry payment"}
                </Button>
              ) : paymentReturn === "success" && returnedOrderId ? (
                <Button fullWidth variant="contained" size="large" sx={{ mt: 3 }} disabled>
                  Confirming payment…
                </Button>
              ) : (
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  size="large"
                  disabled={submitting || cartItems.length === 0}
                  sx={{
                    mt: 3,
                    backgroundColor: theme.colors.primary.main,
                    "&:hover": { backgroundColor: theme.colors.primary.dark },
                  }}
                >
                  {submitting ? "Placing order…" : "Place Order"}
                </Button>
              )}
            </Paper>
          </Grid>
        </Grid>
      </form>
    </Container>
  );
}
