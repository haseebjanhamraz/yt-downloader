import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { getProgress } from "../../app/api/api";

export default function DownloadsScreen({ route }) {
  const { downloadId } = route.params;
  const [progress, setProgress] = useState("Starting...");

  useEffect(() => {
    const interval = setInterval(async () => {
      const data = await getProgress(downloadId);
      setProgress(
        `${data.downloaded_bytes} / ${data.total_bytes} (${data.percent}%)`
      );
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Download Progress</Text>
      <Text>{progress}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
});
