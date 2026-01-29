'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { searchLocalRank, type SearchResult } from './actions';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

const formSchema = z.object({
  keyword: z.string().min(1, 'Keyword is required.'),
  location: z.string().min(1, 'Location is required.'),
  businessName: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function RankCheckerPage() {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      keyword: '',
      location: '',
      businessName: '',
    },
  });

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true);
    setResults([]);
    try {
      const searchResults = await searchLocalRank(values);
      if (searchResults.error) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: searchResults.error,
        });
      } else {
        setResults(searchResults.data || []);
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'An unexpected error occurred.',
        description: 'Please try again later.',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const userBusinessName = form.watch('businessName');

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Local Rank Checker</CardTitle>
          <CardDescription>Enter a keyword and location to see the local search rankings on Google Maps.</CardDescription>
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
                      <Input placeholder="e.g., 'pizza near me'" {...field} />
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
                      <Input placeholder="e.g., 'New York, NY'" {...field} />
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
                    <FormLabel>Your Business Name (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 'Joe's Pizza'" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="md:col-span-3 flex justify-end">
                <Button type="submit" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Search Rankings
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
      { (isLoading || results.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle>Search Results</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading && results.length === 0 ? (
                <div className="flex justify-center items-center h-24">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">Rank</TableHead>
                  <TableHead>Business Name</TableHead>
                  <TableHead>Address</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map((result) => (
                  <TableRow key={result.position} className={userBusinessName && result.title.toLowerCase().includes(userBusinessName.toLowerCase()) ? 'bg-accent/50' : ''}>
                    <TableCell className="font-bold">{result.position}</TableCell>
                    <TableCell>{result.title}</TableCell>
                    <TableCell>{result.address}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
