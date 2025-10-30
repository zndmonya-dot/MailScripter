'use client'

import { useState } from 'react'
import { ScriptType } from '@/types'
import { useTauri, saveFileToPath, saveFileDialog } from '@/lib/useTauri'

interface ScriptPreviewProps {
  script: string
  scriptType: ScriptType
  fileName?: string
  saveFolder?: string
}

export default function ScriptPreview({ script, scriptType, fileName, saveFolder }: ScriptPreviewProps) {
  const [copied, setCopied] = useState(false)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle')
  const isTauri = useTauri()

  const handleCopy = async () => {
    await navigator.clipboard.writeText(script)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const getFullFileName = () => {
    const extensions: Record<ScriptType, string> = {
      python: 'py',
      nodejs: 'js',
      powershell: 'ps1',
      bash: 'sh',
      batch: 'bat',
    }
    const baseFileName = fileName && fileName.trim() !== '' ? fileName : 'mail_sender'
    return `${baseFileName}.${extensions[scriptType]}`
  }

  const handleDownload = async () => {
    const fullFileName = getFullFileName()

    // Tauri環境で保存先フォルダが指定されている場合
    if (isTauri && saveFolder && saveFolder.trim() !== '') {
      setSaveStatus('saving')
      const success = await saveFileToPath(saveFolder, fullFileName, script)
      if (success) {
        setSaveStatus('success')
        setTimeout(() => setSaveStatus('idle'), 3000)
      } else {
        setSaveStatus('error')
        setTimeout(() => setSaveStatus('idle'), 3000)
      }
      return
    }

    // Tauri環境で保存先が未指定の場合は名前を付けて保存ダイアログ
    if (isTauri) {
      setSaveStatus('saving')
      const success = await saveFileDialog(fullFileName, script)
      if (success) {
        setSaveStatus('success')
        setTimeout(() => setSaveStatus('idle'), 3000)
      } else {
        setSaveStatus('error')
        setTimeout(() => setSaveStatus('idle'), 3000)
      }
      return
    }

    // ブラウザ版：従来のダウンロード
    const blob = new Blob([script], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fullFileName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const getLanguageLabel = (): string => {
    const labels: Record<ScriptType, string> = {
      python: 'Python',
      nodejs: 'Node.js',
      powershell: 'PowerShell',
      bash: 'Bash',
      batch: 'Batch',
    }
    return labels[scriptType]
  }

  return (
    <div className="bg-white rounded border border-gray-200 shadow-sm">
      <div className="border-b border-gray-200 px-4 py-2.5 bg-gray-50 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-900">生成スクリプト</h2>
        {script && (
          <div className="flex gap-2">
            <button
              onClick={handleCopy}
              className="px-2 py-1 text-xs font-medium border border-gray-300 rounded hover:bg-gray-50 flex items-center gap-1"
            >
              <i className={copied ? 'ri-check-line' : 'ri-file-copy-line'}></i>
              {copied ? 'コピー完了' : 'コピー'}
            </button>
            <button
              onClick={handleDownload}
              disabled={saveStatus === 'saving'}
              className={`px-2 py-1 text-xs font-medium rounded flex items-center gap-1 ${
                saveStatus === 'success'
                  ? 'bg-green-600 text-white'
                  : saveStatus === 'error'
                  ? 'bg-red-600 text-white'
                  : saveStatus === 'saving'
                  ? 'bg-gray-400 text-white cursor-wait'
                  : 'bg-gray-900 text-white hover:bg-gray-800'
              }`}
            >
              {saveStatus === 'saving' ? (
                <>
                  <i className="ri-loader-4-line animate-spin"></i>
                  保存中
                </>
              ) : saveStatus === 'success' ? (
                <>
                  <i className="ri-check-line"></i>
                  保存完了
                </>
              ) : saveStatus === 'error' ? (
                <>
                  <i className="ri-error-warning-line"></i>
                  エラー
                </>
              ) : isTauri && saveFolder && saveFolder.trim() !== '' ? (
                <>
                  <i className="ri-save-line"></i>
                  保存
                </>
              ) : (
                <>
                  <i className="ri-download-line"></i>
                  ダウンロード
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <div className="p-4">
        {!script ? (
          <div className="py-12 flex items-center justify-center">
            <div className="text-center text-gray-400">
              <i className="ri-file-code-line text-5xl mb-2"></i>
              <p className="text-sm text-gray-600">スクリプト未生成</p>
              <p className="text-xs text-gray-500 mt-1">上部で設定を入力して「生成」をクリック</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="inline-block bg-gray-900 text-white text-xs font-medium px-2 py-1 rounded">
                  {getLanguageLabel()}
                </span>
                {fileName && fileName.trim() !== '' && (
                  <span className="text-xs text-gray-600">
                    <i className="ri-file-text-line"></i> {fileName}
                  </span>
                )}
              </div>
              <span className="text-xs text-gray-500">
                {script.split('\n').length} 行
              </span>
            </div>

            <div className="bg-gray-900 rounded p-3 overflow-x-auto max-h-96">
              <pre className="text-xs text-gray-100 font-mono leading-relaxed">
                <code>{script}</code>
              </pre>
            </div>

            <div className="text-xs text-gray-600 bg-gray-50 rounded p-2.5 border border-gray-200">
              <div className="space-y-1">
                {saveFolder && saveFolder.trim() !== '' && (
                  <p className="flex items-start gap-1">
                    <i className="ri-folder-line text-gray-400 mt-0.5 flex-shrink-0"></i>
                    <span><strong>保存先:</strong> {saveFolder}</span>
                  </p>
                )}
                <p className="flex items-start gap-1">
                  <i className="ri-information-line text-gray-400 mt-0.5 flex-shrink-0"></i>
                  <span>ダウンロードしたスクリプトを実行してください。定期実行はタスクスケジューラーまたはcronで設定可能です。</span>
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
