import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent
} from '@mui/material';
import Layout from '../components/Layout';
import axios from 'axios';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AttachMoney as MoneyIcon,
  Inventory as InventoryIcon,
  Business as BusinessIcon
} from '@mui/icons-material';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalSales: 0,
    totalPurchases: 0,
    totalExpenses: 0,
    profit: 0,
    totalProducts: 0,
    lowStockProducts: 0,
    totalVendors: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Get profit/loss
      const profitLossRes = await axios.get('/api/ledger/profit-loss');
      const { totalSales, totalPurchases, totalExpenses, profit } = profitLossRes.data;

      // Get products count
      const productsRes = await axios.get('/api/products');
      const products = productsRes.data.products;
      const lowStockProducts = products.filter(p => p.quantityInStock < 10).length;

      // Get vendors count
      const vendorsRes = await axios.get('/api/vendors');
      const vendors = vendorsRes.data.vendors;

      setStats({
        totalSales,
        totalPurchases,
        totalExpenses,
        profit,
        totalProducts: products.length,
        lowStockProducts,
        totalVendors: vendors.length
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const StatCard = ({ title, value, icon, color }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography color="textSecondary" gutterBottom variant="h6">
              {title}
            </Typography>
            <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color }}>
              {typeof value === 'number' && value < 0 ? '-' : ''}$
              {Math.abs(value).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </Typography>
          </Box>
          <Box sx={{ color, fontSize: 48 }}>{icon}</Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Layout>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Sales"
            value={stats.totalSales}
            icon={<TrendingUpIcon sx={{ fontSize: 48 }} />}
            color="success.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Purchases"
            value={stats.totalPurchases}
            icon={<TrendingDownIcon sx={{ fontSize: 48 }} />}
            color="error.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Expenses"
            value={stats.totalExpenses}
            icon={<MoneyIcon sx={{ fontSize: 48 }} />}
            color="warning.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Net Profit"
            value={stats.profit}
            icon={<MoneyIcon sx={{ fontSize: 48 }} />}
            color={stats.profit >= 0 ? 'success.main' : 'error.main'}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Paper sx={{ p: 3 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="h6" gutterBottom>
                  Products
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                  {stats.totalProducts}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Total Products
                </Typography>
              </Box>
              <BusinessIcon sx={{ fontSize: 48, color: 'primary.main', opacity: 0.3 }} />
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Paper sx={{ p: 3 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="h6" gutterBottom>
                  Vendors
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'info.main' }}>
                  {stats.totalVendors}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Total Vendors
                </Typography>
              </Box>
              <BusinessIcon sx={{ fontSize: 48, color: 'info.main', opacity: 0.3 }} />
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Paper sx={{ p: 3 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="h6" gutterBottom>
                  Low Stock Alert
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'warning.main' }}>
                  {stats.lowStockProducts}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Products with stock &lt; 10
                </Typography>
              </Box>
              <InventoryIcon sx={{ fontSize: 48, color: 'warning.main', opacity: 0.3 }} />
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Layout>
  );
};

export default Dashboard;





