import { createTheme } from '@mui/material';

// MUI owns focus, portals and transitions. Shared tokens style the visible surfaces.
export default createTheme({
  typography: { fontFamily: 'var(--body)' },
  components: {
    MuiDialog: { defaultProps: { fullWidth: true, maxWidth: 'sm' } },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none', color: 'var(--ink)', fontFamily: 'var(--body)' },
      },
    },
    MuiBackdrop: { styleOverrides: { root: { backgroundColor: 'rgb(12 17 13 / 54%)' } } },
  },
});
