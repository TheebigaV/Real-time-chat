import './global.css';

export const metadata = {
  title: 'AI Chatbot',
  description: 'Premium AI Chatbot Interface',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
