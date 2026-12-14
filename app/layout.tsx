import type { Metadata } from 'next';
import './site.css';
export const metadata: Metadata = { title: 'Club Atlético Sampacho', description: 'Sitio oficial del Club Atlético Sampacho · El Mil Rayitas' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body style={{margin:0}}>{children}</body></html>;
}
