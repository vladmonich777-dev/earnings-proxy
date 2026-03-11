import express from "express";
import axios from "axios";
import * as cheerio from "cheerio";

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/zacks", async (req, res) => {
  const date = req.query.date;
  if (!date) return res.json({ error: "date required" });

  const url = `https://www.zacks.com/earnings/earnings-calendar?date=${date}`;

  try {
    const response = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
        Accept: "text/html"
      }
    });

    const $ = cheerio.load(response.data);
    const tickers = [];

    $("table tr td a").each((_, el) => {
      const href = $(el).attr("href");
      if (href && href.includes("/stock/quote/")) {
        const symbol = href.split("/").pop();
        if (symbol) tickers.push(symbol.trim());
      }
    });

    res.json([...new Set(tickers)]);
  } catch (err) {
    res.json({ error: "fetch_failed", details: err.toString() });
  }
});

app.listen(PORT, () => {
  console.log("Proxy running on port", PORT);
});
