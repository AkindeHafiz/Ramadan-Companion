import React from 'react';
import { View } from 'react-native';

export function ExternalBrowser({ url }: { url: string }) {
  return (
    <View style={{ flex: 1 }}>
      {React.createElement('iframe', {
        src: url,
        title: 'External webpage',
        referrerPolicy: 'strict-origin-when-cross-origin',
        style: {
          width: '100%',
          height: '100%',
          border: 0,
          backgroundColor: 'white',
        },
      })}
    </View>
  );
}
