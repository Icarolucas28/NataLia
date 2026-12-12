import { AuthProvider } from './context/AuthContext';
import { TemaProvider } from './context/TemaContext';
import { AvisoProvider } from './context/AvisoContext';
import { AppRoutes } from './routes/AppRoutes';
import { RolarParaTopo } from './components/layout/RolarParaTopo';

export default function App() {
  return (
    <TemaProvider>
      <AvisoProvider>
        <AuthProvider>
          <RolarParaTopo />
          <AppRoutes />
        </AuthProvider>
      </AvisoProvider>
    </TemaProvider>
  );
}
