import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Announcements from './pages/Announcements.jsx';
import AnnouncementDetail from './pages/AnnouncementDetail.jsx';
import Videos from './pages/Videos.jsx';
import VideoDetail from './pages/VideoDetail.jsx';
import InitiativeDetail from './pages/InitiativeDetail.jsx';
import Faq from './pages/Faq.jsx';
import Contact from './pages/Contact.jsx';
import Complaint from './pages/Complaint.jsx';
import { AllSchemes, FindSchemes, SchemeResults, Schemes } from './pages/Schemes.jsx';
import Training from './pages/Training.jsx';
import { Privacy, Terms } from './pages/Legal.jsx';
import NotFound from './pages/NotFound.jsx';
import { ADMIN_HERE, ADMIN_HOST } from './lib/host.js';

// Staff only. Loaded on its own, so visitors never download it
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));

export default function App() {
  if (ADMIN_HOST) return (
    <Routes>
      <Route path="/*" element={<Suspense fallback={null}><AdminApp /></Suspense>} />
    </Routes>
  );
  return (
    <Routes>
      {ADMIN_HERE && <Route path="admin/*" element={<Suspense fallback={null}><AdminApp /></Suspense>} />}
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="announcements/:id" element={<AnnouncementDetail />} />
        <Route path="videos" element={<Videos />} />
        <Route path="videos/:id" element={<VideoDetail />} />
        <Route path="initiatives/:id" element={<InitiativeDetail />} />
        <Route path="schemes" element={<Schemes />} />
        <Route path="schemes/find" element={<FindSchemes />} />
        <Route path="schemes/results" element={<SchemeResults />} />
        <Route path="schemes/all" element={<AllSchemes />} />
        <Route path="training-registration" element={<Training />} />
        <Route path="complaint" element={<Complaint />} />
        <Route path="faq" element={<Faq />} />
        <Route path="contact" element={<Contact />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="terms" element={<Terms />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
