import { useState, useEffect } from "react";
import {
  AppBar,
  Box,
  Toolbar,
  IconButton,
  Typography,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Button,
  useTheme,
  useMediaQuery,
  Container,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import PersonIcon from "@mui/icons-material/Person";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import { useNavigate, useLocation } from "react-router-dom";
import { useThemeContext } from "../../Context/ThemeContext";
import CartDrawer from "../Card/Card";
import { useAuth } from "../../Context/AuthContext";

const Navbar = () => {
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down("md"));
  const { isDarkMode, toggleTheme } = useThemeContext();
  const { isLoggedIn, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const baseNavItems = [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: "Contact", path: "/contact" },
    { name: "About", path: "/about" },
  ];
  const userData = JSON.parse(localStorage.getItem("userData"));

  const navItems =
    userData?.role === "admin"
      ? [...baseNavItems, { name: "Dashboard", path: "/dashboard" }]
      : userData?.role === "user"
        ? [...baseNavItems, { name: "Orders", path: "/order" }]
        : baseNavItems;

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const userSection = (
    <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
      <IconButton
        onClick={() => toggleTheme()}
        sx={{ color: "var(--color-white)" }}
        aria-label="mod"
      >
        {isDarkMode ? <Brightness7Icon /> : <Brightness4Icon />}
      </IconButton>
      <CartDrawer />
      {isLoggedIn ? (
        <>
          <IconButton
            sx={{ color: "var(--color-white)" }}
            onClick={() => navigate("/profile")}
          >
            <PersonIcon />
          </IconButton>
          <Button
            sx={{
              color: "var(--color-white)",
              textTransform: "none",
              fontWeight: 600,
              borderRadius: "20px",
              px: 3,
              "&:hover": { backgroundColor: "var(--overlay-white-20)" },
            }}
            onClick={handleLogout}
          >
            Logout
          </Button>
        </>
      ) : (
        <>
          <Button
            sx={{
              color: "var(--color-white)",
              textTransform: "none",
              fontWeight: 600,
              borderRadius: "20px",
              px: 3,
              "&:hover": { backgroundColor: "var(--overlay-white-20)" },
            }}
            onClick={() => navigate("/login")}
          >
            Login
          </Button>
        </>
      )}
    </Box>
  );

  const drawer = (
    <Box
      onClick={handleDrawerToggle}
      sx={{ textAlign: "center", bgcolor: "var(--color-secondary)" }}
    >
      <Typography
        variant="h5"
        sx={{ my: 3, color: "var(--color-white)", fontWeight: 800, letterSpacing: "1px" }}
      >
        STORE NAME
      </Typography>
      <List>
        {navItems.map((item) => (
          <ListItem key={item.name} disablePadding>
            <ListItemButton
              onClick={() => navigate(item.path)}
              sx={{
                textAlign: "center",
                py: 2,
                backgroundColor:
                  location.pathname === item.path
                    ? "var(--overlay-white-10)"
                    : "transparent",
              }}
            >
              <ListItemText
                primary={item.name}
                primaryTypographyProps={{
                  fontSize: "1.1rem",
                  fontWeight: 600,
                  color: "var(--color-white)",
                  textTransform: "uppercase",
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar
        position="fixed"
        sx={{
          background: "var(--color-secondary)",
          backdropFilter: scrolled ? "blur(12px)" : "none",
          boxShadow: scrolled ? "0 8px 32px 0 var(--overlay-black-10)" : "none",
          transition: "all 0.4s ease",
          py: scrolled ? 0.5 : 1.5,
        }}
      >
        <Container maxWidth="xl">
          <Toolbar sx={{ justifyContent: "space-between" }}>
            {isMobile && (
              <IconButton
                sx={{ color: "var(--color-white)" }}
                aria-label="open drawer"
                edge="start"
                onClick={handleDrawerToggle}
              >
                <MenuIcon />
              </IconButton>
            )}

            <Typography
              variant="h4"
              component="div"
              sx={{
                flexGrow: isMobile ? 0 : 1,
                color: "var(--color-white)",
                fontWeight: 900,
                letterSpacing: "-1px",
                background: "linear-gradient(45deg, var(--color-white) 30%, var(--color-text-secondary) 90%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                cursor: "pointer",
                textShadow: "0 2px 10px var(--overlay-black-10)",
              }}
              onClick={() => navigate("/")}
            >
              Store Name
            </Typography>

            {!isMobile && (
              <Box sx={{ display: "flex", gap: 4 }}>
                {navItems.map((item) => (
                  <Button
                    key={item.name}
                    sx={{
                      color: "var(--color-white)",
                      fontSize: "1rem",
                      fontWeight: 500,
                      textTransform: "none",
                      position: "relative",
                      "&::after": {
                        content: '""',
                        position: "absolute",
                        width: location.pathname === item.path ? "100%" : "0",
                        height: "2px",
                        bottom: "2px",
                        left: "50%",
                        transform: "translateX(-50%)",
                        backgroundColor: "var(--color-white)",
                        transition: "width 0.3s ease-in-out",
                      },
                      "&:hover::after": {
                        width: "100%",
                      },
                      "&:hover": {
                        color: "var(--color-white)",
                        backgroundColor: "transparent",
                        textShadow: "0 0 8px var(--overlay-white-50)",
                      },
                    }}
                    onClick={() => navigate(item.path)}
                  >
                    {item.name}
                  </Button>
                ))}
              </Box>
            )}

            {userSection}
          </Toolbar>
        </Container>
      </AppBar>

      <Box component="nav">
        <Drawer
          variant="temporary"
          anchor="left"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: 240,
              bgcolor: "var(--color-secondary)",
              backdropFilter: "blur(10px)",
            },
          }}
        >
          {drawer}
        </Drawer>
      </Box>
      <Toolbar />
    </Box>
  );
};

export default Navbar;
