import { useLLM, useSystem } from "@/context";
import { Linking, StyleSheet, Text, TextInput, View } from "react-native";

function ApiKeyField() {
  const { apiKey, apiKeyURL, setApiKey, type } = useLLM();
  const { colorScheme } = useSystem();

  const styles = StyleSheet.create({
    field: {
      width: "100%",
    },
    link: {
      alignSelf: "flex-end",
      color: colorScheme.primary,
      fontSize: 14,
      fontWeight: "500",
      paddingTop: 10,
      paddingHorizontal: 8,
      paddingBottom: 6,
    },
    input: {
      color: colorScheme.onSurface,
      backgroundColor: colorScheme.surfaceVariant,
      borderRadius: 30,
      fontSize: 16,
      paddingVertical: 12,
      paddingHorizontal: 16,
    },
  });

  if (!setApiKey) {
    return null;
  }

  return (
    <View style={styles.field}>
      <TextInput
        style={styles.input}
        placeholder="API Key"
        placeholderTextColor={colorScheme.onSurface}
        underlineColorAndroid="transparent"
        value={apiKey}
        onChangeText={setApiKey}
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry
      />
      {apiKeyURL && (
        <Text accessibilityRole="link" style={styles.link} onPress={() => Linking.openURL(apiKeyURL)}>
          Get an API key for {type}
        </Text>
      )}
    </View>
  );
}

export default ApiKeyField;
