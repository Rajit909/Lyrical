
'use client';

import { useState, type ReactNode } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from './ui/scroll-area';
import { useMusicPlayer } from '@/context/music-player-provider';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Music, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import jsmediatags from 'jsmediatags';

const ACCEPTED_AUDIO_TYPES = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp3'];

const songSchema = z.object({
    file: z.custom<File>(),
    title: z.string().min(1, 'Title is required'),
    artist: z.string().min(1, 'Artist is required'),
});

const formSchema = z.object({
  songs: z.array(songSchema),
});

type FormValues = z.infer<typeof formSchema>;
type SongFormValues = z.infer<typeof songSchema>;

const readAudioMetadata = (file: File): Promise<Partial<SongFormValues>> => {
  return new Promise((resolve) => {
    new jsmediatags.Reader(file)
      .setTagsToRead(['title', 'artist'])
      .read({
        onSuccess: (tag) => {
          resolve({
            title: tag.tags.title || file.name.replace(/\.[^/.]+$/, ""),
            artist: tag.tags.artist || 'Unknown Artist',
          });
        },
        onError: () => {
          resolve({
            title: file.name.replace(/\.[^/.]+$/, ""),
            artist: 'Unknown Artist',
          });
        },
      });
  });
};

export function ImportSongsSheet({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { addSong } = useMusicPlayer();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      songs: [],
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "songs",
  });

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    setIsProcessing(true);
    const newSongs: SongFormValues[] = [];
    for (const file of Array.from(files)) {
      if (ACCEPTED_AUDIO_TYPES.includes(file.type)) {
        const metadata = await readAudioMetadata(file);
        newSongs.push({
            file,
            title: metadata.title || 'Unknown Title',
            artist: metadata.artist || 'Unknown Artist',
        });
      } else {
        toast({
            title: 'Unsupported File Type',
            description: `Skipped '${file.name}'. Only MP3, WAV, and OGG are supported.`,
            variant: 'destructive',
        })
      }
    }
    append(newSongs);
    setIsProcessing(false);
  };

  const onSubmit = async (data: FormValues) => {
    setIsSaving(true);
    let successCount = 0;
    for (const song of data.songs) {
        try {
            const songData = {
                title: song.title,
                artist: song.artist,
                audioFile: [song.file] as any, // HACK: treat File as FileList
            };
            await addSong(songData);
            successCount++;
        } catch(e) {
            console.error(`Failed to add song: ${song.title}`, e);
            toast({
                title: 'Import Error',
                description: `Failed to import '${song.title}'.`,
                variant: 'destructive',
            })
        }
    }
    
    toast({
        title: 'Import Complete',
        description: `${successCount} of ${data.songs.length} songs were successfully added.`,
    });

    reset({ songs: [] });
    setIsSaving(false);
    setOpen(false);
  };

  const isAiBusy = isProcessing || isSaving;

  return (
    <Sheet open={open} onOpenChange={(isOpen) => {
      setOpen(isOpen);
      if (!isOpen) {
        reset({ songs: [] });
      }
    }}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="flex flex-col gap-0 p-0 w-full sm:max-w-lg md:max-w-xl lg:max-w-2xl">
        <SheetHeader className="p-6">
          <SheetTitle>Import Local Songs</SheetTitle>
          <SheetDescription>
            Select multiple audio files from your device to add them to your library.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 px-6">
          <form id="import-songs-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4 h-full flex flex-col">
            <div>
              <Label htmlFor="audioFiles">Select Audio Files</Label>
              <Input 
                id="audioFiles" 
                type="file" 
                multiple 
                accept={ACCEPTED_AUDIO_TYPES.join(',')} 
                onChange={handleFileChange}
                disabled={isAiBusy}
              />
            </div>
            
            <ScrollArea className="flex-1 -mx-6 px-6">
                <div className='space-y-4'>
                    {isProcessing && (
                        <div className="flex items-center justify-center gap-2 text-muted-foreground">
                            <Loader2 className="h-5 w-5 animate-spin" />
                            <span>Processing files...</span>
                        </div>
                    )}
                    {fields.map((field, index) => (
                        <Card key={field.id} className="bg-muted/50">
                             <CardHeader className="flex flex-row items-start justify-between pb-2">
                                <div className="flex items-center gap-3">
                                    <Music className="h-5 w-5 text-primary"/>
                                    <CardTitle className="text-base">{field.file.name}</CardTitle>
                                </div>
                                <Button type="button" variant="ghost" size="icon" className="h-6 w-6" onClick={() => remove(index)} disabled={isAiBusy}>
                                    <X className="h-4 w-4"/>
                                </Button>
                             </CardHeader>
                             <CardContent className="space-y-2">
                                <div>
                                    <Label htmlFor={`songs.${index}.title`}>Title</Label>
                                    <Input id={`songs.${index}.title`} {...register(`songs.${index}.title`)} />
                                    {errors.songs?.[index]?.title && <p className="text-sm text-destructive">{errors.songs?.[index]?.title?.message}</p>}
                                </div>
                                <div>
                                    <Label htmlFor={`songs.${index}.artist`}>Artist</Label>
                                    <Input id={`songs.${index}.artist`} {...register(`songs.${index}.artist`)} />
                                    {errors.songs?.[index]?.artist && <p className="text-sm text-destructive">{errors.songs?.[index]?.artist?.message}</p>}
                                </div>
                             </CardContent>
                        </Card>
                    ))}
                </div>
            </ScrollArea>
          </form>
        </div>
        <SheetFooter className="p-6 bg-background/95 border-t">
          <Button type="submit" form="import-songs-form" className="w-full bg-primary hover:bg-primary/90" disabled={isAiBusy || fields.length === 0}>
            {isAiBusy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSaving ? 'Importing...' : `Import ${fields.length} ${fields.length === 1 ? 'Song' : 'Songs'}`}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
