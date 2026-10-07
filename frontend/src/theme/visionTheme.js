// Adapted from Vision UI Dashboard React by Simmmple & Creative Tim.
// Original tokens and MIT notice are retained in ./vision/.
import { createTheme } from '@mui/material';
import colors from './vision/colors';
export default createTheme({
  palette: { mode: 'dark', primary: { main: colors.brand.main }, background: { default: colors.dark.body, paper: colors.secondary.main }, text: { primary: colors.white.main, secondary: '#b3bfd5' } },
  typography: { fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif', button: { textTransform: 'none', fontWeight: 600 } },
  shape: { borderRadius: 16 },
  components: {
    MuiDialog: { defaultProps: { fullWidth: true, maxWidth: 'sm' } },
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { containedPrimary: { backgroundColor: '#0069e6', '&:hover': { backgroundColor: '#005bc6' } } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
  },
});
