import "./globals.css";

export const metadata = {
  title: "Mentor Room | Learn Together",
  description: "A collaborative space for mentors and students."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
