export type ScriptType = 'python' | 'nodejs' | 'powershell' | 'bash' | 'batch'

export interface EmailConfig {
  smtpServer: string
  smtpPort: number
  useTLS: boolean
  senderEmail: string
  senderPassword: string
  useEncryption: boolean // パスワード暗号化を使用するか
  encryptionKey: string // 暗号化マスターキー
  recipientTo: string[] // To（宛先）
  recipientCc: string[] // CC
  recipientBcc: string[] // BCC
  subject: string
  body: string
  attachments: string[] // ローカルファイルパスの配列
  scriptFileName: string // スクリプトファイル名（拡張子なし）
  saveFolder: string // スクリプト保存先フォルダ
}

