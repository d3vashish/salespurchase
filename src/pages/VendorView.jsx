import React, { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Divider,
  Alert,
  CircularProgress,
  Chip
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const VendorView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchVendor();
  }, [id]);

  const fetchVendor = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/vendors/${id}`);
      setVendor(response.data.vendor);
      setError('');
    } catch (error) {
      console.error('Error fetching vendor:', error);
      setError(error.response?.data?.message || 'Error fetching vendor details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Layout>
    );
  }

  if (error || !vendor) {
    return (
      <Layout>
        <Box mb={2}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/vendors')}
            sx={{ mb: 2 }}
          >
            Back to Vendors
          </Button>
        </Box>
        <Alert severity="error">{error || 'Vendor not found'}</Alert>
      </Layout>
    );
  }

  return (
    <Layout>
      <Box mb={3}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/vendors')}
          >
            Back to Vendors
          </Button>
          {hasPermission('vendor:update') && (
            <Button
              variant="contained"
              startIcon={<EditIcon />}
              onClick={() => navigate('/vendors')}
            >
              Edit Vendor
            </Button>
          )}
        </Box>
        <Typography variant="h4" gutterBottom>
          Vendor Details
        </Typography>
      </Box>

      <Paper sx={{ p: 3 }}>
        <Grid container spacing={3}>
          {/* Basic Information */}
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', mb: 2 }}>
              Basic Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Name
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {vendor.name}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Contact Email
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {vendor.contactEmail}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Phone
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {vendor.phone || '-'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              GST No
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {vendor.gstNo || '-'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Admin Vendor
            </Typography>
            <Box sx={{ mb: 2 }}>
              <Chip
                label={vendor.isAdminVendor ? 'Yes' : 'No'}
                color={vendor.isAdminVendor ? 'success' : 'default'}
                size="small"
              />
            </Box>
          </Grid>

          {/* Address Information */}
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', mt: 2, mb: 2 }}>
              Address Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Country
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {vendor.country || '-'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              State
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {vendor.state || '-'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              District
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {vendor.district || '-'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              City
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {vendor.city || '-'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Pin Code
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {vendor.pinCode || '-'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              STD Code
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {vendor.stdCode || '-'}
            </Typography>
          </Grid>

          {/* Address Details */}
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', mt: 2, mb: 2 }}>
              Address Details
            </Typography>
            <Divider sx={{ mb: 2 }} />
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Shipping Address
            </Typography>
            <Typography variant="body1" sx={{ mb: 2, whiteSpace: 'pre-wrap' }}>
              {vendor.shippingAddress || '-'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Billing Address
            </Typography>
            <Typography variant="body1" sx={{ mb: 2, whiteSpace: 'pre-wrap' }}>
              {vendor.billingAddress || '-'}
            </Typography>
          </Grid>

          {/* Additional Information */}
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', mt: 2, mb: 2 }}>
              Additional Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Created By
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {vendor.createdBy?.username || '-'} ({vendor.createdBy?.email || '-'})
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Created At
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {new Date(vendor.createdAt).toLocaleString()}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Updated At
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {new Date(vendor.updatedAt).toLocaleString()}
            </Typography>
          </Grid>

          {vendor._count && (
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', mt: 2, mb: 2 }}>
                Statistics
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Products
                  </Typography>
                  <Typography variant="h5" sx={{ color: 'primary.main' }}>
                    {vendor._count?.products || 0}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Purchases
                  </Typography>
                  <Typography variant="h5" sx={{ color: 'primary.main' }}>
                    {vendor._count?.purchases || 0}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Invoices
                  </Typography>
                  <Typography variant="h5" sx={{ color: 'primary.main' }}>
                    {vendor._count?.invoices || 0}
                  </Typography>
                </Grid>
              </Grid>
            </Grid>
          )}
        </Grid>
      </Paper>
    </Layout>
  );
};

export default VendorView;

