const express = require("express");
const router = express.Router();

const pool = require("../db/database");

const upload = require("../middlewares/upload");

/* LISTAR */

router.get("/", async (req, res) => {

  try {

    const result = await pool.query(

      `
      SELECT *
      FROM business_categories
      ORDER BY name ASC
      `

    );

    res.json(result.rows);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      error: "Internal server error"
    });

  }

});

/* CREAR */

router.post(
  "/",

  upload.single("image"),

  async (req, res) => {

    try {

      const { name } = req.body;

      const image =
        req.file
          ? `/uploads/${req.file.filename}`
          : null;

      const result = await pool.query(

        `
        INSERT INTO business_categories
        (
          name,
          image
        )
        VALUES
        ($1,$2)

        RETURNING *
        `,

        [
          name,
          image
        ]

      );

      res.status(201).json(
        result.rows[0]
      );

    } catch (error) {

      console.log(error);

      res.status(500).json({
        error: "Internal server error"
      });

    }

  }
);

/* EDITAR */

router.put(
  "/:id",

  upload.single("image"),

  async (req, res) => {

    try {

      const { id } = req.params;

      const { name } = req.body;

      let image = null;

      if(req.file){

        image =
          `/uploads/${req.file.filename}`;

      }

      if(req.body.removeImage === "true"){

        image = "";

      }

      const result = await pool.query(

        `
        UPDATE business_categories

        SET
          name = $1,
          image = COALESCE($2, image)

        WHERE id = $3

        RETURNING *
        `,

        [
          name,
          image,
          id
        ]

      );

      res.json(
        result.rows[0]
      );

    } catch (error) {

      console.log(error);

      res.status(500).json({
        error: "Internal server error"
      });

    }

  }
);

/* ELIMINAR */

router.delete(
  "/:id",

  async (req, res) => {

    try {

      await pool.query(

        `
        DELETE FROM business_categories
        WHERE id = $1
        `,

        [req.params.id]

      );

      res.json({
        success: true
      });

    } catch (error) {

      console.log(error);

      res.status(500).json({
        error: "Internal server error"
      });

    }

  }
);

module.exports = router;