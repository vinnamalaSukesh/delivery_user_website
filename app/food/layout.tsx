import Header from '../../components/header'

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode; }>) {
  return (
    <main className="min-h-screen flex flex-col items-start justify-start w-full">
        <Header />
        {children}
    </main>
  );
}
