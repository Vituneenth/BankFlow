import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const editLimitSchema = z.object({
  limitAmount: z.string().min(1, "Limit amount is required"),
  alertAt50: z.boolean().default(true),
  alertAt75: z.boolean().default(true),
  alertAt90: z.boolean().default(true),
  alertAt100: z.boolean().default(true),
});

type EditLimitForm = z.infer<typeof editLimitSchema>;

interface EditLimitDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentLimit: string;
}

export default function EditLimitDialog({ open, onOpenChange, currentLimit }: EditLimitDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<EditLimitForm>({
    resolver: zodResolver(editLimitSchema),
    defaultValues: {
      limitAmount: currentLimit || "",
      alertAt50: true,
      alertAt75: true,
      alertAt90: true,
      alertAt100: true,
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: EditLimitForm) => {
      return apiRequest("POST", "/api/spending-limit", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/spending-limit"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/summary"] });
      toast({
        title: "Success",
        description: "Spending limit updated successfully",
      });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update spending limit",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsSubmitting(false);
    },
  });

  const onSubmit = async (data: EditLimitForm) => {
    setIsSubmitting(true);
    mutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-surface border-gray-700">
        <DialogHeader>
          <DialogTitle className="text-text-primary">Edit Monthly Spending Limit</DialogTitle>
          <DialogDescription className="text-text-secondary">
            Set your monthly spending limit and alert preferences.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="limitAmount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-text-primary">Monthly Limit (₹)</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter monthly spending limit" 
                      type="number"
                      step="0.01"
                      className="bg-background border-gray-600 text-text-primary"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-4">
              <h4 className="text-sm font-medium text-text-primary">Alert Thresholds</h4>
              
              <FormField
                control={form.control}
                name="alertAt50"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border border-gray-600 p-3">
                    <div className="space-y-0.5">
                      <FormLabel className="text-text-primary">50% Alert</FormLabel>
                      <p className="text-sm text-text-secondary">
                        Get notified when you reach 50% of your limit
                      </p>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="alertAt75"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border border-gray-600 p-3">
                    <div className="space-y-0.5">
                      <FormLabel className="text-text-primary">75% Alert</FormLabel>
                      <p className="text-sm text-text-secondary">
                        Get notified when you reach 75% of your limit
                      </p>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="alertAt90"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border border-gray-600 p-3">
                    <div className="space-y-0.5">
                      <FormLabel className="text-text-primary">90% Alert</FormLabel>
                      <p className="text-sm text-text-secondary">
                        Get notified when you reach 90% of your limit
                      </p>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="alertAt100"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border border-gray-600 p-3">
                    <div className="space-y-0.5">
                      <FormLabel className="text-text-primary">100% Alert</FormLabel>
                      <p className="text-sm text-text-secondary">
                        Get notified when you exceed your limit
                      </p>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="border-gray-600 text-text-primary"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-primary hover:bg-primary/90 text-white"
              >
                {isSubmitting ? "Updating..." : "Update Limit"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
