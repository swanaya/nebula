import { NextRequest, NextResponse } from 'next/server';

// GET /api/storage
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'Missing userId parameter' },
        { status: 400 }
      );
    }

    // Forward the request to the Go backend
    const apiRes = await fetch(`http://localhost:26009/api/storage?userId=${userId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!apiRes.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch storage info from backend' },
        { status: apiRes.status }
      );
    }

    const data = await apiRes.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('GET /api/storage proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to proxy storage info' },
      { status: 500 }
    );
  }
}
