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
  Button,
  Grid,
  Card,
  CardContent,
  Alert,
  MenuItem
} from '@mui/material';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Ledger = () => {
  const { hasPermission } = useAuth();
  const [ledgerEntries, setLedgerEntries] = useState([]);
  const [profitLoss, setProfitLoss] = useState(null);
  const [balance, setBalance] = useState(null);
  const [filters, setFilters] = useState({
    transactionType: '',
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    if (hasPermission('ledger:read') || hasPermission('ledger:*')) {
      fetchLedger();
      fetchProfitLoss();
      fetchBalance();
    }
  }, [filters]);

  const fetchLedger = async () => {
    try {
      const params = {};
      if (filters.transactionType) params.transactionType = filters.transactionType;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const response = await axios.get('/api/ledger', { params });
      setLedgerEntries(response.data.ledgerEntries);
    } catch (error) {
      console.error('Error fetching ledger:', error);
    }
  };

  const fetchProfitLoss = async () => {
    try {
      const params = {};
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const response = await axios.get('/api/ledger/profit-loss', { params });
      setProfitLoss(response.data);
    } catch (error) {
      console.error('Error fetching profit/loss:', error);
    }
  };

  const fetchBalance = async () => {
    try {
      const response = await axios.get('/api/ledger/balance');
      setBalance(response.data.balance);
    } catch (error) {
      console.error('Error fetching balance:', error);
    }
  };

  const getTransactionTypeColor = (type) => {
    switch (type) {
      case 'sale':
        return 'success';
      case 'purchase':
        return 'error';
      case 'expense':
        return 'warning';
      default:
        return 'default';
    }
  };

  if (!hasPermission('ledger:read') && !hasPermission('ledger:*')) {
    return (
      <Layout>
        <Alert severity="error">You don't have permission to view ledger.</Alert>
      </Layout>
    );
  }

  return (
    <Layout>
      <Typography variant="h4" gutterBottom>
        Ledger Book
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Current Balance
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 'bold', color: balance >= 0 ? 'success.main' : 'error.main' }}>
                ${balance !== null ? balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        {profitLoss && (
          <>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Total Sales
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                    ${profitLoss.totalSales.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Total Purchases + Expenses
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'error.main' }}>
                    ${(profitLoss.totalPurchases + profitLoss.totalExpenses).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Net Profit/Loss
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 'bold', color: profitLoss.profit >= 0 ? 'success.main' : 'error.main' }}>
                    ${profitLoss.profit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Margin: {profitLoss.profitMargin}%
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </>
        )}
      </Grid>

      <Box sx={{ mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField
          label="Transaction Type"
          select
          value={filters.transactionType}
          onChange={(e) => setFilters({ ...filters, transactionType: e.target.value })}
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">All</MenuItem>
          <MenuItem value="sale">Sale</MenuItem>
          <MenuItem value="purchase">Purchase</MenuItem>
          <MenuItem value="expense">Expense</MenuItem>
        </TextField>
        <TextField
          label="Start Date"
          type="date"
          value={filters.startDate}
          onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          label="End Date"
          type="date"
          value={filters.endDate}
          onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
          InputLabelProps={{ shrink: true }}
        />
        <Button
          variant="outlined"
          onClick={() => setFilters({ transactionType: '', startDate: '', endDate: '' })}
        >
          Clear Filters
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Balance</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {ledgerEntries.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell>{new Date(entry.date).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Box
                    component="span"
                    sx={{
                      px: 1,
                      py: 0.5,
                      borderRadius: 1,
                      bgcolor: entry.transactionType === 'sale' ? 'success.light' : entry.transactionType === 'purchase' ? 'error.light' : 'warning.light',
                      color: 'white',
                      fontSize: '0.875rem',
                      fontWeight: 'bold'
                    }}
                  >
                    {entry.transactionType.toUpperCase()}
                  </Box>
                </TableCell>
                <TableCell>{entry.description}</TableCell>
                <TableCell
                  sx={{
                    color: entry.transactionType === 'sale' ? 'success.main' : 'error.main',
                    fontWeight: 'bold'
                  }}
                >
                  {entry.transactionType === 'sale' ? '+' : '-'}$
                  {parseFloat(entry.amount).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 'bold',
                    color: parseFloat(entry.balance) >= 0 ? 'success.main' : 'error.main'
                  }}
                >
                  ${parseFloat(entry.balance).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Layout>
  );
};

export default Ledger;
