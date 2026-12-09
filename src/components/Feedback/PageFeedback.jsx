import { Alert, Box, CircularProgress, Typography } from "@mui/material";
import PropTypes from "prop-types";

export function LoadingState({ label = "Loading…", fullScreen = false }) {
  return (
    <Box role="status" aria-live="polite" sx={{ display: "flex", minHeight: fullScreen ? "60vh" : 180, alignItems: "center", justifyContent: "center", gap: 2, p: 3 }}>
      <CircularProgress size={28} />
      <Typography color="text.secondary">{label}</Typography>
    </Box>
  );
}

export function EmptyState({ title, message }) {
  return (
    <Box role="status" sx={{ py: 6, px: 2, textAlign: "center" }}>
      <Typography variant="h6" gutterBottom>{title}</Typography>
      {message && <Typography color="text.secondary">{message}</Typography>}
    </Box>
  );
}

export function ErrorState({ message }) {
  return <Alert severity="error" role="alert">{message || "Something went wrong. Please try again."}</Alert>;
}

LoadingState.propTypes = { label: PropTypes.string, fullScreen: PropTypes.bool };
EmptyState.propTypes = { title: PropTypes.string.isRequired, message: PropTypes.string };
ErrorState.propTypes = { message: PropTypes.string };
