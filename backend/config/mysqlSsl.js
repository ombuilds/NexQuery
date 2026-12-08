const getMysqlSslConfig = () => {
  if (process.env.MYSQL_SSL !== "true") {
    return undefined;
  }

  const ca = process.env.MYSQL_SSL_CA;

  if (ca) {
    return {
      ca: ca.replace(/\\n/g, "\n"),
      rejectUnauthorized: true,
    };
  }

  // Hosted providers such as Aiven use their own CA. Encryption stays on;
  // certificate pinning is skipped unless MYSQL_SSL_CA is provided.
  return { rejectUnauthorized: false };
};

module.exports = { getMysqlSslConfig };
