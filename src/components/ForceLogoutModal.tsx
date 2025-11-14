'use client';

import { useState } from 'react';
import { SessionData } from '../lib/sessions';

interface ForceLogoutModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onForceLogout: () => void;
  sessions: Array<SessionData & { sessionId: string }>;
}

export default function ForceLogoutModal({ 
  isOpen, 
  onCancel, 
  onForceLogout, 
  sessions 
}: ForceLogoutModalProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleForceLogout = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: 'force-logout' }),
      });
      
      if (response.ok) {
        onForceLogout();
      } else {
        console.error('Failed to force logout');
        alert('Failed to logout the oldest device. Please try again.');
      }
    } catch (error) {
      console.error('Force logout error:', error);
      alert('Error logging out device. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  const regularSessions = sessions.filter(s => !s.isTemp);
  const oldestSession = regularSessions.sort((a, b) => a.createdAt - b.createdAt)[0];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-auto">
        <div className="flex items-center justify-center w-12 h-12 bg-yellow-100 rounded-full mx-auto mb-4">
          <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        
        <h2 className="text-xl font-semibold text-gray-900 text-center mb-4">
          Device Limit Reached
        </h2>
        
        <p className="text-gray-600 text-center mb-6">
          You&apos;re logged in on {regularSessions.length} devices. Our security policy allows maximum 3 concurrent devices.
          To continue, you need to logout from one device.
        </p>
        
        {oldestSession && (
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <h3 className="font-medium text-gray-900 mb-3 text-sm">Oldest session that will be logged out:</h3>
            <div className="bg-white p-3 rounded border">
              <div className="font-medium text-gray-900 text-sm">
                {oldestSession.deviceInfo.browser}
              </div>
              <div className="text-xs text-gray-600 mt-1">
                {oldestSession.deviceInfo.os} • {oldestSession.deviceInfo.device}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Started: {new Date(oldestSession.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>
        )}
        
        <div className="flex flex-col sm:flex-row sm:justify-end sm:space-x-3 space-y-3 sm:space-y-0">
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors disabled:opacity-50 border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Cancel Login
          </button>
          <button
            onClick={handleForceLogout}
            disabled={isLoading}
            className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-colors flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Processing...</span>
              </>
            ) : (
              <>
                <LogoutIcon className="w-4 h-4" />
                <span>Logout Oldest Device</span>
              </>
            )}
          </button>
        </div>
        
        <p className="text-xs text-gray-500 text-center mt-4">
          This will automatically logout your oldest active session
        </p>
      </div>
    </div>
  );
}

function LogoutIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  );
}