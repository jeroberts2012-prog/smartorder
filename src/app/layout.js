import './globals.css';

export const metadata = {
  title: 'SmartOrder — Eat smarter, not less',
  description: 'Get personalized meal recommendations at your favorite restaurants based on your calorie goal and cravings.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
