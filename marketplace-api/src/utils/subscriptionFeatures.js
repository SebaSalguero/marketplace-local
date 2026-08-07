const pool = require("../db/database");

/**
 * Devuelve todas las funcionalidades del comercio.
 */
async function getBusinessFeatures(businessId) {

    const { rows } = await pool.query(
        `
        SELECT
            sf.code,
            sf.value_type,
            spf.value
        FROM businesses b

        JOIN subscription_plan_features spf
            ON spf.plan_id = b.plan_id

        JOIN subscription_features sf
            ON sf.id = spf.feature_id

        WHERE b.id = $1
        `,
        [businessId]
    );

    const features = {};

    for (const row of rows) {

        let value = row.value;

        switch (row.value_type) {

            case "boolean":
                value = row.value === "true";
                break;

            case "integer":
                value = parseInt(row.value, 10);
                break;

            default:
                break;

        }

        features[row.code] = value;

    }

    return features;

}

/**
 * Devuelve true o false si tiene una funcionalidad.
 */
async function hasFeature(businessId, code) {

    const features =
        await getBusinessFeatures(businessId);

    return !!features[code];

}

/**
 * Devuelve el valor de una funcionalidad.
 */
async function getFeatureValue(businessId, code) {

    const features =
        await getBusinessFeatures(businessId);

    return features[code];

}

module.exports = {

    getBusinessFeatures,

    hasFeature,

    getFeatureValue

};