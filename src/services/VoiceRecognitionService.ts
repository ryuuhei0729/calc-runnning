import Voice from '@react-native-voice/voice';
import {extractNumberFromSpeech} from '../utils/numberParser';

export interface VoiceRecognitionCallbacks {
  onNumberRecognized: (number: number) => void;
  onError?: (error: Error) => void;
  onInvalidInput?: () => void; // 50を超える数字や数字以外の場合
}

class VoiceRecognitionService {
  private isListening = false;
  private callbacks: VoiceRecognitionCallbacks | null = null;
  private isRestarting = false;
  private lastRecognizedNumber: number | null = null;
  private lastRecognizedTime: number = 0;
  private pendingResult: string | null = null; // 音声終了を待つための一時保存
  private lastSpeechTime: number = 0; // 最後に音声が検出された時刻
  private speechTimeout: NodeJS.Timeout | null = null; // 音声検出タイムアウト

  constructor() {
    this.setupVoiceHandlers();
  }

  private setupVoiceHandlers() {
    Voice.onSpeechStart = () => {
      console.log('音声認識開始');
      this.lastSpeechTime = Date.now();
      // 既存のタイムアウトをクリア
      if (this.speechTimeout) {
        clearTimeout(this.speechTimeout);
        this.speechTimeout = null;
      }
    };

    Voice.onSpeechEnd = async () => {
      console.log('音声認識終了（onSpeechEnd）');
      await this.handleSpeechEnd();
    };

    Voice.onSpeechResults = e => {
      if (e.value && e.value.length > 0) {
        const recognizedText = e.value[0];
        console.log('認識結果（保存中）:', recognizedText);
        // 音声が完全に終わるまで待つため、一時保存する
        // onSpeechEndで処理される
        this.pendingResult = recognizedText;
        this.lastSpeechTime = Date.now();
        
        // 300ms後に自動停止（onSpeechEndが呼ばれない場合のフォールバック）
        // 通常はonSpeechEndが先に呼ばれるので、即座に処理される
        if (this.speechTimeout) {
          clearTimeout(this.speechTimeout);
        }
        this.speechTimeout = setTimeout(async () => {
          console.log('音声検出タイムアウト: 自動停止します');
          await this.handleSpeechEnd();
        }, 300);
      }
    };

    Voice.onSpeechError = async e => {
      console.error('音声認識エラー:', e);

      const message = e.error?.message || '';

      // "Speech recognition already started!" は、二重に start されたときの一時的なエラーなので無視する
      if (message.includes('Speech recognition already started')) {
        console.log('音声認識は既に開始されています（エラーを無視します）');
        return;
      }

      // "No speech detected"エラーは無視（話していないだけなので正常）
      if (e.error?.code === 'recognition_fail' || message.includes('No speech detected')) {
        console.log('音声が検出されませんでした（正常）');
        // 録音を停止
        try {
          await Voice.stop();
          this.isListening = false;
        } catch (error) {
          // 停止エラーは無視
        }
        return;
      }

      // その他のエラーの場合
      if (this.callbacks?.onError) {
        this.callbacks.onError(new Error(e.error?.message || '音声認識エラー'));
      }
      // エラー時も録音を停止
      try {
        await Voice.stop();
        this.isListening = false;
      } catch (error) {
        // 停止エラーは無視
      }
    };

    Voice.onSpeechPartialResults = e => {
      // 部分結果は完全に無視（音声が終わるまで待つため）
      // ログも出さない（「じゅう」だけ認識して10と誤認識するのを防ぐ）
      // ただし、音声が検出されていることを記録
      if (e.value && e.value.length > 0) {
        this.lastSpeechTime = Date.now();
      }
    };
  }

  /**
   * 音声終了処理（onSpeechEndとタイムアウトの両方から呼ばれる）
   */
  private async handleSpeechEnd(): Promise<void> {
    // タイムアウトをクリア
    if (this.speechTimeout) {
      clearTimeout(this.speechTimeout);
      this.speechTimeout = null;
    }

    // 既に処理済みの場合は何もしない（重複実行を防ぐ）
    if (!this.isListening) {
      return;
    }

    // 音声が完全に終わったら、保存されていた結果を処理
    if (this.pendingResult && this.callbacks) {
      const recognizedText = this.pendingResult;
      console.log('最終認識結果を処理:', recognizedText);

      const number = extractNumberFromSpeech(recognizedText);
      
      // 数字が抽出できなかった、または50を超える場合は「もう一回！」
      if (number === null || number > 50) {
        console.log('無効な入力:', recognizedText, number);
        this.pendingResult = null;
        
        // 録音を停止してから再開
        try {
          await Voice.stop();
          this.isListening = false;
          console.log('録音を停止しました（無効な入力）');
        } catch (error) {
          console.error('録音停止エラー:', error);
          this.isListening = false;
        }
        
        // 無効な入力のコールバックを呼ぶ
        if (this.callbacks?.onInvalidInput) {
          this.callbacks.onInvalidInput();
        }
        return;
      }
      
      // 同じ数字が短時間で複数回認識されるのを防ぐ（2秒以内は同じ数字を無視）
      const now = Date.now();
      if (
        number !== null &&
        (number !== this.lastRecognizedNumber ||
          now - this.lastRecognizedTime > 2000)
      ) {
        this.lastRecognizedNumber = number;
        this.lastRecognizedTime = now;
        console.log('数字を処理:', number);
        // 録音を停止してからコールバックを呼ぶ（処理中に録音が再開されないように）
        const callbacks = this.callbacks;
        this.pendingResult = null; // 処理済みなのでクリア
        
        // 録音を停止
        try {
          await Voice.stop();
          this.isListening = false;
          console.log('録音を停止しました');
        } catch (error) {
          console.error('録音停止エラー:', error);
          this.isListening = false;
        }
        
        // 録音停止後にコールバックを呼ぶ
        callbacks.onNumberRecognized(number);
      } else if (number !== null) {
        console.log('重複認識をスキップ:', number);
        this.pendingResult = null; // 処理済みなのでクリア
        // 録音を停止
        try {
          await Voice.stop();
          this.isListening = false;
          console.log('録音を停止しました（重複スキップ）');
        } catch (error) {
          console.error('録音停止エラー:', error);
          this.isListening = false;
        }
      }
    } else {
      // 結果がない場合も録音を停止
      if (this.isListening) {
        try {
          await Voice.stop();
          this.isListening = false;
          console.log('録音を停止しました（結果なし）');
        } catch (error) {
          console.error('録音停止エラー:', error);
          this.isListening = false;
        }
      }
    }
  }

  /**
   * 音声認識を開始
   */
  async startListening(callbacks: VoiceRecognitionCallbacks): Promise<void> {
    if (this.isListening && !this.isRestarting) {
      return;
    }

    try {
      // 既存のタイムアウトをクリア
      if (this.speechTimeout) {
        clearTimeout(this.speechTimeout);
        this.speechTimeout = null;
      }

      this.callbacks = callbacks;
      this.lastRecognizedNumber = null; // 新しい問題でリセット
      this.lastRecognizedTime = 0;
      this.pendingResult = null; // 前の問題の結果をクリア
      this.lastSpeechTime = Date.now();
      await Voice.start('ja-JP');
      this.isListening = true;
      this.isRestarting = false;
    } catch (error) {
      console.error('音声認識開始エラー:', error);
      this.isRestarting = false;
      if (callbacks.onError) {
        callbacks.onError(error as Error);
      }
    }
  }

  /**
   * 音声認識を停止
   */
  async stopListening(): Promise<void> {
    // タイムアウトをクリア
    if (this.speechTimeout) {
      clearTimeout(this.speechTimeout);
      this.speechTimeout = null;
    }

    if (!this.isListening) {
      return;
    }

    try {
      await Voice.stop();
      this.isListening = false;
      this.callbacks = null;
      this.pendingResult = null;
    } catch (error) {
      console.error('音声認識停止エラー:', error);
      this.isListening = false;
    }
  }

  /**
   * 音声認識が有効かどうか
   */
  isAvailable(): boolean {
    return this.isListening;
  }

  /**
   * 権限をチェック
   */
  async checkPermissions(): Promise<boolean> {
    try {
      const available = await Voice.isAvailable();
      return Boolean(available);
    } catch (error) {
      console.error('権限チェックエラー:', error);
      return false;
    }
  }

  /**
   * 権限をリクエスト
   */
  async requestPermissions(): Promise<boolean> {
    try {
      // @react-native-voice/voiceは自動的に権限をリクエストするため、
      // 明示的なリクエストメソッドは存在しない
      // startListeningを呼び出すと自動的に権限がリクエストされる
      return true;
    } catch (error) {
      console.error('権限リクエストエラー:', error);
      return false;
    }
  }
}

export default new VoiceRecognitionService();
