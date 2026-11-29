import express from "express";
import morgan from 'morgan'
import cors from 'cors'

const app = express();
app.use(express.json());
app.use(cors());
morgan.token('post-body', function (req, res) { return JSON.stringify(req.body) })
app.use(morgan(':method :url :status :res[content-length] - :response-time ms :post-body'));
app.use(express.static('dist'))

let persons = [
  {
    id: "1",
    name: "Artoll Hellas",
    number: "040-123456",
  },
  {
    id: "2",
    name: "Ada Lovelace",
    number: "39-44-5323523",
  },
  {
    id: "3",
    name: "Dan Abramov",
    number: "12-43-234345",
  },
  {
    id: "4",
    name: "Mary Poppendieck",
    number: "39-23-6423122",
  },
  {
    id: "5",
    name: "Bella Lugosi",
    number: "39-23-54545",
  },
];

app.get("/", (request, response) => {
  response.send("<h1>Hello World!</h1>");
});

app.get("/info", (request, response) => {
  response.send(`<p>Phonebook has info for ${persons.length} people</p><p>${new Date()}</p>`);
});

app.get('/api/persons/:id', (request, response) => {
  const id = request.params.id
  const person = persons.find(person => person.id === id)
  if (person) {
    response.json(person)
  } else {
    response.status(404).end()
  }
})

const generateId = () => {
  return String(Math.floor(Math.random() * 1_000_000_000))
}

app.post('/api/persons', (request, response) => {
  const body = request.body ?? {};
  const personName = typeof body.name === 'string' ? body.name.trim() : '';
  const personNumber = typeof body.number === 'string' ? body.number.trim() : '';

  if (!personName) {
    return response.status(400).json({
      error: 'Name is missing',
    })
  }

  if (!personNumber) {
    return response.status(400).json({
      error: 'Number is missing',
    })
  }

  const personExists = persons.some((person) => person.name.toLowerCase() === personName.toLowerCase())

  if (personExists) {
    return response.status(400).json({
      error: `Person with name ${personName} already exists`,
    })
  }

  const person = {
    name: personName,
    number: personNumber,
    id: generateId(),
  }

  persons = persons.concat(person)

  response.status(201).json(person)
})

app.delete('/api/persons/:id', (request, response) => {
  const id = request.params.id
  persons = persons.filter(person => person.id !== id)

  response.status(204).end()
})

app.get("/api/persons", (request, response) => {
  response.json(persons);
});

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
