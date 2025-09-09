'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { FileText, Link, Loader2, Mic, StopCircle, MicOff } from 'lucide-react';

function SubmitButton({ isPending }: { isPending: boolean }) {
  return (
    <Button type="submit" disabled={isPending} className="w-full sm:w-auto min-w-[120px]">
      {isPending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Analyzing...
        </>
      ) : (
        'Analyze'
      )}
    </Button>
  );
}

function VoiceRecorder({ setAudioData, isPending }: { setAudioData: (data: string) => void; isPending: boolean }) {
  const [isRecording, setIsRecording] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    // Check for microphone permission
    navigator.permissions.query({ name: 'microphone' as PermissionName }).then((permissionStatus) => {
      if (permissionStatus.state === 'denied') {
        setIsBlocked(true);
      }
      permissionStatus.onchange = () => {
        setIsBlocked(permissionStatus.state === 'denied');
      };
    });
  }, []);

  const handleStartRecording = async () => {
    if (isBlocked) {
      alert('Microphone access is blocked. Please enable it in your browser settings.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setIsBlocked(false);
      setIsRecording(true);
      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          setAudioData(reader.result as string);
        };
        audioChunksRef.current = [];
        stream.getTracks().forEach(track => track.stop()); // Stop the mic access
      };
      mediaRecorderRef.current.start();
    } catch (err) {
      console.error('Error accessing microphone:', err);
      setIsBlocked(true);
      alert('Could not access the microphone. Please ensure you have a microphone connected and have granted permission.');
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const buttonAction = isRecording ? handleStopRecording : handleStartRecording;
  const isDisabled = isPending || (isBlocked && !isRecording);

  return (
    <div className="flex flex-col items-center justify-center space-y-4 pt-4 pb-8">
      <Button
        type="button"
        onClick={buttonAction}
        disabled={isDisabled}
        className={`w-24 h-24 rounded-full transition-all duration-300 ${
          isRecording ? 'bg-red-600 hover:bg-red-700' : 'bg-primary hover:bg-primary/90'
        }`}
      >
        {isBlocked && !isRecording ? (
          <MicOff className="h-10 w-10" />
        ) : isRecording ? (
          <StopCircle className="h-10 w-10" />
        ) : (
          <Mic className="h-10 w-10" />
        )}
      </Button>
      <p className="text-sm text-muted-foreground">
        {isBlocked && !isRecording ? 'Mic permission denied' : isRecording ? 'Recording... Click to stop.' : 'Click to start recording.'}
      </p>
    </div>
  );
}

export function AnalysisForm({
  formAction,
  isPending,
  formRef,
}: {
  formAction: (formData: FormData) => void;
  isPending: boolean;
  formRef: React.RefObject<HTMLFormElement>;
}) {
  const [activeTab, setActiveTab] = useState('text');
  const [audioData, setAudioData] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    if (activeTab === 'voice') {
      formData.set('audio', audioData);
    }
    formAction(formData);
  };

  return (
    <Card className="w-full max-w-3xl shadow-lg rounded-xl">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold tracking-tight">Check The Facts</CardTitle>
        <CardDescription>
          Submit news as text, a URL, or voice recording to analyze its authenticity.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} onSubmit={handleSubmit}>
          <input type="hidden" name="inputType" value={activeTab} />
          <Tabs defaultValue="text" value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="text" className="gap-2">
                <FileText className="h-4 w-4" /> Text
              </TabsTrigger>
              <TabsTrigger value="url" className="gap-2">
                <Link className="h-4 w-4" /> URL
              </TabsTrigger>
               <TabsTrigger value="voice" className="gap-2">
                <Mic className="h-4 w-4" /> Voice
              </TabsTrigger>
            </TabsList>
            <TabsContent value="text" className="mt-4">
              <Textarea
                name="text"
                placeholder="Paste the news article or text here..."
                rows={8}
                className="focus:ring-2 focus:ring-primary/50 rounded-lg"
              />
            </TabsContent>
            <TabsContent value="url" className="mt-4">
              <Input
                name="url"
                type="url"
                placeholder="https://example.com/news-article"
                className="focus:ring-2 focus:ring-primary/50 rounded-lg"
              />
            </TabsContent>
             <TabsContent value="voice" className="mt-4">
               <input type="hidden" name="audio" value={audioData} />
               <VoiceRecorder setAudioData={setAudioData} isPending={isPending} />
            </TabsContent>
          </Tabs>
          <div className="mt-6 flex justify-end">
            <SubmitButton isPending={isPending} />
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
