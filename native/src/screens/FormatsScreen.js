import React, { useEffect, useState } from "react";
import { View, Text, Button, FlatList, StyleSheet } from "react-native";
import { getFormats, startDownload } from "../../app/api/api";

export default function FormatsScreen({ route, navigation }) {
  const { url } = route.params;
  const [formats, setFormats] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const data = await getFormats(url);
      setFormats(data.formats);
    };
    fetchData();
  }, []);

  const handleDownload = async (formatId) => {
    const { download_id } = await startDownload(url, formatId);
    navigation.navigate("Downloads", { downloadId: download_id });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Available Formats</Text>
      <FlatList
        data={formats}
        keyExtractor={(item) => item.format_id}
        renderItem={({ item }) => (
          <View style={styles.formatItem}>
            <Text>
              {item.format_note} - {item.ext}
            </Text>
            <Button
              title="Download"
              onPress={() => handleDownload(item.format_id)}
            />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
  formatItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
});
