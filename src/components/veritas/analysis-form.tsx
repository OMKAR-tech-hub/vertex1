'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { FileText, Link, Loader2 } from 'lucide-react';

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

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    formAction(formData);
  };

  return (
    <Card className="w-full max-w-3xl shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl">Check The Facts</CardTitle>
        <CardDescription>
          Submit news as text or a URL to analyze its authenticity.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} onSubmit={handleSubmit}>
          <input type="hidden" name="inputType" value={activeTab} />
          <Tabs defaultValue="text" value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="text" className="gap-2">
                <FileText className="h-4 w-4" /> Text
              </TabsTrigger>
              <TabsTrigger value="url" className="gap-2">
                <Link className="h-4 w-4" /> URL
              </TabsTrigger>
            </TabsList>
            <TabsContent value="text" className="mt-4">
              <Textarea
                name="text"
                placeholder="Paste the news article or text here..."
                rows={8}
                className="focus:ring-2 focus:ring-primary/50"
              />
            </TabsContent>
            <TabsContent value="url" className="mt-4">
              <Input
                name="url"
                type="url"
                placeholder="https://example.com/news-article"
                className="focus:ring-2 focus:ring-primary/50"
              />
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
