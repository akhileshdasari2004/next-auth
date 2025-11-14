'use client';

import { useState } from 'react';
import { SessionData } from '../lib/sessions';

interface DeviceManagementProps {
  sessions: Array<SessionData & { sessionId: string }>;
  onSessionRemoved: () => void;
}

export default function DeviceManagement({ sessions, onSessionRemoved }: DeviceManagementProps) {
  const [removingSession, setRemovingSession] = useState<string | null>(null);

  const handleRemoveSession = async (sessionId: string) => {
    setRemovingSession(sessionId);
    try {
      const response = await fetch('/api/sessions', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ sessionId }),
      });
      
      if (response.ok) {
        onSessionRemoved();
      } else {
        console.error('Failed to remove session');
        alert('Failed to remove session. Please try again.');
      }
    } catch (error) {
      console.error('Error removing session:', error);
      alert('Error removing session. Please try again.');
    } finally {
      setRemovingSession(null);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType.toLowerCase()) {
      case 'mobile':
        return <DeviceMobileIcon className="w-5 h-5 text-blue-600" />;
      case 'tablet':
        return <DeviceTabletIcon className="w-5 h-5 text-green-600" />;
      default:
        return <DesktopComputerIcon className="w-5 h-5 text-gray-600" />;
    }
  };

  const activeSessions = sessions.filter(s => !s.isTemp);

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 rounded-t-lg">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Active Device Sessions</h2>
            <p className="text-sm text-gray-600 mt-1">
              Manage your active sessions across different devices
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <div className={`px-3 py-1 rounded-full text-xs font-medium ${
              activeSessions.length >= 3 
                ? 'bg-red-100 text-red-800' 
                : 'bg-green-100 text-green-800'
            }`}>
              {activeSessions.length}/3 Devices
            </div>
          </div>
        </div>
      </div>
      
      <div className="p-6">
        {activeSessions.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <DesktopComputerIcon className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg mb-2">No Active Sessions</p>
            <p className="text-gray-400 text-sm">Your device sessions will appear here when you login</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeSessions.map((session, index) => (
              <div key={session.sessionId} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center space-x-4 flex-1">
                  <div className="flex-shrink-0">
                    {getDeviceIcon(session.deviceInfo.device)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="font-medium text-gray-900 text-sm truncate">
                        {session.deviceInfo.browser || 'Unknown Browser'}
                      </span>
                      {index === 0 && (
                        <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                          Current
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-600 space-y-1">
                      <div className="flex items-center space-x-2">
                        <span>{session.deviceInfo.os || 'Unknown OS'}</span>
                        <span>•</span>
                        <span className="capitalize">{session.deviceInfo.device || 'desktop'}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span>IP: {session.deviceInfo.ip}</span>
                        <span>•</span>
                        <span>Started: {formatDate(session.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                {index !== 0 && (
                  <button
                    onClick={() => handleRemoveSession(session.sessionId)}
                    disabled={removingSession === session.sessionId}
                    className="ml-4 px-3 py-1 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md border border-red-200 transition-colors disabled:opacity-50 flex items-center space-x-1"
                  >
                    {removingSession === session.sessionId ? (
                      <>
                        <div className="w-3 h-3 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                        <span>Removing...</span>
                      </>
                    ) : (
                      <>
                        <TrashIcon className="w-4 h-4" />
                        <span>Remove</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
        
        {activeSessions.length >= 3 && (
          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center space-x-2 text-yellow-800">
              <ExclamationIcon className="w-5 h-5" />
              <span className="text-sm font-medium">Maximum devices reached</span>
            </div>
              <p className="text-yellow-700 text-sm mt-1">
              You have reached the maximum limit of 3 concurrent devices. To login from a new device, 
              you&apos;ll need to logout from one of your existing devices first.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function DesktopComputerIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  );
}

function DeviceMobileIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
    </svg>
  );
}

function DeviceTabletIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
    </svg>
  );
}

function TrashIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  );
}

function ExclamationIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
    </svg>
  );
}