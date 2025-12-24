export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

export const validateUsername = (username: string): ValidationResult => {
  if (!username) {
    return { isValid: false, error: '사용자명을 입력해주세요.' };
  }
  if (username.length < 3) {
    return { isValid: false, error: '사용자명은 최소 3자 이상이어야 합니다.' };
  }
  if (username.length > 20) {
    return { isValid: false, error: '사용자명은 최대 20자까지 가능합니다.' };
  }
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return { isValid: false, error: '사용자명은 영문, 숫자, 언더스코어(_)만 사용 가능합니다.' };
  }
  return { isValid: true };
};

export const validatePassword = (password: string): ValidationResult => {
  if (!password) {
    return { isValid: false, error: '비밀번호를 입력해주세요.' };
  }
  if (password.length < 6) {
    return { isValid: false, error: '비밀번호는 최소 6자 이상이어야 합니다.' };
  }
  if (password.length > 100) {
    return { isValid: false, error: '비밀번호는 최대 100자까지 가능합니다.' };
  }
  return { isValid: true };
};

export const validateNickname = (nickname: string): ValidationResult => {
  if (!nickname) {
    return { isValid: false, error: '닉네임을 입력해주세요.' };
  }
  if (nickname.length < 1) {
    return { isValid: false, error: '닉네임을 입력해주세요.' };
  }
  if (nickname.length > 30) {
    return { isValid: false, error: '닉네임은 최대 30자까지 가능합니다.' };
  }
  return { isValid: true };
};

export const validatePasswordConfirm = (password: string, passwordConfirm: string): ValidationResult => {
  if (!passwordConfirm) {
    return { isValid: false, error: '비밀번호 확인을 입력해주세요.' };
  }
  if (password !== passwordConfirm) {
    return { isValid: false, error: '비밀번호가 일치하지 않습니다.' };
  }
  return { isValid: true };
};

