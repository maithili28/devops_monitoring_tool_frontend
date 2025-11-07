import { Route ,Routes } from 'react-router-dom';
import Layout from './layout/Layout';
import InvoiceApp from './pages/InvoiceApp';
import './App.css'

export default function App() {
  return (
    <>
      <Routes>
          <Route element={<Layout />}>
          <Route path="/" element={<InvoiceApp />} />
          </Route>

        {/* Catch-all route for 404 */}
        <Route
          path="*"
          element={<div className="text-4xl">404 - Page not found</div>}
        />
      </Routes>
    </>
  );
}
