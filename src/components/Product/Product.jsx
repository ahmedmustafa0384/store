import {
  Grid,
  Card,
  CardMedia,
  CardContent,
  Typography,
  Button,
  Box,
  Rating,
  Chip,
  IconButton,
  Tooltip,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { getTheme } from "../../Theme/Theme";
import { useThemeContext } from "../../Context/ThemeContext";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import VisibilityIcon from "@mui/icons-material/Visibility";
import Favorite from "@mui/icons-material/Favorite";
import FavoriteBorder from "@mui/icons-material/FavoriteBorder";
import { useAuth } from "../../Context/AuthContext";
import { userService } from "../../services/userService";
import { useState, useEffect } from "react";
import PropTypes from "prop-types";

export default function Product({ product }) {
  const navigate = useNavigate();
  const { isDarkMode } = useThemeContext();
  const { userData } = useAuth();
  const theme = getTheme(isDarkMode);
  const [isWishlisted, setIsWishlisted] = useState(false);

  useEffect(() => {
    if (userData?._id) {
      userService.getWishlist(userData._id)
        .then((res) => {
          const list = res.wishlist || [];
          setIsWishlisted(list.some(p => String(p._id) === String(product._id)));
        })
        .catch(() => {});
    }
  }, [userData, product._id]);

  const handleToggleWishlist = async () => {
    if (!userData) {
      navigate("/login");
      return;
    }
    try {
      if (isWishlisted) {
        await userService.removeFromWishlist(userData._id, product._id);
        setIsWishlisted(false);
      } else {
        await userService.addToWishlist(userData._id, product._id);
        setIsWishlisted(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Grid item xs={12} sm={6} md={4} key={product._id}>
      <Card
        sx={{
          height: "100%",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          borderRadius: "24px",
          // Glass / Modern Background
          background: isDarkMode
            ? "var(--color-surface)"
            : "var(--overlay-white-70)",
          border: `1px solid ${isDarkMode ? "var(--overlay-white-05)" : "var(--overlay-white-50)"}`,
          boxShadow: "none",
          transition: "transform 180ms ease, box-shadow 180ms ease",
          overflow: "hidden",
          "&:hover": {
            transform: "translateY(-12px)",
            boxShadow: isDarkMode
              ? "0 20px 40px var(--overlay-black-40)"
              : "0 20px 40px var(--overlay-black-10)",
            "& .product-image": {
              transform: "scale(1.1)",
            },
            "& .action-buttons": {
              opacity: 1,
              transform: "translateY(0)",
            },
          },
        }}
      >
        {/* Image Area */}
        <Box sx={{ position: "relative", overflow: "hidden", height: "280px" }}>
          <CardMedia
            className="product-image"
            component="img"
            height="100%"
            image={product.image}
            alt={product.title}
            loading="lazy"
            decoding="async"
            sx={{
              objectFit: "cover",
              transition: "transform 180ms ease",
              width: "100%",
            }}
          />

          <Chip
            label={product.category?.name || "Collection"}
            size="small"
            sx={{
              position: "absolute",
              top: 16,
              left: 16,
              bgcolor: "var(--overlay-black-60)",
              color: "var(--color-white)",
              backdropFilter: "blur(4px)",
              fontWeight: "bold",
              fontSize: "0.7rem",
              letterSpacing: "1px",
              textTransform: "uppercase",
            }}
          />

          {/* Hover Actions */}
          <Box
            className="action-buttons"
            sx={{
              position: "absolute",
              bottom: 16,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
              gap: 1.5,
              opacity: 0,
              transform: "translateY(20px)",
              transition: "all 0.3s ease",
              zIndex: 2,
            }}
          >
            <Tooltip title="View Details">
              <IconButton
                onClick={() => navigate(`/products/${product._id}`)}
                sx={{
                  bgcolor: "var(--color-white)",
                  color: "var(--color-black)",
                  "&:hover": {
                    bgcolor: theme.colors.primary.main,
                    color: "var(--color-accent-contrast)",
                  },
                }}
              >
                <VisibilityIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}>
              <IconButton
                onClick={handleToggleWishlist}
                sx={{
                  bgcolor: "var(--color-white)",
                  color: isWishlisted ? "error.main" : "var(--color-black)",
                  "&:hover": {
                    bgcolor: theme.colors.primary.main,
                    color: "var(--color-accent-contrast)",
                  },
                }}
              >
                {isWishlisted ? <Favorite fontSize="small" /> : <FavoriteBorder fontSize="small" />}
              </IconButton>
            </Tooltip>
            <Tooltip title="Buy Now">
              <IconButton
                onClick={() => navigate(`/products/${product._id}`)}
                sx={{
                  bgcolor: "var(--color-white)",
                  color: "var(--color-black)",
                  "&:hover": {
                    bgcolor: theme.colors.primary.main,
                    color: "var(--color-accent-contrast)",
                  },
                }}
              >
                <ShoppingCartIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        <CardContent
          sx={{ flexGrow: 1, p: 3, display: "flex", flexDirection: "column" }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              mb: 1,
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                color: theme.colors.text.primary,
                lineHeight: 1.2,
                cursor: "pointer",
                "&:hover": { color: theme.colors.primary.main },
              }}
              onClick={() => navigate(`/products/${product._id}`)}
            >
              {product.title}
            </Typography>
            <Typography
              variant="h6"
              sx={{ color: theme.colors.primary.main, fontWeight: "900" }}
            >
              ${product.price}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
            <Rating
              value={Number(product.rating) || 0}
              precision={0.5}
              readOnly
              size="small"
              sx={{
                "& .MuiRating-iconFilled": { color: theme.colors.primary.main },
              }}
            />
            <Typography
              variant="caption"
              sx={{
                ml: 1,
                color: theme.colors.text.secondary,
                fontWeight: "bold",
              }}
            >
              ({Number(product.rating || 0).toFixed(1)} · {product.ratingCount || 0})
            </Typography>
          </Box>

          <Typography
            variant="body2"
            color={theme.colors.text.secondary}
            sx={{
              mb: 3,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              opacity: 0.8,
            }}
          >
            {product.description}
          </Typography>

          <Button
            variant="outlined"
            fullWidth
            onClick={() => navigate(`/products/${product._id}`)}
            sx={{
              mt: "auto",
              borderRadius: "12px",
              textTransform: "none",
              fontWeight: "bold",
              borderWidth: "2px",
              borderColor: theme.colors.primary.main,
              color: theme.colors.text.primary,
              "&:hover": {
                borderWidth: "2px",
                bgcolor: theme.colors.primary.main,
                color: "var(--color-accent-contrast)",
                borderColor: theme.colors.primary.main,
              },
            }}
          >
            View Product
          </Button>
        </CardContent>
      </Card>
    </Grid>
  );
}

Product.propTypes = {
  product: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
    image: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    rating: PropTypes.number,
    ratingCount: PropTypes.number,
    category: PropTypes.shape({ name: PropTypes.string }),
  }).isRequired,
};
