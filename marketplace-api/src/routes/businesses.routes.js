const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload");
const {
    getBusinessFeatures
} = require("../utils/subscriptionFeatures");

const pool = require("../db/database");

router.get("/", async (req, res) => {

  try {

    const result = await pool.query(
      "SELECT * FROM businesses ORDER BY id DESC"
    );

    res.json(result.rows);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      error: "Internal server error"
    });

  }

});

router.post("/", async (req, res) => {

  try {

    const {
      owner_id,
      name,
      description,
      category,
      whatsapp,
      city
    } = req.body;


    // Verificar si el usuario ya tiene un comercio

    const existingBusiness =
      await pool.query(

        `
        SELECT id
        FROM businesses
        WHERE owner_id = $1
        LIMIT 1
        `,

        [
          owner_id
        ]

      );


    if(existingBusiness.rows.length){

      return res.status(409).json({

        error:
          "Este usuario ya tiene un comercio creado."

      });

    }


    const result = await pool.query(

      `
      INSERT INTO businesses
      (
        owner_id,
        name,
        description,
        category,
        whatsapp,
        city
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
      `,

      [
        owner_id,
        name,
        description,
        category,
        whatsapp,
        city
      ]

    );


    res.status(201).json(
      result.rows[0]
    );


  } catch (error) {

    console.log(error);

    res.status(500).json({
      error:
        "Internal server error"
    });

  }

});

router.get("/:id", async (req, res) => {

  try {

    const result = await pool.query(

      `
      SELECT *
      FROM businesses
      WHERE id = $1
      `,

      [req.params.id]

    );

    res.json(result.rows[0]);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      error: "Internal server error"
    });

  }

});

router.get("/:id/products", async (req, res) => {

  try {

    const { id } = req.params;

    const type =
      req.query.type;

    let sql = `

      SELECT *

      FROM products

      WHERE business_id = $1

    `;

    const params = [id];

    if(type && type !== "all"){

      sql += `
        AND type = $2
      `;

      params.push(type);

    }

    sql += `
      ORDER BY
        featured DESC,
        created_at DESC
    `;

    const result =
      await pool.query(
        sql,
        params
      );

    res.json(result.rows);

  } catch(error){

    console.log(error);

    res.status(500).json({
      error:"Internal server error"
    });

  }

});

router.get("/user/:userId", async (req, res) => {

  try {

    const result = await pool.query(

      `
      SELECT *
      FROM businesses
      WHERE owner_id = $1
      LIMIT 1
      `,

      [req.params.userId]

    );

    if (result.rows.length === 0) {

      return res.json(null);

    }

    res.json(result.rows[0]);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      error: "Internal server error"
    });

  }

});

router.put(
  "/:id",
  upload.fields([
    { name: "logo" },
    { name: "banner" }
  ]),

  async (req, res) => {

    try {

      const { id } = req.params;

      const {
        name,
        description,
        category,
        city,
        address,
        whatsapp,
        instagram,
        facebook,
        latitude,
        longitude
      } = req.body;



      const logo = req.files.logo
        ? `/uploads/${req.files.logo[0].filename}`
        : null;



      const banner = req.files.banner
        ? `/uploads/${req.files.banner[0].filename}`
        : null;



      const result = await pool.query(

        `
        UPDATE businesses
        SET
          name = $1,
          description = $2,
          category = $3,
          city = $4,
          address = $5,
          whatsapp = $6,
          instagram = $7,
          facebook = $8,
          logo = COALESCE($9, logo),
          banner = COALESCE($10, banner),
          latitude = $11,
          longitude = $12

        WHERE id = $13

        RETURNING *
        `,

        [
          name,
          description,
          category,
          city,
          address,
          whatsapp,
          instagram,
          facebook,
          logo,
          banner,
          latitude,
          longitude,
          id
        ]

      );

      res.json(result.rows[0]);

    } catch (error) {

      console.log(error);

      res.status(500).json({
        error: "Internal server error"
      });

    }

  }
);

router.get(
  "/feed/all",
  async(req,res)=>{

    try{

      const businesses =
        await pool.query(

          `
          SELECT *
          FROM businesses
          ORDER BY id DESC
          `

        );

      const result=[];

      for(
        const business
        of businesses.rows
      ){

        const products =
          await pool.query(

            `
            SELECT *
            FROM products
            WHERE business_id=$1
            ORDER BY id DESC
            LIMIT 10
            `,

            [business.id]

          );

        result.push({

          ...business,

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


/* Admin comercios */

router.get(
  "/admin/all",
  async(req,res)=>{

    try{

      const result =
        await pool.query(

          `
          SELECT

            b.*,

            u.username,
            u.email

          FROM businesses b

          LEFT JOIN users u
          ON u.id = b.owner_id

          ORDER BY b.id DESC
          `

        );

      res.json(
        result.rows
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

router.get("/:id/features", async (req, res) => {

    try {

        const { id } = req.params;

        const features = await getBusinessFeatures(id);

        const featuredLimit =
            features.featured_products_limit || 0;

        const { rows } = await pool.query(
            `
            SELECT COUNT(*)::int AS total
            FROM products
            WHERE
                business_id = $1
                AND featured = true
            `,
            [id]
        );

        const featuredUsed = rows[0].total;

        res.json({

            features,

            featuredUsed,

            featuredRemaining:
                Math.max(
                    featuredLimit - featuredUsed,
                    0
                )

        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            error: "Internal server error"
        });

    }

});

router.put(
  "/admin/:id/approve",
  async(req,res)=>{

    try{

      const { id } =
        req.params;

      const result =
        await pool.query(

          `
          UPDATE businesses
          SET verified = true
          WHERE id = $1
          RETURNING *
          `,

          [id]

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


router.put(
  "/admin/:id/suspend",
  async(req,res)=>{

    try{

      const { id } =
        req.params;

      const result =
        await pool.query(

          `
          UPDATE businesses

          SET suspended =
            NOT suspended

          WHERE id = $1

          RETURNING *
          `,

          [id]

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


router.put(
  "/admin/:id/featured",
  async(req,res)=>{

    try{

      const { id } =
        req.params;

      const result =
        await pool.query(

          `
          UPDATE businesses

          SET featured =
            NOT featured

          WHERE id = $1

          RETURNING *
          `,

          [id]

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


router.put(
  "/admin/:id/subscription",
  async(req,res)=>{

    try{

      const { id } =
        req.params;

      const {
        subscription
      } = req.body;

      const result =
        await pool.query(

          `
          UPDATE businesses

          SET subscription = $1

          WHERE id = $2

          RETURNING *
          `,

          [
            subscription,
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
  "/admin/:id",
  async(req,res)=>{

    try{

      const { id } =
        req.params;

      await pool.query(

        `
        DELETE
        FROM businesses
        WHERE id = $1
        `,

        [id]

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


module.exports = router;