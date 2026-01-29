# **App Name**: Local Rank Navigator

## Core Features:

- Google Business Profile Import: Import business locations directly from Google Business Profile using Google OAuth2, automatically creating business records in the database.
- Keyword Management: Allow users to add and manage keywords for each business, with options to toggle tracking on or off.
- Grid Generation & Rank Fetching: Generate a grid of points around each business location and fetch ranking data for the associated keywords using SerpAPI.
- Heatmap Visualization: Display ranking data on a Mapbox heatmap, using color-coded circles to indicate rank ranges.
- Real-Time Scan Execution: Allow users to manually trigger scans and view the latest scan status via a polling mechanism.
- Automated Daily Scheduler: Schedule daily scans for all active keywords using a cron job to automatically enqueue scan jobs.
- Competitive Analysis Tool: Uses a generative AI model to identify common characteristics among competitors who are ranking higher, and summarize actionable insights for improving the user's ranking.

## Style Guidelines:

- Primary color: Deep blue (#2E4756) for a professional and trustworthy feel.
- Background color: Light gray (#F0F2F5) to provide a clean and modern backdrop.
- Accent color: Bright orange (#FF7F50) to highlight key interactive elements and calls to action.
- Body and headline font: 'Inter' (sans-serif) for a modern, clean, and highly readable interface.
- Code font: 'Source Code Pro' for displaying code snippets.
- Use consistent and minimalist icons from a library like FontAwesome or Material Icons to represent various functions and data points.
- Maintain a clean, grid-based layout with clear visual hierarchy to ensure a user-friendly experience. Use white space effectively to avoid clutter.
- Subtle transitions and animations for user interactions to enhance the perceived performance and overall UX. Focus on animations that don’t distract from the main task.