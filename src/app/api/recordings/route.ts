import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { GridFSBucket, ObjectId } from 'mongodb';
import { Readable } from 'stream';

export async function POST(request: Request) {
    try {
        const client = await clientPromise;
        if (!client) {
            throw new Error('Database connection failed');
        }
        const db = client.db('test');
        const bucket = new GridFSBucket(db, { bucketName: 'recordings' });

        const formData = await request.formData();
        const audioFile = formData.get('audioFile') as File;
        const songId = formData.get('songId') as string;

        if (!audioFile || !songId) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const audioBuffer = Buffer.from(await audioFile.arrayBuffer());
        
        const audioFileId = await new Promise<ObjectId>((resolve, reject) => {
            const uploadStream = bucket.openUploadStream(audioFile.name, {
                contentType: audioFile.type,
                metadata: { songId },
            });
            Readable.from(audioBuffer).pipe(uploadStream)
            .on('error', (err) => {
                console.error('GridFS upload error:', err);
                reject(err);
            })
            .on('finish', () => {
                resolve(uploadStream.id);
            });
        });

        const newRecording = {
            songId: new ObjectId(songId),
            audioFileId: audioFileId.toString(),
            createdAt: new Date(),
        };

        await db.collection('recordings').insertOne(newRecording);

        return NextResponse.json({ message: 'Recording saved successfully', recordingId: audioFileId.toString() }, { status: 201 });

    } catch (e) {
        console.error('Failed to save recording:', e);
        return NextResponse.json({ error: 'Failed to save recording' }, { status: 500 });
    }
}
