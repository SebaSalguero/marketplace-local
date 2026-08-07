const express = require("express");

const router = express.Router();

router.get("/", async (req, res) => {

  try {

    const { address, city } = req.query;

    if (!address || !city) {

      return res.status(400).json({
        error: "Faltan datos"
      });

    }

    const query = encodeURIComponent(
      `${address}, ${city}, Buenos Aires, Argentina`
    );

    const response = await fetch(

      `https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1`,

      {
        headers: {
          "User-Agent": "MarketplaceLocal"
        }
      }

    );

    const data = await response.json();

    if (data.length === 0) {

      return res.json(null);

    }

    res.json({

      latitude: data[0].lat,

      longitude: data[0].lon

    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      error: "Internal server error"
    });

  }

});

module.exports = router;