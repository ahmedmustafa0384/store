import { useEffect, useState } from "react";
import { Container, Typography, Grid } from "@mui/material";
import axiosInstance from "../../../axiosConfig/axiosConfig";
import Product from "../../../components/Product/Product";

export default function NewProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    axiosInstance.get("/products")
      .then(({ data }) => { if (active) setProducts(data.products || []); })
      .catch((requestError) => { console.error("Error fetching products:", requestError); if (active) setError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <section className="featured-section">
      <Container maxWidth="xl">
        <div className="section-heading">
          <div><p className="section-kicker">Made for everyday living</p><Typography variant="h2" component="h2">Pieces to come home to</Typography></div>
          <Typography className="section-note">Simple forms. Natural materials. A little more comfort in every room.</Typography>
        </div>
        {loading ? <p className="section-message">Finding your next favourite piece…</p>
          : error ? <p className="section-message">We couldn’t load products right now. Please try again soon.</p>
          : products.length ? <Grid container spacing={{ xs: 2, md: 3 }}>{products.slice(0, 6).map((product) => <Product key={product._id} product={product} />)}</Grid>
          : <p className="section-message">No products available yet.</p>}
      </Container>
    </section>
  );
}
