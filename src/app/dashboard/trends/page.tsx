
import { SleepScoreChart } from "@/components/dashboard/sleep-score-chart";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart } from "lucide-react";

export default function TrendsPage() {
    return (
        <main>
            <div className="mb-8">
                <h1 className="text-3xl font-bold font-headline">Sleep Score Trends</h1>
                <p className="text-muted-foreground">
                    Analyze your sleep patterns over time.
                </p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <BarChart className="h-5 w-5 text-primary" />
                        Weekly Sleep Score
                    </CardTitle>
                    <CardDescription>
                        Visualize your sleep score throughout the week to identify patterns.
                    </CardDescription>
                </CardHeader>
                <CardContent className="pl-2">
                    <SleepScoreChart />
                </CardContent>
            </Card>
        </main>
    )
}
