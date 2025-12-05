import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from "react-native";
import { Icon } from "@iconify/react";
import axios from "axios";

// Global axios settings to prevent caching
axios.defaults.headers.get["Cache-Control"] = "no-cache";
axios.defaults.headers.get["Pragma"] = "no-cache";
axios.defaults.headers.get["Expires"] = "0";

const API = "http://localhost:3001";

export default function App() {
  const [todoList, setTodoList] = useState([]);
  const [input, setInput] = useState("");
  const [editIndex, setEditIndex] = useState(null);
  const inputRef = useRef(null);

  // States and functions for notifications
  const [notification, setNotification] = useState(null);
  const [notificationType, setNotificationType] = useState("success");

  //Handles showing notifications
  const showNotification = (type, message) => {
    setNotificationType(type);
    setNotification(message);

    setTimeout(() => setNotification(null), 1500);
  };

  //Load existing todo list from server on mount
  useEffect(() => {
    axios
      .get(API + "/load", {
        headers: { "Cache-Control": "no-cache" },
      })
      .then((res) => setTodoList(res.data))
      .catch(() => showNotification("error", "Failed to load list"));
  }, []);

  // Adding item to the list - Add Button
  const addItem = () => {
    if (input.trim() === "") return;
    setTodoList([...todoList, input]);
    setInput("");
  };

  //  Deleting item from the list - Delete icon
  const deleteItem = (index) => {
    const updated = [...todoList];
    updated.splice(index, 1);
    setTodoList(updated);
  };

  // Initiates Edit - Edit Icon
  const startEdit = (index) => {
    setInput(todoList[index]);
    setEditIndex(index);

    //set focus to TextInput when Edit icon is pressed
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  };

  // Saving the edit to list - Edit Button
  const finishEdit = () => {
    const updated = [...todoList];
    updated[editIndex] = input;
    setTodoList(updated);
    setInput("");
    setEditIndex(null);
  };

  // Save the list to Redis db - Save Button
  const saveToServer = () => {
    axios
      .post(API + "/save", todoList)
      .then(() => showNotification("success", "List Saved"))
      .catch(() => showNotification("error", "Save Failed"));
  };

  //Restore the list from Redis db - Restore Button
  const restoreFromServer = () => {
    axios
      .get(API + "/load")
      .then((res) => {
        setTodoList(res.data);
        showNotification("success", "List Restored");
      })
      .catch(() => showNotification("error", "Restore Failed"));
  };
  // Clear all items from the list and Redis db - Clear Button
  const clearAll = () => {
    axios
      .get(API + "/clear")
      .then(() => {
        setTodoList([]);
        showNotification("success", "List Cleared");
      })
      .catch(() => showNotification("error", "Clear Failed"));
  };

  return (
    <View style={styles.container}>
      {/* Title */}
      <Text style={styles.title}>TODOLIST</Text>

      {/* Save , Restore and Clear buttons */}
      <View style={styles.topButtons}>
        <TouchableOpacity style={styles.button} onPress={saveToServer}>
          <Text style={styles.buttonText}>Save</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={restoreFromServer}>
          <Text style={styles.buttonText}>Restore</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={clearAll}>
          <Text style={styles.buttonText}>Clear</Text>
        </TouchableOpacity>
      </View>

      {/* Input row with TextInput and Add or Edit button */}
      <View style={styles.inputRow}>
        <TextInput
          ref={inputRef}
          style={styles.input}
          placeholder="Enter TODO item"
          placeholderTextColor="#7A8BAA"
          value={input}
          onChangeText={setInput}
        />

        {/* Renders Add or Edit button based on editIndex  */}
        {editIndex === null ? (
          <TouchableOpacity style={styles.addButton} onPress={addItem}>
            <Text style={styles.addText}>Add</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.addButton} onPress={finishEdit}>
            <Text style={styles.addText}>Edit</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Renders todo list */}
      <FlatList
        data={todoList}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item, index }) => (
          <View style={styles.todoItem}>
            <Text style={styles.todoText}>{item}</Text>

            <View style={styles.iconRow}>
              {/* Edit Icon */}
              <TouchableOpacity onPress={() => startEdit(index)}>
                <Text style={{ fontSize: 22 }}>
                  <Icon icon="material-symbols:edit-outline" ssr="true" />
                </Text>
              </TouchableOpacity>

              {/* Delete Icon */}
              <TouchableOpacity onPress={() => deleteItem(index)}>
                <Text style={{ fontSize: 22 }}>
                  <Icon icon="material-symbols:delete-outline" ssr="true" />
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      {/* Notification */}
      {notification && (
        <View
          style={[
            styles.notification,
            notificationType === "success" ? styles.success : styles.error,
          ]}
        >
          <Text style={styles.notificationText}>{notification} !</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#EAF2FF",
  },

  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#3A7AFE",
    textAlign: "center",
    marginBottom: 20,
  },

  topButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },

  button: {
    backgroundColor: "#3A7AFE",
    padding: 12,
    borderRadius: 8,
    width: "30%",
  },

  buttonText: {
    color: "#FFFFFF",
    textAlign: "center",
    fontWeight: "bold",
  },

  inputRow: {
    flexDirection: "row",
    marginBottom: 20,
  },

  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#3A7AFE",
    backgroundColor: "#FFFFFF",
    padding: 10,
    borderRadius: 8,
    color: "#0A1A33",
  },

  addButton: {
    marginLeft: 10,
    backgroundColor: "#3A7AFE",
    padding: 12,
    borderRadius: 8,
    justifyContent: "center",
  },

  addText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  todoItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 15,
    backgroundColor: "#DCE8FF",
    borderRadius: 10,
    marginBottom: 12,
  },

  todoText: {
    fontSize: 16,
    color: "#0A1A33",
  },

  iconRow: {
    flexDirection: "row",
    width: 70,
    justifyContent: "space-between",
  },

  /*Notification styles*/
  notification: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },
  success: {
    backgroundColor: "#4CAF50",
  },
  error: {
    backgroundColor: "#F44336",
  },
  notificationText: {
    color: "#fff",
    fontWeight: "bold",
    textAlign: "center",
  },
});
