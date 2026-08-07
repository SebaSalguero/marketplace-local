const express = require("express");
const router = express.Router();

const pool = require("../db/database");
const optionalAuth = require("../middlewares/optionalAuth");
const auth = require("../middlewares/auth");


// -------------------------
// Función auxiliar
// -------------------------

async function updateBusinessRating(businessId) {

  const result = await pool.query(
    `
    SELECT
      COALESCE(AVG(rating), 0) AS rating,
      COUNT(*) AS reviews_count
    FROM business_reviews
    WHERE business_id = $1
    `,
    [businessId]
  );

  const rating =
    Number(result.rows[0].rating).toFixed(1);

  const reviewsCount =
    parseInt(result.rows[0].reviews_count);

  await pool.query(
    `
    UPDATE businesses
    SET
      rating = $1,
      reviews_count = $2
    WHERE id = $3
    `,
    [
      rating,
      reviewsCount,
      businessId
    ]
  );

  return {
    rating: Number(rating),
    reviews_count: reviewsCount
  };

}

// Obtener las reseñas de un comercio
router.get(
  "/businesses/:id/reviews",
  optionalAuth,
  async (req, res) => {

    try {

      const businessId = req.params.id;

      // Verificar que el comercio exista
      const business = await pool.query(
        `
        SELECT id
        FROM businesses
        WHERE id = $1
        `,
        [businessId]
      );

      if (business.rows.length === 0) {
        return res.status(404).json({
          message: "El comercio no existe."
        });
      }

      const result = await pool.query(
        `
        SELECT
            br.id,
            br.rating,
            br.comment,
            br.owner_reply,
            br.owner_reply_at,
            br.created_at,
            u.id AS user_id,
            u.username
        FROM business_reviews br
        INNER JOIN users u
            ON u.id = br.user_id
        WHERE br.business_id = $1
        AND ($2::INT IS NULL OR br.user_id <> $2)
        ORDER BY br.rating DESC, br.created_at DESC
        `,
        [
            businessId,
            req.user?.id || null
        ]
      );

        const summary = await pool.query(
            `
            SELECT
                COALESCE(AVG(rating),0)::numeric(2,1) AS rating,
                COUNT(*)::int AS reviews_count
            FROM business_reviews
            WHERE business_id = $1
            `,
            [businessId]
        );

        res.json({

            rating: Number(summary.rows[0].rating),

            reviews_count: summary.rows[0].reviews_count,

            reviews: result.rows

        });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        message: "Error al obtener las reseñas."
      });

    }

  }
);

router.post(
  "/businesses/:id/reviews",
  auth,
  async (req, res) => {

    try {

      const businessId = req.params.id;
      const userId = req.user.id;

      let { rating, comment } = req.body;

      rating = parseInt(rating);
      comment = comment?.trim() || "";

      if (isNaN(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({
          message: "La calificación debe estar entre 1 y 5."
        });
      }

      // Verificar que el comercio exista
      const business = await pool.query(
        `
        SELECT id
        FROM businesses
        WHERE id = $1
        `,
        [businessId]
      );

      if (business.rows.length === 0) {
        return res.status(404).json({
          message: "El comercio no existe."
        });
      }

      // ¿Ya existe una reseña?
      const existingReview = await pool.query(
        `
        SELECT id
        FROM business_reviews
        WHERE business_id = $1
        AND user_id = $2
        `,
        [businessId, userId]
      );

      let action;

      if (existingReview.rows.length > 0) {

        action = "updated";

        await pool.query(
          `
          UPDATE business_reviews
          SET
            rating = $1,
            comment = $2
          WHERE business_id = $3
          AND user_id = $4
          `,
          [
            rating,
            comment,
            businessId,
            userId
          ]
        );

      } else {

        action = "created";

        await pool.query(
          `
          INSERT INTO business_reviews (
            business_id,
            user_id,
            rating,
            comment
          )
          VALUES ($1, $2, $3, $4)
          `,
          [
            businessId,
            userId,
            rating,
            comment
          ]
        );

      }

      const businessRating =
        await updateBusinessRating(businessId);

      res.json({
        message: "Reseña guardada correctamente.",
        action,
        rating: businessRating.rating,
        reviews_count: businessRating.reviews_count
      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        message: "Error al guardar la reseña."
      });

    }

  }
);

router.delete(
  "/businesses/:id/reviews",
  auth,
  async (req, res) => {

    try {

      const businessId = req.params.id;
      const userId = req.user.id;

      // Verificar que el comercio exista
      const business = await pool.query(
        `
        SELECT id
        FROM businesses
        WHERE id = $1
        `,
        [businessId]
      );

      if (business.rows.length === 0) {
        return res.status(404).json({
          message: "El comercio no existe."
        });
      }

      // Verificar que exista la reseña
      const review = await pool.query(
        `
        SELECT id
        FROM business_reviews
        WHERE business_id = $1
        AND user_id = $2
        `,
        [businessId, userId]
      );

      if (review.rows.length === 0) {
        return res.status(404).json({
          message: "No existe una reseña para eliminar."
        });
      }

      // Eliminar la reseña
      await pool.query(
        `
        DELETE
        FROM business_reviews
        WHERE business_id = $1
        AND user_id = $2
        `,
        [businessId, userId]
      );

      // Recalcular promedio
      const businessRating =
        await updateBusinessRating(businessId);

      res.json({
        message: "Reseña eliminada correctamente.",
        rating: businessRating.rating,
        reviews_count: businessRating.reviews_count
      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        message: "Error al eliminar la reseña."
      });

    }

  }
);

router.get(
  "/businesses/:id/my-review",
  auth,
  async (req, res) => {

    try {

      const businessId = req.params.id;
      const userId = req.user.id;

      // Verificar que el comercio exista
      const business = await pool.query(
        `
        SELECT id
        FROM businesses
        WHERE id = $1
        `,
        [businessId]
      );

      if (business.rows.length === 0) {
        return res.status(404).json({
          message: "El comercio no existe."
        });
      }

      const review = await pool.query(
        `
        SELECT
          id,
          rating,
          comment,
          owner_reply,
          owner_reply_at,
          created_at
        FROM business_reviews
        WHERE business_id = $1
        AND user_id = $2
        LIMIT 1
        `,
        [
          businessId,
          userId
        ]
      );

      if (review.rows.length === 0) {
        return res.json(null);
      }

      res.json(review.rows[0]);

    } catch (error) {

      console.error(error);

      res.status(500).json({
        message: "Error al obtener la reseña."
      });

    }

  }
);

router.put(
  "/businesses/:id/reviews/:reviewId/reply",
  auth,
  async (req,res)=>{

    try{

      const businessId = req.params.id;
      const reviewId = req.params.reviewId;
      const userId = req.user.id;

      const { reply } = req.body;


      if(!reply || !reply.trim()){

        return res.status(400).json({
          message:"La respuesta no puede estar vacía."
        });

      }


      // Verificar que el comercio sea del usuario logueado

      const business = await pool.query(
        `
        SELECT id
        FROM businesses
        WHERE id = $1
        AND owner_id = $2
        `,
        [
          businessId,
          userId
        ]
      );


      if(business.rows.length === 0){

        return res.status(403).json({
          message:"No tenés permiso para responder."
        });

      }



      // Guardar respuesta

      await pool.query(
        `
        UPDATE business_reviews
        SET
          owner_reply = $1,
          owner_reply_at = NOW()
        WHERE id = $2
        AND business_id = $3
        `,
        [
          reply.trim(),
          reviewId,
          businessId
        ]
      );


      res.json({
        message:"Respuesta guardada correctamente."
      });



    }catch(error){

      console.error(error);

      res.status(500).json({
        message:"Error al responder reseña."
      });

    }

  }
);

router.delete(
  "/businesses/:id/reviews/:reviewId/reply",
  auth,
  async (req,res)=>{

    try{

      const { id, reviewId } = req.params;

      await pool.query(
        `
        UPDATE business_reviews
        SET
          owner_reply = NULL,
          owner_reply_at = NULL
        WHERE id = $1
        AND business_id = $2
        `,
        [
          reviewId,
          id
        ]
      );

      res.json({
        message:"Respuesta eliminada."
      });

    }catch(error){

      console.error(error);

      res.status(500).json({
        message:"Error eliminando respuesta."
      });

    }

});

module.exports = router;