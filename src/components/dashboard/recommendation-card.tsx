
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { RecommendationState } from "@/lib/types";
import { AlertTriangle, Lightbulb, Loader2, WandSparkles, Download } from "lucide-react";
import { Skeleton } from "../ui/skeleton";
import { Button } from "../ui/button";
import jsPDF from "jspdf";
import { useEffect } from "react";

type RecommendationCardProps = {
  state: RecommendationState;
};

export function RecommendationCard({ state }: RecommendationCardProps) {
  const { recommendations, isLoading, error } = state;

  useEffect(() => {
    // Persist recommendations to localStorage whenever they change
    if (recommendations.length > 0) {
      localStorage.setItem("recommendations", JSON.stringify(recommendations));
    }
  }, [recommendations]);


  const handleDownload = () => {
    if (recommendations.length === 0) return;

    try {
      const doc = new jsPDF();
      doc.setFontSize(22);
      doc.text("AI-Powered Sleep Recommendations", 14, 22);

      doc.setFontSize(12);
      doc.text(`Report generated on: ${new Date().toLocaleDateString()}`, 14, 30);
      
      let y = 45;
      recommendations.forEach((rec, index) => {
        if (y > 280) { // Add new page if content overflows
          doc.addPage();
          y = 20;
        }
        doc.setFontSize(14);
        doc.setFont(undefined, 'bold');
        doc.text(rec.title, 14, y);
        y += 7;

        doc.setFontSize(11);
        doc.setFont(undefined, 'normal');
        const splitText = doc.splitTextToSize(rec.description, 180);
        doc.text(splitText, 14, y);
        y += (splitText.length * 7) + 8;
      });

      doc.save("sleep-recommendations.pdf");
    } catch (e) {
      console.error("Failed to generate recommendations PDF:", e);
    }
  };


  return (
    <Card>
      <CardHeader className="flex flex-row justify-between items-start">
        <div>
          <CardTitle>AI-Powered Recommendations</CardTitle>
          <CardDescription>Your personalized tips for better sleep.</CardDescription>
        </div>
        {recommendations.length > 0 && !isLoading && (
          <Button variant="ghost" size="icon" onClick={handleDownload} aria-label="Download recommendations" className="shrink-0">
            <Download className="h-5 w-5" />
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <Skeleton className="h-8 w-8 rounded-full bg-muted" />
              <Skeleton className="h-4 w-4/5 bg-muted" />
            </div>
            <div className="flex items-center space-x-4">
              <Skeleton className="h-8 w-8 rounded-full bg-muted" />
              <Skeleton className="h-4 w-3/5 bg-muted" />
            </div>
            <div className="flex items-center space-x-4">
              <Skeleton className="h-8 w-8 rounded-full bg-muted" />
              <Skeleton className="h-4 w-4/5 bg-muted" />
            </div>
          </div>
        )}
        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {!isLoading && !error && recommendations.length === 0 && (
          <div className="text-center text-muted-foreground py-8">
            <WandSparkles className="mx-auto h-12 w-12" />
            <p className="mt-4 font-medium">Your personalized tips will appear here.</p>
            <p className="text-sm">Fill out the form on the left to get started.</p>
          </div>
        )}
        {!isLoading && !error && recommendations.length > 0 && (
          <ul className="space-y-4">
            {recommendations.map((rec, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary mt-1 shrink-0">
                  <Lightbulb className="h-4 w-4" />
                </span>
                <div className="flex-1">
                  <p className="font-semibold">{rec.title}</p>
                  <p className="text-sm text-muted-foreground">{rec.description}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
