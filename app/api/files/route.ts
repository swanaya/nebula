import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { 
  createFile, 
  getFilesByUserId, 
  getFilesByFolderId, 
  deleteFile as deleteFileFromDb,
  updateFileMetadata,
  getFileById
} from '@/lib/db/files';
import { canUploadFile, incrementStorageUsage, decrementStorageUsage } from '@/lib/db/storage';
import { updateUserStorageUsed } from '@/lib/db/users';
import { indexSearchTerm } from '@/lib/db/search';
import { validateFileUpload, validateFileUpdate } from '@/lib/utils/validation';
import { formatFileSize, generateStoragePath, getFileExtension } from '@/lib/utils/helpers';

// GET /api/files
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');
    const folderId = searchParams.get('folderId');

    if (!userId) {
      return NextResponse.json(
        { error: 'Missing userId parameter' },
        { status: 400 }
      );
    }

    let files;
    if (folderId) {
      files = await getFilesByFolderId(userId, folderId);
    } else {
      files = await getFilesByUserId(userId);
    }

    return NextResponse.json({ files, count: files.length });
  } catch (error) {
    console.error('GET /api/files error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch files' },
      { status: 500 }
    );
  }
}

// POST /api/files (Upload file)
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const userId = formData.get('userId') as string;
    const folderId = formData.get('folderId') as string | null;
    const fileName = formData.get('fileName') as string || file?.name;

    if (!file || !userId) {
      return NextResponse.json(
        { error: 'Missing file or userId' },
        { status: 400 }
      );
    }

    const fileSize = file.size;
    const mimeType = file.type;

    // Validate
    validateFileUpload({
      name: fileName,
      mimeType,
      size: fileSize,
      folderId: folderId || null,
    });

    // Check storage quota
    const canUpload = await canUploadFile(userId, fileSize);
    if (!canUpload) {
      return NextResponse.json(
        { error: 'Storage quota exceeded' },
        { status: 413 }
      );
    }

    // Create file record
    const fileId = uuidv4();
    const extension = getFileExtension(fileName);
    const storagePath = generateStoragePath(userId, fileId, extension);

    // Forward file to Go Media Server
    const backendFormData = new FormData();
    backendFormData.append('id', fileId);
    backendFormData.append('file', file);
    
    try {
      const backendRes = await fetch('http://localhost:8080/api/media', {
        method: 'POST',
        body: backendFormData,
      });
      
      if (!backendRes.ok) {
        throw new Error('Failed to save media to physical storage');
      }
    } catch (err) {
      console.error('Media server upload error:', err);
      // Rollback is complex here without active transactions, 
      // but we throw to prevent saving the DB record if physical save fails.
      throw new Error('Storage backend unavailable');
    }

    const newFile = await createFile(
      userId,
      fileName,
      file.name,
      mimeType,
      fileSize,
      storagePath,
      folderId || null
    );

    // Index for search
    const nameWords = fileName.split(/\s+/).filter(w => w.length > 2);
    for (const word of nameWords) {
      await indexSearchTerm(userId, word, newFile.id, 'file');
    }

    // Update storage usage
    await incrementStorageUsage(userId, fileSize);
    await updateUserStorageUsed(userId, fileSize, true);

    return NextResponse.json(
      {
        file: {
          ...newFile,
          sizeFormatted: formatFileSize(fileSize),
        },
        message: 'File uploaded successfully',
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('POST /api/files error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to upload file' },
      { status: 500 }
    );
  }
}

// PATCH /api/files/:id (Update file metadata)
export async function PATCH(request: NextRequest) {
  try {
    const { pathname } = request.nextUrl;
    const fileId = pathname.split('/').pop();

    if (!fileId) {
      return NextResponse.json(
        { error: 'Missing file ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    validateFileUpdate(body);

    const file = await getFileById(fileId);
    if (!file) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }

    await updateFileMetadata(fileId, body);

    // Re-index search if name changed
    if (body.name && body.name !== file.name) {
      const nameWords = body.name.split(/\s+/).filter((w: string) => w.length > 2);
      for (const word of nameWords) {
        await indexSearchTerm(file.userId, word, fileId, 'file');
      }
    }

    const updatedFile = await getFileById(fileId);
    return NextResponse.json({ file: updatedFile });
  } catch (error: any) {
    console.error('PATCH /api/files error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update file' },
      { status: 500 }
    );
  }
}

// DELETE /api/files/:id
export async function DELETE(request: NextRequest) {
  try {
    const { pathname } = request.nextUrl;
    const fileId = pathname.split('/').pop();

    if (!fileId) {
      return NextResponse.json(
        { error: 'Missing file ID' },
        { status: 400 }
      );
    }

    const file = await getFileById(fileId);
    if (!file) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }

    // Soft delete
    await deleteFileFromDb(fileId);

    // Physically delete file from Go backend
    try {
      await fetch(`http://localhost:8080/api/media?id=${fileId}`, {
        method: 'DELETE',
      });
    } catch (err) {
      console.error(`Failed to physically delete file ${fileId} from media server:`, err);
      // Soft fail: DB record is deleted, we just leak a file if the server is down.
    }

    // Update storage usage
    await decrementStorageUsage(file.userId, file.size);
    await updateUserStorageUsed(file.userId, file.size, false);

    return NextResponse.json({ message: 'File deleted successfully' });
  } catch (error: any) {
    console.error('DELETE /api/files error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete file' },
      { status: 500 }
    );
  }
}
