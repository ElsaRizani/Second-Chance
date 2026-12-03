import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';

export default function App() {
  return (
    <Routes>
      {/* The Layout component wraps the child routes */}
      <Route path="/" element={<Layout />}>
        
        {/* Automatically redirect to /adoption when hitting the root URL */}
        <Route index element={<Navigate to="/adoption" replace />} />
        
        {/* The Adoption page content */}
        <Route path="adoption" element={<div className="p-10 text-2xl font-bold">Adoption Page Works!</div>} />
        
      </Route>
    </Routes>
  );
}