"use client";

import type { Dispatch, SetStateAction } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "@/components/ui/card";
import { getRecommendationsAction } from "@/lib/actions";
import type { RecommendationState, SleepStats } from "@/lib/types";
import { Loader2, Sparkles } from "lucide-react";

const formSchema = z.object({
  wakeUpTime: z.string().nonempty({ message: "Wake-up time is required." }),
  bedTime: z.string().nonempty({ message: "Bedtime is required." }),
  totalHoursOfSleep: z.coerce.number().min(0).max(24),
  caffeineIntake: z.coerce.number().min(0),
  exerciseDetails: z.coerce.number().min(0),
  alcoholConsumption: z.enum(["none", "1-2 drinks", "3+ drinks"]),
  stressLevel: z.number().min(1).max(10),
  eveningMealTime: z.string().nonempty({ message: "Evening meal time is required." }),
  screenTimeHours: z.coerce.number().min(0).max(24),
  screenTimeMinutes: z.coerce.number().min(0).max(59),
});

type HabitFormProps = {
  setRecommendationState: Dispatch<SetStateAction<RecommendationState>>;
  isLoading: boolean;
  setSleepStats: (stats: SleepStats) => void;
};

export function HabitForm({ setRecommendationState, isLoading, setSleepStats }: HabitFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      wakeUpTime: "07:00",
      bedTime: "23:00",
      totalHoursOfSleep: 8,
      caffeineIntake: 1,
      exerciseDetails: 30,
      alcoholConsumption: "none",
      stressLevel: 4,
      eveningMealTime: "19:30",
      screenTimeHours: 1,
      screenTimeMinutes: 0,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setRecommendationState({ recommendations: [], isLoading: true, error: null });
    const { screenTimeHours, screenTimeMinutes, ...rest } = values;
    const screenTimeBeforeBed = `${screenTimeHours}h ${screenTimeMinutes}m`;
    
    // Update stats on the dashboard
    const newSleepScore = Math.round((values.totalHoursOfSleep / 8) * 80 + (10 - values.stressLevel) * 2);
    const [wakeH, wakeM] = values.wakeUpTime.split(':').map(Number);
    const wakeAmPm = wakeH >= 12 ? 'PM' : 'AM';
    const wakeHour = wakeH % 12 || 12;
    const wakeTime = `${wakeHour}:${wakeM.toString().padStart(2, '0')} ${wakeAmPm}`;

    const [bedH, bedM] = values.bedTime.split(':').map(Number);
    const bedAmPm = bedH >= 12 ? 'PM' : 'AM';
    const bedHour = bedH % 12 || 12;
    const bedTime = `${bedHour}:${bedM.toString().padStart(2, '0')} ${bedAmPm}`;

    setSleepStats({
      sleepScore: Math.min(100, newSleepScore), // Cap score at 100
      sleepDuration: `${values.totalHoursOfSleep}h`,
      bedtime: bedTime,
      wakeupTime: wakeTime
    });

    const result = await getRecommendationsAction({ ...rest, screenTimeBeforeBed });
    setRecommendationState({
      recommendations: result.recommendations ?? [],
      isLoading: false,
      error: result.error,
    });
  }

  return (
    <Card>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <fieldset disabled={isLoading}>
            <CardHeader>
              <CardTitle>Log Your Daily Habits</CardTitle>
              <CardDescription>Enter your activities for today to get personalized sleep insights.</CardDescription>
            </CardHeader>
            <CardContent className="grid sm:grid-cols-2 gap-x-6 gap-y-4">
              <FormField control={form.control} name="bedTime" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bedtime</FormLabel>
                    <FormControl><Input type="time" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              <FormField control={form.control} name="wakeUpTime" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Wake-up Time</FormLabel>
                    <FormControl><Input type="time" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              <FormField control={form.control} name="totalHoursOfSleep" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Hours of Sleep</FormLabel>
                    <FormControl><Input type="number" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              <FormField control={form.control} name="caffeineIntake" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Caffeinated Drinks</FormLabel>
                    <FormControl><Input type="number" placeholder="e.g., 2" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              <div className="sm:col-span-2 grid grid-cols-2 gap-x-6">
                  <FormField control={form.control} name="screenTimeHours" render={({ field }) => (
                      <FormItem>
                      <FormLabel>Screen Time (hours)</FormLabel>
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormMessage />
                      </FormItem>
                  )} />
                  <FormField control={form.control} name="screenTimeMinutes" render={({ field }) => (
                      <FormItem>
                      <FormLabel>Screen Time (minutes)</FormLabel>
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormMessage />
                      </FormItem>
                  )} />
              </div>
              <FormField control={form.control} name="exerciseDetails" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Exercise (minutes)</FormLabel>
                    <FormControl><Input type="number" placeholder="e.g., 30" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              <FormField control={form.control} name="eveningMealTime" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Evening Meal Time</FormLabel>
                    <FormControl><Input type="time" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              <FormField control={form.control} name="alcoholConsumption" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Alcohol Consumption</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select amount" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        <SelectItem value="1-2 drinks">1-2 drinks</SelectItem>
                        <SelectItem value="3+ drinks">3+ drinks</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
              <div className="sm:col-span-2">
                <FormField
                  control={form.control}
                  name="stressLevel"
                  render={({ field: { value, onChange } }) => (
                    <FormItem>
                      <FormLabel>Stress Level: {value}</FormLabel>
                      <FormControl>
                        <Slider
                          min={1} max={10} step={1}
                          defaultValue={[value]}
                          onValueChange={(vals) => onChange(vals[0])}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                Get AI Recommendations
              </Button>
            </CardFooter>
          </fieldset>
        </form>
      </Form>
    </Card>
  );
}
