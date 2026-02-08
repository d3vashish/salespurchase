import React, { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  TextField,
  MenuItem,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Alert
} from '@mui/material';
import {
  Edit as EditIcon
} from '@mui/icons-material';
import Layout from '../components/Layout';
import axios from 'axios';

const GeneralStock = () => {
  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    category: ''
  });
  const [open, setOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    damageQuantity: '',
    sampleQuantity: '',
    highLossQuantity: ''
  });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchProducts();
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [filters]);

  const fetchProducts = async () => {
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.category) params.category = filters.category;
      
      const response = await axios.get('/api/products', { params });
      setProducts(response.data.products);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  // Get unique categories for filter
  const categories = [...new Set(products.map(p => p.category).filter(Boolean))];

  const getStockStatus = (quantity) => {
    if (quantity === 0) return { color: 'error', label: 'Out of Stock' };
    if (quantity < 10) return { color: 'warning', label: 'Low Stock' };
    return { color: 'success', label: 'In Stock' };
  };

  const handleOpen = (product) => {
    setEditingProduct(product);
    setFormData({
      damageQuantity: product.damageQuantity || 0,
      sampleQuantity: product.sampleQuantity || 0,
      highLossQuantity: product.highLossQuantity || 0
    });
    setOpen(true);
    setError('');
  };

  const handleClose = () => {
    setOpen(false);
    setEditingProduct(null);
    setError('');
  };

  const handleSubmit = async () => {
    try {
      setError('');
      await axios.put(`/api/products/${editingProduct.id}`, {
        damageQuantity: parseInt(formData.damageQuantity) || 0,
        sampleQuantity: parseInt(formData.sampleQuantity) || 0,
        highLossQuantity: parseInt(formData.highLossQuantity) || 0
      });
      fetchProducts();
      handleClose();
    } catch (error) {
      setError(error.response?.data?.message || 'Error updating stock quantities');
    }
  };

  return (
    <Layout>
      <Box>
        <Typography variant="h4" gutterBottom>
          General Stock
        </Typography>

        <Box mb={2} display="flex" gap={2} flexWrap="wrap" alignItems="center">
          <TextField
            label="Search Products"
            variant="outlined"
            size="small"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            sx={{ minWidth: 200 }}
            placeholder="e.g., Apple, Banana..."
          />
          <TextField
            label="Category"
            select
            variant="outlined"
            size="small"
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            sx={{ minWidth: 150 }}
          >
            <MenuItem value="">All Categories</MenuItem>
            {categories.map((category) => (
              <MenuItem key={category} value={category}>
                {category}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Stock Status"
            select
            variant="outlined"
            size="small"
            value={filters.stockStatus || ''}
            onChange={(e) => setFilters({ ...filters, stockStatus: e.target.value })}
            sx={{ minWidth: 150 }}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="in_stock">In Stock</MenuItem>
            <MenuItem value="low_stock">Low Stock</MenuItem>
            <MenuItem value="out_of_stock">Out of Stock</MenuItem>
          </TextField>
        </Box>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Product Name</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Available Quantity</TableCell>
                <TableCell>Damage Qty</TableCell>
                <TableCell>Sample Qty</TableCell>
                <TableCell>High Loss Qty</TableCell>
                <TableCell>Stock Status</TableCell>
                <TableCell>Price per Unit</TableCell>
                <TableCell>Total Value</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {products
                .filter(product => {
                  if (!filters.stockStatus) return true;
                  const qty = product.quantityInStock || 0;
                  if (filters.stockStatus === 'in_stock') return qty >= 10;
                  if (filters.stockStatus === 'low_stock') return qty > 0 && qty < 10;
                  if (filters.stockStatus === 'out_of_stock') return qty === 0;
                  return true;
                })
                .map((product) => {
                  const stockStatus = getStockStatus(product.quantityInStock || 0);
                  const totalValue = (product.quantityInStock || 0) * parseFloat(product.price || 0);
                  
                  return (
                    <TableRow key={product.id}>
                      <TableCell>
                        <Typography variant="body1" fontWeight="medium">
                          {product.name}
                        </Typography>
                        {product.description && (
                          <Typography variant="caption" color="text.secondary">
                            {product.description}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>{product.category || '-'}</TableCell>
                      <TableCell>
                        <Typography variant="body1" fontWeight="bold">
                          {product.quantityInStock || 0}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={product.damageQuantity || 0}
                          color="error"
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={product.sampleQuantity || 0}
                          color="info"
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={product.highLossQuantity || 0}
                          color="warning"
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={stockStatus.label}
                          color={stockStatus.color}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>${parseFloat(product.price || 0).toFixed(2)}</TableCell>
                      <TableCell>
                        <Typography variant="body1" fontWeight="medium">
                          ${totalValue.toFixed(2)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <IconButton onClick={() => handleOpen(product)} size="small" color="primary">
                          <EditIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })}
            </TableBody>
          </Table>
        </TableContainer>

        {products.length === 0 && (
          <Paper sx={{ p: 3, mt: 2, textAlign: 'center' }}>
            <Typography variant="body1" color="text.secondary">
              No products found in stock.
            </Typography>
          </Paper>
        )}

        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
          <DialogTitle>
            Update Stock Quantities - {editingProduct?.name}
          </DialogTitle>
          <DialogContent>
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            <TextField
              margin="dense"
              label="Damage Quantity"
              type="number"
              fullWidth
              value={formData.damageQuantity}
              onChange={(e) => setFormData({ ...formData, damageQuantity: e.target.value })}
              inputProps={{ min: 0 }}
              sx={{ mb: 2 }}
              helperText="Quantity of damaged items"
            />
            <TextField
              margin="dense"
              label="Sample Quantity"
              type="number"
              fullWidth
              value={formData.sampleQuantity}
              onChange={(e) => setFormData({ ...formData, sampleQuantity: e.target.value })}
              inputProps={{ min: 0 }}
              sx={{ mb: 2 }}
              helperText="Quantity used as samples"
            />
            <TextField
              margin="dense"
              label="High Loss Quantity"
              type="number"
              fullWidth
              value={formData.highLossQuantity}
              onChange={(e) => setFormData({ ...formData, highLossQuantity: e.target.value })}
              inputProps={{ min: 0 }}
              helperText="Quantity with high loss"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button onClick={handleSubmit} variant="contained">
              Update
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Layout>
  );
};

export default GeneralStock;

