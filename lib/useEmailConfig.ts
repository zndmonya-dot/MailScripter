/**
 * メール設定管理用カスタムフック
 * 
 * LocalStorageを使用してメール設定とプリセットを永続化します。
 * セキュリティのため、パスワードは保存しません。
 */

import { useState, useEffect } from 'react'
import { EmailConfig } from '@/types'

// LocalStorageのキー
const STORAGE_KEY = 'mailscripter_email_config'  // 現在の設定
const PRESETS_KEY = 'mailscripter_presets'       // プリセット一覧

/**
 * パスワードを除いた設定データ（保存用）
 */
export interface SavedConfig {
  smtpServer: string
  smtpPort: number
  useTLS: boolean
  senderEmail: string
  recipientTo: string[]
  recipientCc: string[]
  recipientBcc: string[]
  subject: string
  body: string
  attachments: string[]
  scriptFileName: string
  saveFolder: string
}

/**
 * プリセット（名前付き設定）
 */
export interface Preset {
  id: string              // 一意のID
  name: string            // プリセット名（ユーザーが入力）
  config: SavedConfig     // 設定内容
  createdAt: number       // 作成日時（Unix timestamp）
  updatedAt: number       // 更新日時（Unix timestamp）
}

/**
 * メール設定管理フック
 * 
 * @returns {object} 設定管理用の状態と関数
 */
export function useEmailConfig() {
  // 現在の設定
  const [config, setConfig] = useState<EmailConfig>({
    smtpServer: '',
    smtpPort: 25,           // 内部SMTPサーバーのデフォルトポート
    useTLS: true,
    senderEmail: '',
    senderPassword: '',
    passwordMode: 'encrypted-manual', // デフォルトは暗号化（手動入力）
    encryptionKey: '',
    recipientTo: [],
    recipientCc: [],
    recipientBcc: [],
    subject: '',
    body: '',
    attachments: [],
    scriptFileName: '',
    saveFolder: '',
  })

  // 保存済み設定があるかどうか
  const [hasSavedConfig, setHasSavedConfig] = useState(false)
  
  // プリセット一覧
  const [presets, setPresets] = useState<Preset[]>([])

  /**
   * 初回読み込み時にLocalStorageから設定を復元
   */
  useEffect(() => {
    try {
      // 保存済み設定を読み込み
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const savedConfig: any = JSON.parse(saved)
        
        // 古い設定形式から新しい形式へのマイグレーション
        // recipientEmail（旧）→ recipientTo（新）への変換も含む
            // 旧設定形式から新形式へのマイグレーション
            let passwordMode: 'plaintext' | 'encrypted-manual' | 'encrypted-env' = 'encrypted-manual'
            if (savedConfig.passwordMode) {
              passwordMode = savedConfig.passwordMode
            } else if (savedConfig.useEncryption !== undefined) {
              // 旧形式からの変換
              if (savedConfig.useEncryption) {
                passwordMode = savedConfig.useEnvVar ? 'encrypted-env' : 'encrypted-manual'
              } else {
                passwordMode = 'plaintext'
              }
            }
            
            setConfig({
              smtpServer: savedConfig.smtpServer || '',
              smtpPort: savedConfig.smtpPort || 25,
              useTLS: savedConfig.useTLS !== undefined ? savedConfig.useTLS : true,
              senderEmail: savedConfig.senderEmail || '',
              senderPassword: '', // セキュリティのため、パスワードは常に空
              passwordMode,
              encryptionKey: '', // セキュリティのため、マスターキーは常に空
              recipientTo: savedConfig.recipientTo || (savedConfig.recipientEmail ? [savedConfig.recipientEmail] : []),
              recipientCc: savedConfig.recipientCc || [],
              recipientBcc: savedConfig.recipientBcc || [],
              subject: savedConfig.subject || '',
              body: savedConfig.body || '',
              attachments: savedConfig.attachments || [],
              scriptFileName: savedConfig.scriptFileName || '',
              saveFolder: savedConfig.saveFolder || '',
            })
        setHasSavedConfig(true)
      }

      // プリセット一覧を読み込み
      loadPresets()
    } catch (error) {
      console.error('設定の読み込みに失敗:', error)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // 初回のみ実行

  /**
   * プリセット一覧をLocalStorageから読み込み
   */
  const loadPresets = () => {
    try {
      const saved = localStorage.getItem(PRESETS_KEY)
      if (saved) {
        const loadedPresets: Preset[] = JSON.parse(saved)
        // 更新日時の新しい順にソート
        setPresets(loadedPresets.sort((a, b) => b.updatedAt - a.updatedAt))
      }
    } catch (error) {
      console.error('プリセット一覧の読み込みに失敗:', error)
    }
  }

  /**
   * 現在の設定を保存（パスワードを除く）
   */
  const saveConfig = () => {
    const toSave: SavedConfig = {
      smtpServer: config.smtpServer,
      smtpPort: config.smtpPort,
      useTLS: config.useTLS,
      senderEmail: config.senderEmail,
      recipientTo: config.recipientTo,
      recipientCc: config.recipientCc,
      recipientBcc: config.recipientBcc,
      subject: config.subject,
      body: config.body,
      attachments: config.attachments,
      scriptFileName: config.scriptFileName,
      saveFolder: config.saveFolder,
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave))
    setHasSavedConfig(true)
  }

  /**
   * 保存済み設定をクリア
   */
  const clearConfig = () => {
    localStorage.removeItem(STORAGE_KEY)
    
    // 設定を初期値にリセット
    setConfig({
      smtpServer: '',
      smtpPort: 25,
      useTLS: true,
      senderEmail: '',
      senderPassword: '',
      passwordMode: 'encrypted-manual',
      encryptionKey: '',
      recipientTo: [],
      recipientCc: [],
      recipientBcc: [],
      subject: '',
      body: '',
      attachments: [],
      scriptFileName: '',
      saveFolder: '',
    })
    
    setHasSavedConfig(false)
  }

  /**
   * 現在の設定をプリセットとして保存
   * 
   * @param {string} name - プリセット名
   */
  const saveAsPreset = (name: string) => {
    const toSave: SavedConfig = {
      smtpServer: config.smtpServer,
      smtpPort: config.smtpPort,
      useTLS: config.useTLS,
      senderEmail: config.senderEmail,
      recipientTo: config.recipientTo,
      recipientCc: config.recipientCc,
      recipientBcc: config.recipientBcc,
      subject: config.subject,
      body: config.body,
      attachments: config.attachments,
      scriptFileName: name, // プリセット名をファイル名として使用
      saveFolder: config.saveFolder,
    }

    // 同名のプリセットが存在するか確認
    const existingPreset = presets.find(p => p.name === name)
    let updatedPresets: Preset[]

    if (existingPreset) {
      // 既存のプリセットを更新
      updatedPresets = presets.map(p =>
        p.name === name
          ? { ...p, config: toSave, updatedAt: Date.now() }
          : p
      )
    } else {
      // 新規プリセットを追加
      const newPreset: Preset = {
        id: Date.now().toString(), // タイムスタンプをIDとして使用
        name,
        config: toSave,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }
      updatedPresets = [newPreset, ...presets]
    }

    // LocalStorageに保存
    localStorage.setItem(PRESETS_KEY, JSON.stringify(updatedPresets))
    setPresets(updatedPresets)
  }

  /**
   * プリセットを読み込んで現在の設定に適用
   * 
   * @param {string} presetId - プリセットID
   */
  const loadPreset = (presetId: string) => {
    const preset = presets.find(p => p.id === presetId)
    if (!preset) return

    const presetConfig: any = preset.config
    
    // 旧設定形式から新形式へのマイグレーション
    let passwordMode: 'plaintext' | 'encrypted-manual' | 'encrypted-env' = 'encrypted-manual'
    if (presetConfig.passwordMode) {
      passwordMode = presetConfig.passwordMode
    } else if (presetConfig.useEncryption !== undefined) {
      // 旧形式からの変換
      if (presetConfig.useEncryption) {
        passwordMode = presetConfig.useEnvVar ? 'encrypted-env' : 'encrypted-manual'
      } else {
        passwordMode = 'plaintext'
      }
    }
    
    setConfig({
      smtpServer: presetConfig.smtpServer || '',
      smtpPort: presetConfig.smtpPort || 25,
      useTLS: presetConfig.useTLS !== undefined ? presetConfig.useTLS : true,
      senderEmail: presetConfig.senderEmail || '',
      senderPassword: '', // パスワードは保存されていない
      passwordMode,
      encryptionKey: '', // セキュリティのため、マスターキーは保存しない
      recipientTo: presetConfig.recipientTo || (presetConfig.recipientEmail ? [presetConfig.recipientEmail] : []),
      recipientCc: presetConfig.recipientCc || [],
      recipientBcc: presetConfig.recipientBcc || [],
      subject: presetConfig.subject || '',
      body: presetConfig.body || '',
      attachments: presetConfig.attachments || [],
      scriptFileName: presetConfig.scriptFileName || preset.name || '',
      saveFolder: presetConfig.saveFolder || '',
    })
  }

  /**
   * プリセットを削除
   * 
   * @param {string} presetId - プリセットID
   */
  const deletePreset = (presetId: string) => {
    const updatedPresets = presets.filter(p => p.id !== presetId)
    localStorage.setItem(PRESETS_KEY, JSON.stringify(updatedPresets))
    setPresets(updatedPresets)
  }

  /**
   * プリセット名を変更
   * 
   * @param {string} presetId - プリセットID
   * @param {string} newName - 新しい名前
   */
  const renamePreset = (presetId: string, newName: string) => {
    const updatedPresets = presets.map(p =>
      p.id === presetId
        ? { ...p, name: newName, updatedAt: Date.now() }
        : p
    )
    localStorage.setItem(PRESETS_KEY, JSON.stringify(updatedPresets))
    setPresets(updatedPresets)
  }

  /**
   * プリセットの並び順を変更
   * 
   * @param {Preset[]} newOrder - 新しい順序のプリセット配列
   */
  const reorderPresets = (newOrder: Preset[]) => {
    localStorage.setItem(PRESETS_KEY, JSON.stringify(newOrder))
    setPresets(newOrder)
  }

  // フックの戻り値
  return {
    config,              // 現在の設定
    setConfig,           // 設定を更新
    presets,             // プリセット一覧
    saveAsPreset,        // プリセットとして保存
    loadPreset,          // プリセットを読み込み
    deletePreset,        // プリセットを削除
    renamePreset,        // プリセット名を変更
    reorderPresets,      // プリセットの並び順を変更
  }
}
