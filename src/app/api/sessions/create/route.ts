import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@auth0/nextjs-auth0';
import { SessionManager } from '../../../../lib/sessions';
import { UAParser } from 'ua-parser-js';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const res = new NextResponse();
    const session = await getSession(request, res);

    if (!session) {
      return NextResponse.redirect(new URL('/api/auth/login', request.url));
    }

    const userId = session.user.sub;
    
    // Parse user agent to get device info
    const userAgent = request.headers.get('user-agent') || '';
    const parser = new UAParser(userAgent);
    const result = parser.getResult();

    // Get client IP
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
               request.headers.get('x-real-ip') ||
               'unknown';

    // Create a unique session ID
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

    const deviceInfo = {
      browser: result.browser.name || 'Unknown',
      os: result.os.name || 'Unknown',
      device: result.device.type || 'desktop',
      ip: ip,
      location: undefined
    };

    const result_create = await SessionManager.createSession(userId, sessionId, deviceInfo);

    if (!result_create.success && result_create.exceeded) {
      // Max devices reached - show error
      return NextResponse.redirect(
        new URL('/device-limit?exceeded=true', request.url)
      );
    }

    // Redirect to profile after successful session creation
    return NextResponse.redirect(new URL('/profile', request.url));
  } catch (error) {
    console.error('Error creating session:', error);
    return NextResponse.redirect(new URL('/profile', request.url));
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
    
    // Parse user agent to get device info
    const userAgent = request.headers.get('user-agent') || '';
    const parser = new UAParser(userAgent);
    const result = parser.getResult();

    // Get client IP
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
               request.headers.get('x-real-ip') ||
               'unknown';

    // Create a unique session ID
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

    const deviceInfo = {
      browser: result.browser.name || 'Unknown',
      os: result.os.name || 'Unknown',
      device: result.device.type || 'desktop',
      ip: ip,
      location: undefined
    };

    const result_create = await SessionManager.createSession(userId, sessionId, deviceInfo);

    if (!result_create.success && result_create.exceeded) {
      return NextResponse.json(
        {
          error: 'Maximum device limit reached',
          exceeded: true,
          currentSessions: result_create.currentSessions
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      sessionId,
      deviceInfo
    }, res);
  } catch (error) {
    console.error('Error creating session:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
