import { BrowserRouter } from 'react-router-dom';
import { ShopProvider } from './components/ui';
import { Router } from './routes';
import { ShoppingAssistant } from './components/ui';
import { ModelWarmupOverlay } from './components/ui/ModelWarmupOverlay';

const App = () => (
  <BrowserRouter>
    <ShopProvider>
      <Router />
      <ShoppingAssistant />
      <ModelWarmupOverlay />
    </ShopProvider>
  </BrowserRouter>
);

export default App;
