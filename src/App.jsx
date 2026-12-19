import React, { useEffect, useState } from "react";

const API = "/api/items";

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
    <section>
      <h2>{item.name}</h2>
      {item.price != null && <p>Price: ${item.price}</p>}
      <p>{item.description}</p>
      <button onClick={onBack}>Back</button>
    </section>
  );
}

function AddItemForm({ onAdd }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!name.trim()) {
      setError("Name is required");
      return;
    }

    const item = { name: name.trim(), description };

    setError("");
    setSaving(true);

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(item),
      });

      if (!response.ok) {
        throw new Error("Could not add item");
      }

      const created = await response.json();

      onAdd({ ...item, ...created });

      setName("");
      setDescription("");
    } catch (err) {
      setError("Error: " + err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Add Item</h2>

      <label htmlFor="name">Name</label>
      <input
        id="name"
        name="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <label htmlFor="description">Description</label>
      <input
        id="description"
        name="description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      {error && <p role="alert">{error}</p>}

      <button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Add Item"}
      </button>
    </form>
  );
}

export default function App() {
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadItems() {
      try {
        const response = await fetch(API);

        if (!response.ok) {
          throw new Error("Could not load items");
        }

        const data = await response.json();

        if (active) setItems(data);
      } catch (err) {
        if (active) setError("Error: " + err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadItems();

    return () => {
      active = false;
    };
  }, []);

  function handleAdd(newItem) {
    setItems((current) => [...current, newItem]);
    setSelected(null);
  }

  if (loading) return <p>Loading...</p>;

  if (error) return <p role="alert">{error}</p>;

  return (
    <main>
      <h1>Items</h1>

      {selected ? (
        <ItemDetails
          item={selected}
          onBack={() => setSelected(null)}
        />
      ) : (
        <ItemList
          items={items}
          onSelect={setSelected}
        />
      )}

      <AddItemForm onAdd={handleAdd} />
    </main>
  );
}