export interface LoginResponse {
  success: boolean;
  sessionId?: string;
  captchaImage?: Buffer;
  captchaText?: string;
  message?: string;
}