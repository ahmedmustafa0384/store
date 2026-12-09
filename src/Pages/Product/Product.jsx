import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  Container,
  Grid,
  Typography,
  Box,
  Button,
  Rating,
  Divider,
  Stack,
  Chip,
  Rating as MUIRating,
  Paper,
  Alert,
} from "@mui/material";
import StarIcon from "@mui/icons-material/Star";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import VerifiedIcon from "@mui/icons-material/Verified";
import axiosInstance from "../../axiosConfig/axiosConfig";
import { getTheme } from "../../Theme/Theme";
import { useThemeContext } from "../../Context/ThemeContext";
import { useCart } from "../../Context/CartContext";
import { EmptyState, ErrorState, LoadingState } from "../../components/Feedback/PageFeedback";

export default function ProductDetails() {
  const { isDarkMode } = useThemeContext();
  const theme = getTheme(isDarkMode);
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [userRating, setUserRating] = useState(0);
  const { addToCart } = useCart();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ratingError, setRatingError] = useState("");
  const [ratingSubmitting, setRatingSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    axiosInstance.get(`/products/${id}`)
      .then((response) => { if (active) setProduct(response.data.product); })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || "Could not load this product."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const handleRatingSubmit = async (newValue) => {
    setRatingSubmitting(true);
    setRatingError("");
    try {
      const response = await axiosInstance.patch(`/products/${id}/rating`, { rating: newValue });
      setProduct(response.data.product);
      setUserRating(newValue);
    } catch (requestError) {
      setRatingError(requestError.response?.data?.message || "Could not submit your rating. Please try again.");
    } finally {
      setRatingSubmitting(false);
    }
  };

  const handleAddToCart = () => {
    const cartItem = {
      id: product._id,
      title: product.title,
      price: product.price,
      image: product.image,
    };
    addToCart(cartItem);
  };
  if (loading) {
    return <LoadingState label="Loading product…" fullScreen />;
  }
  if (error || !product) return <Container sx={{ py: 8 }}>{error ? <ErrorState message={error} /> : <EmptyState title="Product not found" />}</Container>;

  return (
    <Box sx={{ position: "relative", minHeight: "100vh", overflow: "hidden" }}>
      {/* Gradient Overlay */}
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          background: isDarkMode
            ? `radial-gradient(circle, var(--overlay-black-10) 0%, ${theme.colors.background.default} 70%)`
            : `radial-gradient(circle, var(--overlay-white-10) 0%, ${theme.colors.background.default} 70%)`,
          zIndex: 1,
        }}
      />

      <Container
        sx={{
          position: "relative",
          zIndex: 2,
          py: 8,
          display: "flex",
          alignItems: "center",
          minHeight: "100vh",
        }}
      >
        <Grid container spacing={8} alignItems="start">
          {/* Product Image */}
          <Grid item xs={12} md={5}>
            <Box>
              <Box
                sx={{
                  position: "relative",
                  borderRadius: "32px",
                  overflow: "hidden",
                  boxShadow: isDarkMode
                    ? `0 40px 80px var(--overlay-black-70), 0 0 20px ${theme.colors.primary.dark}`
                    : `0 40px 80px var(--overlay-black-20), 0 0 20px ${theme.colors.primary.light}`,
                  transform:
                    "perspective(1500px) rotateY(-15deg) rotateX(5deg) scale(0.9)",
                  transition: "transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1)",
                  "&:hover": {
                    transform:
                      "perspective(1500px) rotateY(0) rotateX(0) scale(1)",
                    boxShadow: isDarkMode
                      ? `0 50px 100px var(--overlay-black-80), 0 0 30px ${theme.colors.primary.main}`
                      : `0 50px 100px var(--overlay-black-25), 0 0 30px ${theme.colors.primary.light}`,
                  },
                  bgcolor: theme.colors.background.paper,
                }}
              >
                <Box
                  component="img"
                  src={product.image}
                  alt={product.title}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  sx={{
                    width: "100%",
                    height: "auto",
                    display: "block",
                    objectFit: "cover",
                  }}
                />
              </Box>
            </Box>
          </Grid>

          {/* Product Info */}
          <Grid item xs={12} md={7}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 3, md: 5 },
                borderRadius: "28px",
                background: isDarkMode
                  ? "var(--overlay-dark-strong)"
                  : "var(--overlay-white-50)",
                boxShadow: "0 10px 30px var(--overlay-black-10)",
              }}
            >
              <Chip
                label={product.category?.name || "Uncategorized"}
                sx={{
                  background: `linear-gradient(90deg, ${theme.colors.primary.main}, ${theme.colors.primary.dark})`,
                  color: "var(--color-accent-contrast)",
                  mb: 2,
                  fontWeight: "bold",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  fontSize: "0.75rem",
                  height: "auto",
                  padding: "4px 8px",
                  boxShadow: "0 4px 10px var(--color-accent-shadow-40)",
                }}
              />

              <Typography
                variant="h2"
                sx={{
                  fontWeight: 800,
                  background: `linear-gradient(45deg, ${theme.colors.text.primary} 30%, ${theme.colors.primary.main} 100%)`,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  mb: 2,
                  fontSize: { xs: "2.8rem", md: "4rem" },
                  lineHeight: 1.1,
                }}
              >
                {product.title}
              </Typography>

              <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                <Rating
                  value={Number(product.rating) || 0}
                  precision={0.5}
                  readOnly
                  sx={{
                    color: theme.colors.primary.main,
                  }}
                />
                <Typography
                  variant="body1"
                  sx={{
                    ml: 1.5,
                    color: theme.colors.text.secondary,
                    fontWeight: "medium",
                  }}
                >
                ({Number(product.rating || 0).toFixed(1)} / 5.0 · {product.ratingCount || 0} ratings)
                </Typography>
              </Box>

              <Typography
                variant="h4"
                sx={{
                  color: theme.colors.primary.main,
                  fontWeight: 700,
                  mb: 3,
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                ${product.price}
              </Typography>

              <Typography
                variant="body1"
                sx={{
                  color: theme.colors.text.secondary,
                  mb: 5,
                  lineHeight: 1.7,
                  fontSize: "1.05rem",
                }}
              >
                {product.description}
              </Typography>

              <Button
                variant="contained"
                size="large"
                startIcon={<ShoppingCartIcon />}
                onClick={handleAddToCart}
                sx={{
                  py: 2,
                  px: 4,
                  borderRadius: "16px",
                  fontWeight: "bold",
                  background: `linear-gradient(45deg, ${theme.colors.primary.light} 30%, ${theme.colors.primary.dark} 90%)`,
                  boxShadow: "0 4px 15px 0 var(--color-accent-shadow-70)",
                  transition:
                    "transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out",
                  "&:hover": {
                    transform: "scale(1.05)",
                    boxShadow: "0 8px 25px 0 var(--color-accent-shadow-90)",
                  },
                }}
              >
                Add to Cart
              </Button>

              <Divider sx={{ my: 4, borderColor: "var(--overlay-white-10)" }} />

              {/* Features */}
              <Stack spacing={2}>
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <LocalShippingIcon
                    sx={{ color: theme.colors.primary.main, mr: 2 }}
                  />
                  <Typography>{product.delivery} Delivery</Typography>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <VerifiedIcon
                    sx={{ color: theme.colors.primary.main, mr: 2 }}
                  />
                  <Typography>2 Year Warranty</Typography>
                </Box>
              </Stack>

              <Divider sx={{ my: 4, borderColor: "var(--overlay-white-10)" }} />

              <Box>
                <Typography
                  variant="h5"
                  sx={{
                    mb: 3,
                    fontWeight: "bold",
                    color: theme.colors.text.primary,
                  }}
                >
                  Rate this Product
                </Typography>
                {ratingError && <Alert severity="error" sx={{ mb: 2 }}>{ratingError}</Alert>}
                <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
                  <MUIRating
                    value={userRating}
                    precision={0.5}
                    disabled={ratingSubmitting}
                    onChange={(event, newValue) => {
                      if (newValue !== null) handleRatingSubmit(newValue);
                    }}
                    emptyIcon={
                      <StarIcon style={{ opacity: 0.55 }} fontSize="inherit" />
                    }
                    sx={{
                      fontSize: "3rem",
                      color: theme.colors.primary.main,
                      "& .MuiRating-iconHover": {
                        transform: "scale(1.2)",
                        transition: "transform 0.2s",
                      },
                    }}
                  />
                  <Typography
                    variant="h6"
                    sx={{ color: theme.colors.text.secondary }}
                  >
                    {userRating > 0
                      ? `Your rating: ${userRating}/5`
                      : "Rate this product"}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
