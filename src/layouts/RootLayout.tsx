import { Outlet } from 'react-router';
import { Header } from '../components/Header/Header';

export const RootLayout = () => {
  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
    </>
  );
};
