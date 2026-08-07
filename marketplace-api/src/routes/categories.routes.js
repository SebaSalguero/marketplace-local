const express = require("express");
const router = express.Router();

const pool = require("../db/database");

const upload = require("../middlewares/upload");
const optionalAuth = require("../middlewares/optionalAuth");

router.get("/", async (req, res) => {

  try {

    const { type } = req.query;

    let result;

    if(type){

      result = await pool.query(

        `
        SELECT *
        FROM categories
        WHERE type = $1
        ORDER BY name ASC
        `,

        [type]

      );

    }else{

      result = await pool.query(

        `
        SELECT *
        FROM categories
        ORDER BY name ASC
        `

      );

    }

    res.json(result.rows);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      error: "Internal server error"
    });

  }

});


router.get(
  "/feed/all",
  async(req,res)=>{

    try{

      const type =
        req.query.type || "product";

      const categories =
        await pool.query(

          `
          SELECT *

          FROM categories

          WHERE type = $1

          ORDER BY id ASC
          `,
          [type]
        );

      const result=[];

      for(
        const category
        of categories.rows
      ){

        const products =
          await pool.query(

            `
            SELECT
              products.*,
              businesses.name
              AS business_name
            FROM products

            LEFT JOIN businesses
            ON businesses.id=
            products.business_id

            WHERE
              category_id = $1
              AND type = $2

            ORDER BY
              products.id DESC
            LIMIT 12
            `,

            [
              category.id,
              type
            ]

          );

        result.push({

          ...category,

          products:
            products.rows

        });

      }

      res.json(result);

    }catch(error){

      console.log(error);

      res.status(500).json({
        error:
          "Internal server error"
      });

    }

  }
);

router.post(
  "/",
  upload.single("image"),

  async(req,res)=>{

    try{

      const {
        name,
        type
      } = req.body;

      const image =
        req.file
          ? `/uploads/${req.file.filename}`
          : null;

      const result =
        await pool.query(

          `
          INSERT INTO categories
          (
              name,
              image,
              type
          )
          VALUES
          (
              $1,
              $2,
              $3
          )
          RETURNING *
          `,

          [
              name,
              image,
              type || "product"
          ]

        );

      res.status(201).json(
        result.rows[0]
      );

    }catch(error){

      console.log(error);

      res.status(500).json({
        error:
          "Internal server error"
      });

    }

  }
);

router.put(
  "/:id",

  upload.single("image"),

  async(req,res)=>{

    try{

      const { id } =
        req.params;

      const {
          name,
          type
      } = req.body;

      const image =
        req.file
          ? `/uploads/${req.file.filename}`
          : null;

      const result =
        await pool.query(

          `
          UPDATE categories

          SET

          name = $1,

          image = COALESCE($2,image),

          type = $3

          WHERE id = $4

          RETURNING *
          `,

          [
            name,
            image,
            type,
            id
          ]

        );

      res.json(
        result.rows[0]
      );

    }catch(error){

      console.log(error);

      res.status(500).json({
        error:
          "Internal server error"
      });

    }

  }
);

router.delete(
  "/:id",

  async(req,res)=>{

    try{

      await pool.query(

        `
        DELETE
        FROM categories
        WHERE id=$1
        `,

        [req.params.id]

      );

      res.json({
        success:true
      });

    }catch(error){

      console.log(error);

      res.status(500).json({
        error:
          "Internal server error"
      });

    }

  }
);

router.get(
  "/:id/products",
  optionalAuth,
  async (req, res) => {

    try {

      const userId =
        req.user?.id || 0;

      const type =
        req.query.type;


      let query = `

        SELECT

          products.*,

          businesses.name AS business_name,

          businesses.whatsapp,

          EXISTS(

            SELECT 1

            FROM favorites f

            WHERE f.product_id = products.id
            AND f.user_id = $1

          ) AS is_favorite


        FROM products


        JOIN businesses

        ON businesses.id = products.business_id


        WHERE products.category_id = $2

      `;


      const params = [
        userId,
        req.params.id
      ];


      if(
        type &&
        type !== "all"
      ){

        query += `
          AND products.type = $3
        `;

        params.push(type);

      }


      query += `

        ORDER BY products.id DESC

      `;


      const result =
        await pool.query(
          query,
          params
        );


      res.json(
        result.rows
      );


    } catch (error) {

      console.log(error);

      res.status(500).json({
        error:
          "Internal server error"
      });

    }

  }
);

module.exports = router;