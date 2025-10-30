/**
 * Tauri API関連のユーティリティ
 * 
 * このファイルはTauri（デスクトップアプリ）環境でのみ動作する機能を提供します。
 * ブラウザ環境では安全にフォールバックします。
 */

import { useState, useEffect } from 'react'

/**
 * Tauriが利用可能かどうかを判定するカスタムフック
 * 
 * @returns {boolean} Tauri環境で実行されている場合はtrue
 */
export function useTauri(): boolean {
  const [isTauri, setIsTauri] = useState(false)

  useEffect(() => {
    // windowオブジェクトが存在し、__TAURI__プロパティがある場合はTauri環境
    if (typeof window !== 'undefined' && '__TAURI__' in window) {
      setIsTauri(true)
    }
  }, [])

  return isTauri
}

/**
 * フォルダ選択ダイアログを開く
 * 
 * @returns {Promise<string | null>} 選択されたフォルダパス。キャンセルされた場合はnull
 */
export async function selectFolder(): Promise<string | null> {
  // Tauri環境でない場合は何もしない
  if (typeof window === 'undefined' || !('__TAURI__' in window)) {
    console.warn('selectFolder: Tauri環境ではありません')
    return null
  }

  try {
    // 動的インポートでTauri APIを読み込み（ビルドエラー回避）
    const { open } = await import('@tauri-apps/api/dialog')
    
    // フォルダ選択ダイアログを表示
    const selected = await open({
      directory: true,      // フォルダ選択モード
      multiple: false,      // 単一選択
      title: 'スクリプト保存先フォルダを選択',
    })
    
    // 文字列として返却（配列やnullの場合もあるため型チェック）
    if (typeof selected === 'string') {
      return selected
    }
    
    return null
  } catch (error) {
    console.error('フォルダ選択エラー:', error)
    return null
  }
}

/**
 * ファイルを指定したフォルダに保存する
 * 
 * @param {string} folder - 保存先フォルダパス
 * @param {string} fileName - ファイル名（拡張子含む）
 * @param {string} content - ファイル内容
 * @returns {Promise<boolean>} 成功した場合はtrue
 */
export async function saveFileToPath(
  folder: string,
  fileName: string,
  content: string
): Promise<boolean> {
  // Tauri環境でない場合は保存できない
  if (typeof window === 'undefined' || !('__TAURI__' in window)) {
    console.warn('saveFileToPath: Tauri環境ではありません')
    return false
  }

  try {
    // 動的インポートでTauri APIを読み込み
    const { writeTextFile } = await import('@tauri-apps/api/fs')
    
    // フォルダパスとファイル名を結合
    // Windows: C:\Scripts\Mail\ + file.py → C:\Scripts\Mail\file.py
    // Unix: /home/user/scripts/ + file.py → /home/user/scripts/file.py
    const separator = folder.includes('\\') ? '\\' : '/'
    const filePath = folder.endsWith(separator) 
      ? `${folder}${fileName}` 
      : `${folder}${separator}${fileName}`
    
    // ファイルに書き込み
    await writeTextFile(filePath, content)
    
    console.log('ファイル保存成功:', filePath)
    return true
  } catch (error) {
    console.error('ファイル保存エラー:', error)
    return false
  }
}

/**
 * 名前を付けて保存ダイアログを開く
 * 
 * @param {string} defaultFileName - デフォルトのファイル名
 * @param {string} content - ファイル内容
 * @returns {Promise<boolean>} 成功した場合はtrue
 */
export async function saveFileDialog(
  defaultFileName: string,
  content: string
): Promise<boolean> {
  // Tauri環境でない場合は保存できない
  if (typeof window === 'undefined' || !('__TAURI__' in window)) {
    console.warn('saveFileDialog: Tauri環境ではありません')
    return false
  }

  try {
    // 動的インポートでTauri APIを読み込み
    const { save } = await import('@tauri-apps/api/dialog')
    const { writeTextFile } = await import('@tauri-apps/api/fs')
    
    // 保存ダイアログを表示
    const filePath = await save({
      defaultPath: defaultFileName,
      title: 'スクリプトを保存',
    })
    
    // ファイルパスが選択された場合
    if (filePath) {
      await writeTextFile(filePath, content)
      console.log('ファイル保存成功:', filePath)
      return true
    }
    
    // キャンセルされた場合
    return false
  } catch (error) {
    console.error('ファイル保存エラー:', error)
    return false
  }
}
