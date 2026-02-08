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
  Chip,
  Tabs,
  Tab
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const SalesPurchases = () => {
  const { hasPermission } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [transactionType, setTransactionType] = useState('all');
  const [formData, setFormData] = useState({
    type: 'sale',
    productId: '',
    quantity: '',
    vendorId: '',
    customerName: ''
  });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTransactions();
    fetchProducts();
    fetchVendors();
  }, []);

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

  const fetchTransactions = async () => {
    try {
      const response = await axios.get('/api/sales-purchases');
      setTransactions(response.data.salesPurchases);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const handleOpen = (transaction = null, type = 'sale') => {
    setTransactionType(type);
    if (transaction) {
      setEditingTransaction(transaction);
      setFormData({
        type: transaction.type,
        productId: transaction.productId.toString(),
        quantity: transaction.quantity.toString(),
        vendorId: transaction.vendorId ? transaction.vendorId.toString() : '',
        customerName: transaction.customerName || ''
      });
    } else {
      setEditingTransaction(null);
      setFormData({
        type,
        productId: '',
        quantity: '',
        vendorId: '',
        customerName: ''
      });
    }
    setOpen(true);
    setError('');
  };

  const handleClose = () => {
    setOpen(false);
    setEditingTransaction(null);
  };

  const handleSubmit = async () => {
    try {
      setError('');
      const data = {
        ...formData,
        quantity: parseInt(formData.quantity)
      };

      if (editingTransaction) {
        await axios.put(`/api/sales-purchases/${editingTransaction.id}`, data);
      } else {
        await axios.post('/api/sales-purchases', data);
      }
      fetchTransactions();
      fetchProducts(); // Refresh products to update stock
      handleClose();
    } catch (error) {
      setError(error.response?.data?.message || 'Error saving transaction');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      try {
        await axios.delete(`/api/sales-purchases/${id}`);
        fetchTransactions();
        fetchProducts();
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting transaction');
      }
    }
  };

  const filteredTransactions = transactions.filter(t => {
    if (transactionType === 'all') return true;
    return t.type === transactionType;
  });

  const canCreateSale = hasPermission('sale:create') || hasPermission('sale:*');
  const canCreatePurchase = hasPermission('purchase:create') || hasPermission('purchase:*');

  return (
    <Layout>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Sales & Purchases</Typography>
        <Box>
          {canCreateSale && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpen(null, 'sale')}
              sx={{ mr: 1 }}
            >
              Add Sale
            </Button>
          )}
          {canCreatePurchase && (
            <Button
              variant="contained"
              color="secondary"
              startIcon={<AddIcon />}
              onClick={() => handleOpen(null, 'purchase')}
            >
              Add Purchase
            </Button>
          )}
        </Box>
      </Box>

      <Box mb={2}>
        <Tabs value={transactionType} onChange={(e, v) => setTransactionType(v)}>
          <Tab value="all" label="All" />
          <Tab value="sale" label="Sales" />
          <Tab value="purchase" label="Purchases" />
        </Tabs>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Product</TableCell>
              <TableCell>Quantity</TableCell>
              <TableCell>Total Amount</TableCell>
              <TableCell>Customer/Vendor</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredTransactions.map((transaction) => (
              <TableRow key={transaction.id}>
                <TableCell>{transaction.id}</TableCell>
                <TableCell>
                  <Chip
                    label={transaction.type.toUpperCase()}
                    color={transaction.type === 'sale' ? 'success' : 'primary'}
                    size="small"
                  />
                </TableCell>
                <TableCell>{transaction.product?.name}</TableCell>
                <TableCell>{transaction.quantity}</TableCell>
                <TableCell>${parseFloat(transaction.totalAmount || 0).toFixed(2)}</TableCell>
                <TableCell>
                  {transaction.type === 'sale'
                    ? transaction.customerName || '-'
                    : transaction.vendor?.name || '-'}
                </TableCell>
                <TableCell>{new Date(transaction.date).toLocaleDateString()}</TableCell>
                <TableCell>
                  {(hasPermission(`${transaction.type}:update`) || hasPermission(`${transaction.type}:*`)) && (
                    <IconButton onClick={() => handleOpen(transaction, transaction.type)} size="small">
                      <EditIcon />
                    </IconButton>
                  )}
                  {(hasPermission(`${transaction.type}:delete`) || hasPermission(`${transaction.type}:*`)) && (
                    <IconButton onClick={() => handleDelete(transaction.id)} size="small" color="error">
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
        <DialogTitle>
          {editingTransaction ? 'Edit Transaction' : `Add ${transactionType === 'sale' ? 'Sale' : 'Purchase'}`}
        </DialogTitle>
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
                {product.name} (Stock: {product.quantityInStock}) - ${parseFloat(product.price || 0).toFixed(2)}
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
          {transactionType === 'purchase' && (
            <TextField
              margin="dense"
              label="Vendor"
              select
              fullWidth
              required
              value={formData.vendorId}
              onChange={(e) => setFormData({ ...formData, vendorId: e.target.value })}
              sx={{ mb: 2 }}
            >
              {vendors.map((vendor) => (
                <MenuItem key={vendor.id} value={vendor.id}>
                  {vendor.name}
                </MenuItem>
              ))}
            </TextField>
          )}
          {transactionType === 'sale' && (
            <TextField
              margin="dense"
              label="Customer Name (Optional)"
              fullWidth
              value={formData.customerName}
              onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
              sx={{ mb: 2 }}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingTransaction ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
};

export default SalesPurchases;
