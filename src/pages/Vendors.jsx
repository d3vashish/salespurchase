import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Switch,
  FormControlLabel,
  Alert
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Vendors = () => {
  const { hasPermission } = useAuth();
  const navigate = useNavigate();
  const [vendors, setVendors] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    contactEmail: '',
    phone: '',
    shippingAddress: '',
    billingAddress: '',
    country: '',
    state: '',
    district: '',
    city: '',
    pinCode: '',
    stdCode: '',
    gstNo: '',
    isAdminVendor: false
  });
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    name: '',
    phone: ''
  });

  useEffect(() => {
    if (hasPermission('vendor:read') || hasPermission('vendor:*')) {
      fetchVendors();
    }
  }, [filters]);

  const fetchVendors = async () => {
    try {
      const params = {};
      if (filters.name) params.name = filters.name;
      if (filters.phone) params.phone = filters.phone;
      
      const response = await axios.get('/api/vendors', { params });
      setVendors(response.data.vendors);
    } catch (error) {
      console.error('Error fetching vendors:', error);
    }
  };

  const handleOpen = (vendor = null) => {
    if (vendor) {
      setEditingVendor(vendor);
      setFormData({
        name: vendor.name,
        contactEmail: vendor.contactEmail,
        phone: vendor.phone || '',
        shippingAddress: vendor.shippingAddress || '',
        billingAddress: vendor.billingAddress || '',
        country: vendor.country || '',
        state: vendor.state || '',
        district: vendor.district || '',
        city: vendor.city || '',
        pinCode: vendor.pinCode || '',
        stdCode: vendor.stdCode || '',
        gstNo: vendor.gstNo || '',
        isAdminVendor: vendor.isAdminVendor
      });
    } else {
      setEditingVendor(null);
      setFormData({
        name: '',
        contactEmail: '',
        phone: '',
        shippingAddress: '',
        billingAddress: '',
        country: '',
        state: '',
        district: '',
        city: '',
        pinCode: '',
        stdCode: '',
        gstNo: '',
        isAdminVendor: false
      });
    }
    setOpen(true);
    setError('');
  };

  const handleClose = () => {
    setOpen(false);
    setEditingVendor(null);
    setFormData({
      name: '',
      contactEmail: '',
      phone: '',
      shippingAddress: '',
      billingAddress: '',
      country: '',
      state: '',
      district: '',
      city: '',
      pinCode: '',
      stdCode: '',
      gstNo: '',
      isAdminVendor: false
    });
  };

  const handleSubmit = async () => {
    try {
      setError('');
      if (editingVendor) {
        await axios.put(`/api/vendors/${editingVendor.id}`, formData);
      } else {
        await axios.post('/api/vendors', formData);
      }
      fetchVendors();
      handleClose();
    } catch (error) {
      setError(error.response?.data?.message || 'Error saving vendor');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this vendor?')) {
      try {
        await axios.delete(`/api/vendors/${id}`);
        fetchVendors();
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting vendor');
      }
    }
  };

  if (!hasPermission('vendor:read') && !hasPermission('vendor:*')) {
    return (
      <Layout>
        <Alert severity="error">You don't have permission to view vendors.</Alert>
      </Layout>
    );
  }

  return (
    <Layout>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Vendors</Typography>
        {hasPermission('vendor:create') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpen()}
          >
            Add Vendor
          </Button>
        )}
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Contact Email</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>GST No</TableCell>
              <TableCell>Admin Vendor</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {vendors.map((vendor) => (
              <TableRow key={vendor.id}>
                <TableCell>{vendor.name}</TableCell>
                <TableCell>{vendor.contactEmail}</TableCell>
                <TableCell>{vendor.phone || '-'}</TableCell>
                <TableCell>{vendor.gstNo || '-'}</TableCell>
                <TableCell>{vendor.isAdminVendor ? 'Yes' : 'No'}</TableCell>
                <TableCell>
                  <IconButton 
                    onClick={() => navigate(`/vendors/${vendor.id}`)} 
                    size="small" 
                    color="primary"
                    title="View"
                  >
                    <VisibilityIcon />
                  </IconButton>
                  {hasPermission('vendor:update') && (
                    <IconButton onClick={() => handleOpen(vendor)} size="small" title="Edit">
                      <EditIcon />
                    </IconButton>
                  )}
                  {hasPermission('vendor:delete') && (
                    <IconButton onClick={() => handleDelete(vendor.id)} size="small" color="error" title="Delete">
                      <DeleteIcon />
                    </IconButton>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editingVendor ? 'Edit Vendor' : 'Add Vendor'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField
            margin="dense"
            label="Name"
            fullWidth
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Contact Email"
            type="email"
            fullWidth
            required
            value={formData.contactEmail}
            onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Phone"
            fullWidth
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Shipping Address"
            fullWidth
            multiline
            rows={3}
            value={formData.shippingAddress}
            onChange={(e) => setFormData({ ...formData, shippingAddress: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Billing Address"
            fullWidth
            multiline
            rows={3}
            value={formData.billingAddress}
            onChange={(e) => setFormData({ ...formData, billingAddress: e.target.value })}
            sx={{ mb: 2 }}
          />
          <Box display="flex" gap={2} sx={{ mb: 2 }}>
            <TextField
              margin="dense"
              label="Country"
              fullWidth
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
            />
            <TextField
              margin="dense"
              label="State"
              fullWidth
              value={formData.state}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
            />
          </Box>
          <Box display="flex" gap={2} sx={{ mb: 2 }}>
            <TextField
              margin="dense"
              label="District"
              fullWidth
              value={formData.district}
              onChange={(e) => setFormData({ ...formData, district: e.target.value })}
            />
            <TextField
              margin="dense"
              label="City"
              fullWidth
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            />
          </Box>
          <Box display="flex" gap={2} sx={{ mb: 2 }}>
            <TextField
              margin="dense"
              label="Pin Code"
              fullWidth
              value={formData.pinCode}
              onChange={(e) => setFormData({ ...formData, pinCode: e.target.value })}
            />
            <TextField
              margin="dense"
              label="STD Code"
              fullWidth
              value={formData.stdCode}
              onChange={(e) => setFormData({ ...formData, stdCode: e.target.value })}
            />
          </Box>
          <TextField
            margin="dense"
            label="GST No"
            fullWidth
            value={formData.gstNo}
            onChange={(e) => setFormData({ ...formData, gstNo: e.target.value })}
            sx={{ mb: 2 }}
          />
          <FormControlLabel
            control={
              <Switch
                checked={formData.isAdminVendor}
                onChange={(e) => setFormData({ ...formData, isAdminVendor: e.target.checked })}
                disabled={!hasPermission('vendor:update') || !hasPermission('user:update')}
              />
            }
            label="Admin Vendor"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingVendor ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
};

export default Vendors;


