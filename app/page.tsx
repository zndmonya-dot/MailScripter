/**
 * メインページコンポーネント
 * 
 * MailBatアプリケーションのメインページです。
 * メール設定フォームとスクリプトプレビューを表示します。
 */

'use client'

import { useState } from 'react'
import EmailForm from '@/components/EmailForm'
import ScriptPreview from '@/components/ScriptPreview'
import { generateScript } from '@/lib/scriptGenerator'
import { ScriptType } from '@/types'
import { useEmailConfig } from '@/lib/useEmailConfig'

export default function Home() {
  // メール設定管理フックを使用
  const {
    config: emailConfig,        // 現在のメール設定
    setConfig: setEmailConfig,  // 設定を更新
    presets,                    // プリセット一覧
    saveAsPreset,               // プリセット保存
    loadPreset,                 // プリセット読み込み
    deletePreset,               // プリセット削除
    renamePreset,               // プリセット名変更
    reorderPresets,             // プリセット並び替え
  } = useEmailConfig()

  // 選択中のスクリプト形式（Python, Node.js等）
  const [scriptType, setScriptType] = useState<ScriptType>('python')
  
  // 生成されたスクリプトのコード
  const [generatedScript, setGeneratedScript] = useState<string>('')

  /**
   * スクリプト生成ボタンのハンドラ
   */
      const handleGenerateScript = async () => {
        // パスワードモードに応じて暗号化処理
        let configToUse = { ...emailConfig }
        
        // 暗号化モード（手動入力 or 環境変数）の場合
        if (emailConfig.passwordMode !== 'plaintext' && emailConfig.senderPassword && emailConfig.encryptionKey) {
          try {
            // パスワードを暗号化（動的インポート）
            const { encryptPassword } = await import('@/lib/encryption')
            const encryptedPassword = await encryptPassword(
              emailConfig.senderPassword,
              emailConfig.encryptionKey
            )
            // 暗号化されたパスワードを使用
            configToUse = {
              ...emailConfig,
              senderPassword: encryptedPassword
            }
          } catch (error) {
            console.error('暗号化エラー:', error)
            alert('パスワードの暗号化に失敗しました。マスターキーを確認してください。')
            return
          }
        }
        
        // スクリプトを生成
        const script = generateScript(configToUse, scriptType)
        setGeneratedScript(script)
      }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* ヘッダー */}
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            {/* ロゴとタイトル */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gray-900 rounded flex items-center justify-center">
                <i className="ri-mail-send-line text-white text-lg"></i>
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">MailScripter</h1>
                <p className="text-[10px] text-gray-500">メール自動送信スクリプト生成</p>
              </div>
            </div>
            
            {/* セキュリティバッジ */}
            <div className="text-xs text-gray-600 flex items-center gap-1">
              <i className="ri-shield-check-line text-green-600"></i>
              クライアントサイド処理
            </div>
          </div>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="container mx-auto px-4 py-4 max-w-6xl">
        <div className="space-y-4">
          {/* 上部セクション - 設定フォーム */}
          <EmailForm
            config={emailConfig}
            onChange={setEmailConfig}
            scriptType={scriptType}
            onScriptTypeChange={setScriptType}
            onGenerate={handleGenerateScript}
            presets={presets}
            onSaveAsPreset={saveAsPreset}
            onLoadPreset={loadPreset}
            onDeletePreset={deletePreset}
            onRenamePreset={renamePreset}
            onReorderPresets={reorderPresets}
          />

          {/* 下部セクション - スクリプトプレビュー */}
          <ScriptPreview
            script={generatedScript}
            scriptType={scriptType}
            fileName={emailConfig.scriptFileName}
            saveFolder={emailConfig.saveFolder}
          />
        </div>
      </main>
    </div>
  )
}
