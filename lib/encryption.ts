/**
 * パスワード暗号化ユーティリティ
 * 
 * AES-256-GCM方式でパスワードを暗号化します。
 * ブラウザ環境で動作する軽量な実装です。
 */

import { ScriptType } from '@/types'

/**
 * パスワードをAES-256で暗号化
 * 
 * @param password - 暗号化するパスワード
 * @param masterKey - 暗号化マスターキー（16文字以上推奨）
 * @returns Base64エンコードされた暗号化データ
 */
export async function encryptPassword(password: string, masterKey: string): Promise<string> {
  if (!password || !masterKey) {
    throw new Error('パスワードとマスターキーは必須です')
  }

  try {
    // マスターキーからCryptoKeyを生成
    const encoder = new TextEncoder()
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      encoder.encode(masterKey.padEnd(32, '0').substring(0, 32)),
      { name: 'PBKDF2' },
      false,
      ['deriveBits', 'deriveKey']
    )

    const salt = crypto.getRandomValues(new Uint8Array(16))
    
    const key = await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt']
    )

    // IV（初期化ベクトル）を生成
    const iv = crypto.getRandomValues(new Uint8Array(12))

    // パスワードを暗号化
    const encryptedData = await crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: iv
      },
      key,
      encoder.encode(password)
    )

    // salt + iv + 暗号化データを結合してBase64エンコード
    const combined = new Uint8Array(salt.length + iv.length + encryptedData.byteLength)
    combined.set(salt, 0)
    combined.set(iv, salt.length)
    combined.set(new Uint8Array(encryptedData), salt.length + iv.length)

    // Uint8ArrayをBase64に変換（iteratorを使わない方法）
    let binary = ''
    for (let i = 0; i < combined.length; i++) {
      binary += String.fromCharCode(combined[i])
    }
    return btoa(binary)
  } catch (error) {
    console.error('暗号化エラー:', error)
    throw new Error('パスワードの暗号化に失敗しました')
  }
}

/**
 * 暗号化されたパスワードを復号化（スクリプト生成用のコード）
 * 
 * 各言語ごとの復号化コードを生成します
 */
export function getDecryptionCode(scriptType: ScriptType, encryptedPassword: string, useEnvVar: boolean = false): string {
  switch (scriptType) {
    case 'python':
      return generatePythonDecryption(encryptedPassword, useEnvVar)
    case 'nodejs':
      return generateNodeDecryption(encryptedPassword, useEnvVar)
    case 'powershell':
      return generatePowerShellDecryption(encryptedPassword, useEnvVar)
    case 'bash':
      return generateBashDecryption(encryptedPassword, useEnvVar)
    case 'batch':
      return generateBatchDecryption(encryptedPassword, useEnvVar)
    default:
      return ''
  }
}

function generatePythonDecryption(encryptedPassword: string, useEnvVar: boolean = false): string {
  const envVarCode = useEnvVar ? `
# 環境変数からマスターキーを取得（タスクスケジューラー対応）
MASTER_KEY = os.environ.get('MAILSCRIPTER_KEY')
if not MASTER_KEY:
    print("✗ エラー: 環境変数 MAILSCRIPTER_KEY が設定されていません")
    print("設定方法（Windows）: setx MAILSCRIPTER_KEY \\"YourMasterKey\\"")
    print("設定方法（Linux/Mac）: export MAILSCRIPTER_KEY=\\"YourMasterKey\\"")
    exit(1)
print("✓ 環境変数からマスターキーを読み込みました")
` : `
# 実行時にマスターキーを入力
print("🔐 パスワード復号化のためマスターキーを入力してください")
MASTER_KEY = getpass.getpass("マスターキー: ")
`

  return `
# パスワード復号化関数
import base64
import os
import getpass
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

def decrypt_password(encrypted_b64, master_key):
    """暗号化されたパスワードを復号化"""
    # Base64デコード
    combined = base64.b64decode(encrypted_b64)
    salt = combined[:16]
    iv = combined[16:28]
    encrypted_data = combined[28:]
    
    # マスターキーから鍵を生成
    key_material = master_key.encode('utf-8').ljust(32, b'0')[:32]
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=salt,
        iterations=100000
    )
    key = kdf.derive(key_material)
    
    # 復号化
    aesgcm = AESGCM(key)
    decrypted = aesgcm.decrypt(iv, encrypted_data, None)
    return decrypted.decode('utf-8')

# 暗号化されたパスワード
ENCRYPTED_PASSWORD = "${encryptedPassword}"
${envVarCode}
try:
    SENDER_PASSWORD = decrypt_password(ENCRYPTED_PASSWORD, MASTER_KEY)
    print("✓ パスワードを復号化しました")
except Exception as e:
    print(f"✗ 復号化に失敗しました: {e}")
    print("マスターキーが正しいか確認してください")
    exit(1)
`
}

function generateNodeDecryption(encryptedPassword: string, useEnvVar: boolean = false): string {
  const envVarCode = useEnvVar ? `
// 環境変数からマスターキーを取得（タスクスケジューラー対応）
const MASTER_KEY = process.env.MAILSCRIPTER_KEY;
if (!MASTER_KEY) {
  console.error('✗ エラー: 環境変数 MAILSCRIPTER_KEY が設定されていません');
  console.error('設定方法（Windows）: setx MAILSCRIPTER_KEY "YourMasterKey"');
  console.error('設定方法（Linux/Mac）: export MAILSCRIPTER_KEY="YourMasterKey"');
  process.exit(1);
}
console.log('✓ 環境変数からマスターキーを読み込みました');
` : `
// 実行時にマスターキーを入力
async function getMasterKey() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  return new Promise((resolve) => {
    console.log('🔐 パスワード復号化のためマスターキーを入力してください');
    rl.question('マスターキー: ', (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}
`

  return `
// パスワード復号化関数
const crypto = require('crypto');
const readline = require('readline');

function decryptPassword(encryptedB64, masterKey) {
  // Base64デコード
  const combined = Buffer.from(encryptedB64, 'base64');
  const salt = combined.slice(0, 16);
  const iv = combined.slice(16, 28);
  const encryptedData = combined.slice(28);
  
  // マスターキーから鍵を生成
  const keyMaterial = Buffer.from(masterKey.padEnd(32, '0').substring(0, 32));
  const key = crypto.pbkdf2Sync(keyMaterial, salt, 100000, 32, 'sha256');
  
  // 復号化
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(encryptedData.slice(-16));
  
  let decrypted = decipher.update(encryptedData.slice(0, -16));
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  
  return decrypted.toString('utf-8');
}

// 暗号化されたパスワード
const ENCRYPTED_PASSWORD = '${encryptedPassword}';
${envVarCode}
let SENDER_PASSWORD;

${useEnvVar ? `
// 環境変数から復号化（同期処理）
try {
  SENDER_PASSWORD = decryptPassword(ENCRYPTED_PASSWORD, MASTER_KEY);
  console.log('✓ パスワードを復号化しました');
} catch (error) {
  console.error('✗ 復号化に失敗しました:', error.message);
  console.error('マスターキーが正しいか確認してください');
  process.exit(1);
}
` : `
// 非同期でマスターキーを取得して復号化
(async () => {
  try {
    const MASTER_KEY = await getMasterKey();
    SENDER_PASSWORD = decryptPassword(ENCRYPTED_PASSWORD, MASTER_KEY);
    console.log('✓ パスワードを復号化しました');
    
    // ここから通常のメール送信処理
    await sendEmail();
  } catch (error) {
    console.error('✗ 復号化に失敗しました:', error.message);
    console.error('マスターキーが正しいか確認してください');
    process.exit(1);
  }
})();

async function sendEmail() {
`}
`
}

function generatePowerShellDecryption(encryptedPassword: string, useEnvVar: boolean = false): string {
  const envVarCode = useEnvVar ? `
# 環境変数からマスターキーを取得（タスクスケジューラー対応）
$MASTER_KEY = $env:MAILSCRIPTER_KEY
if (-not $MASTER_KEY) {
    Write-Error "✗ エラー: 環境変数 MAILSCRIPTER_KEY が設定されていません"
    Write-Host "設定方法: setx MAILSCRIPTER_KEY \`"YourMasterKey\`""
    exit 1
}
Write-Host "✓ 環境変数からマスターキーを読み込みました"
` : `
# 実行時にマスターキーを入力
Write-Host "🔐 パスワード復号化のためマスターキーを入力してください"
$MASTER_KEY = Read-Host "マスターキー" -AsSecureString
$MASTER_KEY = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto([System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($MASTER_KEY))
`

  return `
# パスワード復号化関数
function Decrypt-Password {
    param(
        [string]$EncryptedB64,
        [string]$MasterKey
    )
    
    try {
        # Base64デコード
        $combined = [Convert]::FromBase64String($EncryptedB64)
        $salt = $combined[0..15]
        $iv = $combined[16..27]
        $encryptedData = $combined[28..($combined.Length-1)]
        
        # マスターキーから鍵を生成
        $keyMaterial = [System.Text.Encoding]::UTF8.GetBytes($MasterKey.PadRight(32, '0').Substring(0, 32))
        $pbkdf2 = New-Object System.Security.Cryptography.Rfc2898DeriveBytes($keyMaterial, $salt, 100000)
        $key = $pbkdf2.GetBytes(32)
        
        # AES復号化
        $aes = [System.Security.Cryptography.Aes]::Create()
        $aes.Key = $key
        $aes.IV = $iv
        $aes.Mode = [System.Security.Cryptography.CipherMode]::GCM
        
        $decryptor = $aes.CreateDecryptor()
        $decrypted = $decryptor.TransformFinalBlock($encryptedData, 0, $encryptedData.Length)
        
        return [System.Text.Encoding]::UTF8.GetString($decrypted)
    }
    catch {
        throw "復号化に失敗しました: $_"
    }
}

# 暗号化されたパスワード
$ENCRYPTED_PASSWORD = "${encryptedPassword}"
${envVarCode}
try {
    $senderPassword = Decrypt-Password -EncryptedB64 $ENCRYPTED_PASSWORD -MasterKey $MASTER_KEY
    Write-Host "✓ パスワードを復号化しました" -ForegroundColor Green
}
catch {
    Write-Host "✗ 復号化に失敗しました: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "マスターキーが正しいか確認してください" -ForegroundColor Yellow
    exit 1
}
`
}

function generateBashDecryption(encryptedPassword: string, useEnvVar: boolean = false): string {
  const envVarCode = useEnvVar ? `
# 環境変数からマスターキーを取得（cron対応）
if [ -z "$MAILSCRIPTER_KEY" ]; then
    echo "✗ エラー: 環境変数 MAILSCRIPTER_KEY が設定されていません"
    echo "設定方法: export MAILSCRIPTER_KEY=\\"YourMasterKey\\""
    exit 1
fi
MASTER_KEY="$MAILSCRIPTER_KEY"
echo "✓ 環境変数からマスターキーを読み込みました"
` : `
# 実行時にマスターキーを入力
echo "🔐 パスワード復号化のためマスターキーを入力してください"
read -sp "マスターキー: " MASTER_KEY
echo ""
`

  return `
# パスワード復号化関数
decrypt_password() {
    local encrypted_b64="$1"
    local master_key="$2"
    
    # opensslを使用して復号化
    echo "$encrypted_b64" | base64 -d | openssl enc -d -aes-256-gcm -pass pass:"$master_key" 2>/dev/null
}

# 暗号化されたパスワード
ENCRYPTED_PASSWORD="${encryptedPassword}"
${envVarCode}
# パスワードを復号化
SENDER_PASSWORD=$(decrypt_password "$ENCRYPTED_PASSWORD" "$MASTER_KEY")

if [ -z "$SENDER_PASSWORD" ]; then
    echo "✗ 復号化に失敗しました"
    echo "マスターキーが正しいか確認してください"
    exit 1
fi

echo "✓ パスワードを復号化しました"
`
}

function generateBatchDecryption(encryptedPassword: string, useEnvVar: boolean = false): string {
  const envVarCode = useEnvVar ? `
REM 環境変数からマスターキーを取得（タスクスケジューラー対応）
if not defined MAILSCRIPTER_KEY (
    echo ✗ エラー: 環境変数 MAILSCRIPTER_KEY が設定されていません
    echo 設定方法: setx MAILSCRIPTER_KEY "YourMasterKey"
    exit /b 1
)
set MASTER_KEY=%MAILSCRIPTER_KEY%
echo ✓ 環境変数からマスターキーを読み込みました
` : `
REM 実行時にマスターキーを入力
echo 🔐 パスワード復号化のためマスターキーを入力してください
set /p MASTER_KEY="マスターキー: "
`

  return `
REM パスワード復号化（PowerShell経由）
REM 暗号化されたパスワード
set "ENCRYPTED_PASSWORD=${encryptedPassword}"
${envVarCode}
REM 復号化（PowerShellを使用）
powershell -Command "$encrypted='%ENCRYPTED_PASSWORD%'; $key='%MASTER_KEY%'; [復号化処理]"
`
}
