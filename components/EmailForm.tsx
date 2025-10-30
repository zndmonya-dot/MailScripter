'use client'

import { useState } from 'react'
import { EmailConfig, ScriptType } from '@/types'
import { Preset } from '@/lib/useEmailConfig'
import { useTauri, selectFolder } from '@/lib/useTauri'

interface EmailFormProps {
  config: EmailConfig
  onChange: (config: EmailConfig) => void
  scriptType: ScriptType
  onScriptTypeChange: (type: ScriptType) => void
  onGenerate: () => void
  presets: Preset[]
  onSaveAsPreset: (name: string) => void
  onLoadPreset: (id: string) => void
  onDeletePreset: (id: string) => void
  onRenamePreset: (id: string, newName: string) => void
  onReorderPresets: (newOrder: Preset[]) => void
}

export default function EmailForm({
  config,
  onChange,
  scriptType,
  onScriptTypeChange,
  onGenerate,
  presets,
  onSaveAsPreset,
  onLoadPreset,
  onDeletePreset,
  onRenamePreset,
  onReorderPresets,
}: EmailFormProps) {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('')
  const [presetName, setPresetName] = useState('')
  const [showPresetManager, setShowPresetManager] = useState(false)
  const [editingPresetId, setEditingPresetId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')
  const isTauri = useTauri()

  const handleChange = (field: keyof EmailConfig, value: any) => {
    onChange({ ...config, [field]: value })
  }

  const handleSelectFolder = async () => {
    const folder = await selectFolder()
    if (folder) {
      handleChange('saveFolder', folder)
    }
  }

  const handleLoadPreset = (presetId: string) => {
    if (presetId) {
      onLoadPreset(presetId)
      setSelectedPresetId(presetId)
    }
  }

  const handleSavePreset = () => {
    if (presetName.trim()) {
      onSaveAsPreset(presetName.trim())
      setPresetName('')
    }
  }

  const handleStartEdit = (preset: Preset) => {
    setEditingPresetId(preset.id)
    setEditingName(preset.name)
  }

  const handleSaveEdit = () => {
    if (editingPresetId && editingName.trim()) {
      onRenamePreset(editingPresetId, editingName.trim())
      setEditingPresetId(null)
      setEditingName('')
    }
  }

  const handleCancelEdit = () => {
    setEditingPresetId(null)
    setEditingName('')
  }

  const handleMoveUp = (index: number) => {
    if (index > 0) {
      const newOrder = [...presets]
      ;[newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]]
      onReorderPresets(newOrder)
    }
  }

  const handleMoveDown = (index: number) => {
    if (index < presets.length - 1) {
      const newOrder = [...presets]
      ;[newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]]
      onReorderPresets(newOrder)
    }
  }

  return (
    <div className="bg-white rounded border border-gray-200 shadow-sm">
      <div className="border-b border-gray-200 px-4 py-2.5 bg-gray-50">
        <h2 className="text-sm font-semibold text-gray-900">設定</h2>
      </div>

      <div className="p-4 space-y-3 flex-1">
        {/* プリセット選択（コンボボックス） */}
        <div className="pb-3 border-b border-gray-100">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-medium text-gray-700 flex items-center gap-1">
              <i className="ri-folder-line"></i>
              プリセット
            </label>
            {presets.length > 0 && (
              <button
                onClick={() => setShowPresetManager(!showPresetManager)}
                className="text-xs text-gray-600 hover:text-gray-900 flex items-center gap-1"
                title="プリセット管理"
              >
                <i className="ri-settings-3-line"></i>
                管理
              </button>
            )}
          </div>
          
          <div className="flex gap-2">
            <select
              value={selectedPresetId}
              onChange={(e) => handleLoadPreset(e.target.value)}
              className="flex-1 px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
            >
              <option value="">新規作成 / プリセットを選択</option>
              {presets.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.name}
                </option>
              ))}
            </select>
          </div>

          {/* プリセット保存 */}
          <div className="flex gap-2 mt-2">
            <input
              type="text"
              placeholder="プリセット名を入力して保存"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSavePreset()}
              className="flex-1 px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
            />
            <button
              onClick={handleSavePreset}
              disabled={!presetName.trim()}
              className={`px-3 py-1.5 text-xs font-medium rounded flex items-center gap-1 ${
                presetName.trim()
                  ? 'bg-gray-900 text-white hover:bg-gray-800'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              <i className="ri-save-line"></i>
              保存
            </button>
          </div>

          {/* プリセット管理パネル */}
          {showPresetManager && presets.length > 0 && (
            <div className="mt-3 p-3 bg-gray-50 rounded border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-gray-700">プリセット一覧</span>
                <button
                  onClick={() => setShowPresetManager(false)}
                  className="text-xs text-gray-500 hover:text-gray-700"
                >
                  <i className="ri-close-line"></i>
                </button>
              </div>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {presets.map((preset, index) => (
                  <div
                    key={preset.id}
                    className="flex items-center gap-2 p-2 bg-white rounded text-xs"
                  >
                    {editingPresetId === preset.id ? (
                      <>
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleSaveEdit()}
                          className="flex-1 px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-900"
                          autoFocus
                        />
                        <button
                          onClick={handleSaveEdit}
                          className="text-green-600 hover:text-green-700 px-1"
                          title="保存"
                        >
                          <i className="ri-check-line"></i>
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="text-gray-400 hover:text-gray-600 px-1"
                          title="キャンセル"
                        >
                          <i className="ri-close-line"></i>
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="flex-1 font-medium text-gray-700">{preset.name}</span>
                        <button
                          onClick={() => handleStartEdit(preset)}
                          className="text-gray-400 hover:text-gray-600 px-1"
                          title="名前変更"
                        >
                          <i className="ri-edit-line"></i>
                        </button>
                        <button
                          onClick={() => handleMoveUp(index)}
                          disabled={index === 0}
                          className={`px-1 ${index === 0 ? 'text-gray-300' : 'text-gray-400 hover:text-gray-600'}`}
                          title="上へ"
                        >
                          <i className="ri-arrow-up-s-line"></i>
                        </button>
                        <button
                          onClick={() => handleMoveDown(index)}
                          disabled={index === presets.length - 1}
                          className={`px-1 ${index === presets.length - 1 ? 'text-gray-300' : 'text-gray-400 hover:text-gray-600'}`}
                          title="下へ"
                        >
                          <i className="ri-arrow-down-s-line"></i>
                        </button>
                        <button
                          onClick={() => onDeletePreset(preset.id)}
                          className="text-gray-400 hover:text-red-600 px-1"
                          title="削除"
                        >
                          <i className="ri-delete-bin-line"></i>
                        </button>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        {/* SMTP */}
        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-2">
            <label className="block text-xs font-medium text-gray-700 mb-1">SMTPサーバー</label>
            <input
              type="text"
              placeholder="mail.yourcompany.local"
              value={config.smtpServer}
              onChange={(e) => handleChange('smtpServer', e.target.value)}
              className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">ポート</label>
            <input
              type="number"
              value={config.smtpPort}
              onChange={(e) => handleChange('smtpPort', parseInt(e.target.value) || 25)}
              className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-gray-700">
          <input
            type="checkbox"
            checked={config.useTLS}
            onChange={(e) => handleChange('useTLS', e.target.checked)}
            className="w-3.5 h-3.5 border-gray-300 rounded text-gray-900 focus:ring-gray-900"
          />
          TLS/STARTTLS使用
        </label>

        {/* アカウント */}
        <div className="space-y-2 pt-2 border-t border-gray-100">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">送信元アドレス</label>
            <input
              type="email"
              placeholder="sender@example.com"
              value={config.senderEmail}
              onChange={(e) => handleChange('senderEmail', e.target.value)}
              className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
            />
          </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  SMTPパスワード <span className="text-gray-400 font-normal">(メールアカウントのパスワード)</span>
                </label>
                <input
                  type="password"
                  placeholder="パスワード"
                  value={config.senderPassword}
                  onChange={(e) => handleChange('senderPassword', e.target.value)}
                  className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
                />
              </div>
              
              {/* パスワード保護モード */}
              <div className="space-y-2 pt-2 border-t border-gray-100">
                <label className="block text-xs font-medium text-gray-700 mb-2 flex items-center gap-1">
                  <i className="ri-shield-keyhole-line"></i>
                  パスワード保護モード
                </label>
                
                <div className="space-y-2">
                  {/* 平文モード */}
                  <label className={`flex items-start gap-2 p-2.5 rounded border cursor-pointer transition-colors ${
                    config.passwordMode === 'plaintext' 
                      ? 'border-orange-400 bg-orange-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}>
                    <input
                      type="radio"
                      name="passwordMode"
                      checked={config.passwordMode === 'plaintext'}
                      onChange={() => handleChange('passwordMode', 'plaintext')}
                      className="mt-0.5 w-3.5 h-3.5 text-gray-900 focus:ring-gray-900"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-medium text-gray-900">平文</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-orange-100 text-orange-700 font-medium">非推奨</span>
                      </div>
                      <p className="text-[10px] text-gray-600 mt-0.5">
                        パスワードがそのままスクリプトに含まれます
                      </p>
                      {config.passwordMode === 'plaintext' && (
                        <p className="text-[10px] text-orange-700 flex items-start gap-1 mt-1 font-medium">
                          <i className="ri-error-warning-line mt-0.5"></i>
                          <span>セキュリティリスクあり。社内環境のみ推奨</span>
                        </p>
                      )}
                    </div>
                  </label>

                  {/* 暗号化（手動入力）モード */}
                  <label className={`flex items-start gap-2 p-2.5 rounded border cursor-pointer transition-colors ${
                    config.passwordMode === 'encrypted-manual' 
                      ? 'border-blue-400 bg-blue-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}>
                    <input
                      type="radio"
                      name="passwordMode"
                      checked={config.passwordMode === 'encrypted-manual'}
                      onChange={() => handleChange('passwordMode', 'encrypted-manual')}
                      className="mt-0.5 w-3.5 h-3.5 text-gray-900 focus:ring-gray-900"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-medium text-gray-900">暗号化（手動入力）</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-green-100 text-green-700 font-medium">推奨</span>
                      </div>
                      <p className="text-[10px] text-gray-600 mt-0.5">
                        スクリプト実行時にマスターキーを手動入力
                      </p>
                      {config.passwordMode === 'encrypted-manual' && (
                        <div className="mt-2 space-y-1.5">
                          <input
                            type="password"
                            placeholder="マスターキーを入力（16文字以上推奨）"
                            value={config.encryptionKey}
                            onChange={(e) => handleChange('encryptionKey', e.target.value)}
                            className="w-full px-2 py-1.5 text-xs border border-blue-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                          />
                          <div className="flex items-start gap-1 text-[10px] text-blue-700">
                            <i className="ri-information-line mt-0.5 flex-shrink-0"></i>
                            <span>対話的実行用。タスクスケジューラーには不向き</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </label>

                  {/* 暗号化（環境変数）モード */}
                  <label className={`flex items-start gap-2 p-2.5 rounded border cursor-pointer transition-colors ${
                    config.passwordMode === 'encrypted-env' 
                      ? 'border-green-400 bg-green-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}>
                    <input
                      type="radio"
                      name="passwordMode"
                      checked={config.passwordMode === 'encrypted-env'}
                      onChange={() => handleChange('passwordMode', 'encrypted-env')}
                      className="mt-0.5 w-3.5 h-3.5 text-gray-900 focus:ring-gray-900"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-medium text-gray-900">暗号化（環境変数）</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 font-medium">自動実行用</span>
                      </div>
                      <p className="text-[10px] text-gray-600 mt-0.5">
                        環境変数からマスターキーを読み込み（タスクスケジューラー対応）
                      </p>
                      {config.passwordMode === 'encrypted-env' && (
                        <div className="mt-2 space-y-1.5">
                          <input
                            type="password"
                            placeholder="マスターキーを入力（16文字以上推奨）"
                            value={config.encryptionKey}
                            onChange={(e) => handleChange('encryptionKey', e.target.value)}
                            className="w-full px-2 py-1.5 text-xs border border-green-300 rounded focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500"
                          />
                          <div className="bg-green-50 border border-green-200 rounded p-2 space-y-1">
                            <p className="text-[10px] text-green-900 font-medium flex items-center gap-1">
                              <i className="ri-terminal-box-line"></i>
                              Windows環境変数の設定コマンド
                            </p>
                            <code className="block text-[10px] text-green-800 bg-green-100 px-2 py-1 rounded font-mono">
                              setx MAILSCRIPTER_KEY &quot;YourMasterKey&quot;
                            </code>
                            <p className="text-[10px] text-green-700">
                              設定後、コマンドプロンプトを再起動してください
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </label>
                </div>
              </div>
        </div>

        {/* 送信先 */}
        <div className="space-y-2 pt-2 border-t border-gray-100">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              To（宛先） <span className="text-gray-400 font-normal">(1行1アドレス)</span>
            </label>
            <textarea
              placeholder={"user1@example.com\nuser2@example.com"}
              value={config.recipientTo.join('\n')}
              onChange={(e) => handleChange('recipientTo', e.target.value.split('\n').filter(line => line.trim() !== ''))}
              rows={2}
              className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900 resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                CC <span className="text-gray-400 font-normal">(任意)</span>
              </label>
              <textarea
                placeholder={"cc@example.com"}
                value={config.recipientCc.join('\n')}
                onChange={(e) => handleChange('recipientCc', e.target.value.split('\n').filter(line => line.trim() !== ''))}
                rows={2}
                className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900 resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                BCC <span className="text-gray-400 font-normal">(任意)</span>
              </label>
              <textarea
                placeholder={"bcc@example.com"}
                value={config.recipientBcc.join('\n')}
                onChange={(e) => handleChange('recipientBcc', e.target.value.split('\n').filter(line => line.trim() !== ''))}
                rows={2}
                className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900 resize-none"
              />
            </div>
          </div>
        </div>

        {/* メール内容 */}
        <div className="space-y-2 pt-2 border-t border-gray-100">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              件名 <span className="text-gray-400 font-normal">(変数: {"{YYYYMMDD}"}等)</span>
            </label>
            <input
              type="text"
              placeholder="作業報告書_団体名_{YYYYMMDD}"
              value={config.subject}
              onChange={(e) => handleChange('subject', e.target.value)}
              className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">本文</label>
            <textarea
              placeholder={"○○さん\n\nお疲れ様です。\n○○部　○○G　○○です。\n\n本日の作業報告書を送付いたします。\n\n以上です、よろしくお願いいたします。"}
              value={config.body}
              onChange={(e) => handleChange('body', e.target.value)}
              rows={12}
              className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900 resize-none"
            />
          </div>
        </div>

        {/* 添付ファイル */}
        <div className="pt-2 border-t border-gray-100">
          <label className="block text-xs font-medium text-gray-700 mb-1">
            添付ファイル/フォルダパス <span className="text-gray-400 font-normal">(1行1つ、フォルダ指定で全ファイル添付)</span>
          </label>
          <textarea
            placeholder={"C:\\Documents\\file.pdf\nC:\\Reports\\daily\\"}
            value={config.attachments.join('\n')}
            onChange={(e) => handleChange('attachments', e.target.value.split('\n').filter(line => line.trim() !== ''))}
            rows={2}
            className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900 resize-none"
          />
        </div>

        {/* スクリプト保存設定 */}
        <div className="pt-2 border-t border-gray-100 space-y-2">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              スクリプト保存先フォルダ <span className="text-gray-400 font-normal">(任意)</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="C:\Scripts\Mail\"
                value={config.saveFolder}
                onChange={(e) => handleChange('saveFolder', e.target.value)}
                className="flex-1 px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
              />
              {isTauri && (
                <button
                  onClick={handleSelectFolder}
                  className="px-3 py-1.5 text-xs font-medium border border-gray-300 rounded hover:bg-gray-50 flex items-center gap-1"
                  title="フォルダを選択"
                >
                  <i className="ri-folder-open-line"></i>
                  参照
                </button>
              )}
            </div>
            {!isTauri && (
              <p className="text-[10px] text-gray-500 mt-1">
                ※ブラウザ版では参考情報として表示されます（EXE版ではフォルダ選択可能）
              </p>
            )}
          </div>
        </div>

        {/* スクリプト形式 */}
        <div className="pt-2 border-t border-gray-100">
          <label className="block text-xs font-medium text-gray-700 mb-2">スクリプト形式</label>
          <div className="grid grid-cols-5 gap-1.5">
            {[
              { type: 'python' as ScriptType, icon: 'ri-code-s-slash-line', label: 'Python' },
              { type: 'nodejs' as ScriptType, icon: 'ri-nodejs-line', label: 'Node' },
              { type: 'powershell' as ScriptType, icon: 'ri-terminal-box-line', label: 'PS' },
              { type: 'bash' as ScriptType, icon: 'ri-terminal-line', label: 'Bash' },
              { type: 'batch' as ScriptType, icon: 'ri-windows-line', label: 'Bat' },
            ].map((item) => (
              <button
                key={item.type}
                onClick={() => onScriptTypeChange(item.type)}
                className={`px-2 py-2 text-xs rounded border font-medium ${
                  scriptType === item.type
                    ? 'border-gray-900 bg-gray-900 text-white'
                    : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                }`}
              >
                <i className={`${item.icon} text-base block mb-0.5`}></i>
                <span className="text-[10px]">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 生成ボタン */}
        <button
          onClick={onGenerate}
          className="w-full bg-gray-900 hover:bg-gray-800 text-white font-medium py-2 px-4 rounded text-sm flex items-center justify-center gap-2"
        >
          <i className="ri-code-s-slash-line"></i>
          生成
        </button>

        {/* 注意事項 */}
        <div className="text-[10px] text-gray-500 bg-gray-50 rounded p-2 border border-gray-200">
          <p className="flex items-start gap-1">
            <i className="ri-information-line text-gray-400 mt-0.5 flex-shrink-0"></i>
            <span>変数: {"{YYYYMMDD}"} → 20241030 | フォルダパス → 全ファイル添付</span>
          </p>
        </div>
      </div>
    </div>
  )
}
