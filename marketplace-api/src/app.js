const express = require("express");
const cors = require("cors");

const businessesRoutes = require("./routes/businesses.routes");
const productsRoutes = require("./routes/products.routes");
const categoriesRoutes = require("./routes/categories.routes");
const homeRoutes = require("./routes/home.routes");
const authRoutes = require("./routes/auth.routes");
const favoritesRoutes = require("./routes/favorites.routes");
const businessCategories = require("./routes/businessCategories.routes");
const businessFollowersRoutes = require("./routes/businessFollowers.routes");
const adminRoutes = require("./routes/admin.routes");
const contactRoutes = require("./routes/contact.routes");
const bannersRoutes = require("./routes/banners.routes");
const geocodeRoutes = require("./routes/geocode.routes");
const businessReviewsRoutes = require("./routes/businessReviews.routes");
const subscriptionPlansRoutes = require("./routes/subscriptionPlans.routes");
const businessSubscriptionsRoutes = require("./routes/businessSubscriptions.routes");
const businessBoostsRoutes = require("./routes/businessBoosts.routes");
const paymentsRoutes = require("./routes/payments.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/businesses", businessesRoutes);
app.use("/products", productsRoutes);
app.use("/categories", categoriesRoutes);
app.use("/home", homeRoutes);
app.use("/uploads", express.static("uploads"));
app.use("/auth", authRoutes);
app.use("/favorites", favoritesRoutes);
app.use("/business-categories", businessCategories);
app.use("/business-followers", businessFollowersRoutes);
app.use("/admin", adminRoutes);
app.use("/contact", contactRoutes);
app.use("/banners", bannersRoutes);
app.use("/geocode", geocodeRoutes);
app.use("/", businessReviewsRoutes);
app.use("/subscription-plans", subscriptionPlansRoutes);
app.use("/business-subscriptions", businessSubscriptionsRoutes);
app.use("/business-boosts", businessBoostsRoutes);
app.use("/payments", paymentsRoutes);

module.exports = app;