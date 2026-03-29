const express = require("express");
const fetch = require("node-fetch");
const cors = require("cors");
const dotenv = require("dotenv");
const authRoutes = require("./routes/auth");

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);

app.post("/convert", async (req, res) => {
  const { notes } = req.body;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "qwen/qwen3-30b-a3b-instruct",
        messages: [
          {
            role: "user",
            content: `
Convert messy notes into structured notes.

Format:
- Title
- Headings
- Bullet points
- Key takeaways

Text:
${notes}
            `
          }
        ]
      })
    });

    const data = await response.json();

    res.json({
      output: data.choices[0].message.content
    });

  } catch (err) {
    console.error(err);
    res.status(500).send("Error processing notes");
  }
});

app.listen(3000, () => console.log("Server running on port 3000"));