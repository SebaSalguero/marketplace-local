const express = require("express");
const router = express.Router();

const pool = require("../db/database");
const optionalAuth = require("../middlewares/optionalAuth");


router.get("/", optionalAuth, async (req, res) => {

    try {

      const publicationtype = req.query.type;

      const userId = req.user?.id || 0;

      const categoriesQuery = pool.query(
        `
        SELECT *
        FROM categories
        WHERE type = 'product'
        ORDER BY name ASC
        `
      );

      const businessesQuery = pool.query(
        `
        SELECT *
        FROM businesses
        ORDER BY id DESC
        LIMIT 10
        `
      );

      let query = `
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

      if (publicationtype !== "all") {

        query += `
          WHERE products.type = $2
        `;

        params.push(publicationtype);

      }

      query += `
        ORDER BY
            products.featured DESC,
            products.created_at DESC
        LIMIT 10
      `;

      const productsQuery = pool.query(query, params);

      const bannersQuery = pool.query(`

        SELECT *
        FROM banners
        WHERE
          active = true
          AND type = 'index'
        ORDER BY position ASC

      `);

      const [
        banners,
        categories,
        businesses,
        products
      ] = await Promise.all([
        bannersQuery,
        categoriesQuery,
        businessesQuery,
        productsQuery
      ]);

      console.log(products.rows);

      res.json({

        banners: banners.rows,

        categories: categories.rows,

        featuredBusinesses: businesses.rows,

        recentProducts: products.rows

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
