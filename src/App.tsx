import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginRoute from './routes/login';
import RegisterRoute from './routes/register';
import Home from './routes/home';
import Navbar from './components/Navbar';
import Canvas from './routes/canvas';
import CanvasList from './components/CanvasList';
import { ToastProvider } from './components/common/Toaster';

function App() {
  return (
    <ToastProvider>
      <Router>
        <div>
          <Routes>
          {/* List of all canvases */}
          <Route path="/canvases" element={<CanvasList />} />

          {/* Individual canvas by ID */}
          <Route path="/canvas/:id" element={<Canvas />} />

          {/* Other routes */}
          <Route
            path="*"
            element={
              <>
                <Navbar />
                <div
                  style={{
                    maxWidth: 600,
                    margin: '40px auto',
                    background: 'rgba(255,255,255,0.95)',
                    borderRadius: 12,
                    boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
                    padding: 32,
                  }}
                >
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<LoginRoute />} />
                    <Route path="/register" element={<RegisterRoute />} />
                  </Routes>
                </div>
              </>
            }
          />
        </Routes>
        </div>
      </Router>
    </ToastProvider>
  );
}

export default App;
