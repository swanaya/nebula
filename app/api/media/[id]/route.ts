import { NextRequest, NextResponse } from 'next/server';
import { getFileById } from '@/lib/db/files';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const fileId = resolvedParams.id;
    
    if (!fileId) {
      return new NextResponse('Missing file ID', { status: 400 });
    }

    // Verify file exists in our DB metadata first (optional security check)
    // For a real app, we'd also check user authorization here
    const dbFile = await getFileById(fileId);
    if (!dbFile) {
       return new NextResponse('File metadata not found', { status: 404 });
    }

    // Proxy request to the Go Media Server
    const backendUrl = `http://localhost:8080/api/media?id=${fileId}`;
    const response = await fetch(backendUrl);

    if (!response.ok) {
      if (response.status === 404) {
        return new NextResponse('Media content not found on server', { status: 404 });
      }
      return new NextResponse('Failed to fetch media from backend', { status: 500 });
    }

    // Stream the binary response back to the client
    const headers = new Headers();
    const contentType = response.headers.get('Content-Type');
    if (contentType) {
       headers.set('Content-Type', contentType);
    }
    
    // Add caching headers if desired
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');

    return new NextResponse(response.body, {
       status: 200,
       headers,
    });
  } catch (error) {
    console.error('Media proxy error:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
