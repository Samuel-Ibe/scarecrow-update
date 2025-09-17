
'use client';

import React, { useActionState, useEffect, useState, useTransition } from 'react';
import Image from 'next/image';
import { generateDailyBriefingAction, generateDashboardImageAction } from '@/lib/actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Image as ImageIcon, Sparkles } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Skeleton } from '../ui/skeleton';
import { Button } from '../ui/button';

type ImageState = {
  message: string | null;
  imageUrl?: string | null;
};

export default function DailyImage() {
  const [briefingState, generateBriefing] = useActionState(generateDailyBriefingAction, { message: null, result: null });
  const [imageState, setImageState] = useState<ImageState>({ message: null, imageUrl: null });
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  const fallbackImageUrl = 'https://picsum.photos/seed/agritech/1280/720';

  useEffect(() => {
    // Automatically generate briefing on component load, wrapped in a transition.
    startTransition(() => {
      generateBriefing(new FormData());
    });
  }, [generateBriefing]);

  useEffect(() => {
    // When briefing is successfully generated, automatically generate the image
    if (briefingState.result?.weather.summary) {
      const generateImage = async () => {
        setIsLoading(true);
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
        setIsLoading(false);
      };
      generateImage();
    } else if (!isPending && briefingState.message) {
        // Handle case where briefing generation fails
        console.error("Briefing generation failed, using fallback image.", briefingState.message);
        setImageState({ message: null, imageUrl: fallbackImageUrl });
        setIsLoading(false);
    } else if (!isPending && !briefingState.result) {
        // Initial load or other non-error states before briefing is ready
        setIsLoading(true);
    }
  }, [briefingState.result, briefingState.message, isPending]);

  const handleRegenerate = () => {
    setIsLoading(true);
    startTransition(() => {
        generateBriefing(new FormData());
    });
  };
  
  const isGenerating = isLoading || isPending;

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Picture of the Day</CardTitle>
            <CardDescription>An AI-generated image based on the daily weather forecast.</CardDescription>
          </div>
          <Button onClick={handleRegenerate} disabled={isGenerating} variant="outline" size="sm">
            <Sparkles className="mr-2 h-4 w-4" />
            Regenerate
          </Button>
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
              data-ai-hint="agritech landscape"
            />
          </div>
        ) : (
          <div className="flex h-full min-h-[250px] w-full items-center justify-center rounded-lg border border-dashed">
            <div className="text-center text-muted-foreground">
                <>
                  <ImageIcon className="mx-auto h-12 w-12" />
                  <p className="mt-2">Image will be generated based on the daily briefing.</p>
                </>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
