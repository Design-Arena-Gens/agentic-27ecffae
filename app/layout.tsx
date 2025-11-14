export const metadata = {
  title: 'Domain Auction Bot',
  description: 'Automated domain bidding with tracking and valuation',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
