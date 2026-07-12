import { Suspense } from 'react';
import AppRouter from './routes/AppRouter.jsx';
import PageLoader from './components/common/PageLoader.jsx';

function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <AppRouter />
    </Suspense>
  );
}

export default App;
