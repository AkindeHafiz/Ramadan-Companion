import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { useColors } from '@/hooks/useColors';

export function ExternalBrowser({ url }: { url: string }) {
  const colors = useColors();

  return (
    <WebView
      source={{ uri: url }}
      originWhitelist={['http://*', 'https://*']}
      style={{ flex: 1, backgroundColor: colors.background }}
      containerStyle={{ flex: 1, backgroundColor: colors.background }}
      startInLoadingState
      renderLoading={() => (
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.background,
          }}
        >
          <ActivityIndicator color={colors.primary} />
        </View>
      )}
      allowsBackForwardNavigationGestures
    />
  );
}
