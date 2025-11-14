import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@auth0/nextjs-auth0';

// Mock user database
const userDatabase = new Map();

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const res = new NextResponse();
    const session = await getSession(request, res);

    if (!session) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const userId = session.user.sub;

    const userData = userDatabase.get(userId) || {
      fullName: session.user.name || 'Not provided',
      phoneNumber: '+1 (555) 000-0000',
      email: session.user.email,
      emailVerified: session.user.email_verified ?? false,
    };

    return NextResponse.json(userData, res);
  } catch (error) {
    console.error('Error fetching user data:', error);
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
    const { fullName, phoneNumber } = await request.json();

    if (!fullName || !phoneNumber) {
      return NextResponse.json({ error: 'Full name and phone number are required' }, { status: 400 });
    }

    const userData = {
      fullName: fullName.trim(),
      phoneNumber: phoneNumber.trim(),
      email: session.user.email,
      emailVerified: session.user.email_verified ?? false,
      updatedAt: new Date().toISOString()
    };

    userDatabase.set(userId, userData);

    return NextResponse.json(userData, res);
  } catch (error) {
    console.error('Error updating user data:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
