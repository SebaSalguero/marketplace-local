const express = require("express");

const router = express.Router();

const pool = require("../db/database");

const upload =
  require("../middlewares/upload");

function normalizeBannerType(type){

  return type === "seller"
    ? "seller"
    : "index";

}

router.get("/", async (req, res) => {

  try {

    const bannerType =
      normalizeBannerType(
        req.query.type
      );

    const result = await pool.query(
      `

      SELECT *
      FROM banners
      WHERE
        active = true
        AND type = $1
      ORDER BY position ASC

      `,

      [bannerType]

    );

    res.json(result.rows);

  } catch(error) {

    console.log(error);

    res.status(500).json({
      error:"Error obteniendo banners"
    });

  }

});

router.post(

  "/",

  upload.single("image"),

  async (req, res) => {

    try {

      const {
        title,
        link,
        position,
        type
      } = req.body;

      const bannerType =
        normalizeBannerType(type);

      const image = req.file
        ? `/uploads/${req.file.filename}`
        : null;

      const result =
        await pool.query(

          `
            INSERT INTO banners
            (
              title,
              image,
              link,
              position,
              type
            )
            VALUES ($1,$2,$3,$4,$5)
            RETURNING *
          `,

          [
            title,
            image,
            link,
            position || 0,
            bannerType
          ]

        );

      res.json(result.rows[0]);

    } catch(error) {

      console.log(error);

      res.status(500).json({
        error:"Error creando banner"
      });

    }

  }

);

router.put(
  "/:id",
  upload.single("image"),
  async (req, res) => {

    try{

      const {
        title,
        link,
        position,
        type
      } = req.body;

      const bannerType =
        normalizeBannerType(type);

      let imageQuery = "";
      let values = [
        title,
        link,
        position,
        bannerType,
        req.params.id
      ];

      if(req.file){

        imageQuery =
          ", image = $5";

        values = [
          title,
          link,
          position,
          bannerType,
          `/uploads/${req.file.filename}`,
          req.params.id
        ];

      }

      const query = `

        UPDATE banners

        SET
          title = $1,
          link = $2,
          position = $3,
          type = $4
          ${imageQuery}

        WHERE id = ${
          req.file ? "$6" : "$5"
        }

        RETURNING *

      `;

      const result =
        await pool.query(
          query,
          values
        );

      res.json(result.rows[0]);

    }catch(error){

      console.log(error);

      res.status(500).json({
        error:"Error actualizando banner"
      });

    }

  }
);

router.delete("/:id", async (req, res) => {

  try{

    await pool.query(

      `
      DELETE FROM banners
      WHERE id = $1
      `,

      [req.params.id]

    );

    res.json({
      success:true
    });

  }catch(error){

    console.log(error);

    res.status(500).json({
      error:"Error eliminando banner"
    });

  }

});

module.exports = router;
