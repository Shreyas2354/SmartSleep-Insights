
"use client";

import { useState, useEffect } from "react";
import { HabitForm } from "@/components/dashboard/habit-form";
import { RecommendationCard } from "@/components/dashboard/recommendation-card";
import { StatCard } from "@/components/dashboard/stat-card";
import type { RecommendationState, SleepStats } from "@/lib/types";
import { Bed, BarChart, Clock, Sunrise } from "lucide-react";
import { format, getDay } from "date-fns";

export default function DashboardPage() {
  const [recommendationState, setRecommendationState] = useState<RecommendationState>({
    recommendations: [],
    isLoading: false,
    error: null,
  });
  
  const [sleepStats, setSleepStats] = useState<SleepStats | null>(null);
  const [hasData, setHasData] = useState(false);

  useEffect(() => {
    try {
      const storedDataRaw = localStorage.getItem("sleepData");
      if (storedDataRaw) {
        const sleepData = JSON.parse(storedDataRaw);
        const validEntries = sleepData.filter((d: any) => d.score && d.score > 0);

        if (validEntries.length > 0) {
          const totalScore = validEntries.reduce((acc: any, curr: any) => acc + curr.score, 0);
          const avgScore = Math.round(totalScore / validEntries.length);
          
          const latestEntry = validEntries[validEntries.length - 1];

          setSleepStats({
            sleepScore: avgScore,
            sleepDuration: latestEntry.duration,
            bedtime: latestEntry.bedtime,
            wakeupTime: latestEntry.wakeupTime,
          });
          setHasData(true);
        } else {
          setHasData(false);
          setSleepStats(null);
        }
      } else {
        setHasData(false);
        setSleepStats(null);
      }
    } catch (error) {
      console.error("Failed to parse sleep data from localStorage", error);
      setHasData(false);
      setSleepStats(null);
    }
  }, []);

  const handleHabitFormSubmit = (newStats: SleepStats) => {
    setSleepStats(newStats);
    setHasData(true);
    
    try {
      const dayMap = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const today = dayMap[getDay(new Date())];

      const storedDataRaw = localStorage.getItem("sleepData");
      let sleepData = storedDataRaw ? JSON.parse(storedDataRaw) : [
        { day: "Mon", score: 0, duration: "N/A", bedtime: "N/A", wakeupTime: "N/A" },
        { day: "Tue", score: 0, duration: "N/A", bedtime: "N/A", wakeupTime: "N/A" },
        { day: "Wed", score: 0, duration: "N/A", bedtime: "N/A", wakeupTime: "N/A" },
        { day: "Thu", score: 0, duration: "N/A", bedtime: "N/A", wakeupTime: "N/A" },
        { day: "Fri", score: 0, duration: "N/A", bedtime: "N/A", wakeupTime: "N/A" },
        { day: "Sat", score: 0, duration: "N/A", bedtime: "N/A", wakeupTime: "N/A" },
        { day: "Sun", score:0, duration: "N/A", bedtime: "N/A", wakeupTime: "N/A" },
      ];

      const dayIndex = sleepData.findIndex((d: any) => d.day === today);

      if (dayIndex !== -1) {
        sleepData[dayIndex] = {
          day: today,
          score: newStats.sleepScore,
          duration: newStats.sleepDuration,
          bedtime: newStats.bedtime,
          wakeupTime: newStats.wakeupTime,
        };
      }
      
      localStorage.setItem("sleepData", JSON.stringify(sleepData));

    } catch (error) {
      console.error("Could not save sleep data to localStorage", error);
    }
  };


  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline">
          Hello, welcome back!
        </h1>
        <p className="text-muted-foreground">
          Track your habits for <span className="font-semibold text-primary">{format(new Date(), 'EEEE, MMMM do')}</span> and get AI-powered insights.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <StatCard title="Avg. Sleep Score" value={hasData && sleepStats ? sleepStats.sleepScore.toString() : "N/A"} icon={BarChart} trend={hasData ? "up" : undefined} trendValue="5%" />
        <StatCard title="Avg. Sleep Duration" value={hasData && sleepStats ? sleepStats.sleepDuration : "N/A"} icon={Clock} trend={hasData ? "down" : undefined} trendValue="12m" />
        <StatCard title="Avg. Bedtime" value={hasData && sleepStats ? sleepStats.bedtime : "N/A"} icon={Bed} trend={hasData ? "stable" : undefined} trendValue="3m" />
        <StatCard title="Avg. Wake-up time" value={hasData && sleepStats ? sleepStats.wakeupTime : "N/A"} icon={Sunrise} trend={hasData ? "stable" : undefined} trendValue="5m" />
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-5">
        <div className="grid auto-rows-max items-start gap-8 md:col-span-3">
            <HabitForm 
              setRecommendationState={setRecommendationState} 
              isLoading={recommendationState.isLoading}
              setSleepStats={handleHabitFormSubmit}
            />
        </div>
        <div className="grid auto-rows-max items-start gap-8 md:col-span-2">
            <RecommendationCard state={recommendationState} />
        </div>
      </div>
    </div>
  );
}
