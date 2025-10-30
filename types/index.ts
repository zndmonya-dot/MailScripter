export type ScriptType = 'python' | 'nodejs' | 'powershell' | 'bash' | 'batch'

// パスワード保護モード
export type PasswordMode = 'plaintext' | 'encrypted-manual' | 'encrypted-env'

export interface EmailConfig {
  smtpServer: string
  smtpPort: number
  useTLS: boolean
  senderEmail: string
  senderPassword: string
  passwordMode: PasswordMode // パスワード保護モード（統合）
  encryptionKey: string // 暗号化マスターキー（encrypted-manual時のみ使用）
  recipientTo: string[] // To（宛先）
  recipientCc: string[] // CC
  recipientBcc: string[] // BCC
  subject: string
  body: string
  attachments: string[] // ローカルファイルパスの配列
  scriptFileName: string // スクリプトファイル名（拡張子なし）
  saveFolder: string // スクリプト保存先フォルダ
}

