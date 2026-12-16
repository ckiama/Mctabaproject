import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

// In-memory storage for testing simplicity
export let products = [
  { id: 1, name: 'Ketepa Tea', price: 300, category: 'Beverages' },
  { id: 2, name: 'Tusker Lager', price: 250, category: 'Beverages' },
];
let nextId = 3;

export function resetProducts() {
  products = [
    { id: 1, name: 'Ketepa Tea', price: 300, category: 'Beverages' },
    { id: 2, name: 'Tusker Lager', price: 250, category: 'Beverages' },
  ];
  nextId = 3;
}

app.get('/api/products', (req, res) => {
  res.json(products);
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

app.post('/api/products', (req, res) => {
  const { name, price, category } = req.body;

  if (!name || !price) {
    return res.status(400).json({ error: 'Name and price are required' });
  }

  const product = { id: nextId++, name, price, category: category || 'General' };
  products.push(product);
  res.status(201).json(product);
});

app.delete('/api/products/:id', (req, res) => {
  const index = products.findIndex(p => p.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Product not found' });

  products.splice(index, 1);
  res.status(204).send();
});

export default app;

