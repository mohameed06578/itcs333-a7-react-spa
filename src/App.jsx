import React, { useState, useEffect } from "react";

function ItemList({ items, onSelect }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <button onClick={() => onSelect(item)}>
            {item.name}
          </button>
        </li>
      ))}
    </ul>
  );
}

function ItemDetails({ item, onBack }) {
  return (
    <div>
      <h2>{item.name}</h2>
      <p>{item.description}</p>
      <button onClick={onBack}>Back</button>
    </div>
  );
}

function AddItemForm({ onAdd }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (name.trim() === "") {
      setError("Name is required");
      return;
    }

    setError("");

    try {
      const response = await fetch("/api/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: name.trim(),
          description: description
        })
      });

      if (!response.ok) {
        throw new Error("Failed to add item");
      }

      setName("");
      setDescription("");
      await onAdd();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Add Item</h2>

      <label htmlFor="name">Name</label>
      <input
        id="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <label htmlFor="description">Description</label>
      <input
        id="description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <button type="submit">Add Item</button>

      {error && <p role="alert">{error}</p>}
    </form>
  );
}

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);

  async function fetchItems() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/items");

      if (!response.ok) {
        throw new Error("Failed to load items");
      }

      const data = await response.json();
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchItems();
  }, []);

  return (
    <div>
      <h1>Items</h1>

      {loading && <p role="status">Loading...</p>}

      {error && <p role="alert">Error: {error}</p>}

      {!loading && !error && (
        selectedItem ? (
          <ItemDetails
            item={selectedItem}
            onBack={() => setSelectedItem(null)}
          />
        ) : (
          <ItemList
            items={items}
            onSelect={setSelectedItem}
          />
        )
      )}

      <AddItemForm onAdd={fetchItems} />
    </div>
  );
}