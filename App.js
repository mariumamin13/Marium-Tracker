import React, { useState, useMemo } from "react";
import { View, Text, TextInput, Button, ScrollView } from "react-native";

export default function App() {

  const getToday = () => new Date().toISOString().split("T")[0];

  const [input, setInput] = useState("");
  const [weightInput, setWeightInput] = useState("");

  const [data, setData] = useState({
    foodLogs: {},
    weightLogs: {},
    waterLogs: {},
    goals: {
      calories: 1400,
      protein: 125,
      carbs: 140,
      fat: 45,
      water: 80
    },
    streak: 0,
    lastLoggedDate: null
  });

  const addFood = (food) => {
    const today = getToday();

    setData(prev => {
      const isNewDay = prev.lastLoggedDate !== today;

      return {
        ...prev,
        foodLogs: {
          ...prev.foodLogs,
          [today]: [...(prev.foodLogs[today] || []), food]
        },
        streak: isNewDay ? prev.streak + 1 : prev.streak,
        lastLoggedDate: today
      };
    });
  };

  const quickAdd = () => {
    const text = input.toLowerCase();

    if (text.includes("chicken")) {
      addFood({ name: "Chicken", calories: 200, protein: 30, carbs: 0, fat: 5 });
    }
    if (text.includes("rice")) {
      addFood({ name: "Rice", calories: 180, protein: 4, carbs: 40, fat: 1 });
    }
    if (text.includes("egg")) {
      addFood({ name: "Eggs", calories: 140, protein: 12, carbs: 1, fat: 10 });
    }

    setInput("");
  };

  const logWeight = () => {
    const today = getToday();

    setData(prev => ({
      ...prev,
      weightLogs: {
        ...prev.weightLogs,
        [today]: parseFloat(weightInput)
      }
    }));

    setWeightInput("");
  };

  const logWater = (oz) => {
    const today = getToday();

    setData(prev => ({
      ...prev,
      waterLogs: {
        ...prev.waterLogs,
        [today]: (prev.waterLogs[today] || 0) + oz
      }
    }));
  };

  const getMacros = (foods = []) => {
    return foods.reduce((t, f) => ({
      calories: t.calories + f.calories,
      protein: t.protein + f.protein,
      carbs: t.carbs + f.carbs,
      fat: t.fat + f.fat
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  };

  const today = getToday();

  const todaysFood = useMemo(() => {
    return data.foodLogs[today] || [];
  }, [data.foodLogs]);

  const totals = getMacros(todaysFood);

  const remaining = {
    calories: data.goals.calories - totals.calories,
    protein: data.goals.protein - totals.protein,
    carbs: data.goals.carbs - totals.carbs,
    fat: data.goals.fat - totals.fat
  };

  const getMessage = () => {
    if (!todaysFood.length) return "Log your first meal";

    if (remaining.protein > 30) return "Eat protein 🍗";
    if (remaining.calories < 200) return "Almost done — go light";
    if ((data.waterLogs[today] || 0) < 40) return "Drink water 💧";

    return "You're on track 🔥";
  };

  return (
    <ScrollView style={{ padding: 20 }}>

      <Text style={{ fontSize: 24 }}>🔥 Tracker</Text>

      <Text>{getMessage()}</Text>

      <TextInput
        placeholder="chicken rice eggs..."
        value={input}
        onChangeText={setInput}
        style={{ borderWidth: 1, marginVertical: 10 }}
      />
      <Button title="Add Food" onPress={quickAdd} />

      <TextInput
        placeholder="weight"
        value={weightInput}
        onChangeText={setWeightInput}
        keyboardType="numeric"
        style={{ borderWidth: 1, marginVertical: 10 }}
      />
      <Button title="Log Weight" onPress={logWeight} />

      <Button title="+10oz Water" onPress={() => logWater(10)} />

      <Text>Calories: {totals.calories}/{data.goals.calories}</Text>
      <Text>Protein: {totals.protein}/{data.goals.protein}</Text>
      <Text>Carbs: {totals.carbs}/{data.goals.carbs}</Text>
      <Text>Fat: {totals.fat}/{data.goals.fat}</Text>

      <Text>Water: {data.waterLogs[today] || 0}/{data.goals.water}</Text>

      <Text>🔥 Streak: {data.streak}</Text>

      <Text style={{ marginTop: 20 }}>History</Text>
      {Object.keys(data.foodLogs).reverse().map(date => {
        const m = getMacros(data.foodLogs[date]);

        return (
          <View key={date}>
            <Text>{date}</Text>
            <Text>{m.calories} cal</Text>
          </View>
        );
      })}

    </ScrollView>
  );
}
