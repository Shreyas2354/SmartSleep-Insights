
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Download } from "lucide-react";
import jsPDF from "jspdf";
import "jspdf-autotable";
import type { Recommendation } from "@/lib/types";

interface SleepData {
  day: string;
  score: number;
  duration: string;
  bedtime: string;
  wakeup: string;
}

const defaultSleepData: SleepData[] = [
    { day: "Mon", score: 0, duration: "N/A", bedtime: "N/A", wakeup: "N/A" },
    { day: "Tue", score: 0, duration: "N/A", bedtime: "N/A", wakeup: "N/A" },
    { day: "Wed", score: 0, duration: "N/A", bedtime: "N/A", wakeup: "N/A" },
    { day: "Thu", score: 0, duration: "N/A", bedtime: "N/A", wakeup: "N/A" },
    { day: "Fri", score: 0, duration: "N/A", bedtime: "N/A", wakeup: "N/A" },
    { day: "Sat", score: 0, duration: "N/A", bedtime: "N/A", wakeup: "N/A" },
    { day: "Sun", score: 0, duration: "N/A", bedtime: "N/A", wakeup: "N/A" },
];

export default function ReportsPage() {
  const { toast } = useToast();
  const [sleepData, setSleepData] = useState<SleepData[]>(defaultSleepData);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);

  useEffect(() => {
    const storedSleepData = localStorage.getItem("sleepData");
    if (storedSleepData) {
      setSleepData(JSON.parse(storedSleepData));
    }
    const storedRecs = localStorage.getItem("recommendations");
    if (storedRecs) {
        try {
            const parsedRecs = JSON.parse(storedRecs);
            if (Array.isArray(parsedRecs)) {
                setRecommendations(parsedRecs);
            }
        } catch (error) {
            console.error("Failed to parse recommendations from localStorage", error);
        }
    }
  }, []);

  const handleDownload = () => {
    try {
      const doc = new jsPDF();

      // Title
      doc.setFontSize(22);
      doc.text("Weekly Sleep Report", 14, 22);

      // Subtitle
      doc.setFontSize(12);
      doc.text(`Report for: ${new Date().toLocaleDateString()}`, 14, 30);
      
      // Add a summary
      doc.setFontSize(16);
      doc.text("Summary", 14, 45);

      const validEntries = sleepData.filter(item => item.score > 0);
      const avgScore = validEntries.length > 0 
        ? (validEntries.reduce((acc, item) => acc + item.score, 0) / validEntries.length).toFixed(1)
        : "N/A";

      doc.setFontSize(11);
      doc.text(`Average Sleep Score: ${avgScore}`, 14, 52);

      // Add table
      (doc as any).autoTable({
        startY: 60,
        head: [['Day', 'Sleep Score', 'Duration', 'Bedtime', 'Wake-up']],
        body: sleepData.map(item => [item.day, item.score || 'N/A', item.duration, item.bedtime, item.wakeup]),
        headStyles: { fillColor: [63, 81, 181] },
        margin: { top: 40 },
      });
      
      let finalY = (doc as any).lastAutoTable.finalY || 70;

      // Add recommendations
      if (recommendations.length > 0) {
        doc.addPage();
        doc.setFontSize(16);
        doc.text("AI Recommendations", 14, 22);
        
        let y = 30;
        recommendations.forEach((rec) => {
            if (y > 270) {
                doc.addPage();
                y = 22;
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
      }


      doc.save("sleep-report.pdf");

      toast({
        title: "Report Downloaded!",
        description: "Your sleep report has been successfully downloaded.",
        variant: 'default',
      });
    } catch (error) {
        console.error("Failed to generate PDF:", error);
        toast({
            title: "Download Failed",
            description: "There was a problem generating your report.",
            variant: "destructive",
        })
    }
  };

  return (
    <main>
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline">Sleep Reports</h1>
        <p className="text-muted-foreground">
          Download weekly and monthly summaries of your sleep patterns.
        </p>
      </div>

      <div className="flex items-center justify-center h-96 border-2 border-dashed rounded-lg bg-card">
        <div className="text-center p-8">
          <h2 className="text-xl font-medium">Generate Your Report</h2>
          <p className="text-muted-foreground mt-2 mb-4">
            Get a comprehensive PDF summary of your sleep data and AI tips.
          </p>
          <Button onClick={handleDownload} size="lg">
            <Download className="mr-2 h-4 w-4" />
            Download PDF Report
          </Button>
        </div>
      </div>
    </main>
  );
}
