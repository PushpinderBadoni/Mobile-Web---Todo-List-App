import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from "react-native";
import axios from "axios";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";

// ---------------- GLOBAL CACHE FIX ----------------
axios.defaults.headers.get["Cache-Control"] = "no-cache";
axios.defaults.headers.get["Pragma"] = "no-cache";
axios.defaults.headers.get["Expires"] = "0";

const API = "http://localhost:3001";

const colors = {
  primary: "#3A7AFE",
  secondary: "#78A6F5",
  background: "#EAF2FF",
  card: "#DCE8FF",
  text: "#0A1A33",
  white: "#FFFFFF",
};

export default function App() {
  const [todoList, setTodoList] = useState([]);
  const [input, setInput] = useState("");
  const [editIndex, setEditIndex] = useState(null);

  // ---------------- LOAD TODO LIST ON STARTUP ----------------
  useEffect(() => {
    axios
      .get(API + "/load", {
        headers: { "Cache-Control": "no-cache" },
      })
      .then((res) => {
        setTodoList(res.data);
      })
      .catch((err) => console.log("Load error:", err));
  }, []);

  // ---------------- ADD ITEM ----------------
  const addItem = () => {
    if (input.trim() === "") return;
    setTodoList([...todoList, input]);
    setInput("");
  };

  // ---------------- DELETE ITEM ----------------
  const deleteItem = (index) => {
    const updated = [...todoList];
    updated.splice(index, 1);
    setTodoList(updated);
  };

  // ---------------- START EDIT ----------------
  const startEdit = (index) => {
    setInput(todoList[index]);
    setEditIndex(index);
  };

  // ---------------- FINISH EDIT ----------------
  const finishEdit = () => {
    const updated = [...todoList];
    updated[editIndex] = input;
    setTodoList(updated);
    setInput("");
    setEditIndex(null);
  };

  // ---------------- SAVE TO SERVER ----------------
  const saveToServer = () => {
    axios.post(API + "/save", todoList).then(() => {
      alert("Saved to Redis!");
    });
  };

  // ---------------- RESTORE FROM SERVER (NO CACHE) ----------------
  const restoreFromServer = () => {
    axios
      .get(API + "/load", {
        headers: { "Cache-Control": "no-cache" },
      })
      .then((res) => {
        setTodoList(res.data);
      })
      .catch((err) => console.log("Restore error:", err));
  };

  // ---------------- CLEAR SERVER + UI ----------------
  const clearAll = () => {
    axios.get(API + "/clear").then(() => {
      setTodoList([]);
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>TODOLIST</Text>

      {/* SAVE / RESTORE / CLEAR */}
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

      {/* INPUT */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Enter TODO item"
          placeholderTextColor="#7A8BAA"
          value={input}
          onChangeText={setInput}
        />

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

      {/* TODO LIST */}
      <FlatList
        data={todoList}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item, index }) => (
          <View style={styles.todoItem}>
            <Text style={styles.todoText}>{item}</Text>

            <View style={styles.iconRow}>
              {/* EDIT */}
              <TouchableOpacity onPress={() => startEdit(index)}>
                <MaterialCommunityIcons
                  name="pencil"
                  size={24}
                  color={colors.primary}
                />
              </TouchableOpacity>

              {/* DELETE */}
              <TouchableOpacity onPress={() => deleteItem(index)}>
                <MaterialCommunityIcons
                  name="trash-can"
                  size={24}
                  color="#d9534f"
                />
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

// ------------------- STYLES -------------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: colors.background,
  },

  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: colors.primary,
    textAlign: "center",
    marginBottom: 20,
  },

  topButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },

  button: {
    backgroundColor: colors.primary,
    padding: 12,
    borderRadius: 8,
    width: "30%",
  },

  buttonText: {
    color: colors.white,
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
    borderColor: colors.secondary,
    backgroundColor: colors.white,
    padding: 10,
    borderRadius: 8,
    color: colors.text,
  },

  addButton: {
    marginLeft: 10,
    backgroundColor: colors.secondary,
    padding: 12,
    borderRadius: 8,
    justifyContent: "center",
  },

  addText: {
    color: colors.white,
    fontWeight: "bold",
  },

  todoItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 15,
    backgroundColor: colors.card,
    borderRadius: 10,
    marginBottom: 12,
  },

  todoText: {
    fontSize: 16,
    color: colors.text,
  },

  iconRow: {
    flexDirection: "row",
    width: 70,
    justifyContent: "space-between",
  },
});
