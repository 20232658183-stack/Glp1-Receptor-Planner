import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { Navbar } from '@/components/layout/Navbar';

// Page Imports
import { Home } from '@/pages/Home';
import { CompoundLibrary } from '@/pages/CompoundLibrary';
import { CompoundDetail } from '@/pages/CompoundDetail';
import { Screener } from '@/pages/Screener';
import { PlaybookList } from '@/pages/PlaybookList';
import { PlaybookDayDetail } from '@/pages/PlaybookDayDetail';

const queryClient = new QueryClient();

function Router() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/compounds" component={CompoundLibrary} />
          <Route path="/compounds/:id" component={CompoundDetail} />
          <Route path="/screener" component={Screener} />
          <Route path="/playbook" component={PlaybookList} />
          <Route path="/playbook/:day" component={PlaybookDayDetail} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
