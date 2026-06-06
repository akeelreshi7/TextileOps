import { NextResponse } from 'next/server';
import { prisma } from '@/server/db/prisma';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');
  const email = searchParams.get('email');

  if (!token || !email) {
    return NextResponse.redirect(new URL('/login?error=Invalid+verification+link', request.url));
  }

  try {
    const verificationToken = await prisma.verificationToken.findUnique({
      where: {
        identifier_token: {
          identifier: email,
          token: token,
        },
      },
    });

    if (!verificationToken) {
      return NextResponse.redirect(new URL('/login?error=Invalid+or+expired+verification+link', request.url));
    }

    if (verificationToken.expires < new Date()) {
      return NextResponse.redirect(new URL('/login?error=Verification+link+expired', request.url));
    }

    // Mark user as verified
    await prisma.user.update({
      where: { email },
      data: {
        emailVerified: new Date(),
      },
    });

    // Delete the token
    await prisma.verificationToken.delete({
      where: {
        identifier_token: {
          identifier: email,
          token: token,
        },
      },
    });

    // Redirect to login with success message, proxy will handle redirecting to onboarding after login
    return NextResponse.redirect(new URL('/login?verified=true', request.url));
  } catch (error) {
    console.error('Error verifying email:', error);
    return NextResponse.redirect(new URL('/login?error=Internal+server+error', request.url));
  }
}
