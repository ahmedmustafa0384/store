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
  MenuItem,
  Stack,
} from "@mui/material";
import { getTheme } from "../../Theme/Theme";
import { useThemeContext } from "../../Context/ThemeContext";
import { useCart } from "../../Context/CartContext";
import { useAuth } from "../../Context/AuthContext";
import { useNavigate, useSearchParams } from "react-router-dom";
import { userService } from "../../services/userService";
import { couponService } from "../../services/couponService";
import { orderService } from "../../services/orderService";
export default function Checkout() {
  const { isDarkMode } = useThemeContext();
  const { userData } = useAuth();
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
    email: userData?.email || "",
    address: "",
    city: "",
    postalCode: "",
    phone: "",
  });

  const [savedAddresses, setSavedAddresses] = React.useState([]);
  const [couponCode, setCouponCode] = React.useState("");
  const [appliedCoupon, setAppliedCoupon] = React.useState(null);
  const [couponError, setCouponError] = React.useState(null);
  const [couponLoading, setCouponLoading] = React.useState(false);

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
    if (userData?._id) {
      userService.getAddresses(userData._id)
        .then((res) => {
          const addrs = res.addresses || [];
          setSavedAddresses(addrs);
          const defaultAddr = addrs.find(a => a.isDefault) || addrs[0];
          if (defaultAddr) {
            setFormData(prev => ({
              ...prev,
              fullName: defaultAddr.fullName,
              address: defaultAddr.address,
              city: defaultAddr.city,
              postalCode: defaultAddr.postalCode,
              phone: defaultAddr.phone,
            }));
          }
        })
        .catch(() => {});
    }
  }, [userData]);

  const handleSelectAddress = (addrId) => {
    const addr = savedAddresses.find(a => a._id === addrId);
    if (addr) {
      setFormData(prev => ({
        ...prev,
        fullName: addr.fullName,
        address: addr.address,
        city: addr.city,
        postalCode: addr.postalCode,
        phone: addr.phone,
      }));
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError(null);
    try {
      const data = await couponService.validateCoupon({
        code: couponCode.trim(),
        subtotalMinor: Math.round(totalPrice * 100),
        currency: serverCurrency.toLowerCase(),
      });
      setAppliedCoupon(data);
    } catch (err) {
      setCouponError(err.response?.data?.message || 'Invalid or expired coupon');
      setAppliedCoupon(null);
    } finally {
      setCouponLoading(false);
    }
  };

  React.useEffect(() => {
    if (!returnedOrderId || !["success", "cancelled"].includes(paymentReturn)) return undefined;
    let active = true;
    let timer;
    let attempts = 0;

    const checkPayment = async () => {
      try {
        const data = await orderService.getPaymentStatus(returnedOrderId);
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
      const response = await orderService.createOrder({
        ...formData,
        couponCode: appliedCoupon?.code || undefined,
        products: cartItems.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
      });
      setServerTotal(Number(response.totalPrice));
      setServerCurrency((response.currency || "egp").toUpperCase());
      if (!response.checkoutUrl) throw new Error("The server did not return a Stripe Checkout URL.");
      setExistingCheckoutUrl(response.checkoutUrl);
      setPaymentStatus(response.paymentStatus || "pending");
      window.location.assign(response.checkoutUrl);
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
      const data = await orderService.createRetryCheckoutSession(returnedOrderId);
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

              {savedAddresses.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <TextField
                    select
                    fullWidth
                    label="Use Saved Address"
                    defaultValue=""
                    onChange={(e) => handleSelectAddress(e.target.value)}
                    {...textFieldProps}
                  >
                    {savedAddresses.map((addr) => (
                      <MenuItem key={addr._id} value={addr._id}>
                        {addr.fullName} — {addr.address}, {addr.city} {addr.isDefault && "(Default)"}
                      </MenuItem>
                    ))}
                  </TextField>
                </Box>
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
              <Box sx={{ my: 2 }}>
                <Stack direction="row" spacing={1}>
                  <TextField
                    size="small"
                    label="Coupon Code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="e.g. SAVE10"
                    fullWidth
                  />
                  <Button variant="outlined" onClick={handleApplyCoupon} disabled={couponLoading || !couponCode.trim()}>
                    Apply
                  </Button>
                </Stack>
                {couponError && <Typography color="error" variant="caption" sx={{ mt: 1, display: 'block' }}>{couponError}</Typography>}
                {appliedCoupon && <Typography color="success.main" variant="caption" sx={{ mt: 1, display: 'block' }}>Coupon applied: {appliedCoupon.code} (-{appliedCoupon.discountAmount} {serverCurrency})</Typography>}
              </Box>

              {appliedCoupon && (
                <>
                  <Grid container justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">Subtotal</Typography>
                    <Typography variant="body2">{totalPrice.toFixed(2)} {serverCurrency}</Typography>
                  </Grid>
                  <Grid container justifyContent="space-between" sx={{ mb: 1 }}>
                    <Typography variant="body2" color="success.main">Discount</Typography>
                    <Typography variant="body2" color="success.main">-{appliedCoupon.discountAmount.toFixed(2)} {serverCurrency}</Typography>
                  </Grid>
                </>
              )}

              <Grid container justifyContent="space-between">
                <Typography variant="h6">{serverTotal === null ? "Estimated total" : "Confirmed total"}</Typography>
                <Typography variant="h6">{serverTotal ?? (appliedCoupon ? appliedCoupon.totalPrice : totalPrice).toFixed(2)} {serverCurrency}</Typography>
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
