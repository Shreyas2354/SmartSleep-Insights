
"use client";

import { useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserContext } from "@/context/user-context";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { auth } from "@/lib/firebase";
import { signOut, updatePassword, reauthenticateWithCredential, EmailAuthProvider, updateProfile } from "firebase/auth";
import type { User as FirebaseUser } from "firebase/auth";
import { sendNotificationEmailAction, askQuestionAction } from "@/lib/actions";
import { Loader2, LifeBuoy, Mail, HelpCircle } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";


type NotificationSettings = {
  recommendations: boolean;
  weeklyReports: boolean;
  promotions: boolean;
};

export default function SettingsPage() {
  const { user, setUser } = useContext(UserContext);
  const { toast } = useToast();
  const router = useRouter();
  const { setTheme } = useTheme();
  
  const [name, setName] = useState(user?.name || "");
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
      recommendations: true,
      weeklyReports: false,
      promotions: false
  });
  
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [isAsking, setIsAsking] = useState(false);


  useEffect(() => {
    if (user?.name) {
        setName(user.name);
    }
  }, [user]);

  
  const handleSaveChanges = async () => {
    const firebaseUser = auth.currentUser;
    if (firebaseUser && name.trim() !== "" && name.trim() !== firebaseUser.displayName) {
      try {
        await updateProfile(firebaseUser, { displayName: name.trim() });
        setUser({ ...user, name: name.trim() });
        toast({
          title: "Profile Updated",
          description: "Your name has been updated successfully.",
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to update your name.",
          variant: "destructive"
        });
        console.error("Profile update error", error);
      }
    }
  };

  const handleChangePassword = async () => {
    if(newPassword !== confirmPassword) {
      toast({
        title: "Passwords do not match",
        description: "Please re-enter your new password.",
        variant: "destructive",
      });
      return;
    }
    
    const firebaseUser = auth.currentUser;
    if (firebaseUser && firebaseUser.email) {
      const credential = EmailAuthProvider.credential(firebaseUser.email, currentPassword);
      try {
        await reauthenticateWithCredential(firebaseUser, credential);
        await updatePassword(firebaseUser, newPassword);
        toast({
            title: "Password Updated",
            description: "Your password has been changed successfully.",
        });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to update password. Please check your current password.",
          variant: "destructive",
        });
        console.error("Password update error:", error);
      }
    }
  }

  const handleNotificationChange = (id: keyof NotificationSettings) => {
    setNotificationSettings(prev => ({...prev, [id]: !prev[id]}));
  }

  const handleSaveNotifications = async () => {
    setIsSaving(true);
    const result = await sendNotificationEmailAction({});
    setIsSaving(false);

    if (result.error) {
      toast({
        title: "Error",
        description: result.error,
        variant: "destructive",
      });
    } else {
      toast({
          title: "Notifications Updated",
          description: "Your notification settings have been saved and a confirmation email has been sent.",
      });
    }
  }
  
  const handleAskQuestion = async () => {
      if (!question.trim()) {
          toast({
              title: "Question is empty",
              description: "Please enter a question to ask the AI.",
              variant: "destructive",
          });
          return;
      }
      setIsAsking(true);
      setAnswer("");
      const result = await askQuestionAction({ question });
      setIsAsking(false);

      if (result.error) {
          toast({
              title: "Error",
              description: result.error,
              variant: "destructive",
          });
      } else {
          setAnswer(result.answer || "");
      }
  }

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push("/");
    } catch (error) {
      console.error("Logout error:", error);
      toast({
        title: "Logout Failed",
        description: "An error occurred while logging out.",
        variant: "destructive",
      });
    }
  };


  if (!user) {
      return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="mb-2">
        <h1 className="text-3xl font-bold font-headline">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account and notification settings.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
            <h2 className="font-semibold text-lg">Profile</h2>
            <p className="text-sm text-muted-foreground">Update your account details here.</p>
        </div>
        <div className="md:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Account</CardTitle>
                    <CardDescription>
                        Update your account settings.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" placeholder="Your Name" value={name || ''} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" placeholder="your@email.com" value={user.email || ''} disabled />
                    </div>
                </CardContent>
                <CardFooter>
                    <Button onClick={handleSaveChanges}>Save Changes</Button>
                </CardFooter>
            </Card>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
            <h2 className="font-semibold text-lg">Password</h2>
            <p className="text-sm text-muted-foreground">Change your password here.</p>
        </div>
        <div className="md:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Change Password</CardTitle>
                    <CardDescription>
                        For your security, we recommend using a strong password.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="current-password">Current Password</Label>
                        <Input id="current-password" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="new-password">New Password</Label>
                        <Input id="new-password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}/>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="confirm-password">Confirm New Password</Label>
                        <Input id="confirm-password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}/>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button onClick={handleChangePassword}>Change Password</Button>
                </CardFooter>
            </Card>
        </div>
      </div>
       <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <h2 className="font-semibold text-lg">Theme</h2>
          <p className="text-sm text-muted-foreground">
            Select the application theme.
          </p>
        </div>
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Theme</CardTitle>
              <CardDescription>
                Choose how you want the application to look.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Select onValueChange={(value) => setTheme(value)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select theme" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
            <h2 className="font-semibold text-lg">Notifications</h2>
            <p className="text-sm text-muted-foreground">Configure how you receive notifications.</p>
        </div>
        <div className="md:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Notifications</CardTitle>
                    <CardDescription>
                        Choose what you want to be notified about.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="recommendations" checked={notificationSettings.recommendations} onCheckedChange={() => handleNotificationChange("recommendations")} />
                    <Label htmlFor="recommendations" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      AI Recommendations
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="weekly-reports" checked={notificationSettings.weeklyReports} onCheckedChange={() => handleNotificationChange("weeklyReports")} />
                    <Label htmlFor="weekly-reports" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      Weekly Reports
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="promotions" checked={notificationSettings.promotions} onCheckedChange={() => handleNotificationChange("promotions")} />
                    <Label htmlFor="promotions" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      Marketing and promotions
                    </Label>
                  </div>
                </CardContent>
                <CardFooter>
                    <Button onClick={handleSaveNotifications} disabled={isSaving}>
                      {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Save Changes
                    </Button>
                </CardFooter>
            </Card>
        </div>
      </div>

       <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
            <h2 className="font-semibold text-lg">Help Center</h2>
            <p className="text-sm text-muted-foreground">Find answers or ask our AI assistant.</p>
        </div>
        <div className="md:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <LifeBuoy className="w-5 h-5 text-primary" />
                        Help & FAQs
                    </CardTitle>
                    <CardDescription>
                        Get answers to common questions or ask our AI assistant for help.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-4">
                        <h3 className="font-semibold flex items-center gap-2">
                            <HelpCircle className="w-5 h-5 text-primary" />
                            AI Assistant
                        </h3>
                        <Textarea 
                            placeholder="e.g., Why is REM sleep important?" 
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            rows={3}
                        />
                        {isAsking && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Thinking...</span>
                            </div>
                        )}
                        {answer && (
                            <div className="p-4 bg-muted/50 rounded-lg border">
                               <p className="text-sm">{answer}</p>
                            </div>
                        )}
                         <Button onClick={handleAskQuestion} disabled={isAsking}>
                           {isAsking && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                           Ask Question
                        </Button>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                        <h3 className="font-semibold">Frequently Asked Questions</h3>
                        <Accordion type="single" collapsible className="w-full">
                            <AccordionItem value="item-1">
                                <AccordionTrigger>How is my sleep score calculated?</AccordionTrigger>
                                <AccordionContent>
                                Your sleep score is a daily rating of your sleep quality, capped at 100. It's primarily calculated based on two factors from your daily log: your total hours of sleep (with 8 hours being the ideal target) and your stress level. Lower stress and optimal sleep duration will result in a higher score.
                                </AccordionContent>
                            </AccordionItem>
                            <AccordionItem value="item-2">
                                <AccordionTrigger>How can I get better recommendations?</AccordionTrigger>
                                <AccordionContent>
                                <p>The AI generates recommendations based on the daily habits you log. To get the most accurate and personalized tips, be sure to fill out all fields consistently, including your bedtime, wake-up time, caffeine and alcohol intake, exercise, and screen time. The more data the AI has, the smarter its advice becomes.</p>
                                </AccordionContent>
                            </AccordionItem>
                            <AccordionItem value="item-3">
                                <AccordionTrigger>Can I export my data?</AccordionTrigger>
                                <AccordionContent>
                                Yes, you can download your data in PDF format. On the 'Reports' page, you can generate a weekly summary of your sleep statistics. Additionally, after getting your daily tips, you can download the AI recommendations directly from the main 'Dashboard' page.
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>

       <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
            <h2 className="font-semibold text-lg">Contact Us</h2>
            <p className="text-sm text-muted-foreground">Get in touch with our support team.</p>
        </div>
        <div className="md:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Mail className="w-5 h-5 text-primary" />
                        Contact Support
                    </CardTitle>
                    <CardDescription>
                        Have a question or need help? We're here for you.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm">
                        If you can't find the answer in our FAQs, please don't hesitate to reach out. You can email our support team directly for assistance with any issue.
                    </p>
                </CardContent>
                <CardFooter>
                    <Button asChild>
                        <a href="mailto:support@smartsleep.app">Email Support</a>
                    </Button>
                </CardFooter>
            </Card>
        </div>
      </div>


      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
            <h2 className="font-semibold text-lg">Account</h2>
            <p className="text-sm text-muted-foreground">Log out of your account.</p>
        </div>
        <div className="md:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Logout</CardTitle>
                    <CardDescription>
                        You will be returned to the login screen.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive">Logout</Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you sure you want to log out?</AlertDialogTitle>
                          <AlertDialogDescription>
                            You will be logged out of your account and returned to the login page.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={handleLogout}>Logout</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
