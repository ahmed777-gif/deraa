import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Layout from './components/Layout';
import Home from './pages/Home';
import Daraa from './pages/Daraa';
import Collection from './pages/Collection';
import Checkout from './pages/Checkout';
import Admin from './admin/Admin';

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  if (pathname.startsWith('/admin')) return <Admin />;
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/daraa" element={<Daraa />} />
        <Route path="/perfumes" element={<Collection kind="perfume" />} />
        <Route path="/shirts" element={<Collection kind="shirt" />} />
        <Route path="/sandals" element={<Collection kind="shoe" />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </Layout>
  );
}
