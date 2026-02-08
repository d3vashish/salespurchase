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
  Delete as DeleteIcon
} from '@mui/icons-material';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Vendors = () => {
  const { hasPermission } = useAuth();
  const [vendors, setVendors] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    contactEmail: '',
    phone: '',
    address: '',
    isAdminVendor: false
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (hasPermission('vendor:read') || hasPermission('vendor:*')) {
      fetchVendors();
    }
  }, []);

  const fetchVendors = async () => {
    try {
      const response = await axios.get('/api/vendors');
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
        address: vendor.address || '',
        isAdminVendor: vendor.isAdminVendor
      });
    } else {
      setEditingVendor(null);
      setFormData({
        name: '',
        contactEmail: '',
        phone: '',
        address: '',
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
      address: '',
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
              <TableCell>ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Contact Email</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>Address</TableCell>
              <TableCell>Admin Vendor</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {vendors.map((vendor) => (
              <TableRow key={vendor.id}>
                <TableCell>{vendor.id}</TableCell>
                <TableCell>{vendor.name}</TableCell>
                <TableCell>{vendor.contactEmail}</TableCell>
                <TableCell>{vendor.phone || '-'}</TableCell>
                <TableCell>{vendor.address || '-'}</TableCell>
                <TableCell>{vendor.isAdminVendor ? 'Yes' : 'No'}</TableCell>
                <TableCell>
                  {hasPermission('vendor:update') && (
                    <IconButton onClick={() => handleOpen(vendor)} size="small">
                      <EditIcon />
                    </IconButton>
                  )}
                  {hasPermission('vendor:delete') && (
                    <IconButton onClick={() => handleDelete(vendor.id)} size="small" color="error">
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
            label="Address"
            fullWidth
            multiline
            rows={3}
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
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


