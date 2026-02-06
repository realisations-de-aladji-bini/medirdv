import { useState, useEffect } from 'react';
import { Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Typography, IconButton, Menu, MenuItem, Avatar, Divider } from '@mui/material';
import { Dashboard, CalendarMonth, People, Person, Logout, MoreVert, Menu as MenuIcon } from '@mui/icons-material';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { rdvService } from '../services/rdvService';
import type { MedecinInfo } from '../types';

const drawerWidth = 260;

export const MedecinLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [medecinInfo, setMedecinInfo] = useState<MedecinInfo | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    { text: 'Tableau de bord', icon: <Dashboard />, path: '/medecin/dashboard' },
    { text: 'Rendez-vous', icon: <CalendarMonth />, path: '/medecin/rendez-vous' },
    { text: 'Patients', icon: <People />, path: '/medecin/patients' },
  ];

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  useEffect(() => {
    const loadMedecinInfo = async () => {
      if (user?.medecin_id) {
        try {
          const medecins = await rdvService.getAllMedecins();
          const currentMedecin = medecins.find((m: MedecinInfo) => m.id === user.medecin_id);
          if (currentMedecin) {
            setMedecinInfo(currentMedecin);
          }
        } catch (error) {
          console.error('Erreur chargement info médecin:', error);
        }
      }
    };
    loadMedecinInfo();
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = medecinInfo ? `${medecinInfo.prenom?.[0] || ''}${medecinInfo.nom?.[0] || ''}`.toUpperCase() : 'M';

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Drawer
        variant="persistent"
        open={sidebarOpen}
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            background: '#1976d2',
            color: 'white',
          },
        }}
      >
        <Box sx={{ p: 3, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="h5" fontWeight={700} mb={0.5}>
              MEDIRDV
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.9 }}>
              Espace Médecin
            </Typography>
          </Box>
          <IconButton
            onClick={() => setSidebarOpen(false)}
            sx={{ color: 'white', mt: -0.5 }}
          >
            <MenuIcon fontSize="large" />
          </IconButton>
        </Box>

        <Divider sx={{ borderColor: 'rgba(255,255,255,0.2)', mx: 2 }} />

        <List sx={{ px: 2, py: 2 }}>
          {menuItems.map((item) => (
            <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
              <ListItemButton
                onClick={() => navigate(item.path)}
                selected={location.pathname === item.path}
                sx={{
                  borderRadius: 2,
                  '&.Mui-selected': {
                    background: 'rgba(255,255,255,0.2)',
                    '&:hover': {
                      background: 'rgba(255,255,255,0.25)',
                    },
                  },
                  '&:hover': {
                    background: 'rgba(255,255,255,0.1)',
                  },
                }}
              >
                <ListItemIcon sx={{ color: 'white', minWidth: 40 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        <Box sx={{ mt: 'auto', p: 2 }}>
          <Box
            sx={{
              background: 'rgba(255,255,255,0.1)',
              borderRadius: 2,
              p: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
            }}
          >
            <Avatar
              sx={{
                width: 40,
                height: 40,
                background: 'rgba(255,255,255,0.3)',
                fontSize: '1rem',
              }}
            >
              {initials}
            </Avatar>
            <Box flex={1} sx={{ minWidth: 0 }}>
              <Typography variant="body2" fontWeight={600} noWrap>
                Dr {medecinInfo?.prenom} {medecinInfo?.nom}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.8 }} noWrap>
                {medecinInfo?.specialite || user?.email}
              </Typography>
            </Box>
            <IconButton
              size="small"
              onClick={handleMenuOpen}
              sx={{ color: 'white' }}
            >
              <MoreVert />
            </IconButton>
          </Box>
        </Box>
      </Drawer>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
          minHeight: '100vh',
          transition: 'margin 225ms cubic-bezier(0, 0, 0.2, 1) 0ms',
          marginLeft: sidebarOpen ? 0 : `-${drawerWidth}px`,
        }}
      >
        {!sidebarOpen && (
          <Box sx={{ p: 2 }}>
            <IconButton
              onClick={() => setSidebarOpen(true)}
              sx={{
                background: 'white',
                boxShadow: 2,
                '&:hover': {
                  background: '#f5f5f5',
                },
              }}
            >
              <MenuIcon />
            </IconButton>
          </Box>
        )}
        <Outlet />
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <MenuItem onClick={() => { handleMenuClose(); navigate('/medecin/profile'); }}>
          <ListItemIcon>
            <Person fontSize="small" />
          </ListItemIcon>
          Mon profil
        </MenuItem>
        <MenuItem onClick={() => { handleMenuClose(); handleLogout(); }} sx={{ color: 'error.main' }}>
          <ListItemIcon>
            <Logout fontSize="small" color="error" />
          </ListItemIcon>
          Déconnexion
        </MenuItem>
      </Menu>
    </Box>
  );
};
