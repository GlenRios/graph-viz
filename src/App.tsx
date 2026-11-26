import { Route, Routes } from 'react-router-dom';
import { AlgorithmPage } from './components/layout/AlgorithmPage';
import { Layout } from './components/layout/Layout';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path=":category/:slug" element={<AlgorithmPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}