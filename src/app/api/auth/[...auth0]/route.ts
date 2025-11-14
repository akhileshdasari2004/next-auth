import { NextRequest } from 'next/server';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

export const GET = async (
  request: Request | NextRequest,
  context: { params: Promise<{ auth0: string[] }> } | { params: { auth0: string[] } }
) => {
  // Type-safe guard
  if (!request || !("headers" in request)) {
    return new Response(null);
  }

  // 👇 Required: Next.js cookie store must be awaited before Auth0 writes appSession
  await cookies();

  // 👇 REQUIRED FIX: Await params before passing to Auth0
  const params =
    "then" in context.params
      ? await context.params
      : context.params;

  const { handleAuth, handleLogin, handleLogout } = await import('@auth0/nextjs-auth0');

  const authHandler = handleAuth({
    login: handleLogin({
      authorizationParams: {
        scope: 'openid profile email',
      },
      returnTo: '/api/sessions/create',
    }),
    logout: handleLogout({
      returnTo: '/',
    }),
  });

  // 👇 Pass updated context with awaited params
  return authHandler(request as Request, { params });
};
