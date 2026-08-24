const CONFIG = {

    API_URL: "https://marketplace-local-production.up.railway.app",

    getImageUrl: function (image) {

        if (!image) {
            return "";
        }

        if (
            image.startsWith("http://") ||
            image.startsWith("https://")
        ) {
            return image;
        }

        return this.API_URL + image;
    }

};


