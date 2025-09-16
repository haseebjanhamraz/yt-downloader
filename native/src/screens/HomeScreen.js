import React, { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet } from "react-native";

export default function HomeScreen({ navigation }) {
  const [url, setUrl] = useState("");

  return (
    <View style={styles.container}>
      <Text style={styles.title}>YouTube Downloader</Text>
      <TextInput
        placeholder="Enter YouTube URL"
        style={styles.input}
        value={url}
        onChangeText={setUrl}
      />
      <Button
        title="Fetch Formats"
        onPress={() => navigation.navigate("Formats", { url })}
        disabled={!url}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  input: { borderWidth: 1, padding: 10, marginBottom: 20, borderRadius: 5 },
});
