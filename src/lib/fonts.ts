import localFont from 'next/font/local';

export const inter = localFont({
  src: [
    {
      path: '../assets/fonts/inter/inter-v20-latin-300.woff2',
      weight: '300',
      style: 'normal',
    },
    {
      path: '../assets/fonts/inter/inter-v20-latin-500.woff2',
      weight: '500',
      style: 'normal',
    },
    {
      path: '../assets/fonts/inter/inter-v20-latin-600.woff2',
      weight: '600',
      style: 'normal',
    },
    {
      path: '../assets/fonts/inter/inter-v20-latin-700.woff2',
      weight: '700',
      style: 'normal',
    },
    {
      path: '../assets/fonts/inter/inter-v20-latin-800.woff2',
      weight: '800',
      style: 'normal',
    },
    {
      path: '../assets/fonts/inter/inter-v20-latin-900.woff2',
      weight: '900',
      style: 'normal',
    },
  ],
  variable: '--font-inter',
  display: 'swap',
});

export const jetbrainsMono = localFont({
  src: [
    {
      path: '../assets/fonts/jetbrains-mono/jetbrains-mono-v24-latin-500.woff2',
      weight: '500',
      style: 'normal',
    },
    {
      path: '../assets/fonts/jetbrains-mono/jetbrains-mono-v24-latin-600.woff2',
      weight: '600',
      style: 'normal',
    },
  ],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const poppins = localFont({
  src: [
    {
      path: '../assets/fonts/poppins/poppins-v24-latin-300.woff2',
      weight: '300',
      style: 'normal',
    },
    {
      path: '../assets/fonts/poppins/poppins-v24-latin-500.woff2',
      weight: '500',
      style: 'normal',
    },
    {
      path: '../assets/fonts/poppins/poppins-v24-latin-600.woff2',
      weight: '600',
      style: 'normal',
    },
    {
      path: '../assets/fonts/poppins/poppins-v24-latin-700.woff2',
      weight: '700',
      style: 'normal',
    },
    {
      path: '../assets/fonts/poppins/poppins-v24-latin-800.woff2',
      weight: '800',
      style: 'normal',
    },
    {
      path: '../assets/fonts/poppins/poppins-v24-latin-900.woff2',
      weight: '900',
      style: 'normal',
    },
  ],
  variable: '--font-poppins',
  display: 'swap',
});

export const tajawal = localFont({
  src: [
    {
      path: '../assets/fonts/tajawal/tajawal-v12-arabic-700.woff2',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-tajawal',
  display: 'swap',
});
