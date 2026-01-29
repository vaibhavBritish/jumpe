'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Map, { Marker } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { runHeatmapSearch, type HeatmapResult } from './actions';

const formSchema = z.object({
  keyword: z.string().min(1, 'Keyword is required.'),
  location: z.string().min(1, 'Location is required.'),
  businessName: z.string().min(1, 'Business name is required.'),
  gridSize: z.number().min(3).max(11).step(2),
  radius: z.number().min(1).max(50),
});

type FormValues = z.infer<typeof formSchema>;

const getRankColor = (rank: number | 'NA') => {
    if (rank === 'NA' || rank > 10) return 'bg-destructive/80 text-destructive-foreground';
    if (rank > 3) return 'bg-warning/80 text-warning-foreground';
    return 'bg-success/80 text-success-foreground';
}

export default function HeatmapPage() {
  const [result, setResult] = useState<HeatmapResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [viewState, setViewState] = useState({
    longitude: -98.5795,
    latitude: 39.8283,
    zoom: 3.5
  });
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      keyword: '',
      location: '',
      businessName: '',
      gridSize: 5,
      radius: 5,
    },
  });

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true);
    setResult(null);
    try {
      const response = await runHeatmapSearch(values);
      if (response.error) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: response.error,
        });
      } else if (response.data){
        setResult(response.data);
        setViewState({
            longitude: response.data.center.lon,
            latitude: response.data.center.lat,
            zoom: 12,
        })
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

  if (!process.env.NEXT_PUBLIC_MAPBOX_TOKEN) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Configuration Missing</CardTitle>
                <CardDescription>
                    Please add your Mapbox access token to the <code>.env</code> file to use this feature.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p>You can get a free token from <a href="https://www.mapbox.com/" target="_blank" rel="noopener noreferrer" className="text-primary underline">Mapbox</a>.</p>
                <p className='mt-2'> Add it to your <code>.env</code> file as <code>NEXT_PUBLIC_MAPBOX_TOKEN</code>.</p>
            </CardContent>
        </Card>
    );
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Ranking Heatmap</CardTitle>
          <CardDescription>Visualize your local search rankings on a map.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6">
                <div className="grid gap-4 md:grid-cols-3">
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
                            <FormLabel>Center Location</FormLabel>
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
                            <FormLabel>Your Business Name</FormLabel>
                            <FormControl>
                            <Input placeholder="e.g., 'Joe's Pizza'" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                        control={form.control}
                        name="gridSize"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Grid Size: {field.value} x {field.value}</FormLabel>
                                <FormControl>
                                    <Slider
                                        min={3}
                                        max={11}
                                        step={2}
                                        value={[field.value]}
                                        onValueChange={(vals) => field.onChange(vals[0])}
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="radius"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Radius: {field.value} km</FormLabel>
                                <FormControl>
                                     <Slider
                                        min={1}
                                        max={50}
                                        step={1}
                                        value={[field.value]}
                                        onValueChange={(vals) => field.onChange(vals[0])}
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={isLoading} className="w-48">
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Generate Heatmap
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <Card className="h-[600px] w-full">
        {isLoading && (
            <div className="flex justify-center items-center h-full">
                <div className='text-center'>
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mx-auto" />
                    <p className='mt-2 text-muted-foreground'>Generating heatmap... this may take a moment.</p>
                </div>
            </div>
        )}
        <Map
            {...viewState}
            onMove={evt => setViewState(evt.viewState)}
            style={{width: '100%', height: '100%'}}
            mapStyle="mapbox://styles/mapbox/streets-v11"
            mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
        >
            {result?.points.map((point, index) => (
                <Marker key={index} longitude={point.lon} latitude={point.lat}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shadow-md ${getRankColor(point.rank)}`}>
                        {point.rank}
                    </div>
                </Marker>
            ))}
        </Map>
      </Card>

    </div>
  );
}
