import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@auth0/nextjs-auth0';
import { SessionManager } from '../../../lib/sessions';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const res = new NextResponse();
    const session = await getSession(request, res);
    
    if (!session) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }
    
    const userId = session.user.sub;
    const sessions = await SessionManager.getUserSessions(userId);
    
    return NextResponse.json({ sessions }, res);
  } catch (error) {
    console.error('Error fetching sessions:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const res = new NextResponse();
    const session = await getSession(request, res);
    
    if (!session) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }
    
    const userId = session.user.sub;
    const { sessionId } = await request.json();
    
    if (!sessionId) {
      return NextResponse.json({ error: 'Session ID is required' }, { status: 400 });
    }
    
    await SessionManager.removeSession(userId, sessionId);
    
    return NextResponse.json({ success: true }, res);
  } catch (error) {
    console.error('Error removing session:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const res = new NextResponse();
    const session = await getSession(request, res);
    
    if (!session) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }
    
    const userId = session.user.sub;
    const { action } = await request.json();
    
    if (action === 'force-logout') {
      const removedSession = await SessionManager.forceLogoutOldestSession(userId);
      return NextResponse.json({ removedSession }, res);
    }
    
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Error in session action:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}