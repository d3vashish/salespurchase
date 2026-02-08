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
  MenuItem,
  Alert,
  Chip
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Purchases = () => {
  const { hasPermission } = useAuth();
  const [purchases, setPurchases] = useState([]);
  const [products, setProducts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingPurchase, setEditingPurchase] = useState(null);
  const [formData, setFormData] = useState({
    productId: '',
    quantity: '',
    vendorId: '',
    purchasePrice: ''
  });
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    productId: '',
    vendorId: ''
  });

  useEffect(() => {
    fetchPurchases();
    fetchProducts();
    fetchVendors();
  }, []);

  useEffect(() => {
    fetchPurchases();
  }, [filters]);

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/api/products');
      setProducts(response.data.products);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchVendors = async () => {
    try {
      const response = await axios.get('/api/vendors');
      setVendors(response.data.vendors);
    } catch (error) {
      console.error('Error fetching vendors:', error);
    }
  };

  const fetchPurchases = async () => {
    try {
      const params = {};
      if (filters.productId) params.productId = filters.productId;
      if (filters.vendorId) params.vendorId = filters.vendorId;
      
      const response = await axios.get('/api/purchases', { params });
      setPurchases(response.data.purchases);
    } catch (error) {
      console.error('Error fetching purchases:', error);
    }
  };

  const handleOpen = (purchase = null) => {
    if (purchase) {
      setEditingPurchase(purchase);
      setFormData({
        productId: purchase.productId.toString(),
        quantity: purchase.quantity.toString(),
        vendorId: purchase.vendorId.toString(),
        purchasePrice: purchase.purchasePrice ? parseFloat(purchase.purchasePrice).toString() : ''
      });
    } else {
      setEditingPurchase(null);
      setFormData({
        productId: '',
        quantity: '',
        vendorId: '',
        purchasePrice: ''
      });
    }
    setOpen(true);
    setError('');
  };

  const handleClose = () => {
    setOpen(false);
    setEditingPurchase(null);
  };

  const handleSubmit = async () => {
    try {
      setError('');
      const data = {
        ...formData,
        quantity: parseInt(formData.quantity),
        purchasePrice: formData.purchasePrice || null
      };

      if (editingPurchase) {
        await axios.put(`/api/purchases/${editingPurchase.id}`, data);
      } else {
        await axios.post('/api/purchases', data);
      }
      fetchPurchases();
      fetchProducts(); // Refresh products to update stock
      handleClose();
    } catch (error) {
      setError(error.response?.data?.message || 'Error saving purchase');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this purchase?')) {
      try {
        await axios.delete(`/api/purchases/${id}`);
        fetchPurchases();
        fetchProducts();
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting purchase');
      }
    }
  };

  return (
    <Layout>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Purchases</Typography>
        {hasPermission('purchase:create') && (
          <Button
            variant="contained"
            color="secondary"
            startIcon={<AddIcon />}
            onClick={() => handleOpen()}
          >
            Add Purchase
          </Button>
        )}
      </Box>

      <Box mb={2} display="flex" gap={2} flexWrap="wrap" alignItems="center">
        <TextField
          label="Product"
          select
          variant="outlined"
          size="small"
          value={filters.productId}
          onChange={(e) => setFilters({ ...filters, productId: e.target.value })}
          sx={{ minWidth: 200 }}
        >
          <MenuItem value="">All</MenuItem>
          {products.map((product) => (
            <MenuItem key={product.id} value={product.id}>
              {product.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label="Vendor"
          select
          variant="outlined"
          size="small"
          value={filters.vendorId}
          onChange={(e) => setFilters({ ...filters, vendorId: e.target.value })}
          sx={{ minWidth: 200 }}
        >
          <MenuItem value="">All</MenuItem>
          {vendors.map((vendor) => (
            <MenuItem key={vendor.id} value={vendor.id}>
              {vendor.name}
            </MenuItem>
          ))}
        </TextField>
        <Button
          variant="outlined"
          onClick={() => setFilters({ productId: '', vendorId: '' })}
        >
          Clear
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Product</TableCell>
              <TableCell>Quantity</TableCell>
              <TableCell>Purchase Price (unit/kg)</TableCell>
              <TableCell>Total Amount</TableCell>
              <TableCell>Vendor</TableCell>
              <TableCell>Date & Time</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {purchases.map((purchase) => (
              <TableRow key={purchase.id}>
                <TableCell>{purchase.id}</TableCell>
                <TableCell>{purchase.product?.name}</TableCell>
                <TableCell>{purchase.quantity}</TableCell>
                <TableCell>
                  {purchase.purchasePrice 
                    ? purchase.purchasePrice 
                    : purchase.product?.price 
                      ? `$${parseFloat(purchase.product.price).toFixed(2)}` 
                      : '-'}
                </TableCell>
                <TableCell>${parseFloat(purchase.totalAmount).toFixed(2)}</TableCell>
                <TableCell>{purchase.vendor?.name || '-'}</TableCell>
                <TableCell>
                  {new Date(purchase.date).toLocaleString('en-IN', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: true
                  })}
                </TableCell>
                <TableCell>
                  {hasPermission('purchase:update') && (
                    <IconButton onClick={() => handleOpen(purchase)} size="small">
                      <EditIcon />
                    </IconButton>
                  )}
                  {hasPermission('purchase:delete') && (
                    <IconButton onClick={() => handleDelete(purchase.id)} size="small" color="error">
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
        <DialogTitle>{editingPurchase ? 'Edit Purchase' : 'Add Purchase'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField
            margin="dense"
            label="Product"
            select
            fullWidth
            required
            value={formData.productId}
            onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
            sx={{ mb: 2 }}
          >
            {products.map((product) => (
              <MenuItem key={product.id} value={product.id}>
                {product.name} (Stock: {product.quantityInStock}) - ${parseFloat(product.price).toFixed(2)}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            margin="dense"
            label="Quantity"
            type="number"
            fullWidth
            required
            value={formData.quantity}
            onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Purchase Price (unit/kg)"
            type="text"
            fullWidth
            value={formData.purchasePrice}
            onChange={(e) => setFormData({ ...formData, purchasePrice: e.target.value })}
            helperText="Enter price with unit, e.g., 100 kg or 100 unit. Leave empty to use product's default price"
            placeholder="e.g., 100 kg or 100 unit"
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Vendor"
            select
            fullWidth
            required
            value={formData.vendorId}
            onChange={(e) => setFormData({ ...formData, vendorId: e.target.value })}
          >
            {vendors.map((vendor) => (
              <MenuItem key={vendor.id} value={vendor.id}>
                {vendor.name}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingPurchase ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
};

export default Purchases;
