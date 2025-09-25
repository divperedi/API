import express from "express";
import { z } from "zod";

const app = express();
const PORT = 3000;
app.use(express.json());

const randomUserSchema = z.object({
    results: z.array(
        z.object({
            name: z.object({
                title: z.string(),
                first: z.string(),
                last: z.string(),
            }),
            location: z.object({
                street: z.object({
                    number: z.number(),
                    name: z.string(),
                }),
                city: z.string(),
                state: z.string(),
                country: z.string(),
                postcode: z.number(),
            }),
        })
    ),
});

const userSchema = z.object({
    name: z.string().min(3).max(12),
    age: z
        .number()
        .min(18, { message: "You must be at least 18 years old" })
        .max(100, { message: "You must be max 100 years old" })
        .optional()
        .default(28),
    email: z.email({ pattern: z.regexes.email }).toUpperCase(),
});

const registeredUserSchema = z.object({
    results: z.array(
        z.object({
            login: z.object({
                username: z.string(),
            }),
            registered: z.object({
                date: z.iso.datetime(),
            }),
        })
    ),
});

app.get("/ping", (req, res) => {
    res.send({ message: "pong" });
});

app.get("/random-person", async (req, res) => {
    const response = await fetch("https://randomuser.me/api/");
    const data = await response.json();

    const validatedRandomUser = randomUserSchema.safeParse(data);

    if (!validatedRandomUser.success) {
        return res.status(500).json({
            error: "Invalid data from RandomUser API",
            details: validatedRandomUser.error,
        });
    }
    console.log(validatedRandomUser.data.results);

    const user = validatedRandomUser.data.results[0];

    if (!user) {
        return res.status(500).json({
            error: "No user data found in RandomUser API response",
        });
    }

    const name = `${user.name.title} ${user.name.first} ${user.name.last}`;
    const country = user.location.country;

    res.json(
        `Random user's name is ${name} and random user is from ${country}.`
    );
});

app.post("/users", (req, res) => {
    const user = req.body;

    const validateUser = userSchema.safeParse(user);
    if (!validateUser.success) {
        console.error(validateUser.error);
        return res.send({ status: 400, message: validateUser.error.message });
    } else {
        const validated = validateUser.data;
        console.log(validated);
        res.send({
            status: 201,
            message: `User successfully created! User: ${validated.name}, ${validated.age}, ${validated.email}`,
        });
    }
});

app.get("/random-login", async (req, res) => {
    const response = await fetch("https://randomuser.me/api/");
    const data = await response.json();

    const validateRegisteredUser = registeredUserSchema.safeParse(data);

    if (!validateRegisteredUser.success) {
        console.error(validateRegisteredUser.error);
    } else {
        const user = validateRegisteredUser.data.results[0];
        if (!user) {
            res.send(Error);
        } else {
            const dateOnly = user.registered.date.split("T")[0];
            res.send(
                `User ${user.login.username} was registered on ${dateOnly}`
            );
        }
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

// app.get("/users", (req, res) => {
//     const users = [
//         { id: 1, name: "John Doe" },
//         { id: 2, name: "Jane Doe" },
//     ];
//     res.json(users);
// });

// app.get("/greet", (req, res) => {
//     res.send("Hello, developer!");
// });

// app.use(express.json());

// app.post("/users", (req, res) => {
//     const newUser = req.body;
//     console.log(newUser);
//     res.json({ message: "User added successfully!", user: newUser });
// });

// app.post("/submit", (req, res) => {
//     const user = req.body;
//     console.log(user);
//     res.json(`Hello ${user.name}! You are ${user.age} years old.`);
// });
