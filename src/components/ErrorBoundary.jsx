import { Component } from "react";
import { Alert, Button, Container, Typography } from "@mui/material";
import PropTypes from "prop-types";

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Application render error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Container maxWidth="sm" sx={{ py: 10 }}>
          <Alert severity="error" sx={{ mb: 2 }}>
            Something went wrong while displaying this page.
          </Alert>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            Please reload the page. Your saved cart will remain available.
          </Typography>
          <Button variant="contained" onClick={() => window.location.reload()}>
            Reload page
          </Button>
        </Container>
      );
    }
    return this.props.children;
  }
}

ErrorBoundary.propTypes = { children: PropTypes.node.isRequired };
