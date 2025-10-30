import { EmailConfig, ScriptType } from '@/types'

export function generateScript(config: EmailConfig, scriptType: ScriptType): string {
  switch (scriptType) {
    case 'python':
      return generatePythonScript(config)
    case 'nodejs':
      return generateNodeJsScript(config)
    case 'powershell':
      return generatePowerShellScript(config)
    case 'bash':
      return generateBashScript(config)
    case 'batch':
      return generateBatchScript(config)
    default:
      return ''
  }
}

function generatePythonScript(config: EmailConfig): string {
  const {
    smtpServer,
    smtpPort,
    useTLS,
    senderEmail,
    senderPassword,
    recipientTo,
    recipientCc,
    recipientBcc,
    subject,
    body,
    attachments,
  } = config

  const attachmentsList = attachments.map(path => `"${path}"`).join(', ')
  const toList = recipientTo.map(email => `"${email}"`).join(', ')
  const ccList = recipientCc.map(email => `"${email}"`).join(', ')
  const bccList = recipientBcc.map(email => `"${email}"`).join(', ')

  return `#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
メール自動送信スクリプト
MailScripter で生成されました
"""

import smtplib
import os
import glob
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.base import MIMEBase
from email import encoders
from datetime import datetime

# メール設定
SMTP_SERVER = "${smtpServer}"
SMTP_PORT = ${smtpPort}
USE_TLS = ${useTLS ? 'True' : 'False'}
SENDER_EMAIL = "${senderEmail}"
SENDER_PASSWORD = "${senderPassword}"
RECIPIENT_TO = [${toList}]
RECIPIENT_CC = [${ccList}]
RECIPIENT_BCC = [${bccList}]
SUBJECT_TEMPLATE = "${subject}"
BODY_TEMPLATE = """${body}"""
ATTACHMENT_PATHS = [${attachmentsList}]

def replace_variables(text):
    """変数を実行時の値に置き換える"""
    now = datetime.now()
    replacements = {
        '{YYYYMMDD}': now.strftime('%Y%m%d'),
        '{YYYY-MM-DD}': now.strftime('%Y-%m-%d'),
        '{YYYY/MM/DD}': now.strftime('%Y/%m/%d'),
        '{HHMMSS}': now.strftime('%H%M%S'),
        '{HH:MM:SS}': now.strftime('%H:%M:%S'),
        '{TIMESTAMP}': now.strftime('%Y-%m-%d %H:%M:%S'),
        '{YYYY}': now.strftime('%Y'),
        '{MM}': now.strftime('%m'),
        '{DD}': now.strftime('%d'),
        '{HH}': now.strftime('%H'),
    }
    for key, value in replacements.items():
        text = text.replace(key, value)
    return text

def get_attachment_files(paths):
    """ファイル/フォルダパスから実際のファイルリストを取得"""
    files = []
    for path in paths:
        if not path:
            continue
        # フォルダの場合
        if os.path.isdir(path):
            folder_files = glob.glob(os.path.join(path, '*'))
            file_list = [f for f in folder_files if os.path.isfile(f)]
            files.extend(file_list)
            print(f"フォルダ: {path} ({len(file_list)}ファイル)")
        # ファイルの場合
        elif os.path.exists(path):
            files.append(path)
        else:
            print(f"警告: パスが見つかりません: {path}")
    return files

def send_email():
    """メールを送信する"""
    try:
        # 変数を置き換え
        subject = replace_variables(SUBJECT_TEMPLATE)
        body = replace_variables(BODY_TEMPLATE)

        # メッセージの作成
        message = MIMEMultipart()
        message["From"] = SENDER_EMAIL
        message["To"] = ", ".join(RECIPIENT_TO)
        if RECIPIENT_CC:
            message["Cc"] = ", ".join(RECIPIENT_CC)
        if RECIPIENT_BCC:
            message["Bcc"] = ", ".join(RECIPIENT_BCC)
        message["Subject"] = subject
        
        # 本文を追加
        message.attach(MIMEText(body, "plain", "utf-8"))
        
        # 添付ファイルを取得して追加
        attachment_files = get_attachment_files(ATTACHMENT_PATHS)
        for file_path in attachment_files:
            with open(file_path, "rb") as attachment:
                part = MIMEBase("application", "octet-stream")
                part.set_payload(attachment.read())
            
            encoders.encode_base64(part)
            part.add_header(
                "Content-Disposition",
                f"attachment; filename= {os.path.basename(file_path)}",
            )
            message.attach(part)
            print(f"添付: {file_path}")
        
        # 全受信者リスト
        all_recipients = RECIPIENT_TO + RECIPIENT_CC + RECIPIENT_BCC
        
        # SMTPサーバーに接続
        ${useTLS ? 'server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)' : 'server = smtplib.SMTP_SSL(SMTP_SERVER, SMTP_PORT)'}
        ${useTLS ? 'server.starttls()' : ''}
        
        # ログイン
        server.login(SENDER_EMAIL, SENDER_PASSWORD)
        
        # メール送信
        server.sendmail(SENDER_EMAIL, all_recipients, message.as_string())
        
        # 接続を閉じる
        server.quit()
        
        print(f"[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] メールを送信しました: To={len(RECIPIENT_TO)}, Cc={len(RECIPIENT_CC)}, Bcc={len(RECIPIENT_BCC)}")
        return True
        
    except Exception as e:
        print(f"[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] エラー: {str(e)}")
        return False

if __name__ == "__main__":
    send_email()
`
}

function generateNodeJsScript(config: EmailConfig): string {
  const {
    smtpServer,
    smtpPort,
    useTLS,
    senderEmail,
    senderPassword,
    recipientTo,
    recipientCc,
    recipientBcc,
    subject,
    body,
    attachments,
  } = config

  const attachmentsList = attachments.map(path => `"${path}"`).join(', ')
  const toList = recipientTo.map(email => `"${email}"`).join(', ')
  const ccList = recipientCc.map(email => `"${email}"`).join(', ')
  const bccList = recipientBcc.map(email => `"${email}"`).join(', ')

  return `/**
 * メール自動送信スクリプト
 * MailScripter で生成されました
 * 
 * 必要なパッケージをインストール:
 * npm install nodemailer
 */

const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

// メール設定
const config = {
  smtpServer: '${smtpServer}',
  smtpPort: ${smtpPort},
  useTLS: ${useTLS},
  senderEmail: '${senderEmail}',
  senderPassword: '${senderPassword}',
  recipientTo: [${toList}],
  recipientCc: [${ccList}],
  recipientBcc: [${bccList}],
  subjectTemplate: \`${subject}\`,
  bodyTemplate: \`${body}\`,
  attachmentPaths: [${attachmentsList}]
};

/**
 * 変数を実行時の値に置き換える
 */
function replaceVariables(text) {
  const now = new Date();
  const pad = (n) => n.toString().padStart(2, '0');
  
  const replacements = {
    '{YYYYMMDD}': \`\${now.getFullYear()}\${pad(now.getMonth() + 1)}\${pad(now.getDate())}\`,
    '{YYYY-MM-DD}': \`\${now.getFullYear()}-\${pad(now.getMonth() + 1)}-\${pad(now.getDate())}\`,
    '{YYYY/MM/DD}': \`\${now.getFullYear()}/\${pad(now.getMonth() + 1)}/\${pad(now.getDate())}\`,
    '{HHMMSS}': \`\${pad(now.getHours())}\${pad(now.getMinutes())}\${pad(now.getSeconds())}\`,
    '{HH:MM:SS}': \`\${pad(now.getHours())}:\${pad(now.getMinutes())}:\${pad(now.getSeconds())}\`,
    '{TIMESTAMP}': now.toISOString().replace('T', ' ').substring(0, 19),
    '{YYYY}': now.getFullYear().toString(),
    '{MM}': pad(now.getMonth() + 1),
    '{DD}': pad(now.getDate()),
    '{HH}': pad(now.getHours()),
  };
  
  let result = text;
  for (const [key, value] of Object.entries(replacements)) {
    result = result.replace(new RegExp(key.replace(/[{}]/g, '\\\\$&'), 'g'), value);
  }
  return result;
}

/**
 * ファイル/フォルダパスから実際のファイルリストを取得
 */
function getAttachmentFiles(paths) {
  const files = [];
  
  for (const filePath of paths) {
    if (!filePath) continue;
    
    try {
      const stats = fs.statSync(filePath);
      
      // フォルダの場合
      if (stats.isDirectory()) {
        const dirFiles = fs.readdirSync(filePath);
        for (const file of dirFiles) {
          const fullPath = path.join(filePath, file);
          if (fs.statSync(fullPath).isFile()) {
            files.push({ path: fullPath });
          }
        }
        console.log(\`フォルダ: \${filePath} (\${dirFiles.length}ファイル)\`);
      }
      // ファイルの場合
      else if (stats.isFile()) {
        files.push({ path: filePath });
      }
    } catch (error) {
      console.log(\`警告: パスが見つかりません: \${filePath}\`);
    }
  }
  
  return files;
}

/**
 * メールを送信する
 */
async function sendEmail() {
  try {
    // 変数を置き換え
    const subject = replaceVariables(config.subjectTemplate);
    const body = replaceVariables(config.bodyTemplate);

    // トランスポーターの作成
    const transporter = nodemailer.createTransport({
      host: config.smtpServer,
      port: config.smtpPort,
      secure: !config.useTLS, // true for 465, false for other ports
      auth: {
        user: config.senderEmail,
        pass: config.senderPassword
      }
    });

    // 添付ファイルを取得
    const attachmentFiles = getAttachmentFiles(config.attachmentPaths);

    // メールオプションの設定
    const mailOptions = {
      from: config.senderEmail,
      to: config.recipientTo.join(', '),
      cc: config.recipientCc.length > 0 ? config.recipientCc.join(', ') : undefined,
      bcc: config.recipientBcc.length > 0 ? config.recipientBcc.join(', ') : undefined,
      subject: subject,
      text: body,
      attachments: attachmentFiles
    };

    // メール送信
    const info = await transporter.sendMail(mailOptions);
    
    const timestamp = new Date().toISOString();
    console.log(\`[\${timestamp}] メールを送信しました: To=\${config.recipientTo.length}, Cc=\${config.recipientCc.length}, Bcc=\${config.recipientBcc.length}\`);
    console.log(\`Message ID: \${info.messageId}\`);
    if (attachmentFiles.length > 0) {
      console.log(\`添付ファイル数: \${attachmentFiles.length}\`);
      attachmentFiles.forEach(file => console.log(\`  - \${file.path}\`));
    }
    
    return true;
    
  } catch (error) {
    const timestamp = new Date().toISOString();
    console.error(\`[\${timestamp}] エラー: \${error.message}\`);
    return false;
  }
}

// メイン実行
sendEmail()
  .then(() => {
    console.log('スクリプトが正常に完了しました');
    process.exit(0);
  })
  .catch((error) => {
    console.error('スクリプトの実行中にエラーが発生しました:', error);
    process.exit(1);
  });
`
}

function generatePowerShellScript(config: EmailConfig): string {
  const {
    smtpServer,
    smtpPort,
    useTLS,
    senderEmail,
    senderPassword,
    recipientTo,
    recipientCc,
    recipientBcc,
    subject,
    body,
    attachments,
  } = config

  const attachmentsList = attachments.map(path => `"${path}"`).join(', ')
  const toList = recipientTo.map(email => `"${email}"`).join(', ')
  const ccList = recipientCc.map(email => `"${email}"`).join(', ')
  const bccList = recipientBcc.map(email => `"${email}"`).join(', ')

  return `<#
.SYNOPSIS
    メール自動送信スクリプト
    MailScripter で生成されました

.DESCRIPTION
    指定されたSMTPサーバーを使用してメールを送信します
    件名・本文の変数、フォルダ指定による動的添付ファイルに対応

.NOTES
    PowerShell 5.1以降が必要です
#>

# メール設定
$smtpServer = "${smtpServer}"
$smtpPort = ${smtpPort}
$useTLS = $${useTLS ? 'true' : 'false'}
$senderEmail = "${senderEmail}"
$senderPassword = "${senderPassword}"
$recipientTo = @(${toList})
$recipientCc = @(${ccList})
$recipientBcc = @(${bccList})
$subjectTemplate = "${subject}"
$bodyTemplate = @"
${body}
"@
$attachmentPaths = @(${attachmentsList})

function Replace-Variables {
    param([string]$text)
    
    $now = Get-Date
    $replacements = @{
        '{YYYYMMDD}' = $now.ToString('yyyyMMdd')
        '{YYYY-MM-DD}' = $now.ToString('yyyy-MM-dd')
        '{YYYY/MM/DD}' = $now.ToString('yyyy/MM/dd')
        '{HHMMSS}' = $now.ToString('HHmmss')
        '{HH:MM:SS}' = $now.ToString('HH:mm:ss')
        '{TIMESTAMP}' = $now.ToString('yyyy-MM-dd HH:mm:ss')
        '{YYYY}' = $now.ToString('yyyy')
        '{MM}' = $now.ToString('MM')
        '{DD}' = $now.ToString('dd')
        '{HH}' = $now.ToString('HH')
    }
    
    foreach ($key in $replacements.Keys) {
        $text = $text.Replace($key, $replacements[$key])
    }
    
    return $text
}

function Get-AttachmentFiles {
    param([array]$paths)
    
    $files = @()
    
    foreach ($path in $paths) {
        if ([string]::IsNullOrEmpty($path)) { continue }
        
        # フォルダの場合
        if (Test-Path $path -PathType Container) {
            $folderFiles = Get-ChildItem -Path $path -File
            $files += $folderFiles.FullName
            Write-Host "フォルダ: $path ($($folderFiles.Count)ファイル)" -ForegroundColor Cyan
        }
        # ファイルの場合
        elseif (Test-Path $path -PathType Leaf) {
            $files += $path
        }
        else {
            Write-Host "警告: パスが見つかりません: $path" -ForegroundColor Yellow
        }
    }
    
    return $files
}

function Send-Email {
    try {
        # 変数を置き換え
        $subject = Replace-Variables -text $subjectTemplate
        $body = Replace-Variables -text $bodyTemplate

        # 認証情報の作成
        $securePassword = ConvertTo-SecureString $senderPassword -AsPlainText -Force
        $credential = New-Object System.Management.Automation.PSCredential($senderEmail, $securePassword)

        # メール送信パラメータ
        $mailParams = @{
            From       = $senderEmail
            To         = $recipientTo
            Subject    = $subject
            Body       = $body
            SmtpServer = $smtpServer
            Port       = $smtpPort
            Credential = $credential
            Encoding   = [System.Text.Encoding]::UTF8
        }

        # CC/BCC設定
        if ($recipientCc.Count -gt 0) {
            $mailParams.Add('Cc', $recipientCc)
        }
        if ($recipientBcc.Count -gt 0) {
            $mailParams.Add('Bcc', $recipientBcc)
        }

        # TLS使用の場合
        if ($useTLS) {
            $mailParams.Add('UseSsl', $true)
        }

        # 添付ファイルを取得して追加
        $attachmentFiles = Get-AttachmentFiles -paths $attachmentPaths
        if ($attachmentFiles.Count -gt 0) {
            $mailParams.Add('Attachments', $attachmentFiles)
            Write-Host "添付ファイル数: $($attachmentFiles.Count)" -ForegroundColor Cyan
            foreach ($file in $attachmentFiles) {
                Write-Host "  - $file" -ForegroundColor Cyan
            }
        }

        # メール送信
        Send-MailMessage @mailParams

        $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
        Write-Host "[$timestamp] メールを送信しました: To=$($recipientTo.Count), Cc=$($recipientCc.Count), Bcc=$($recipientBcc.Count)" -ForegroundColor Green
        return $true

    } catch {
        $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
        Write-Host "[$timestamp] エラー: $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
}

# メイン実行
$result = Send-Email

if ($result) {
    Write-Host "スクリプトが正常に完了しました" -ForegroundColor Green
    exit 0
} else {
    Write-Host "スクリプトの実行中にエラーが発生しました" -ForegroundColor Red
    exit 1
}
`
}

function generateBashScript(config: EmailConfig): string {
  const {
    smtpServer,
    smtpPort,
    useTLS,
    senderEmail,
    senderPassword,
    recipientTo,
    recipientCc,
    recipientBcc,
    subject,
    body,
    attachments,
  } = config

  return `#!/bin/bash
# メール自動送信スクリプト
# MailScripter で生成されました
# 
# 必要なツール: sendemail, mutt等
# インストール: sudo apt-get install sendemail (Debian/Ubuntu)

# メール設定
SMTP_SERVER="${smtpServer}"
SMTP_PORT=${smtpPort}
USE_TLS="${useTLS ? 'yes' : 'no'}"
SENDER_EMAIL="${senderEmail}"
SENDER_PASSWORD="${senderPassword}"
RECIPIENT_TO=(${recipientTo.map(email => `"${email}"`).join(' ')})
RECIPIENT_CC=(${recipientCc.map(email => `"${email}"`).join(' ')})
RECIPIENT_BCC=(${recipientBcc.map(email => `"${email}"`).join(' ')})
SUBJECT_TEMPLATE="${subject}"
BODY_TEMPLATE="${body}"

# 添付ファイルパス
ATTACHMENT_PATHS=(${attachments.map(path => `"${path}"`).join(' ')})

# 変数を置き換える関数
replace_variables() {
    local text="$1"
    local now_yyyymmdd=$(date +%Y%m%d)
    local now_yyyy_mm_dd=$(date +%Y-%m-%d)
    local now_yyyy_mm_dd_slash=$(date +%Y/%m/%d)
    local now_hhmmss=$(date +%H%M%S)
    local now_hh_mm_ss=$(date +%H:%M:%S)
    local now_timestamp=$(date "+%Y-%m-%d %H:%M:%S")
    local now_yyyy=$(date +%Y)
    local now_mm=$(date +%m)
    local now_dd=$(date +%d)
    local now_hh=$(date +%H)
    
    text="\${text//\{YYYYMMDD\}/$now_yyyymmdd}"
    text="\${text//\{YYYY-MM-DD\}/$now_yyyy_mm_dd}"
    text="\${text//\{YYYY\/MM\/DD\}/$now_yyyy_mm_dd_slash}"
    text="\${text//\{HHMMSS\}/$now_hhmmss}"
    text="\${text//\{HH:MM:SS\}/$now_hh_mm_ss}"
    text="\${text//\{TIMESTAMP\}/$now_timestamp}"
    text="\${text//\{YYYY\}/$now_yyyy}"
    text="\${text//\{MM\}/$now_mm}"
    text="\${text//\{DD\}/$now_dd}"
    text="\${text//\{HH\}/$now_hh}"
    
    echo "$text"
}

# タイムスタンプ取得
timestamp() {
    date "+%Y-%m-%d %H:%M:%S"
}

# 添付ファイルを取得
get_attachment_files() {
    local files=()
    
    for path in "\${ATTACHMENT_PATHS[@]}"; do
        if [ -z "$path" ]; then
            continue
        fi
        
        # フォルダの場合
        if [ -d "$path" ]; then
            local folder_files=("$path"/*)
            files+=("\${folder_files[@]}")
            echo "フォルダ: $path (\${#folder_files[@]}ファイル)"
        # ファイルの場合
        elif [ -f "$path" ]; then
            files+=("$path")
        else
            echo "警告: パスが見つかりません: $path"
        fi
    done
    
    echo "\${files[@]}"
}

# メール送信関数
send_email() {
    # 変数を置き換え
    local subject=\$(replace_variables "$SUBJECT_TEMPLATE")
    local body=\$(replace_variables "$BODY_TEMPLATE")
    
    # 添付ファイルを取得
    local attachment_files=($(get_attachment_files))
    local attachment_args=""
    
    for file in "\${attachment_files[@]}"; do
        if [ -f "$file" ]; then
            attachment_args="$attachment_args -a \\"$file\\""
            echo "添付: $file"
        fi
    done
    
    if command -v sendemail &> /dev/null; then
        # 受信者リストを作成
        local to_args=""
        for email in "\${RECIPIENT_TO[@]}"; do
            to_args="$to_args -t \\"$email\\""
        done
        
        local cc_args=""
        for email in "\${RECIPIENT_CC[@]}"; do
            cc_args="$cc_args -cc \\"$email\\""
        done
        
        local bcc_args=""
        for email in "\${RECIPIENT_BCC[@]}"; do
            bcc_args="$bcc_args -bcc \\"$email\\""
        done
        
        # sendemailを使用
        local cmd="sendemail -f \\"$SENDER_EMAIL\\" $to_args $cc_args $bcc_args -u \\"$subject\\" -m \\"$body\\" -s \\"$SMTP_SERVER:$SMTP_PORT\\" -xu \\"$SENDER_EMAIL\\" -xp \\"$SENDER_PASSWORD\\""
        
        if [ "$USE_TLS" = "yes" ]; then
            cmd="$cmd -o tls=yes"
        fi
        
        cmd="$cmd $attachment_args"
        
        eval $cmd
        
        if [ $? -eq 0 ]; then
            echo "[$(timestamp)] メールを送信しました: To=\${#RECIPIENT_TO[@]}, Cc=\${#RECIPIENT_CC[@]}, Bcc=\${#RECIPIENT_BCC[@]}"
            return 0
        else
            echo "[$(timestamp)] エラー: メール送信に失敗しました"
            return 1
        fi
    else
        echo "[$(timestamp)] エラー: sendemailがインストールされていません"
        echo "インストール: sudo apt-get install sendemail"
        return 1
    fi
}

# メイン実行
send_email
exit $?
`
}

function generateBatchScript(config: EmailConfig): string {
  const {
    smtpServer,
    smtpPort,
    useTLS,
    senderEmail,
    senderPassword,
    recipientTo,
    recipientCc,
    recipientBcc,
    subject,
    body,
    attachments,
  } = config

  const attachmentsList = attachments.map(path => `"${path}"`).join(', ')
  const toList = recipientTo.map(email => `"${email}"`).join(', ')
  const ccList = recipientCc.map(email => `"${email}"`).join(', ')
  const bccList = recipientBcc.map(email => `"${email}"`).join(', ')

  // Batch files use PowerShell for complex operations
  return `@echo off
REM ============================================
REM   メール自動送信スクリプト (Batch版)
REM   MailScripter で生成されました
REM ============================================
REM
REM  注意: BatchファイルよりPowerShellスクリプト(.ps1)の使用を推奨します
REM        生成画面で「PS」を選択してください
REM
echo メール送信を開始します...
echo.

REM PowerShellスクリプトを実行（変数・フォルダ対応版）
powershell -ExecutionPolicy Bypass -NoProfile -Command ^
  "$smtpServer='${smtpServer}'; ^
   $smtpPort=${smtpPort}; ^
   $useTLS=$${useTLS ? 'true' : 'false'}; ^
   $senderEmail='${senderEmail}'; ^
   $senderPassword='${senderPassword}'; ^
   $recipientTo=@(${toList}); ^
   $recipientCc=@(${ccList}); ^
   $recipientBcc=@(${bccList}); ^
   $subjectTemplate='${subject}'; ^
   $bodyTemplate='${body}'; ^
   $attachmentPaths=@(${attachmentsList}); ^
   function Replace-Vars($t){$n=Get-Date;$t.Replace('{YYYYMMDD}',$n.ToString('yyyyMMdd')).Replace('{YYYY-MM-DD}',$n.ToString('yyyy-MM-dd')).Replace('{YYYY/MM/DD}',$n.ToString('yyyy/MM/dd')).Replace('{HHMMSS}',$n.ToString('HHmmss')).Replace('{HH:MM:SS}',$n.ToString('HH:mm:ss')).Replace('{TIMESTAMP}',$n.ToString('yyyy-MM-dd HH:mm:ss'))}; ^
   function Get-Files($p){$f=@();foreach($x in $p){if(Test-Path $x -PathType Container){$f+=Get-ChildItem -Path $x -File|%%{$_.FullName}}elseif(Test-Path $x){$f+=$x}};$f}; ^
   try { ^
     $subject=Replace-Vars $subjectTemplate; ^
     $body=Replace-Vars $bodyTemplate; ^
     $securePassword = ConvertTo-SecureString $senderPassword -AsPlainText -Force; ^
     $credential = New-Object System.Management.Automation.PSCredential($senderEmail, $securePassword); ^
     $mailParams = @{ From=$senderEmail; To=$recipientTo; Subject=$subject; Body=$body; SmtpServer=$smtpServer; Port=$smtpPort; Credential=$credential; Encoding=[System.Text.Encoding]::UTF8 }; ^
     if($recipientCc.Count -gt 0){ $mailParams.Cc=$recipientCc }; ^
     if($recipientBcc.Count -gt 0){ $mailParams.Bcc=$recipientBcc }; ^
     if($useTLS){ $mailParams.UseSsl=$true }; ^
     $files=Get-Files $attachmentPaths; ^
     if($files.Count -gt 0){$mailParams.Attachments=$files}; ^
     Send-MailMessage @mailParams; ^
     Write-Host '[成功] メールを送信しました' -ForegroundColor Green; ^
     exit 0 ^
   } catch { ^
     Write-Host '[エラー]' $_.Exception.Message -ForegroundColor Red; ^
     exit 1 ^
   }"

if %ERRORLEVEL% EQU 0 (
    echo.
    echo [完了] スクリプトが正常に終了しました
    exit /b 0
) else (
    echo.
    echo [エラー] メール送信に失敗しました
    exit /b 1
)
`
}
