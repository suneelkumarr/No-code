import crypto from 'crypto';

// SAML Utilities
export class SAMLUtils {
  /**
   * Process SAML metadata
   */
  static async processMetadata(metadata: string): Promise<any> {
    // Parse XML metadata and extract certificate, endpoints, etc.
    // This is a simplified implementation - in practice, you'd use a proper XML parser
    return {
      certificate: this.extractCertificate(metadata),
      ssoUrl: this.extractSSOUrl(metadata),
      sloUrl: this.extractSLOUrl(metadata),
      entityId: this.extractEntityId(metadata)
    };
  }

  /**
   * Generate SAML authentication request
   */
  static async generateAuthRequest(provider: any): Promise<string> {
    const requestId = crypto.randomBytes(16).toString('hex');
    const timestamp = new Date().toISOString();
    
    const samlRequest = `<?xml version="1.0" encoding="UTF-8"?>
<samlp:AuthnRequest 
    xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol" 
    xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion"
    ID="${requestId}"
    Version="2.0"
    IssueInstant="${timestamp}"
    Destination="${provider.ssoUrl}"
    ProtocolBinding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST"
    AssertionConsumerServiceURL="${provider.assertionConsumerServiceUrl}">
    <saml:Issuer>${provider.entityId}</saml:Issuer>
    <samlp:RequestedAuthnContext Comparison="exact">
        <saml:AuthnContextClassRef>urn:oasis:names:tc:SAML:2.0:ac:classes:PasswordProtectedTransport</saml:AuthnContextClassRef>
    </samlp:RequestedAuthnContext>
</samlp:AuthnRequest>`;

    return Buffer.from(samlRequest).toString('base64');
  }

  /**
   * Process SAML response
   */
  static async processResponse(response: any, provider: any): Promise<any> {
    // Verify SAML response signature
    const isValid = await this.verifySignature(response.SAMLResponse, provider.certificate);
    
    if (!isValid) {
      throw new Error('Invalid SAML signature');
    }

    // Parse SAML assertion
    const assertion = this.parseSAMLAssertion(response.SAMLResponse);
    
    return {
      externalUserId: assertion.nameID,
      email: assertion.email,
      firstName: assertion.firstName,
      lastName: assertion.lastName,
      attributes: assertion.attributes
    };
  }

  private static extractCertificate(metadata: string): string {
    // Extract certificate from metadata XML
    const certMatch = metadata.match(/<ds:X509Certificate>([\s\S]*?)<\/ds:X509Certificate>/);
    return certMatch ? certMatch[1].replace(/\s/g, '') : '';
  }

  private static extractSSOUrl(metadata: string): string {
    const ssoMatch = metadata.match(/<md:SingleSignOnService[^>]*Location="([^"]*)"/);
    return ssoMatch ? ssoMatch[1] : '';
  }

  private static extractSLOUrl(metadata: string): string {
    const sloMatch = metadata.match(/<md:SingleLogoutService[^>]*Location="([^"]*)"/);
    return sloMatch ? sloMatch[1] : '';
  }

  private static extractEntityId(metadata: string): string {
    const entityMatch = metadata.match(/<md:EntityDescriptor[^>]*entityID="([^"]*)"/);
    return entityMatch ? entityMatch[1] : '';
  }

  private static async verifySignature(samlResponse: string, certificate: string): Promise<boolean> {
    // Verify SAML response signature against certificate
    // This would implement proper XML signature verification
    return true; // Simplified
  }

  private static parseSAMLAssertion(samlResponse: string): any {
    // Parse SAML assertion from base64 encoded response
    // This would properly decode and parse the XML
    return {
      nameID: 'user@example.com',
      email: 'user@example.com',
      firstName: 'John',
      lastName: 'Doe',
      attributes: {}
    };
  }
}

// OAuth2 Utilities
export class OAuth2Utils {
  /**
   * Validate OAuth2 configuration
   */
  static validateConfig(config: any): any {
    const requiredFields = ['clientId', 'clientSecret', 'authorizationUrl', 'tokenUrl'];
    
    for (const field of requiredFields) {
      if (!config[field]) {
        throw new Error(`Missing required OAuth2 configuration: ${field}`);
      }
    }

    return {
      ...config,
      redirectUri: config.redirectUri || 'http://localhost:3000/auth/callback',
      scope: config.scope || 'openid email profile'
    };
  }

  /**
   * Generate OAuth2 authorization URL
   */
  static generateAuthUrl(config: any): string {
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: config.clientId,
      redirect_uri: config.redirectUri,
      scope: config.scope,
      state: crypto.randomBytes(16).toString('hex'),
      nonce: crypto.randomBytes(16).toString('hex')
    });

    return `${config.authorizationUrl}?${params.toString()}`;
  }

  /**
   * Exchange authorization code for access token
   */
  static async exchangeCodeForToken(code: string, config: any): Promise<any> {
    const tokenResponse = await fetch(config.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: config.clientId,
        client_secret: config.clientSecret,
        code: code,
        redirect_uri: config.redirectUri
      })
    });

    if (!tokenResponse.ok) {
      throw new Error('Failed to exchange code for token');
    }

    const tokenData = await tokenResponse.json();
    
    // Get user info using access token
    const userInfo = await this.getUserInfo(tokenData.access_token, config);
    
    return {
      externalUserId: userInfo.id || userInfo.sub,
      email: userInfo.email,
      firstName: userInfo.given_name || userInfo.first_name,
      lastName: userInfo.family_name || userInfo.last_name,
      attributes: userInfo
    };
  }

  /**
   * Get user info from OAuth2 provider
   */
  static async getUserInfo(accessToken: string, config: any): Promise<any> {
    const userInfoUrl = config.userInfoUrl || `${config.authorizationUrl}/userinfo`;
    
    const response = await fetch(userInfoUrl, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to get user info');
    }

    return await response.json();
  }
}

// OpenID Connect Utilities
export class OpenIDConnectUtils {
  /**
   * Validate OpenID Connect configuration
   */
  static validateConfig(config: any): any {
    const validatedConfig = OAuth2Utils.validateConfig(config);
    
    // OpenID Connect specific validations
    if (!config.issuer) {
      throw new Error('Missing required OIDC configuration: issuer');
    }

    return {
      ...validatedConfig,
      issuer: config.issuer,
      scopes: config.scopes || ['openid', 'email', 'profile']
    };
  }

  /**
   * Generate OIDC authorization URL
   */
  static generateAuthUrl(config: any): string {
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: config.clientId,
      redirect_uri: config.redirectUri,
      scope: config.scopes.join(' '),
      state: crypto.randomBytes(16).toString('hex'),
      nonce: crypto.randomBytes(16).toString('hex')
    });

    // Include OIDC specific parameters
    if (config.issuer) {
      params.append('issuer', config.issuer);
    }

    return `${config.authorizationUrl}?${params.toString()}`;
  }

  /**
   * Process OIDC callback
   */
  static async processCallback(callbackData: any, config: any): Promise<any> {
    // First, get the access token
    const tokenData = await OAuth2Utils.exchangeCodeForToken(callbackData.code, config);
    
    // For OIDC, also validate the ID token
    if (callbackData.id_token) {
      const isValidIdToken = await this.validateIDToken(callbackData.id_token, config);
      if (!isValidIdToken) {
        throw new Error('Invalid OIDC ID token');
      }
    }

    return tokenData;
  }

  /**
   * Validate OIDC ID token
   */
  static async validateIDToken(idToken: string, config: any): Promise<boolean> {
    // In a real implementation, this would:
    // 1. Decode the JWT
    // 2. Verify the signature using the provider's JWKS
    // 3. Check expiration, audience, issuer, etc.
    
    // For now, return true (simplified)
    return true;
  }

  /**
   * Get OpenID Connect discovery document
   */
  static async getDiscoveryDocument(issuer: string): Promise<any> {
    try {
      const response = await fetch(`${issuer}/.well-known/openid_configuration`);
      if (!response.ok) {
        throw new Error('Failed to fetch discovery document');
      }
      return await response.json();
    } catch (error) {
      throw new Error(`Failed to get discovery document: ${error.message}`);
    }
  }
}

// Common authentication utilities
export class AuthUtils {
  /**
   * Generate PKCE challenge
   */
  static generatePKCEChallenge(): { verifier: string; challenge: string; method: string } {
    const verifier = crypto.randomBytes(32).toString('base64url');
    const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
    
    return {
      verifier,
      challenge,
      method: 'S256'
    };
  }

  /**
   * Validate PKCE verifier
   */
  static validatePKCE(verifier: string, challenge: string, method: string): boolean {
    if (method === 'S256') {
      const calculatedChallenge = crypto.createHash('sha256').update(verifier).digest('base64url');
      return calculatedChallenge === challenge;
    }
    
    return verifier === challenge; // Fallback for plain method
  }

  /**
   * Generate state parameter
   */
  static generateState(): string {
    return crypto.randomBytes(16).toString('hex');
  }

  /**
   * Generate nonce for replay protection
   */
  static generateNonce(): string {
    return crypto.randomBytes(16).toString('hex');
  }

  /**
   * Validate state parameter
   */
  static validateState(storedState: string, receivedState: string): boolean {
    return storedState === receivedState;
  }

  /**
   * Extract domain from email for Azure AD group mapping
   */
  static extractDomainFromEmail(email: string): string {
    return email.split('@')[1]?.toLowerCase() || '';
  }

  /**
   * Parse user groups from various provider formats
   */
  static parseUserGroups(groupsData: any, provider: string): string[] {
    switch (provider.toLowerCase()) {
      case 'google':
        return groupsData.groups || [];
      case 'microsoft':
        return groupsData.groups || [];
      case 'okta':
        return groupsData.groups || [];
      default:
        return Array.isArray(groupsData) ? groupsData : [];
    }
  }

  /**
   * Map provider-specific attributes to standard format
   */
  static mapProviderAttributes(attributes: any, provider: string): any {
    const mapping = {
      google: {
        id: 'sub',
        email: 'email',
        firstName: 'given_name',
        lastName: 'family_name',
        picture: 'picture'
      },
      microsoft: {
        id: 'oid',
        email: 'preferred_username',
        firstName: 'given_name',
        lastName: 'family_name',
        jobTitle: 'jobTitle'
      },
      okta: {
        id: 'uid',
        email: 'email',
        firstName: 'first_name',
        lastName: 'last_name'
      }
    };

    const providerMapping = mapping[provider.toLowerCase() as keyof typeof mapping] || mapping.google;
    const mappedAttributes: any = {};

    for (const [standardKey, providerKey] of Object.entries(providerMapping)) {
      if (attributes[providerKey]) {
        mappedAttributes[standardKey] = attributes[providerKey];
      }
    }

    return mappedAttributes;
  }
}

// Provider-specific configurations
export const AUTH_PROVIDERS = {
  GOOGLE: {
    name: 'Google',
    type: 'oauth2',
    config: {
      authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
      tokenUrl: 'https://oauth2.googleapis.com/token',
      userInfoUrl: 'https://www.googleapis.com/oauth2/v2/userinfo',
      scope: 'openid email profile'
    }
  },
  MICROSOFT: {
    name: 'Microsoft',
    type: 'oidc',
    config: {
      authorizationUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
      tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
      userInfoUrl: 'https://graph.microsoft.com/v1.0/me',
      scope: 'openid email profile User.Read'
    }
  },
  OKTA: {
    name: 'Okta',
    type: 'oidc',
    config: {
      authorizationUrl: 'https://{domain}/oauth2/v1/authorize',
      tokenUrl: 'https://{domain}/oauth2/v1/token',
      userInfoUrl: 'https://{domain}/oauth2/v1/userinfo',
      scope: 'openid email profile'
    }
  },
  AUTH0: {
    name: 'Auth0',
    type: 'oidc',
    config: {
      authorizationUrl: 'https://{domain}/authorize',
      tokenUrl: 'https://{domain}/oauth/token',
      userInfoUrl: 'https://{domain}/userinfo',
      scope: 'openid email profile'
    }
  },
  SAML_ADFS: {
    name: 'ADFS',
    type: 'saml',
    config: {
      entityId: 'http://{domain}/adfs/services/trust',
      ssoUrl: 'https://{domain}/adfs/ls',
      certificate: ''
    }
  },
  SAML_OKTA: {
    name: 'Okta SAML',
    type: 'saml',
    config: {
      entityId: 'http://www.okta.com/{appId}',
      ssoUrl: 'https://{domain}/app/{appId}/sso/saml',
      certificate: ''
    }
  }
};