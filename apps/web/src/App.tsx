import { Route, Routes } from 'react-router';
import { Header } from './components/Header';
import { StaffRoute } from './components/StaffRoute';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProductPage } from './pages/ProductPage';
import { StaffAddDressPage } from './pages/StaffAddDressPage';

function App() {
  return (
    <div className="min-h-screen bg-rose-50">
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/dresses/:id" element={<ProductPage />} />
        <Route
          path="/staff/new"
          element={
            <StaffRoute>
              <StaffAddDressPage />
            </StaffRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  );
}

export default App;
