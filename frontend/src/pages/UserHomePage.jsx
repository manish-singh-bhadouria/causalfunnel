import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { trackEvent } from '../services/analyticsService';
import { useLocation } from 'react-router-dom';

const UserHomePage = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [notification, setNotification] = useState('');
  const [dots, setDots] = useState([]);

  // Generate random dots on mount
  useEffect(() => {
    const generatedDots = [];
    for (let i = 0; i < 10; i++) {
      generatedDots.push({
        id: i,
        x: Math.random() * 80 + 10, // 10-90% of width
        y: Math.random() * 70 + 10, // 10-80% of height
        color: ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500', 'bg-yellow-500'][Math.floor(Math.random() * 5)]
      });
    }
    setDots(generatedDots);
  }, []);

  // Track page view on mount and URL change
  useEffect(() => {
    trackPageView();
  }, [location.pathname]);

  const trackPageView = async () => {
    try {
      await trackEvent({
        session_id: user.id,
        event_type: 'page_view',
        page_url: location.pathname,
        timestamp: new Date().toISOString(),
        metadata: {
          viewport_width: window.innerWidth,
          viewport_height: window.innerHeight,
          screen_width: window.screen.width,
          screen_height: window.screen.height
        }
      });
      showNotification('📄 Page view logged!');
    } catch (error) {
      console.error('Failed to track page view:', error);
    }
  };

  const handleDotClick = async (e, dot) => {
    e.stopPropagation();
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX;
    const y = e.clientY;

    try {
      await trackEvent({
        session_id: user.id,
        event_type: 'click',
        page_url: location.pathname,
        timestamp: new Date().toISOString(),
        metadata: {
          x,
          y,
          element: 'dot',
          element_id: `dot-${dot.id}`,
          viewport_width: window.innerWidth,
          viewport_height: window.innerHeight,
          screen_width: window.screen.width,
          screen_height: window.screen.height
        }
      });
      showNotification(`🖱️ Click logged at (${x}, ${y})!`);
    } catch (error) {
      console.error('Failed to track click:', error);
    }
  };

  const handleLinkClick = async (e, linkName, url) => {
    e.preventDefault();
    
    const x = e.clientX;
    const y = e.clientY;

    try {
      await trackEvent({
        session_id: user.id,
        event_type: 'click',
        page_url: location.pathname,
        timestamp: new Date().toISOString(),
        metadata: {
          x,
          y,
          element: 'link',
          element_id: linkName,
          text: linkName,
          viewport_width: window.innerWidth,
          viewport_height: window.innerHeight,
          screen_width: window.screen.width,
          screen_height: window.screen.height
        }
      });
      showNotification(`🔗 Link "${linkName}" clicked at (${x}, ${y})!`);
      
      // Navigate after tracking
      setTimeout(() => {
        window.location.href = url;
      }, 500);
    } catch (error) {
      console.error('Failed to track link click:', error);
    }
  };

  const showNotification = (message) => {
    setNotification(message);
    setTimeout(() => setNotification(''), 3000);
  };

  return (
    <div className="relative min-h-screen">
      {/* Notification */}
      {notification && (
        <div className="fixed top-20 right-4 z-50 animate-bounce">
          <div className="bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg">
            {notification}
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome, {user?.name}! 👋
          </h1>
          <p className="text-gray-600 mt-2">
            Click on the links or dots below. All your interactions are being tracked!
          </p>
        </div>

        {/* Links Section */}
        <div className="card mb-8">
          <h2 className="text-xl font-semibold mb-4">📌 Interactive Links</h2>
          <p className="text-sm text-gray-600 mb-4">
            Click on any link below to track your interaction
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <a
              href="#"
              onClick={(e) => handleLinkClick(e, 'Products', '/products')}
              className="block p-4 bg-blue-50 hover:bg-blue-100 rounded-lg border-2 border-blue-200 transition-colors"
            >
              <div className="text-lg font-semibold text-blue-700">🛍️ Products</div>
              <div className="text-sm text-gray-600">View our products</div>
            </a>

            <a
              href="#"
              onClick={(e) => handleLinkClick(e, 'Services', '/services')}
              className="block p-4 bg-green-50 hover:bg-green-100 rounded-lg border-2 border-green-200 transition-colors"
            >
              <div className="text-lg font-semibold text-green-700">⚙️ Services</div>
              <div className="text-sm text-gray-600">Explore our services</div>
            </a>

            <a
              href="#"
              onClick={(e) => handleLinkClick(e, 'About Us', '/about')}
              className="block p-4 bg-purple-50 hover:bg-purple-100 rounded-lg border-2 border-purple-200 transition-colors"
            >
              <div className="text-lg font-semibold text-purple-700">ℹ️ About Us</div>
              <div className="text-sm text-gray-600">Learn more about us</div>
            </a>

            <a
              href="#"
              onClick={(e) => handleLinkClick(e, 'Contact', '/contact')}
              className="block p-4 bg-orange-50 hover:bg-orange-100 rounded-lg border-2 border-orange-200 transition-colors"
            >
              <div className="text-lg font-semibold text-orange-700">📧 Contact</div>
              <div className="text-sm text-gray-600">Get in touch</div>
            </a>
          </div>
        </div>

        {/* Dots Section */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">🎯 Interactive Dots</h2>
          <p className="text-sm text-gray-600 mb-4">
            Click on any colored dot to track your click coordinates
          </p>
          <div className="relative bg-gray-100 rounded-lg" style={{ height: '400px' }}>
            {dots.map((dot) => (
              <button
                key={dot.id}
                onClick={(e) => handleDotClick(e, dot)}
                className={`absolute w-12 h-12 ${dot.color} rounded-full hover:scale-125 transition-transform cursor-pointer shadow-lg flex items-center justify-center text-white font-bold`}
                style={{
                  left: `${dot.x}%`,
                  top: `${dot.y}%`,
                  transform: 'translate(-50%, -50%)'
                }}
                title={`Dot ${dot.id + 1}`}
              >
                {dot.id + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Info Card */}
        <div className="card mt-8 bg-blue-50 border-l-4 border-blue-500">
          <h3 className="font-semibold text-blue-900 mb-2">ℹ️ How it works</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Every page view is automatically tracked</li>
            <li>• Click on links to track link interactions</li>
            <li>• Click on dots to track click coordinates</li>
            <li>• All events are saved with timestamp and position</li>
            <li>• Admin can view your activity in the heatmap</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default UserHomePage;
