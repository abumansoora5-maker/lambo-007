import './globals.css';
import { CartProvider } from '../components/CartProvider';
import Header from '../components/Header';

export const metadata = { title: 'Veltro Metalworks', description: 'Everyday steel accessories, built to layer.' };

export default function RootLayout({ children }) {
  return <html lang="en"><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/><link href="https://fonts.googleapis.com/css2?family=Outfit:wght@500;600&family=Work+Sans:wght@400;500&family=Space+Mono&family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet"/></head><body className="bg-light-surface text-light-on-surface antialiased"><CartProvider><Header/>{children}</CartProvider></body></html>;
}
