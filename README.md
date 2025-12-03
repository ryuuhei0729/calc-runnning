# ランニング計算トレーニングアプリ

ランニング中に使用できる、4つの一桁数字の足し算を音声で解答する計算トレーニングアプリです。

## 機能

- 4つの一桁数字（1-9）のランダムな足し算問題を生成
- 音声認識による数字入力（0-36の範囲）
- リアルタイムの正誤判定
- スコア表示と結果画面

## セットアップ

### 必要な環境

- Node.js 18以上
- React Native開発環境
- iOS: Xcode 14以上
- Android: Android Studio

### インストール

```bash
npm install
```

### iOS

```bash
cd ios
pod install
cd ..
npm run ios
```

### Android

```bash
npm run android
```

## 使用方法

1. アプリを起動
2. 問題数を選択（10問、20問、30問）
3. 「スタート」ボタンをタップ
4. 画面に表示される4つの数字の合計を音声で答える
5. 正解すると自動で次の問題へ、不正解の場合は正解が2秒間表示された後、次の問題へ

## 技術スタック

- React Native 0.73
- TypeScript
- @react-native-voice/voice（音声認識）
- React Navigation

## 音声認識

- iOS: Speech frameworkを使用
- Android: SpeechRecognizerを使用
- 日本語の数字（0-36）を認識
- 数字以外の言葉は自動的に無視

