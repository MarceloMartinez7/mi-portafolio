import { Box, Typography, Button } from '@mui/material';
export default function CedulaScanner({ onScanSuccess, onClose }) {
  return <Box sx={{ p: 3, textAlign: 'center' }}><Typography sx={{ mb: 2 }}>Simulación de lectura de documento con una persona de muestra.</Typography><Button variant="contained" onClick={() => onScanSuccess({ cedula: '000-000000-0000A', primerNombre: 'Persona', primerApellido: 'Muestra', segundoApellido: 'A', fechaNacimiento: '1990-01-01' })}>Cargar datos de ejemplo</Button><Button onClick={onClose}>Volver al formulario</Button></Box>;
}
