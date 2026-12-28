import { ThemeProvider } from './context/ThemeContext';
import { RouterProvider } from 'react-router';
import { router } from './router';

export function App() {
  return (
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}
