// Minimal root layout for "/" only. All real pages live under /[locale]/.
export default function RootRedirectLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
