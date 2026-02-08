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

const Sales = () => {
  const { hasPermission } = useAuth();
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingSale, setEditingSale] = useState(null);
  const [formData, setFormData] = useState({
    productId: '',
    quantity: '',
    sellingPrice: '',
    vendorId: '',
    cgst: '',
    sgst: '',
    igst: '',
    hsnNo: ''
  });
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    productId: '',
    vendorId: ''
  });

  useEffect(() => {
    fetchSales();
    fetchProducts();
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      const response = await axios.get('/api/sales/vendors');
      setVendors(response.data.vendors);
    } catch (error) {
      console.error('Error fetching vendors:', error);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchSales();
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [filters]);

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/api/products');
      setProducts(response.data.products);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchSales = async () => {
    try {
      const params = {};
      if (filters.productId) params.productId = filters.productId;
      if (filters.customerName) params.customerName = filters.customerName;
      
      const response = await axios.get('/api/sales', { params });
      setSales(response.data.sales);
    } catch (error) {
      console.error('Error fetching sales:', error);
    }
  };

  const handleOpen = (sale = null) => {
    if (sale) {
      setEditingSale(sale);
      setFormData({
        productId: sale.productId.toString(),
        quantity: sale.quantity.toString(),
        sellingPrice: sale.sellingPrice || '',
        vendorId: sale.vendorId ? sale.vendorId.toString() : '',
        cgst: sale.cgst ? sale.cgst.toString() : '',
        sgst: sale.sgst ? sale.sgst.toString() : '',
        igst: sale.igst ? sale.igst.toString() : '',
        hsnNo: sale.hsnNo || ''
      });
    } else {
      setEditingSale(null);
      setFormData({
        productId: '',
        quantity: '',
        sellingPrice: '',
        vendorId: '',
        cgst: '',
        sgst: '',
        igst: '',
        hsnNo: ''
      });
    }
    setOpen(true);
    setError('');
  };

  const handleClose = () => {
    setOpen(false);
    setEditingSale(null);
  };

  const handleSubmit = async () => {
    try {
      setError('');
      const data = {
        ...formData,
        quantity: parseInt(formData.quantity)
      };

      if (editingSale) {
        await axios.put(`/api/sales/${editingSale.id}`, data);
      } else {
        await axios.post('/api/sales', data);
      }
      fetchSales();
      fetchProducts(); // Refresh products to update stock
      handleClose();
    } catch (error) {
      setError(error.response?.data?.message || 'Error saving sale');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this sale?')) {
      try {
        await axios.delete(`/api/sales/${id}`);
        fetchSales();
        fetchProducts();
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting sale');
      }
    }
  };

  return (
    <Layout>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Sales</Typography>
        {hasPermission('sale:create') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpen()}
          >
            Add Sale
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
              {vendor.name} {(vendor._count.sales > 0 || vendor._count.purchases > 0) ? '(Active)' : '(Inactive)'}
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
              <TableCell>Total Amount</TableCell>
              <TableCell>Selling Price</TableCell>
              <TableCell>Vendor</TableCell>
              <TableCell>CGST</TableCell>
              <TableCell>SGST</TableCell>
              <TableCell>IGST</TableCell>
              <TableCell>HSN No.</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sales.map((sale) => (
              <TableRow key={sale.id}>
                <TableCell>{sale.id}</TableCell>
                <TableCell>{sale.product?.name}</TableCell>
                <TableCell>{sale.quantity}</TableCell>
                <TableCell>${parseFloat(sale.totalAmount).toFixed(2)}</TableCell>
                <TableCell>{sale.sellingPrice || '-'}</TableCell>
                <TableCell>{sale.vendor?.name || '-'}</TableCell>
                <TableCell>{sale.cgst ? `${sale.cgst}%` : '-'}</TableCell>
                <TableCell>{sale.sgst ? `${sale.sgst}%` : '-'}</TableCell>
                <TableCell>{sale.igst ? `${sale.igst}%` : '-'}</TableCell>
                <TableCell>{sale.hsnNo || '-'}</TableCell>
                <TableCell>{new Date(sale.date).toLocaleDateString()}</TableCell>
                <TableCell>
                  {hasPermission('sale:update') && (
                    <IconButton onClick={() => handleOpen(sale)} size="small">
                      <EditIcon />
                    </IconButton>
                  )}
                  {hasPermission('sale:delete') && (
                    <IconButton onClick={() => handleDelete(sale.id)} size="small" color="error">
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
        <DialogTitle>{editingSale ? 'Edit Sale' : 'Add Sale'}</DialogTitle>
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
            label="Selling Price (e.g., 100 unit or 100 kg)"
            fullWidth
            value={formData.sellingPrice}
            onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Vendor"
            select
            fullWidth
            value={formData.vendorId}
            onChange={(e) => setFormData({ ...formData, vendorId: e.target.value })}
            sx={{ mb: 2 }}
          >
            <MenuItem value="">Select Vendor (Optional)</MenuItem>
            {vendors.map((vendor) => (
              <MenuItem key={vendor.id} value={vendor.id}>
                {vendor.name} {(vendor._count.sales > 0 || vendor._count.purchases > 0) ? '(Active)' : '(Inactive)'}
              </MenuItem>
            ))}
          </TextField>
          <Box display="flex" gap={2} sx={{ mb: 2 }}>
            <TextField
              margin="dense"
              label="CGST (%)"
              type="number"
              fullWidth
              value={formData.cgst}
              onChange={(e) => setFormData({ ...formData, cgst: e.target.value })}
              inputProps={{ min: 0, max: 100, step: 0.01 }}
            />
            <TextField
              margin="dense"
              label="SGST (%)"
              type="number"
              fullWidth
              value={formData.sgst}
              onChange={(e) => setFormData({ ...formData, sgst: e.target.value })}
              inputProps={{ min: 0, max: 100, step: 0.01 }}
            />
            <TextField
              margin="dense"
              label="IGST (%)"
              type="number"
              fullWidth
              value={formData.igst}
              onChange={(e) => setFormData({ ...formData, igst: e.target.value })}
              inputProps={{ min: 0, max: 100, step: 0.01 }}
            />
          </Box>
          <TextField
            margin="dense"
            label="HSN No."
            fullWidth
            value={formData.hsnNo}
            onChange={(e) => setFormData({ ...formData, hsnNo: e.target.value })}
            sx={{ mb: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingSale ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
};

export default Sales;
