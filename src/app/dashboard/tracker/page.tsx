'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card';
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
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
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle, Trash2 } from 'lucide-react';
import { addTrackedKeyword, getTrackedKeywords, deleteTrackedKeyword, type TrackedKeyword } from './actions';

const formSchema = z.object({
  keyword: z.string().min(1, 'Keyword is required.'),
  location: z.string().min(1, 'Location is required.'),
  businessName: z.string().min(1, 'Business name is required.'),
});

type FormValues = z.infer<typeof formSchema>;

export default function KeywordTrackerPage() {
  const [trackedKeywords, setTrackedKeywords] = useState<TrackedKeyword[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      keyword: '',
      location: '',
      businessName: '',
    },
  });

  const fetchKeywords = async () => {
    setIsLoading(true);
    const result = await getTrackedKeywords();
    if (result.error) {
      toast({
        variant: 'destructive',
        title: 'Error fetching keywords',
        description: result.error,
      });
      setTrackedKeywords([]);
    } else {
      setTrackedKeywords(result.data || []);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchKeywords();
  }, []);

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    const result = await addTrackedKeyword(values);
    if (result.error) {
      toast({
        variant: 'destructive',
        title: 'Error adding keyword',
        description: result.error,
      });
    } else if (result.data) {
      toast({
        title: 'Keyword added',
        description: `Now tracking "${result.data.keyword}".`,
      });
      setTrackedKeywords(prev => [result.data!, ...prev]);
      form.reset();
    }
    setIsSubmitting(false);
  };
  
  const handleDelete = async (id: string) => {
    const result = await deleteTrackedKeyword(id);
    if (result.error) {
        toast({
            variant: 'destructive',
            title: 'Error deleting keyword',
            description: result.error,
        });
    } else if (result.success) {
        toast({
            title: 'Keyword deleted',
        });
        setTrackedKeywords(prev => prev.filter(k => k._id.toString() !== id));
    }
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Keyword Rank Tracker</CardTitle>
          <CardDescription>
            Add keywords to automatically track your Google Maps ranking over time.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 md:grid-cols-3">
              <FormField
                control={form.control}
                name="keyword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Keyword</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 'best tacos'" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 'Austin, TX'" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="businessName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Business Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 'Vero's Tacos'" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="md:col-span-3 flex justify-end">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <PlusCircle className="mr-2 h-4 w-4" />
                  )}
                  Track Keyword
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>Tracked Keywords</CardTitle>
        </CardHeader>
        <CardContent>
            {isLoading ? (
                 <div className="flex justify-center items-center h-24">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            ) : trackedKeywords.length === 0 ? (
                <p className="text-muted-foreground text-center">You are not tracking any keywords yet.</p>
            ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Keyword</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Business Name</TableHead>
                  <TableHead className="text-center">Current Rank</TableHead>
                  <TableHead className="text-center">Last Checked</TableHead>
                  <TableHead className="w-[80px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trackedKeywords.map((item) => (
                  <TableRow key={item._id.toString()}>
                    <TableCell className="font-medium">{item.keyword}</TableCell>
                    <TableCell>{item.location}</TableCell>
                    <TableCell>{item.businessName}</TableCell>
                    <TableCell className="text-center font-bold text-lg">{item.currentRank}</TableCell>
                    <TableCell className="text-center text-muted-foreground text-xs">
                        {format(new Date(item.updatedAt), 'PPp')}
                    </TableCell>
                    <TableCell className="text-right">
                         <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <Trash2 className="h-4 w-4 text-destructive" />
                                <span className='sr-only'>Delete</span>
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete the keyword and its tracking history. This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(item._id.toString())}
                                className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
