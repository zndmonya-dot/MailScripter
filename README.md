# MailScripter

メール自動送信スクリプトを直感的に生成できるツール。完全クライアントサイド処理でプライバシーを保護します。

[![GitHub release](https://img.shields.io/github/v/release/zndmonya-dot/MailScripter)](https://github.com/zndmonya-dot/MailScripter/releases/latest)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## 📥 ダウンロード

**最新版をダウンロード**: [MailScripter v1.0.0](https://github.com/zndmonya-dot/MailScripter/releases/latest)

- **推奨**: `MailScripter_1.0.0_x64-setup.exe` (NSISインストーラー)
- **代替**: `MailScripter_1.0.0_x64_ja-JP.msi` (MSIインストーラー)

## ✨ 主な機能

- ✅ **5つのスクリプト形式対応**: Python / Node.js / PowerShell / Bash / Batch
- 🔐 **パスワード暗号化**: AES-256-GCMによる安全なパスワード管理
  - 平文モード（非推奨、社内限定）
  - 暗号化（手動入力）- 対話実行用
  - 暗号化（環境変数）- タスクスケジューラー対応 ✅
- 👥 **To/CC/BCC対応**: 複数の宛先に同時送信可能
- 🕐 **動的変数**: 日付・時刻を自動挿入（例: `{YYYYMMDD}` → `20241030`）
- 📎 **フォルダ添付**: フォルダパス指定で全ファイルを自動添付
- 📁 **プリセット管理**: よく使う設定を保存・呼び出し
- 🔒 **完全クライアントサイド**: データはブラウザ内のみで処理
- 💻 **EXE版**: フォルダ選択・直接保存機能付き
- ⏰ **タスクスケジューラー対応**: 環境変数経由で無人実行可能

## クイックスタート

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 開発サーバー起動（ブラウザ版）

```bash
npm run dev
```

ブラウザで `http://localhost:3000` を開きます。

### 3. EXE版のビルド（Windows）

```bash
build-exe.bat
```

生成されたEXEファイル:
- `src-tauri\target\release\MailBat.exe`
- `src-tauri\target\release\bundle\msi\MailBat_1.0.0_x64_ja-JP.msi`

## 使い方

### 基本的な流れ

1. **プリセット選択**: 既存のプリセットを選択、または新規作成
2. **SMTP設定**: メールサーバー情報を入力
3. **送信先設定**: To/CC/BCCに宛先を入力（複数可）
4. **メール内容**: 件名・本文を入力
5. **スクリプト形式**: Python等から選択
6. **生成**: ボタンクリックでスクリプト生成
7. **保存**: ダウンロード（またはEXE版では直接保存）

### SMTP設定例

#### 内部SMTPサーバー（推奨）

```
SMTPサーバー: mail.yourcompany.local
ポート: 25
TLS: オン（環境に応じて）
```

#### Gmail（外部サービス）

```
SMTPサーバー: smtp.gmail.com
ポート: 587
TLS: オン
パスワード: アプリパスワード（※Googleアカウント設定で生成）
```

> **注意**: Gmailを使用する場合は、通常のパスワードではなく「アプリパスワード」が必要です。
> [Googleアカウント](https://myaccount.google.com/) → セキュリティ → 2段階認証プロセス → アプリパスワード

### 動的変数の使用

件名や本文に以下の変数を使用できます。スクリプト実行時に自動置換されます。

| 変数 | 出力例 | 説明 |
|------|--------|------|
| `{YYYYMMDD}` | 20241030 | 年月日（8桁） |
| `{YYYY-MM-DD}` | 2024-10-30 | 年月日（ハイフン区切り） |
| `{YYYY/MM/DD}` | 2024/10/30 | 年月日（スラッシュ区切り） |
| `{HHMMSS}` | 143025 | 時分秒（6桁） |
| `{HH:MM:SS}` | 14:30:25 | 時分秒（コロン区切り） |
| `{TIMESTAMP}` | 2024-10-30 14:30:25 | タイムスタンプ |
| `{YYYY}` | 2024 | 年 |
| `{MM}` | 10 | 月 |
| `{DD}` | 30 | 日 |
| `{HH}` | 14 | 時 |

**使用例:**

```
件名: 作業報告書_団体A_{YYYYMMDD}
→ 実行時: 作業報告書_団体A_20241030

本文:
{YYYY}年{MM}月{DD}日の報告書を送付します。
→ 実行時: 2024年10月30日の報告書を送付します。
```

### 添付ファイル・フォルダ

#### 個別ファイル指定

```
C:\Documents\report.pdf
C:\Documents\data.xlsx
```

#### フォルダ指定（全ファイル添付）

```
C:\Reports\daily\
```

フォルダを指定すると、フォルダ内の全ファイルが自動的に添付されます。

### プリセット管理

よく使う設定を保存して再利用できます。

#### プリセットの保存

1. 設定を入力
2. 「プリセット名」欄に名前を入力（例: `団体A_日次`）
3. 「保存」ボタンをクリック

#### プリセットの読み込み

1. プリセットドロップダウンから選択
2. 設定が自動入力される
3. パスワードのみ再入力が必要

#### プリセットの編集

1. 「管理」ボタンをクリック
2. 編集アイコンで名前変更
3. ↑↓アイコンで並び替え
4. ゴミ箱アイコンで削除

## EXE版の追加機能

### フォルダ選択

「参照」ボタンでフォルダ選択ダイアログが開きます。

```
スクリプト保存先フォルダ: [C:\Scripts\Mail\] [参照]
                                              ↑ クリックでダイアログ表示
```

### 直接保存

保存先フォルダを指定している場合、「保存」ボタンで直接保存できます。

- **保存先指定あり**: `C:\Scripts\Mail\団体A_日次.py` に直接保存
- **保存先未指定**: 名前を付けて保存ダイアログ表示
- **ブラウザ版**: ダウンロードフォルダにダウンロード

## スクリプトの実行

### Python

```bash
python mail_sender.py
```

必要なパッケージ: 標準ライブラリのみ（追加インストール不要）

### Node.js

```bash
npm install nodemailer
node mail_sender.js
```

### PowerShell

```powershell
powershell -ExecutionPolicy Bypass -File mail_sender.ps1
```

### Bash

```bash
sudo apt-get install sendemail  # 初回のみ
bash mail_sender.sh
```

### Batch

```cmd
mail_sender.bat
```

## 定期実行の設定

### Windows（タスクスケジューラー）

1. タスクスケジューラーを開く
2. 「基本タスクの作成」
3. トリガー: 毎日 9:00 等
4. 操作: プログラムの開始
   - プログラム: `python`
   - 引数: `C:\Scripts\mail_sender.py`
5. 完了

### Linux/Mac（cron）

```bash
crontab -e
```

```
# 毎日9時に実行
0 9 * * * /usr/bin/python3 /home/user/scripts/mail_sender.py
```

## セキュリティ

### パスワード暗号化機能 🔐

MailScripterはパスワードを安全に扱うため、**AES-256-GCM暗号化**を採用しています。

#### 暗号化の仕組み

1. **暗号化時（スクリプト生成時）**
   - パスワードをAES-256-GCMで暗号化
   - マスターキー（あなたが設定）を使用
   - 暗号化されたパスワードがスクリプトに埋め込まれる

2. **復号化時（スクリプト実行時）**
   - スクリプト実行時にマスターキーを入力
   - 自動的に復号化してSMTP認証に使用
   - マスターキーが正しくないと実行できない

#### 使い方

1. **暗号化を有効にする（推奨）**
   ```
   ☑ 🔐 パスワードを暗号化（推奨）
   マスターキー: **************** (16文字以上推奨)
   ```

2. **スクリプトを生成**
   - パスワードが暗号化されてスクリプトに埋め込まれる
   - スクリプトファイルを開いても解読不可能

3. **スクリプトを実行**
   ```bash
   python mail_sender.py
   🔐 パスワード復号化のためマスターキーを入力してください
   マスターキー: ****************
   ✓ パスワードを復号化しました
   ```

#### セキュリティレベル比較

| 方式 | セキュリティ | 利便性 | 推奨度 |
|------|------------|--------|--------|
| **暗号化** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ✅ 推奨 |
| 平文 | ⭐ | ⭐⭐⭐⭐⭐ | ❌ 非推奨 |

#### 必要なライブラリ

**Python:**
```bash
pip install cryptography
```

**Node.js:**
```bash
# crypto は標準ライブラリなので不要
```

**PowerShell / Bash / Batch:**
```
# 標準機能で対応
```

### パスワードの取り扱い

- ✅ **LocalStorageには保存されません**（次回起動時に再入力が必要）
- ✅ **暗号化されてスクリプトに含まれます**（復号化にマスターキーが必要）
- ⚠️ 暗号化を無効にすると平文で含まれます（非推奨）
- ⚠️ 生成したスクリプトファイルは適切に管理してください

### 推奨事項

1. ✅ **パスワード暗号化を有効にする**（デフォルト）
2. ✅ 強固なマスターキーを使用（16文字以上、英数字記号混在）
3. ✅ マスターキーは安全に管理
4. スクリプトファイルのアクセス権限を制限
5. 機密性の高い環境では内部SMTPサーバーを使用
6. 定期的なパスワード変更
7. スクリプトファイルをバージョン管理システムにコミットしない

## トラブルシューティング

### Gmail使用時のエラー

**エラー**: `Authentication failed`

**解決策**:
1. 通常のパスワードではなく「アプリパスワード」を使用
2. Googleアカウントで2段階認証を有効化
3. アプリパスワードを生成して使用

### 内部SMTP使用時のエラー

**エラー**: `Connection refused`

**解決策**:
1. SMTPサーバーアドレスが正しいか確認
2. ポート番号を確認（通常25または587）
3. ファイアウォール設定を確認
4. VPN接続が必要な場合は接続を確認

### 添付ファイルエラー

**エラー**: `File not found`

**解決策**:
1. ファイルパスが正しいか確認
2. Windows: バックスラッシュ `\` を使用
3. Unix: スラッシュ `/` を使用
4. フォルダパスは末尾に区切り文字を付ける

## プロジェクト構成

```
mailscripter/
├── app/                      # Next.jsアプリケーション
│   ├── page.tsx             # メインページ
│   ├── layout.tsx           # レイアウト
│   └── globals.css          # グローバルCSS
├── components/              # Reactコンポーネント
│   ├── EmailForm.tsx        # メール設定フォーム
│   └── ScriptPreview.tsx    # スクリプトプレビュー
├── lib/                     # ユーティリティ
│   ├── scriptGenerator.ts   # スクリプト生成ロジック
│   ├── useEmailConfig.ts    # 設定管理フック
│   └── useTauri.ts          # Tauri API ラッパー
├── types/                   # TypeScript型定義
│   └── index.ts
├── src-tauri/               # Tauriデスクトップアプリ設定
│   ├── tauri.conf.json
│   └── src/
├── build-exe.bat            # Windows EXEビルドスクリプト
├── package.json
└── README.md
```

## 技術スタック

- **フロントエンド**: Next.js 14, React 18, TypeScript
- **スタイリング**: Tailwind CSS, Material Design 3
- **アイコン**: Remixicon
- **デスクトップ**: Tauri 1.5
- **ストレージ**: LocalStorage（ブラウザ版）

## ライセンス

MIT License

## 開発者向け

### コマンド一覧

```bash
npm run dev          # 開発サーバー起動
npm run build        # プロダクションビルド
npm run start        # プロダクションサーバー起動
npm run lint         # Lintチェック
npm run tauri:dev    # Tauri開発モード
npm run tauri:build  # Tauriビルド（EXE生成）
```

### コードスタイル

- TypeScript strict mode
- ESLint + Next.js推奨設定
- コメントは日本語で記述
- 関数・変数名は英語camelCase

## サポート

問題が発生した場合:
1. このREADMEのトラブルシューティングセクションを確認
2. ブラウザコンソールのエラーメッセージを確認
3. 生成されたスクリプトの実行ログを確認

---

**MailScripter** - シンプルで強力なメール自動送信スクリプト生成ツール
