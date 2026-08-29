import { UserRole } from '../dto';

export interface OAuth2TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token: string;
  scope: string;
  id_token?: string;
}

export interface OidcClaims {
  iss: string;
  sub: string;
  aud: string;
  exp: number;
  iat: number;
  auth_time: number;
  nonce?: string;
  email: string;
  email_verified: boolean;
  name: string;
  given_name: string;
  family_name: string;
  picture?: string;
  roles: UserRole[];
}

export class OAuth2OidcProvider {
  private static ISSUER = 'https://auth.omniflex.io/oauth2/v2.0';
  private static CLIENT_ID = 'client_omniflex_webapp_2026';

  static generateOidcToken(userId: string, email: string, name: string, roles: UserRole[]): OAuth2TokenResponse {
    const now = Math.floor(Date.now() / 1000);
    const claims: OidcClaims = {
      iss: this.ISSUER,
      sub: userId,
      aud: this.CLIENT_ID,
      exp: now + 3600,
      iat: now,
      auth_time: now,
      email,
      email_verified: true,
      name,
      given_name: name.split(' ')[0] || name,
      family_name: name.split(' ')[1] || '',
      roles
    };

    const idToken = `oidc_jwt.${Buffer.from(JSON.stringify(claims)).toString('base64')}.sig_${Date.now()}`;
    const accessToken = `oauth_at_${Math.random().toString(36).substring(2, 15)}_${Date.now()}`;
    const refreshToken = `oauth_rt_${Math.random().toString(36).substring(2, 20)}_${Date.now()}`;

    return {
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: 3600,
      refresh_token: refreshToken,
      scope: 'openid profile email offline_access',
      id_token: idToken
    };
  }

  static parseOidcToken(idToken: string): OidcClaims | null {
    try {
      if (!idToken.startsWith('oidc_jwt.')) return null;
      const parts = idToken.split('.');
      if (parts.length !== 3) return null;
      const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf-8'));
      return payload as OidcClaims;
    } catch {
      return null;
    }
  }
}
