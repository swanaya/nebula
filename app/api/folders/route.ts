import { NextRequest, NextResponse } from 'next/server';
import {
  createFolder,
  getFoldersByUserId,
  getFoldersByParentId,
  deleteFolder as deleteFolderFromDb,
  updateFolderName,
  moveFolderToParent,
  getFolderById,
} from '@/lib/db/folders';
import { indexSearchTerm } from '@/lib/db/search';
import { validateFolderCreation } from '@/lib/utils/validation';

// GET /api/folders
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');
    const parentId = searchParams.get('parentId');

    if (!userId) {
      return NextResponse.json(
        { error: 'Missing userId parameter' },
        { status: 400 }
      );
    }

    let folders;
    if (parentId) {
      folders = await getFoldersByParentId(userId, parentId);
    } else {
      folders = await getFoldersByUserId(userId);
    }

    return NextResponse.json({ folders, count: folders.length });
  } catch (error) {
    console.error('GET /api/folders error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch folders' },
      { status: 500 }
    );
  }
}

// POST /api/folders (Create folder)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, name, parentFolderId } = body;

    if (!userId || !name) {
      return NextResponse.json(
        { error: 'Missing userId or name' },
        { status: 400 }
      );
    }

    validateFolderCreation({ name, parentFolderId });

    const folder = await createFolder(userId, name, parentFolderId || null);

    // Index for search
    const nameWords = name.split(/\s+/).filter((w: string) => w.length > 2);
    for (const word of nameWords) {
      await indexSearchTerm(userId, word, folder.id, 'folder');
    }

    return NextResponse.json(
      { folder, message: 'Folder created successfully' },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('POST /api/folders error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create folder' },
      { status: 500 }
    );
  }
}

// PATCH /api/folders/:id
export async function PATCH(request: NextRequest) {
  try {
    const { pathname } = request.nextUrl;
    const folderId = pathname.split('/').pop();

    if (!folderId) {
      return NextResponse.json(
        { error: 'Missing folder ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { name, parentFolderId } = body;

    const folder = await getFolderById(folderId);
    if (!folder) {
      return NextResponse.json(
        { error: 'Folder not found' },
        { status: 404 }
      );
    }

    if (name && name !== folder.name) {
      await updateFolderName(folderId, name);
      // Re-index search
      const nameWords = name.split(/\s+/).filter((w: string) => w.length > 2);
      for (const word of nameWords) {
        await indexSearchTerm(folder.userId, word, folderId, 'folder');
      }
    }

    if (parentFolderId !== undefined && parentFolderId !== folder.parentFolderId) {
      await moveFolderToParent(folderId, parentFolderId || null);
    }

    const updatedFolder = await getFolderById(folderId);
    return NextResponse.json({ folder: updatedFolder });
  } catch (error: any) {
    console.error('PATCH /api/folders error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update folder' },
      { status: 500 }
    );
  }
}

// DELETE /api/folders/:id
export async function DELETE(request: NextRequest) {
  try {
    const { pathname } = request.nextUrl;
    const folderId = pathname.split('/').pop();

    if (!folderId) {
      return NextResponse.json(
        { error: 'Missing folder ID' },
        { status: 400 }
      );
    }

    const folder = await getFolderById(folderId);
    if (!folder) {
      return NextResponse.json(
        { error: 'Folder not found' },
        { status: 404 }
      );
    }

    await deleteFolderFromDb(folderId);

    return NextResponse.json({ message: 'Folder deleted successfully' });
  } catch (error: any) {
    console.error('DELETE /api/folders error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete folder' },
      { status: 500 }
    );
  }
}
