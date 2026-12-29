import * as oidc from 'openid-client';

interface OidcClientSettings {
  issuerUrl: string;
  clientId: string;
  clientSecret?: string;
  redirectUri: string;
}

// openid-client 6 refuses plain http issuers by default. Self-hosted
// installs often run their IdP on an internal http URL, which 5.x allowed,
// so keep allowing it when the admin configured an http issuer.
export const discoverOidc = (settings: OidcClientSettings): Promise<oidc.Configuration> => {
  const issuer = new URL(settings.issuerUrl);
  return oidc.discovery(
    issuer,
    settings.clientId,
    undefined,
    // 5.x authenticated with client_secret_basic by default; 6.x would switch
    // to client_secret_post, which some IdPs reject
    settings.clientSecret ? oidc.ClientSecretBasic(settings.clientSecret) : oidc.None(),
    issuer.protocol === 'http:' ? { execute: [oidc.allowInsecureRequests] } : undefined
  );
};

export const oidcAuthorizationUrl = (
  config: oidc.Configuration,
  settings: OidcClientSettings & { scopes?: string },
  state: string,
  nonce: string
): string =>
  oidc
    .buildAuthorizationUrl(config, {
      redirect_uri: settings.redirectUri,
      scope: settings.scopes || 'openid email profile',
      response_type: 'code',
      state,
      nonce
    })
    .toString();

// The callback URL is rebuilt from the configured redirect URI plus the
// query the IdP sent, so a reverse proxy rewriting host or scheme does not
// change the redirect_uri sent to the token endpoint.
export const oidcExchangeCode = async (
  config: oidc.Configuration,
  redirectUri: string,
  originalUrl: string,
  checks: { state: string; nonce: string }
) => {
  const currentUrl = new URL(redirectUri);
  currentUrl.search = new URL(originalUrl, 'http://localhost').search;
  const tokens = await oidc.authorizationCodeGrant(config, currentUrl, {
    expectedState: checks.state,
    expectedNonce: checks.nonce
  });
  return tokens.claims() || {};
};

export const randomOidcNonce = (): string => oidc.randomNonce();
