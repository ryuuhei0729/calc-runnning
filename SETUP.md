# 動作検証手順

## 前提条件

### 必要な環境
- Node.js 18以上
- npm または yarn
- iOS: Xcode 14以上（macOSのみ）
- Android: Android Studio（Android SDK、エミュレータまたは実機）

## セットアップ手順

### 1. 依存関係のインストール

```bash
npm install
```

### 2. iOS（macOSのみ）

#### 2-1. CocoaPodsのインストール（初回のみ）
```bash
sudo gem install cocoapods
```

#### 2-2. iOS依存関係のインストール
```bash
cd ios
pod install
cd ..
```

#### 2-3. iOSシミュレータで実行
```bash
npm run ios
```

または特定のシミュレータを指定：
```bash
npm run ios -- --simulator="iPhone 15 Pro"
```

#### 2-4. 実機で実行
1. Xcodeで`ios/RunningCalc.xcworkspace`を開く
2. 実機を接続し、開発者証明書を設定
3. Xcodeから実行

### 3. Android

#### 3-1. Androidエミュレータの起動
Android Studioでエミュレータを起動するか、コマンドラインから：
```bash
emulator -avd <エミュレータ名>
```

#### 3-2. Androidで実行
```bash
npm run android
```

#### 3-3. 実機で実行
1. USBデバッグを有効化
2. デバイスを接続
3. `npm run android`を実行

## 動作確認ポイント

### 1. 音声認識の権限
- 初回起動時にマイクの権限をリクエストします
- 設定で権限を許可してください

### 2. テストフロー
1. **ホーム画面**: 問題数（10問/20問/30問）を選択してスタート
2. **ゲーム画面**: 
   - 4つの数字が表示される（例: `7 + 1 + 2 + 3`）
   - 音声で答えを言う（例: 「じゅうさん」）
   - 正解なら◯、不正解なら×と正解が表示される
   - 自動で次の問題に進む
3. **結果画面**: スコアが表示され、「もう一度」で再スタート

### 3. 音声認識のテスト
- 一桁: 「いち」「に」「さん」...「きゅう」
- 二桁: 「じゅう」「じゅういち」...「さんじゅうろく」
- 数字以外の言葉は無視される

## トラブルシューティング

### iOS
- **ビルドエラー**: `cd ios && pod install`を再実行
- **シミュレータが起動しない**: Xcodeでシミュレータを手動起動
- **音声認識が動作しない**: 設定 > プライバシー > マイクで権限を確認

### Android
- **ビルドエラー**: `cd android && ./gradlew clean`
- **エミュレータが起動しない**: Android Studioでエミュレータを確認
- **音声認識が動作しない**: 設定 > アプリ > 権限でマイクを確認

### 共通
- **Metro bundlerが起動しない**: `npm start`で手動起動
- **依存関係のエラー**: `rm -rf node_modules && npm install`

## 開発モード

### Metro bundlerの起動
```bash
npm start
```

### ログの確認
- iOS: Xcodeのコンソールまたは`react-native log-ios`
- Android: `react-native log-android`または`adb logcat`

### ホットリロード
- デフォルトで有効
- コード変更時に自動でリロードされます
- 手動リロード: iOSは`Cmd+R`、Androidは`R+R`（デバイスを2回振る）

