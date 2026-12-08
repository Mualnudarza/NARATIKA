import { Navigate, Route, Routes } from 'react-router-dom';
import { SurveyPage } from './pages/SurveyPage';

export default function App() {
  return (
    <Routes>
      <Route path="/s/:campaignSlug" element={<SurveyPage />} />
      <Route path="/" element={<Navigate to="/s/batu" replace />} />
      <Route path="*" element={<Navigate to="/s/batu" replace />} />
    </Routes>
  );
}
