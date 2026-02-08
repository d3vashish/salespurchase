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
  Edit as EditIcon,
  PictureAsPdf as PdfIcon
} from '@mui/icons-material';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Invoices = () => {
  const { hasPermission } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [formData, setFormData] = useState({
    status: 'pending',
    dueDate: ''
  });
  const [error, setError] = useState('');
  const [invoiceNumberFilter, setInvoiceNumberFilter] = useState('');

  useEffect(() => {
    if (hasPermission('invoice:read') || hasPermission('invoice:*')) {
      fetchInvoices();
    }
  }, []);

  useEffect(() => {
    if (hasPermission('invoice:read') || hasPermission('invoice:*')) {
      const timeoutId = setTimeout(() => {
        fetchInvoices();
      }, 300);
      return () => clearTimeout(timeoutId);
    }
  }, [invoiceNumberFilter]);

  const fetchInvoices = async () => {
    try {
      const params = {};
      if (invoiceNumberFilter) params.invoiceNumber = invoiceNumberFilter;
      
      const response = await axios.get('/api/invoices', { params });
      setInvoices(response.data.invoices);
    } catch (error) {
      console.error('Error fetching invoices:', error);
    }
  };

  const handleOpen = (invoice) => {
    setEditingInvoice(invoice);
    setFormData({
      status: invoice.status,
      dueDate: new Date(invoice.dueDate).toISOString().split('T')[0]
    });
    setOpen(true);
    setError('');
  };

  const handleClose = () => {
    setOpen(false);
    setEditingInvoice(null);
  };

  const handleSubmit = async () => {
    try {
      setError('');
      await axios.put(`/api/invoices/${editingInvoice.id}`, formData);
      fetchInvoices();
      handleClose();
    } catch (error) {
      setError(error.response?.data?.message || 'Error updating invoice');
    }
  };


  const handleDownloadPDF = async (id) => {
    try {
      const response = await axios.get(`/api/invoices/${id}/pdf`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Error downloading PDF');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid':
        return 'success';
      case 'pending':
        return 'warning';
      case 'overdue':
        return 'error';
      default:
        return 'default';
    }
  };

  if (!hasPermission('invoice:read') && !hasPermission('invoice:*')) {
    return (
      <Layout>
        <Alert severity="error">You don't have permission to view invoices.</Alert>
      </Layout>
    );
  }

  return (
    <Layout>
      <Typography variant="h4" gutterBottom>
        Invoices
      </Typography>

      <Box mb={2} display="flex" gap={2} flexWrap="wrap" alignItems="center">
        <TextField
          label="Search Invoice Number"
          variant="outlined"
          size="small"
          value={invoiceNumberFilter}
          onChange={(e) => setInvoiceNumberFilter(e.target.value)}
          sx={{ minWidth: 250 }}
        />
        <Button
          variant="outlined"
          onClick={() => setInvoiceNumberFilter('')}
        >
          Clear
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Invoice Number</TableCell>
              <TableCell>Transaction</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Due Date</TableCell>
              <TableCell>Created Date</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {invoices.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell>{invoice.invoiceNumber}</TableCell>
                <TableCell>
                  {invoice.sale ? (
                    <Box>
                      <Typography variant="body2">
                        SALE - {invoice.sale.product?.name}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        Qty: {invoice.sale.quantity}
                      </Typography>
                    </Box>
                  ) : invoice.purchase ? (
                    <Box>
                      <Typography variant="body2">
                        PURCHASE - {invoice.purchase.product?.name}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        Qty: {invoice.purchase.quantity}
                      </Typography>
                    </Box>
                  ) : (
                    '-'
                  )}
                </TableCell>
                <TableCell>${parseFloat(invoice.amount).toFixed(2)}</TableCell>
                <TableCell>
                  <Chip
                    label={invoice.status.toUpperCase()}
                    color={getStatusColor(invoice.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell>{new Date(invoice.dueDate).toLocaleDateString()}</TableCell>
                <TableCell>{new Date(invoice.createdAt).toLocaleDateString()}</TableCell>
                <TableCell>
                  <IconButton
                    onClick={() => handleDownloadPDF(invoice.id)}
                    size="small"
                    color="primary"
                    title="Download PDF"
                  >
                    <PdfIcon />
                  </IconButton>
                  {hasPermission('invoice:update') && (
                    <IconButton onClick={() => handleOpen(invoice)} size="small">
                      <EditIcon />
                    </IconButton>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Invoice</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField
            margin="dense"
            label="Status"
            select
            fullWidth
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            sx={{ mb: 2 }}
          >
            <MenuItem value="pending">Pending</MenuItem>
            <MenuItem value="paid">Paid</MenuItem>
            <MenuItem value="overdue">Overdue</MenuItem>
          </TextField>
          <TextField
            margin="dense"
            label="Due Date"
            type="date"
            fullWidth
            value={formData.dueDate}
            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
            InputLabelProps={{
              shrink: true,
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            Update
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
};

export default Invoices;
