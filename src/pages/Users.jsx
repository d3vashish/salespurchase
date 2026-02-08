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
  Chip,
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

const Users = () => {
  const { user: currentUser, hasPermission } = useAuth();
  const [users, setUsers] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    role: 'User',
    permissions: []
  });
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    username: '',
    email: '',
    role: ''
  });

  const availablePermissions = [
    'user:create', 'user:read', 'user:update', 'user:delete',
    'vendor:create', 'vendor:read', 'vendor:update', 'vendor:delete',
    'product:create', 'product:read', 'product:update', 'product:delete',
    'sale:create', 'sale:read', 'sale:update', 'sale:delete',
    'purchase:create', 'purchase:read', 'purchase:update', 'purchase:delete',
    'expense:create', 'expense:read', 'expense:update', 'expense:delete',
    'invoice:create', 'invoice:read', 'invoice:update', 'invoice:delete',
    'ledger:read'
  ];

  useEffect(() => {
    if (hasPermission('user:read')) {
      fetchUsers();
    }
  }, []);

  useEffect(() => {
    if (hasPermission('user:read')) {
      const timeoutId = setTimeout(() => {
        fetchUsers();
      }, 300);
      return () => clearTimeout(timeoutId);
    }
  }, [filters]);

  const fetchUsers = async () => {
    try {
      const params = {};
      if (filters.username) params.username = filters.username;
      if (filters.email) params.email = filters.email;
      if (filters.role) params.role = filters.role;
      
      const response = await axios.get('/api/users', { params });
      setUsers(response.data.users);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleOpen = (user = null) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        username: user.username,
        email: user.email,
        password: '',
        role: user.role,
        permissions: user.permissions || []
      });
    } else {
      setEditingUser(null);
      setFormData({
        username: '',
        email: '',
        password: '',
        role: 'User',
        permissions: []
      });
    }
    setOpen(true);
    setError('');
  };

  const handleClose = () => {
    setOpen(false);
    setEditingUser(null);
    setFormData({
      username: '',
      email: '',
      password: '',
      role: 'User',
      permissions: []
    });
  };

  const handleSubmit = async () => {
    try {
      setError('');
      const data = {
        ...formData,
        permissions: formData.permissions
      };

      if (editingUser) {
        if (!data.password) {
          delete data.password;
        }
        await axios.put(`/api/users/${editingUser.id}`, data);
      } else {
        if (!data.password) {
          setError('Password is required for new users');
          return;
        }
        await axios.post('/api/users', data);
      }

      fetchUsers();
      handleClose();
    } catch (error) {
      setError(error.response?.data?.message || 'Error saving user');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await axios.delete(`/api/users/${id}`);
        fetchUsers();
      } catch (error) {
        console.error('Error deleting user:', error);
        alert(error.response?.data?.message || 'Error deleting user');
      }
    }
  };

  const handlePermissionToggle = (permission) => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permission)
        ? prev.permissions.filter(p => p !== permission)
        : [...prev.permissions, permission]
    }));
  };

  if (!hasPermission('user:read')) {
    return (
      <Layout>
        <Alert severity="error">You don't have permission to view users.</Alert>
      </Layout>
    );
  }

  return (
    <Layout>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Users</Typography>
        {hasPermission('user:create') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpen()}
          >
            Add User
          </Button>
        )}
      </Box>

      <Box mb={2} display="flex" gap={2} flexWrap="wrap" alignItems="center">
        <TextField
          label="Search Username"
          variant="outlined"
          size="small"
          value={filters.username}
          onChange={(e) => setFilters({ ...filters, username: e.target.value })}
          sx={{ minWidth: 200 }}
        />
        <TextField
          label="Search Email"
          variant="outlined"
          size="small"
          value={filters.email}
          onChange={(e) => setFilters({ ...filters, email: e.target.value })}
          sx={{ minWidth: 200 }}
        />
        <TextField
          label="Role"
          select
          variant="outlined"
          size="small"
          value={filters.role}
          onChange={(e) => setFilters({ ...filters, role: e.target.value })}
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">All</MenuItem>
          <MenuItem value="Admin">Admin</MenuItem>
          <MenuItem value="Vendor">Vendor</MenuItem>
          <MenuItem value="User">User</MenuItem>
        </TextField>
        <Button
          variant="outlined"
          onClick={() => setFilters({ username: '', email: '', role: '' })}
        >
          Clear
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Username</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Permissions</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>{user.id}</TableCell>
                <TableCell>{user.username}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Chip label={user.role} color={user.role === 'Admin' ? 'primary' : 'default'} />
                </TableCell>
                <TableCell>
                  <Box display="flex" flexWrap="wrap" gap={0.5}>
                    {user.permissions?.slice(0, 3).map((perm) => (
                      <Chip key={perm} label={perm} size="small" />
                    ))}
                    {user.permissions?.length > 3 && (
                      <Chip label={`+${user.permissions.length - 3}`} size="small" />
                    )}
                  </Box>
                </TableCell>
                <TableCell>
                  {hasPermission('user:update') && (
                    <IconButton onClick={() => handleOpen(user)} size="small">
                      <EditIcon />
                    </IconButton>
                  )}
                  {hasPermission('user:delete') && currentUser.id !== user.id && (
                    <IconButton onClick={() => handleDelete(user.id)} size="small" color="error">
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
        <DialogTitle>{editingUser ? 'Edit User' : 'Add User'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField
            margin="dense"
            label="Username"
            fullWidth
            required
            value={formData.username}
            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Email"
            type="email"
            fullWidth
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Password"
            type="password"
            fullWidth
            required={!editingUser}
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            helperText={editingUser ? 'Leave empty to keep current password' : ''}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Role"
            select
            fullWidth
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            sx={{ mb: 2 }}
          >
            <MenuItem value="User">User</MenuItem>
            <MenuItem value="Vendor">Vendor</MenuItem>
            <MenuItem value="Admin">Admin</MenuItem>
          </TextField>
          <Typography variant="subtitle2" gutterBottom>
            Permissions
          </Typography>
          <Box display="flex" flexWrap="wrap" gap={1} sx={{ maxHeight: 200, overflow: 'auto', p: 1, border: '1px solid #ddd', borderRadius: 1 }}>
            {availablePermissions.map((perm) => (
              <Chip
                key={perm}
                label={perm}
                onClick={() => handlePermissionToggle(perm)}
                color={formData.permissions.includes(perm) ? 'primary' : 'default'}
                variant={formData.permissions.includes(perm) ? 'filled' : 'outlined'}
                size="small"
              />
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingUser ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
};

export default Users;



