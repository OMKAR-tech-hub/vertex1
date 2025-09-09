'use client';

import React, { useState, useTransition, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';
import { getAnalysis } from './actions';
import { Header } from '@/components/veritas/header';
import { AnalysisForm } from '@/components/veritas/analysis-form';
import { AnalysisResult } from '@/components/veritas/analysis-result';
import { LoadingState } from '@/components/veritas/loading-state';
import type { AnalyzeNewsOutput } from '@/ai/flows/analyze-news-with-llm';

export default function Home() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<AnalyzeNewsOutput | null>(null);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  const handleAction = async (formData: FormData) => {
    setResult(null);
    startTransition(async () => {
      const response = await getAnalysis(formData);
      if (response.error) {
        toast({
          variant: 'destructive',
          title: 'Analysis Failed',
          description: response.error,
        });
      } else {
        setResult(response.data);
        formRef.current?.reset();
      }
    });
  };

  return (
    <main className="flex flex-col items-center w-full p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-3xl mx-auto space-y-8">
        <Header />
        <AnalysisForm formAction={handleAction} isPending={isPending} formRef={formRef} />
        {isPending && <LoadingState />}
        {!isPending && result && <AnalysisResult result={result} />}
      </div>
    </main>
  );
}
