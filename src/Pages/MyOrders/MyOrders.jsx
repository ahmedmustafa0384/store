import { useEffect, useState } from "react";
import axiosInstance from "../../axiosConfig/axiosConfig";
import { useAuth } from "../../Context/AuthContext";
import {
  Box,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
  Divider,
  Button,
  Stack,
  Alert,
} from "@mui/material";
import { EmptyState, ErrorState, LoadingState } from "../../components/Feedback/PageFeedback";

const MyOrders = () => {
  const { userData } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [cancellingOrderId, setCancellingOrderId] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await axiosInstance.get(`/orders/user/${userData._id}`);
        setOrders(res.data.orders || []);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch orders");
      } finally {
        setLoading(false);
      }
    };
    if (userData?._id) fetchOrders();
    else {
      setError("Please sign in to view your orders.");
      setLoading(false);
    }
  }, [userData]);

  const handleCancelOrder = async (orderId) => {
    setCancellingOrderId(orderId);
    setActionError("");
    try {
      const { data } = await axiosInstance.post(`/orders/${orderId}/cancel`);
      setOrders((currentOrders) => currentOrders.map((order) => order._id === orderId ? data.order : order));
    } catch (requestError) {
      setActionError(requestError.response?.data?.message || "Could not cancel this order.");
    } finally {
      setCancellingOrderId("");
    }
  };

  if (loading) return <LoadingState label="Loading your orders…" fullScreen />;
  if (error) return <Box sx={{ maxWidth: 700, mx: "auto", mt: 4 }}><ErrorState message={error} /></Box>;

  return (
    <Box sx={{ maxWidth: 700, mx: "auto", mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        My Orders
      </Typography>
      {actionError && <Alert severity="error" sx={{ mb: 2 }}>{actionError}</Alert>}
      {orders.length === 0 ? (
        <EmptyState title="No orders found" message="Your completed checkouts will appear here." />
      ) : (
        <List>
          {orders.map((order) => (
            <Paper key={order._id} sx={{ mb: 2, p: 2 }}>
              <Typography variant="h6">Order #{order._id}</Typography>
              <Typography>Status: {order.status}</Typography>
              <Typography>Payment: {order.paymentStatus || "pending"}</Typography>
              <Typography>Total: {order.totalPrice} {(order.currency || "egp").toUpperCase()}</Typography>
              <Box sx={{ my: 2, pl: 2, borderLeft: "2px solid", borderColor: "divider" }}>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>Order timeline</Typography>
                <Stack spacing={1}>
                  {(order.statusHistory?.length ? order.statusHistory : [{ status: order.status, updatedAt: order.updatedAt || order.createdAt, updatedBy: "system", note: "Current status" }]).map((entry, index) => (
                    <Box key={`${entry.status}-${entry.updatedAt}-${index}`}>
                      <Typography variant="body2" fontWeight={600}>{entry.status}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(entry.updatedAt).toLocaleString()} · {entry.updatedBy || "system"}{entry.note ? ` · ${entry.note}` : ""}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </Box>
              {["pending", "paid"].includes(order.status) && (
                <Button
                  color="error"
                  variant="outlined"
                  disabled={cancellingOrderId === order._id}
                  onClick={() => handleCancelOrder(order._id)}
                >
                  {cancellingOrderId === order._id ? "Processing cancellation…" : order.status === "paid" ? "Cancel & request refund" : "Cancel order"}
                </Button>
              )}
              <Divider sx={{ my: 1 }} />
              <List>
                {order.products.map((prod, idx) => (
                  <ListItem key={idx}>
                    <ListItemText
                      primary={prod.productTitle || prod.title}
                      secondary={`Quantity: ${prod.quantity} | Price: ${prod.price} ${(order.currency || "egp").toUpperCase()}`}
                    />
                  </ListItem>
                ))}
              </List>
              <Typography variant="body2" color="text.secondary">
                Date: {new Date(order.createdAt).toLocaleString()}
              </Typography>
            </Paper>
          ))}
        </List>
      )}
    </Box>
  );
};

export default MyOrders;
