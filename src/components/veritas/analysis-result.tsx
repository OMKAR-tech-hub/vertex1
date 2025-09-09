import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import type { AnalyzeNewsOutput } from '@/ai/flows/analyze-news-with-llm';
import { CheckCircle2, Info, XCircle } from 'lucide-react';

export function AnalysisResult({ result }: { result: AnalyzeNewsOutput }) {
  const isFake = result.classification === 'fake';
  const confidencePercent = Math.round(result.confidenceScore * 100);

  const statusColor = isFake ? 'text-red-600 dark:text-red-500' : 'text-green-600 dark:text-green-500';
  const borderColor = isFake ? 'border-red-600/50 dark:border-red-500/50' : 'border-green-600/50 dark:border-green-500/50';
  const progressBg = isFake ? '[&>div]:bg-red-600 dark:[&>div]:bg-red-500' : '[&>div]:bg-green-600 dark:[&>div]:bg-green-500';

  return (
    <Card className={`w-full max-w-3xl shadow-lg border-2 ${borderColor}`}>
      <CardHeader>
        <div className="flex items-center gap-4">
          {isFake ? (
            <XCircle className={`size-12 shrink-0 ${statusColor}`} />
          ) : (
            <CheckCircle2 className={`size-12 shrink-0 ${statusColor}`} />
          )}
          <div>
            <CardTitle className={`text-3xl font-bold ${statusColor}`}>
              {result.classification.toUpperCase()}
            </CardTitle>
            <CardDescription className="pt-1">
              Based on our analysis, this content is classified as {result.classification}.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="font-semibold mb-2 text-foreground/90">Confidence Score</h3>
          <div className="flex items-center gap-4">
            <Progress value={confidencePercent} className={progressBg} />
            <span className={`font-bold text-lg shrink-0 ${statusColor}`}>{confidencePercent}%</span>
          </div>
        </div>
        <Separator />
        <div>
          <h3 className="font-semibold mb-2 flex items-center gap-2 text-foreground/90">
            <Info className="size-5" />
            Detailed Explanation
          </h3>
          <p className="text-muted-foreground whitespace-pre-wrap text-sm sm:text-base leading-relaxed">{result.explanation}</p>
        </div>
      </CardContent>
    </Card>
  );
}
