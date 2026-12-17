import { useState, useEffect, useCallback } from "react";
import {
  Container,
  Typography,
  Grid,
  Box,
  Card,
  CardContent,
  Button,
  TextField,
  Avatar,
  Stack,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Cancel";
import LogoutIcon from "@mui/icons-material/Logout";
import { getTheme } from "../../Theme/Theme";
import { useThemeContext } from "../../Context/ThemeContext";
import { useAuth } from "../../Context/AuthContext";
import { userService } from "../../services/userService";

export default function Profile() {
  const { isDarkMode } = useThemeContext();
  const { userData, logout } = useAuth();
  const userId = userData?._id;
  const theme = getTheme(isDarkMode);

  const [profileData, setProfileData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });
  const [passwordData, setPasswordData] = useState({ currentPassword: "", password: "" });
  const [addresses, setAddresses] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [newAddress, setNewAddress] = useState({ fullName: "", address: "", city: "", postalCode: "", phone: "", isDefault: false });

  const fetchUserProfile = useCallback(async () => {
    try {
      setLoading(true);
      const response = await userService.getUserById(userData._id);
      setProfileData(response.user);
      setFormData({
        name: response.user.name,
        email: response.user.email,
      });
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch profile");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [userData?._id]);

  // Fetch user profile
  useEffect(() => {
    if (userId) {
      fetchUserProfile();
      userService.getAddresses(userId).then(res => setAddresses(res.addresses || [])).catch(() => {});
      userService.getWishlist(userId).then(res => setWishlist(res.wishlist || [])).catch(() => {});
    } else {
      setLoading(false);
      setError("Please login to view your profile");
    }
  }, [userId, fetchUserProfile]);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await userService.addAddress(userId, newAddress);
      setAddresses(res.addresses);
      setNewAddress({ fullName: "", address: "", city: "", postalCode: "", phone: "", isDefault: false });
      setSuccess("Address added successfully");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add address");
    }
  };

  const handleDeleteAddress = async (addrId) => {
    try {
      const res = await userService.deleteAddress(userId, addrId);
      setAddresses(res.addresses);
    } catch (err) {
      setError("Failed to delete address");
    }
  };

  const handleRemoveWishlist = async (prodId) => {
    try {
      const res = await userService.removeFromWishlist(userId, prodId);
      setWishlist(res.wishlist);
    } catch (err) {
      setError("Failed to remove item from wishlist");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveProfile = async () => {
    try {
      setLoading(true);
      const response = await userService.updateUser(userData._id, { name: formData.name, email: formData.email });
      setProfileData(response.user);
      setIsEditing(false);
      setSuccess("Profile updated successfully!");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!passwordData.currentPassword || !passwordData.password) {
      setError("Enter your current password and a new password.");
      return;
    }
    try {
      setLoading(true);
      await userService.updatePassword(userData._id, passwordData);
      setPasswordData({ currentPassword: "", password: "" });
      setSuccess("Password updated successfully.");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update password");
    } finally {
      setLoading(false);
      setOpenDialog(false);
    }
  };

  const handleLogout = () => {
    setOpenDialog(true);
  };

  const confirmLogout = () => {
    setOpenDialog(false);
    logout();
  };

  if (loading) {
    return (
      <Box
        sx={{
          bgcolor: theme.colors.background.default,
          py: 8,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CircularProgress sx={{ color: theme.colors.primary.main }} />
      </Box>
    );
  }

  if (error && !profileData) {
    return (
      <Box
        sx={{
          bgcolor: theme.colors.background.default,
          py: 8,
          minHeight: "100vh",
        }}
      >
        <Container maxWidth="md">
          <Alert severity="error">{error}</Alert>
        </Container>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        bgcolor: theme.colors.background.default,
        py: 8,
        minHeight: "100vh",
      }}
    >
      <Container maxWidth="md">
        <Grid container spacing={4}>
          {/* Header Section */}
          <Grid item xs={12}>
            <Typography
              variant="h3"
              sx={{
                color: theme.colors.text.primary,
                mb: 2,
                fontWeight: "bold",
              }}
            >
              My Profile
            </Typography>
            <Typography
              variant="body1"
              sx={{ color: theme.colors.text.secondary }}
            >
              Manage your account information and preferences
            </Typography>
          </Grid>

          {/* Alerts */}
          {error && (
            <Grid item xs={12}>
              <Alert severity="error" onClose={() => setError(null)}>
                {error}
              </Alert>
            </Grid>
          )}
          {success && (
            <Grid item xs={12}>
              <Alert severity="success" onClose={() => setSuccess(null)}>
                {success}
              </Alert>
            </Grid>
          )}

          {/* Profile Card */}
          <Grid item xs={12}>
            <Card
              elevation={3}
              sx={{
                bgcolor: theme.colors.background.paper,
                borderRadius: 2,
              }}
            >
              <CardContent>
                <Stack spacing={3}>
                  {/* Avatar Section */}
                  <Box
                    sx={{ display: "flex", justifyContent: "center", mb: 2 }}
                  >
                    <Avatar
                      sx={{
                        width: 120,
                        height: 120,
                        bgcolor: theme.colors.primary.main,
                        fontSize: "3rem",
                      }}
                    >
                      {profileData?.name?.charAt(0).toUpperCase()}
                    </Avatar>
                  </Box>

                  {/* User Info Display */}
                  {!isEditing ? (
                    <>
                      <Box>
                        <Typography
                          variant="subtitle2"
                          sx={{ color: theme.colors.text.secondary, mb: 1 }}
                        >
                          Full Name
                        </Typography>
                        <Typography
                          variant="h6"
                          sx={{ color: theme.colors.text.primary }}
                        >
                          {profileData?.name}
                        </Typography>
                      </Box>

                      <Box>
                        <Typography
                          variant="subtitle2"
                          sx={{ color: theme.colors.text.secondary, mb: 1 }}
                        >
                          Email Address
                        </Typography>
                        <Typography
                          variant="h6"
                          sx={{ color: theme.colors.text.primary }}
                        >
                          {profileData?.email}
                        </Typography>
                      </Box>

                      <Box>
                        <Typography
                          variant="subtitle2"
                          sx={{ color: theme.colors.text.secondary, mb: 1 }}
                        >
                          Account Role
                        </Typography>
                        <Typography
                          variant="h6"
                          sx={{
                            color: theme.colors.primary.main,
                            textTransform: "capitalize",
                          }}
                        >
                          {profileData?.role || "User"}
                        </Typography>
                      </Box>

                      <Box>
                        <Typography
                          variant="subtitle2"
                          sx={{ color: theme.colors.text.secondary, mb: 1 }}
                        >
                          Member Since
                        </Typography>
                        <Typography
                          variant="h6"
                          sx={{ color: theme.colors.text.primary }}
                        >
                          {new Date(
                            profileData?.createdAt,
                          ).toLocaleDateString()}
                        </Typography>
                      </Box>
                    </>
                  ) : (
                    /* Edit Form */
                    <>
                      <TextField
                        label="Full Name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        fullWidth
                        variant="outlined"
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            color: theme.colors.text.primary,
                          },
                          "& .MuiOutlinedInput-notchedOutline": {
                            borderColor: theme.colors.text.secondary,
                          },
                          "& .MuiInputBase-input::placeholder": {
                            color: theme.colors.text.secondary,
                            opacity: 0.7,
                          },
                        }}
                      />

                      <TextField
                        label="Email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        fullWidth
                        variant="outlined"
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            color: theme.colors.text.primary,
                          },
                          "& .MuiOutlinedInput-notchedOutline": {
                            borderColor: theme.colors.text.secondary,
                          },
                          "& .MuiInputBase-input::placeholder": {
                            color: theme.colors.text.secondary,
                            opacity: 0.7,
                          },
                        }}
                      />

                      <TextField label="Current Password" type="password" value={passwordData.currentPassword} onChange={(event) => setPasswordData((current) => ({ ...current, currentPassword: event.target.value }))} fullWidth />
                      <TextField label="New Password" type="password" value={passwordData.password} onChange={(event) => setPasswordData((current) => ({ ...current, password: event.target.value }))} helperText="At least 6 characters with uppercase, lowercase, and a number" fullWidth />
                    </>
                  )}

                  {/* Action Buttons */}
                  <Box sx={{ display: "flex", gap: 2, mt: 4 }}>
                    {!isEditing ? (
                      <Button
                        variant="contained"
                        startIcon={<EditIcon />}
                        onClick={() => setIsEditing(true)}
                        sx={{
                          bgcolor: theme.colors.primary.main,
                          color: "var(--color-accent-contrast)",
                          "&:hover": {
                            bgcolor: theme.colors.primary.dark,
                          },
                        }}
                      >
                        Edit Profile
                      </Button>
                    ) : (
                      <>
                        <Button
                          variant="contained"
                          startIcon={<SaveIcon />}
                          onClick={handleSaveProfile}
                          disabled={loading}
                          sx={{
                            bgcolor: theme.colors.primary.main,
                            color: "var(--color-accent-contrast)",
                            "&:hover": {
                              bgcolor: theme.colors.primary.dark,
                            },
                          }}
                        >
                          Save Changes
                        </Button>
                        <Button variant="outlined" onClick={handleChangePassword} disabled={loading || !passwordData.currentPassword || !passwordData.password}>
                          Change Password
                        </Button>
                        <Button
                          variant="outlined"
                          startIcon={<CancelIcon />}
                          onClick={() => {
                            setIsEditing(false);
                            setFormData({
                              name: profileData.name,
                              email: profileData.email,
                            });
                            setPasswordData({ currentPassword: "", password: "" });
                          }}
                          sx={{
                            color: theme.colors.primary.main,
                            borderColor: theme.colors.primary.main,
                            "&:hover": {
                              borderColor: theme.colors.primary.dark,
                              bgcolor: "transparent",
                            },
                          }}
                        >
                          Cancel
                        </Button>
                      </>
                    )}

                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<LogoutIcon />}
                      onClick={handleLogout}
                      sx={{
                        marginLeft: "auto",
                      }}
                    >
                      Logout
                    </Button>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Saved Addresses Card */}
          <Grid item xs={12} md={6}>
            <Card elevation={3} sx={{ bgcolor: theme.colors.background.paper, borderRadius: 2, p: 3, height: "100%" }}>
              <Typography variant="h6" sx={{ mb: 2, color: theme.colors.text.primary, fontWeight: 'bold' }}>Saved Addresses</Typography>
              <Stack spacing={2} sx={{ mb: 3 }}>
                {addresses.map((addr) => (
                  <Box key={addr._id} sx={{ p: 2, border: `1px solid ${theme.colors.shadow}`, borderRadius: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography variant="subtitle1" fontWeight="bold">{addr.fullName} {addr.isDefault && "(Default)"}</Typography>
                      <Typography variant="body2" color="text.secondary">{addr.address}, {addr.city} {addr.postalCode}</Typography>
                      <Typography variant="body2" color="text.secondary">Phone: {addr.phone}</Typography>
                    </Box>
                    <Button color="error" size="small" onClick={() => handleDeleteAddress(addr._id)}>Delete</Button>
                  </Box>
                ))}
                {addresses.length === 0 && <Typography color="text.secondary">No saved addresses yet.</Typography>}
              </Stack>

              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>Add New Address</Typography>
              <Box component="form" onSubmit={handleAddAddress} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField size="small" label="Full Name" value={newAddress.fullName} onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })} required />
                <TextField size="small" label="Street Address" value={newAddress.address} onChange={(e) => setNewAddress({ ...newAddress, address: e.target.value })} required />
                <Grid container spacing={1}>
                  <Grid item xs={6}><TextField size="small" fullWidth label="City" value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} required /></Grid>
                  <Grid item xs={6}><TextField size="small" fullWidth label="Postal Code" value={newAddress.postalCode} onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })} required /></Grid>
                </Grid>
                <TextField size="small" label="Phone" value={newAddress.phone} onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} required />
                <Button type="submit" variant="contained">Add Address</Button>
              </Box>
            </Card>
          </Grid>

          {/* Wishlist Card */}
          <Grid item xs={12} md={6}>
            <Card elevation={3} sx={{ bgcolor: theme.colors.background.paper, borderRadius: 2, p: 3, height: "100%" }}>
              <Typography variant="h6" sx={{ mb: 2, color: theme.colors.text.primary, fontWeight: 'bold' }}>My Wishlist</Typography>
              <Stack spacing={2}>
                {wishlist.map((prod) => (
                  <Box key={prod._id} sx={{ p: 2, border: `1px solid ${theme.colors.shadow}`, borderRadius: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Box component="img" src={prod.image} alt={prod.title} sx={{ width: 50, height: 50, objectFit: 'cover', borderRadius: 1 }} />
                      <Box>
                        <Typography variant="subtitle1" fontWeight="bold">{prod.title}</Typography>
                        <Typography variant="body2" color="primary">${prod.price}</Typography>
                      </Box>
                    </Box>
                    <Button color="error" size="small" onClick={() => handleRemoveWishlist(prod._id)}>Remove</Button>
                  </Box>
                ))}
                {wishlist.length === 0 && <Typography color="text.secondary">Your wishlist is empty.</Typography>}
              </Stack>
            </Card>
          </Grid>
        </Grid>
      </Container>

      {/* Logout Confirmation Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        sx={{ backgroundColor: theme.colors.background.paper }}
      >
        <DialogTitle sx={{ color: theme.colors.text.primary }}>
          Confirm Logout
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ color: theme.colors.text.secondary }}>
            Are you sure you want to logout?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={confirmLogout} variant="contained" color="error">
            Logout
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
