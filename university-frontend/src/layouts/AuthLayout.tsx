import { Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <main className="institutional-panel flex min-h-screen items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <Outlet />
      </div>
    </main>
  );
}
