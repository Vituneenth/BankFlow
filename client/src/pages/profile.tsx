import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { User } from "@shared/schema";
import { useEffect } from "react";
import { isUnauthorizedError } from "@/lib/authUtils";

const profileSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  gender: z.string().min(1, "Gender is required"),
  city: z.string().min(1, "City is required"),
  maritalStatus: z.string().min(1, "Marital status is required"),
});

type ProfileForm = z.infer<typeof profileSchema>;

export default function Profile() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const form = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: (user as User)?.firstName || "",
      lastName: (user as User)?.lastName || "",
      dateOfBirth: (user as User)?.dateOfBirth ? new Date((user as User).dateOfBirth!).toISOString().split('T')[0] : "",
      gender: (user as User)?.gender || "",
      city: (user as User)?.city || "",
      maritalStatus: (user as User)?.maritalStatus || "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: ProfileForm) => {
      return apiRequest("PATCH", "/api/user/profile", {
        ...data,
        dateOfBirth: new Date(data.dateOfBirth).toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to update profile",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: ProfileForm) => {
    mutation.mutate(data);
  };

  const getAge = () => {
    if (!(user as User)?.dateOfBirth) return null;
    const birthDate = new Date((user as User).dateOfBirth!);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20 lg:pb-6">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">Profile</h1>
        <p className="text-text-secondary mt-2">Manage your personal information and preferences</p>
      </div>

      <Card className="bg-surface border-gray-700">
        <CardHeader>
          <CardTitle className="text-text-primary">Personal Information</CardTitle>
          <CardDescription className="text-text-secondary">
            Update your personal details below. {getAge() && `Current age: ${getAge()} years`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-text-primary">First Name</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter first name" 
                          className="bg-background border-gray-600 text-text-primary"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-text-primary">Last Name</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter last name" 
                          className="bg-background border-gray-600 text-text-primary"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="dateOfBirth"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-text-primary">Date of Birth</FormLabel>
                    <FormControl>
                      <Input 
                        type="date" 
                        className="bg-background border-gray-600 text-text-primary"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-text-primary">Gender</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background border-gray-600 text-text-primary">
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-surface border-gray-600">
                          <SelectItem value="male" className="text-text-primary">Male</SelectItem>
                          <SelectItem value="female" className="text-text-primary">Female</SelectItem>
                          <SelectItem value="other" className="text-text-primary">Other</SelectItem>
                          <SelectItem value="prefer-not-to-say" className="text-text-primary">Prefer not to say</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="maritalStatus"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-text-primary">Marital Status</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background border-gray-600 text-text-primary">
                            <SelectValue placeholder="Select marital status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-surface border-gray-600">
                          <SelectItem value="single" className="text-text-primary">Single</SelectItem>
                          <SelectItem value="married" className="text-text-primary">Married</SelectItem>
                          <SelectItem value="divorced" className="text-text-primary">Divorced</SelectItem>
                          <SelectItem value="widowed" className="text-text-primary">Widowed</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-text-primary">City</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter your city" 
                        className="bg-background border-gray-600 text-text-primary"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end pt-4">
                <Button
                  type="submit"
                  disabled={mutation.isPending}
                  className="bg-primary hover:bg-primary/90 text-white"
                >
                  {mutation.isPending ? "Updating..." : "Update Profile"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card className="bg-surface border-gray-700">
        <CardHeader>
          <CardTitle className="text-text-primary">Account Information</CardTitle>
          <CardDescription className="text-text-secondary">
            Your account details and settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-text-primary">Email</label>
              <p className="text-text-secondary">{(user as User)?.email || "Not provided"}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-text-primary">Member Since</label>
              <p className="text-text-secondary">
                {(user as User)?.createdAt 
                  ? new Date((user as User).createdAt!).toLocaleDateString('en-IN', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })
                  : "Unknown"
                }
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
