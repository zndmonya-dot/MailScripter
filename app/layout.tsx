import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'MailScripter - メール自動送信スクリプト生成',
  description: 'MailScripter - 用途に合ったメール自動送信スクリプトを直感的に作成',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja">
      <head>
        {/* Remixicon CSS - CDNから読み込み */}
        <link
          href="https://cdn.jsdelivr.net/npm/remixicon@4.2.0/fonts/remixicon.css"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}

