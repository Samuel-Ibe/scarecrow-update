
'use client';

import React, { useActionState, useEffect, useState, useTransition } from 'react';
import Image from 'next/image';
import { generateDailyBriefingAction, generateDashboardImageAction } from '@/lib/actions';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Image as ImageIcon, Sparkles, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Skeleton } from '../ui/skeleton';
import { Button } from '../ui/button';
import imageData from '@/lib/placeholder-images.json';

export default function DailyImage() {
  const [briefingState, generateBriefing] = useActionState(generateDailyBriefingAction, { message: null, result: null });
  const [imageState, setImageState] = useState<{ message: string | null, imageUrl?: string | null }>({ message: null, imageUrl: null });
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPending, startTransition] = useTransition();

  const fallbackImageUrl = imageData.agritech;

  useEffect(() => {
    if (isPending) return;

    // When briefing is successfully generated, automatically generate the image
    if (briefingState.result?.weather.summary) {
      const generateImage = async () => {
        const formData = new FormData();
        formData.append('prompt', briefingState.result.weather.summary);
        try {
            const result = await generateDashboardImageAction(formData);
            if (result.imageUrl) {
                setImageState({ message: null, imageUrl: result.imageUrl });
            } else {
                console.warn("AI image generation failed, using fallback.", result.message);
                setImageState({ message: null, imageUrl: fallbackImageUrl });
            }
        } catch (error: any) {
             console.error("An unexpected error occurred during image generation, using fallback.", error);
             setImageState({ message: null, imageUrl: fallbackImageUrl });
        }
        setIsGenerating(false);
      };
      generateImage();
    } else if (briefingState.message) {
        // Handle case where briefing generation fails
        console.error("Briefing generation failed, using fallback image.", briefingState.message);
        setImageState({ message: null, imageUrl: fallbackImageUrl });
        setIsGenerating(false);
    }
  }, [briefingState, isPending, fallbackImageUrl]);
  
  const handleGenerate = () => {
    setIsGenerating(true);
    startTransition(() => {
      generateBriefing(new FormData());
    });
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
          <div>
            <CardTitle>Picture of the Day</CardTitle>
            <CardDescription>An AI-generated image based on the daily weather forecast.</CardDescription>
          </div>
      </CardHeader>
      <CardContent className="flex-grow flex items-center justify-center">
        {isGenerating ? (
          <Skeleton className="w-full h-full min-h-[250px] aspect-video" />
        ) : imageState.imageUrl ? (
          <div className="relative w-full aspect-video rounded-md overflow-hidden">
            <Image
              src={imageState.imageUrl}
              alt="AI-generated or fallback dashboard image"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              data-ai-hint="agritech"
            />
          </div>
        ) : (
          <div className="flex h-full min-h-[250px] w-full items-center justify-center rounded-lg border border-dashed">
            <div className="text-center text-muted-foreground p-4">
                <>
                  <ImageIcon className="mx-auto h-12 w-12" />
                  <p className="mt-2">Click below to generate the picture of the day.</p>
                </>
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button onClick={handleGenerate} disabled={isGenerating} className="w-full">
            {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
            {isGenerating ? 'Generating...' : 'Generate Picture of the Day'}
        </Button>
      </CardFooter>
    </Card>
  );
}
