module.exports = ({ config }) => {
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  if (!iosClientId) return config;

  const reversedClientId = `com.googleusercontent.apps.${iosClientId.replace(
    /\.apps\.googleusercontent\.com$/,
    ''
  )}`;
  const urlTypes = config.ios?.infoPlist?.CFBundleURLTypes || [];

  if (urlTypes.some(({ CFBundleURLSchemes = [] }) =>
    CFBundleURLSchemes.includes(reversedClientId)
  )) {
    return config;
  }

  return {
    ...config,
    ios: {
      ...config.ios,
      infoPlist: {
        ...config.ios?.infoPlist,
        CFBundleURLTypes: [
          ...urlTypes,
          { CFBundleURLSchemes: [reversedClientId] },
        ],
      },
    },
  };
};
