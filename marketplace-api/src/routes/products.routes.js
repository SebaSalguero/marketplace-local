const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload");

const pool = require("../db/database");
const optionalAuth = require("../middlewares/optionalAuth");

const {
    getFeatureValue
} = require("../utils/subscriptionFeatures");

router.get(
  "/",
  optionalAuth,
  async (req, res) => {

    try {

      const userId =
        req.user?.id || 0;

      const type =
        req.query.type;

      let sql = `

        SELECT

          products.*,

          businesses.name AS business_name,

          businesses.whatsapp,

          EXISTS(

            SELECT 1

            FROM favorites f

            WHERE
              f.product_id = products.id
              AND f.user_id = $1

          ) AS is_favorite

        FROM products

        JOIN businesses
        ON businesses.id = products.business_id

      `;

      const params = [userId];

      if(type && type !== "all"){

        sql += `
          WHERE products.type = $2
        `;

        params.push(type);

      }

      sql += `
        ORDER BY
          products.featured DESC,
          products.created_at DESC
      `;

      const result =
        await pool.query(
          sql,
          params
        );

      res.json(result.rows);

    } catch (error) {

      console.log(error);

      res.status(500).json({
        error: "Internal server error"
      });

    }

});

router.post(
  "/",
  upload.single("image"), async (req, res) => {

  try {

    const {
        business_id,
        name,
        description,
        price,
        stock = 0,
        category_id,
        type
    } = req.body;

    const image = req.file
      ? req.file.path
      : null;

    // Obtener el máximo de publicaciones permitido
    const maxProducts = await getFeatureValue(
        business_id,
        "max_products"
    );

    if (typeof maxProducts === "number" && maxProducts >= 0) {

        const { rows } = await pool.query(
            `
            SELECT COUNT(*) AS total
            FROM products
            WHERE business_id = $1
            `,
            [business_id]
        );

        const totalProducts = parseInt(rows[0].total, 10);

        if (totalProducts >= maxProducts) {

            return res.status(400).json({

                error: `Tu plan permite un máximo de ${maxProducts} publicaciones.`

            });

        }

    }

    const result = await pool.query(

      `
      INSERT INTO products
      (
      business_id,
      name,
      description,
      price,
      stock,
      image,
      category_id,
      type
      )
      VALUES
      (
      $1,$2,$3,$4,$5,$6,$7,$8
      )
      RETURNING *
      `,

      [
      business_id,
      name,
      description,
      price,
      stock,
      image,
      category_id,
      type || "product"
      ]

    );

    res.status(201).json(result.rows[0]);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      error: "Internal server error"
    });

  }

});



router.get("/search/:query", async (req, res) => {

  try {

    const { query } =
      req.params;

    const type =
      req.query.type;


    let sql = `

      SELECT

        products.*,

        businesses.name AS business_name

      FROM products

      JOIN businesses

      ON businesses.id = products.business_id


      WHERE

        LOWER(products.name)
        LIKE LOWER($1)

    `;


    const params = [
      `%${query}%`
    ];


    if(
      type &&
      type !== "all"
    ){

      sql += `

        AND products.type = $2

      `;

      params.push(type);

    }


    sql += `

      ORDER BY
        products.featured DESC,
        products.created_at DESC

    `;


    const result =
      await pool.query(
        sql,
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

});

router.get(
  "/:id",
  optionalAuth,
  async (req, res) => {

  try {

    const { id } = req.params;

    const userId =
      req.user?.id || 0;

    const result = await pool.query(

      `
        SELECT
          products.*,

          businesses.name AS business_name,
          businesses.description AS business_description,
          businesses.logo AS business_logo,
          businesses.banner AS business_banner,

          businesses.whatsapp,
          businesses.city,
          businesses.address,
          businesses.latitude,
          businesses.longitude,

          businesses.instagram,
          businesses.facebook,

          businesses.category,

          businesses.verified,

          businesses.rating,
          businesses.reviews_count,

          (
            SELECT COUNT(*)
            FROM favorites
            WHERE favorites.product_id = products.id
          )::int AS favorite_count,

          EXISTS(

            SELECT 1

            FROM favorites

            WHERE
              favorites.product_id = products.id
              AND favorites.user_id = $2

          ) AS is_favorite,

          (
            SELECT COUNT(*)

            FROM business_followers

            WHERE
              business_followers.business_id = businesses.id

          )::int AS followers_count,

          EXISTS(

            SELECT 1

            FROM business_followers

            WHERE
              business_followers.business_id = businesses.id
              AND business_followers.user_id = $2

          ) AS following

        FROM products

        INNER JOIN businesses
        ON products.business_id = businesses.id

        WHERE products.id = $1
      `,

      [
        id,
        userId
      ]

    );

    if(result.rows.length === 0){

      return res.status(404).json({
        error: "Product not found"
      });

    }

    res.json(result.rows[0]);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      error: "Internal server error"
    });

  }

});

router.delete("/:id", async (req, res) => {

  try {

    const { id } = req.params;

    await pool.query(

      `
      DELETE FROM products
      WHERE id = $1
      `,

      [id]

    );

    res.json({
      message: "Product deleted"
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      error: "Internal server error"
    });

  }

});

router.put(
  "/:id",
  upload.single("image"), async (req, res) => {

  try {

    const { id } = req.params;

    const {
      name,
      description,
      price,
      stock,
      category_id,
      type
    } = req.body;

    const image = req.file
      ? req.file.path
      : req.body.image;

    const currentProduct = await pool.query(
      `
      SELECT type
      FROM products
      WHERE id = $1
      `,
      [id]
    );

    if (currentProduct.rows.length === 0) {
      return res.status(404).json({
        error: "Producto no encontrado"
      });
    }

    const productType = type || currentProduct.rows[0].type;

    const result = await pool.query(

      `
      UPDATE products
      SET
        name = $1,
        description = $2,
        price = $3,
        stock = $4,
        image = $5,
        category_id = $6,
        type = $7
      WHERE id = $8
      RETURNING *
      `,

      [
        name,
        description,
        price,
        stock,
        image,
        category_id,
        productType,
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

});

router.get("/:id/related", async (req, res) => {

  try {

    const { id } = req.params;

    // Obtener producto actual

    const productResult =
      await pool.query(

        `
        SELECT
          id,
          category_id
        FROM products
        WHERE id = $1
        `,

        [id]

      );

    if(
      productResult.rows.length === 0
    ){

      return res.status(404).json({
        error: "Product not found"
      });

    }

    const product =
      productResult.rows[0];

    // Si no tiene categoría

    if(!product.category_id){

      return res.json([]);

    }

    // Buscar relacionados

    const relatedResult =
      await pool.query(

        `
        SELECT
          products.*,
          businesses.name
          AS business_name
        FROM products

        INNER JOIN businesses
        ON businesses.id =
        products.business_id

        WHERE
          products.category_id = $1

          AND products.id != $2

        ORDER BY
            products.featured DESC,
            products.created_at DESC

        LIMIT 8
        `,

        [
          product.category_id,
          id
        ]

      );

    res.json(
      relatedResult.rows
    );

  } catch (error) {

    console.log(error);

    res.status(500).json({
      error: "Internal server error"
    });

  }

});


router.put("/:id/featured", async (req, res) => {

    try {

        const { id } = req.params;
        const { featured } = req.body;

        // Buscar el producto

        const productResult = await pool.query(
            `
            SELECT business_id
            FROM products
            WHERE id = $1
            `,
            [id]
        );

        if (productResult.rows.length === 0) {

            return res.status(404).json({
                error: "Producto inexistente."
            });

        }

        const businessId = productResult.rows[0].business_id;

        // Si quiere destacar el producto

        if (featured === true) {

            const limit = await getFeatureValue(
                businessId,
                "featured_products_limit"
            );

            const featuredResult = await pool.query(
                `
                SELECT COUNT(*)::int AS total
                FROM products
                WHERE
                    business_id = $1
                    AND featured = true
                `,
                [businessId]
            );

            const totalFeatured =
                featuredResult.rows[0].total;

            if (limit >= 0 && totalFeatured >= limit) {

                return res.status(400).json({
                    error: `Tu plan permite destacar solamente ${limit} productos.`
                });

            }

        }

        const result = await pool.query(
            `
            UPDATE products
            SET featured = $1
            WHERE id = $2
            RETURNING *
            `,
            [
                featured,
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

});



module.exports = router;