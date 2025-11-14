'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Layout from '../../components/Layout';
import { SessionData } from '../../lib/sessions';

export default function DeviceLimit() {
  const router = useRouter();
  const [sessions, setSessions] = useState<Array<SessionData & { sessionId: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await fetch('/api/sessions');
      if (response.ok) {
        const data = await response.json();
        setSessions(data.sessions || []);
      }
    } catch (error) {
      console.error('Error fetching sessions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleForceLogout = async () => {
    setIsProcessing(true);
    try {
      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: 'force-logout' }),
      });
      
      if (response.ok) {
        // Redirect to profile after successful force logout
        router.push('/profile');
      } else {
        console.error('Failed to force logout');
        alert('Failed to logout the oldest device. Please try again.');
        setIsProcessing(false);
      }
    } catch (error) {
      console.error('Force logout error:', error);
      alert('Error logging out device. Please try again.');
      setIsProcessing(false);
    }
  };

  const handleCancel = () => {
    // Clean up temp session and redirect to home
    router.push('/api/auth/logout');
  };

  const regularSessions = sessions.filter(s => !s.isTemp);
  const sortedSessions = [...regularSessions].sort((a, b) => a.createdAt - b.createdAt);
  const oldestSession = sortedSessions[0];

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Checking your sessions...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            <div className="px-6 py-8 text-center">
              <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
                Maximum Devices Reached
              </h1>
              
              <p className="text-gray-600 mb-6 text-lg leading-relaxed">
                You&apos;re currently logged in on <span className="font-semibold text-gray-900">{regularSessions.length} devices</span>. 
                Our security policy allows a maximum of 3 concurrent devices per account to ensure your security.
              </p>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
                <div className="flex items-center space-x-2 text-yellow-800 mb-2">
                  <InfoIcon className="w-5 h-5" />
                  <span className="font-semibold">Security Notice</span>
                </div>
                <p className="text-yellow-700 text-sm text-left">
                  To protect your account from unauthorized access, we limit simultaneous logins. 
                  You can either logout from an existing device or cancel this login attempt.
                </p>
              </div>

              {oldestSession && (
                <div className="bg-gray-50 p-6 rounded-lg mb-8 text-left">
                  <h3 className="font-semibold text-gray-900 mb-4 text-lg">Session that will be logged out:</h3>
                  <div className="bg-white p-4 rounded border space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900">
                          {oldestSession.deviceInfo.browser || 'Unknown Browser'}
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          {oldestSession.deviceInfo.os || 'Unknown OS'} • {oldestSession.deviceInfo.device || 'desktop'}
                        </div>
                      </div>
                      <div className="text-xs text-gray-500 text-right">
                        <div>IP: {oldestSession.deviceInfo.ip}</div>
                        <div>Started: {new Date(oldestSession.createdAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="space-y-4">
                <button
                  onClick={handleForceLogout}
                  disabled={isProcessing}
                  className="w-full bg-blue-600 text-white px-6 py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2 text-lg"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <LogoutIcon className="w-5 h-5" />
                      <span>Logout Oldest Device & Continue</span>
                    </>
                  )}
                </button>
                
                <button
                  onClick={handleCancel}
                  disabled={isProcessing}
                  className="w-full border-2 border-gray-300 text-gray-700 px-6 py-4 rounded-lg font-semibold hover:bg-gray-50 hover:border-gray-400 transition-colors disabled:opacity-50 text-lg"
                >
                  Cancel Login
                </button>
              </div>
              
              <p className="text-sm text-gray-500 mt-6">
                This action will automatically logout your oldest active session and allow you to login from this device.
              </p>
            </div>
          </div>

          {/* Active Sessions List */}
          <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Active Sessions ({regularSessions.length})</h3>
            <div className="space-y-3">
              {regularSessions.map((session, index) => (
                <div key={session.sessionId} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      index === 0 ? 'bg-green-500' : 'bg-blue-500'
                    }`} title={index === 0 ? 'Most recent' : 'Active session'}></div>
                    <div>
                      <div className="font-medium text-gray-900 text-sm">
                        {session.deviceInfo.browser}
                      </div>
                      <div className="text-xs text-gray-600">
                        {session.deviceInfo.os} • {session.deviceInfo.device}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 text-right">
                    <div>Active since</div>
                    <div>{new Date(session.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function InfoIcon({ className }: { readonly className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function LogoutIcon({ className }: { readonly className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  );
}