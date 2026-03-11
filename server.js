import express from "express";
import axios from "axios";

const app = express();
const PORT = process.env.PORT || 3000;

// === 1. Маршрут /nasdaq — список тикеров (оставляем)
app.get("/nasdaq", async (req, res) => {
  const date = req.query.date;
  if (!date) return res.json({ error: "date required" });

  const url = `https://api.nasdaq.com/api/calendar/earnings?date=${date}`;

  try {
    const response = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
        "Accept": "application/json",
        "Origin": "https://www.nasdaq.com",
        "Referer": "https://www.nasdaq.com/"
      }
    });

    const data = response.data;

    if (!data || !data.data || !data.data.rows) {
      return res.json([]);
    }

    const tickers = data.data.rows
      .map(row => row.symbol)
      .filter(Boolean)
      .filter(t => /^[A-Z.]+$/.test(t))
      .filter(t => !t.includes(" "))
      .filter((t, i, arr) => arr.indexOf(t) === i);

    res.json(tickers);
  } catch (err) {
    res.json({ error: "fetch_failed", details: err.toString() });
  }
});


// === 2. Маршрут /nasdaq-full — тикер + нормализованное время отчётности
app.get("/nasdaq-full", async (req, res) => {
  const date = req.query.date;
  if (!date) return res.json({ error: "date required" });

  const url = `https://api.nasdaq.com/api/calendar/earnings?date=${date}`;

  try {
    const response = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
        "Accept": "application/json",
        "Origin": "https://www.nasdaq.com",
        "Referer": "https://www.nasdaq.com/"
      }
    });

    const rows = response.data?.data?.rows || [];

    // Переводим время в нормальный формат
    const convertTime = (t) => {
      if (!t) return "TBD";
      if (t === "time-pre-market") return "BMO";
      if (t === "time-after-hours") return "AMC";
      if (t === "time-intraday") return "DMT";
      return "TBD";
    };

    const clean = rows
      .filter(r => r.symbol)
      .map(r => ({
        symbol: r.symbol,
        time: convertTime(r.time)
      }));

    res.json(clean);
  } catch (err) {
    res.json({ error: "fetch_failed", details: err.toString() });
  }
});


// === 3. Запуск сервера
app.listen(PORT, () => {
  console.log("Proxy running on port", PORT);
});
