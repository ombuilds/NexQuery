export const TOKEN_KEY = "nexquery_token";

export const isTokenExpired = (token) => {
  if (!token) {
    return true;
  }

  try {
    const payloadPart = token.split(".")[1];

    if (!payloadPart) {
      return true;
    }

    const base64 = payloadPart
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );

    const payload = JSON.parse(window.atob(padded));

    if (!payload.exp) {
      return true;
    }

    return payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
};
