import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, lazy, Suspense } from 'react';
import Layout from './components/Layout';
import Home from './pages/Home';
import Daraa from './pages/Daraa';
import Collection from './pages/Collection';
const Admin = lazy(() => import('./admin/Admin'));

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  if (pathname.startsWith('/admin')) return <Suspense fallback={null}><Admin /></Suspense>;
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/daraa" element={<Daraa />} />
        <Route path="/perfumes" element={<Collection kind="perfume" />} />
        <Route path="/shirts" element={<Collection kind="shirt" />} />
        <Route path="/sandals" element={<Collection kind="shoe" />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </Layout>
  );
}
