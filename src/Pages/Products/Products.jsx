import { useState, useEffect } from "react";
import {
  Container,
  Grid,
  TextField,
  InputAdornment,
  Paper,
  Stack,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Box,
  Pagination,
  Alert,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import axiosInstance from "../../axiosConfig/axiosConfig";
import { getTheme } from "../../Theme/Theme";
import { useThemeContext } from "../../Context/ThemeContext";
import Product from "../../components/Product/Product";
import { EmptyState, ErrorState, LoadingState } from "../../components/Feedback/PageFeedback";

export default function Products() {
  const { isDarkMode } = useThemeContext();
  const theme = getTheme(isDarkMode);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sortOrder, setSortOrder] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categoriesError, setCategoriesError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    // Fetch Categories
    axiosInstance
      .get("/categories")
      .then((response) => {
        // Handle response based on your category controller structure
        const cats = response.data.categories || response.data;
        if (Array.isArray(cats)) {
          setCategories(cats);
        }
        setLoading(false);
      })
      .catch(() => setCategoriesError("Could not load product categories."));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const params = { page, limit: 12 };
    if (searchTerm) params.search = searchTerm;
    if (selectedCategory) params.category = selectedCategory;
    if (sortOrder) params.sort = sortOrder;
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError("");
      axiosInstance.get("/products", { params, signal: controller.signal })
        .then(({ data }) => {
          setProducts(data.products || []);
          setTotalPages(data.totalPages || 0);
        })
        .catch((requestError) => {
          if (requestError.code !== "ERR_CANCELED") setError(requestError.response?.data?.message || "Could not load products. Please try again.");
        })
        .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [searchTerm, selectedCategory, sortOrder, page]);
  return (
    <Box sx={{ position: "relative", minHeight: "100vh", overflow: "hidden" }}>
      {/* Content Layer */}
      <Container sx={{ position: "relative", zIndex: 1, py: 8 }}>



        {categoriesError && <Alert severity="warning" sx={{ mb: 2 }}>{categoriesError}</Alert>}
        <Paper
          component="form"
          elevation={0}
          sx={{
            p: 2,
            mb: 8,
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            alignItems: "center",
            gap: 2,
            border: `1px solid ${isDarkMode ? "var(--overlay-white-10)" : "var(--overlay-black-05)"}`,
            borderRadius: "24px",
            // Glassmorphism
            background: isDarkMode
              ? "var(--overlay-dark-strong)"
              : "var(--overlay-white-60)",
            backdropFilter: "blur(20px)",
            boxShadow: theme.colors.shadow,
          }}
        >
          <TextField
            fullWidth
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: theme.colors.text.secondary }} />
                </InputAdornment>
              ),
            }}
            sx={{
              flexGrow: 1,
              "& .MuiOutlinedInput-root": {
                borderRadius: "16px",
                backgroundColor: isDarkMode
                  ? "var(--overlay-white-05)"
                  : "var(--overlay-black-03)",
                color: theme.colors.text.primary,
                "& fieldset": { borderColor: "transparent" },
                "&:hover fieldset": {
                  borderColor: "transparent",
                },
                "&.Mui-focused fieldset": {
                  borderColor: "transparent",
                },
              },
            }}
          />
          <Stack
            direction="row"
            spacing={2}
            sx={{ width: { xs: "100%", md: "auto" } }}
          >
            <FormControl sx={{ minWidth: 150, width: "100%" }}>
              <InputLabel sx={{ color: theme.colors.text.secondary }}>
                Category
              </InputLabel>
              <Select
                value={selectedCategory}
                label="Category"
                onChange={(e) => { setSelectedCategory(e.target.value); setPage(1); }}
                sx={{
                  color: theme.colors.text.primary,
                  borderRadius: "16px",
                  backgroundColor: isDarkMode
                    ? "var(--overlay-white-05)"
                    : "var(--overlay-black-03)",
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: "transparent",
                  },
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: "transparent",
                  },
                  "& .MuiSvgIcon-root": {
                    color: theme.colors.text.secondary,
                  },
                }}
              >
                <MenuItem value="">All</MenuItem>
                {categories.map((cat) => (
                  <MenuItem key={cat._id} value={cat._id}>
                    {cat.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl sx={{ minWidth: 150, width: "100%" }}>
              <InputLabel sx={{ color: theme.colors.text.secondary }}>
                Sort By
              </InputLabel>
              <Select
                value={sortOrder}
                label="Sort By"
                onChange={(e) => { setSortOrder(e.target.value); setPage(1); }}
                sx={{
                  color: theme.colors.text.primary,
                  borderRadius: "16px",
                  backgroundColor: isDarkMode
                    ? "var(--overlay-white-05)"
                    : "var(--overlay-black-03)",
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: "transparent",
                  },
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: "transparent",
                  },
                  "& .MuiSvgIcon-root": {
                    color: theme.colors.text.secondary,
                  },
                }}
              >
                <MenuItem value="">Newest</MenuItem>
                <MenuItem value="price_asc">Price: Low to High</MenuItem>
                <MenuItem value="price_desc">Price: High to Low</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Paper>

        {loading ? <LoadingState label="Loading products…" /> : error ? <ErrorState message={error} /> : products.length === 0 ? (
          <EmptyState title="No products found" message="Try changing your search or filters." />
        ) : (
          <Grid container spacing={4}>
            {products.map((product) => <Product key={product._id} product={product} />)}
          </Grid>
        )}
        {!loading && totalPages > 1 && (
          <Pagination count={totalPages} page={page} onChange={(_, value) => setPage(value)} color="primary" sx={{ display: "flex", justifyContent: "center", mt: 5 }} />
        )}
      </Container>
    </Box>
  );
}
