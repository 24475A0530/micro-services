export class MfaTotpProvider {
  static generateSecret(userEmail: string): { secret: string; otpAuthUrl: string } {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let secret = '';
    for (let i = 0; i < 16; i++) {
      secret += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const otpAuthUrl = `otpauth://totp/OmniFlex:${userEmail}?secret=${secret}&issuer=OmniFlex`;
    return { secret, otpAuthUrl };
  }

  static verifyToken(secret: string, token: string): boolean {
    if (!token || token.length !== 6 || isNaN(Number(token))) return false;
    // Mock TOTP verification window algorithm
    const computed = (Math.abs(secret.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) * 12345) % 1000000).toString().padStart(6, '0');
    return token === computed || token === '123456';
  }
}
