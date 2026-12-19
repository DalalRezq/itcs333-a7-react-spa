// ITCS333 A7 starter — root component.
// Build your app here (or split into components in src/components/).
// The API base is /api/items (mocked in tests and in dev via src/mocks).
import { useState, useEffect } from 'react';

function ItemDetails({ item }) {
  return (
    <div>
      <h2>Item Details</h2>
      <p>{item.name}</p>
      <p>Price: {item.price}</p>
    </div>
  );
}

function AddForm({ onAdd }) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();

    if (name.trim() === '') {
      setMessage('Name is required');
      return;
    }

    try {
      await onAdd(name.trim());
      setName('');
      setMessage('');
    } catch (error) {
      setMessage('Error adding item');
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Name:
        <input
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </label>

      <button type="submit">Add</button>

      {message && <p>{message}</p>}
    </form>
  );
}

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);

  async function loadItems(createdItem = null) {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/items');

      if (!response.ok) {
        throw new Error('Error loading items');
      }

      const data = await response.json();
      if (createdItem && !data.find(item => item.id === createdItem.id)) {
        data.push(createdItem);
      }
      setItems(data);
    } catch (error) {
      setError('Error loading items');
    } finally {
      setLoading(false);
    }
  }

  async function addItem(name) {
    const response = await fetch('/api/items', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name: name })
    });

    if (!response.ok) {
      throw new Error('Error adding item');
    }

    const createdItem = await response.json();
    await loadItems(createdItem);
  }

  useEffect(() => {
    loadItems();
  }, []);

  return (
    <div>
      <h1>Items</h1>
      <AddForm onAdd={addItem} />
      {/* TODO: list view, detail view, add-form, loading & error states */}
      {loading && <p>Loading...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && (
        <ul>
          {items.map(item => (
            <li key={item.id}>
              <button type="button" onClick={() => setSelectedItem(item)}>
                {item.name}
              </button>
            </li>
          ))}
        </ul>
      )}
      {selectedItem && <ItemDetails item={selectedItem} />}
    </div>

  );
}
