import { Card, CardContent } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

export function LoadingState() {
  return (
    <Card className="w-full max-w-3xl shadow-lg animate-pulse">
      <CardContent className="p-10">
        <div className="flex flex-col items-center justify-center gap-4 text-muted-foreground">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <div className="text-center">
            <p className="text-lg font-medium text-foreground">Analyzing Content...</p>
            <p>Please wait while our AI examines the information.</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
